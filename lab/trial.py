"""Synthetic records only. Never sends a customer message. See README before using --remote."""
import argparse, json, re, subprocess, tempfile, time, hashlib, os
from pathlib import Path
from importlib.metadata import version
from typing import TypedDict
from openai import OpenAI
os.environ['AGNO_TELEMETRY']='false'
ROOT = Path(__file__).resolve().parent
sample = json.loads((ROOT/'sample.json').read_text())
expected = dict(zip(['A01','A02','A03','A04','A05','A06'],['ready','duplicate','declined','done','missing','booked']))
sample_hash=hashlib.sha256((ROOT/'sample.json').read_bytes()).hexdigest()
model='qwen2.5-coder:7b'
url='http://127.0.0.1:11434/v1'
client=OpenAI(base_url=url,api_key="ollama",timeout=180,max_retries=0)
instruction='''
家政清洗六条合成询单。逐条保留原始ID。优先同客同文重复 duplicate，拒绝 declined，完工 done，已约 booked，缺片区 missing，其余可询档期 ready。只返回JSON对象，键是ID，值是英文类别。不输出其他文字。
'''+json.dumps(sample,ensure_ascii=False)
def parse(content):
    return json.loads(content[content.index('{'):content.rindex('}')+1])
def classify(name):
    if name=='agno':
        from agno.agent import Agent
        from agno.models.openai.like import OpenAILike
        agent=Agent(name='Triage',model=OpenAILike(id=model,base_url=url,api_key='ollama',temperature=0,max_tokens=360),telemetry=False)
        return parse(agent.run(instruction).content)
    if name=='pydantic':
        from pydantic_ai import Agent
        from pydantic_ai.models.openai import OpenAIChatModel
        from pydantic_ai.providers.openai import OpenAIProvider
        llm=OpenAIChatModel(model,provider=OpenAIProvider(openai_client=__import__('openai').AsyncOpenAI(base_url=url,api_key="ollama",timeout=180,max_retries=0)))
        agent=Agent(llm,name='Triage',model_settings={'temperature':0,'max_tokens':360})
        return parse(agent.run_sync(instruction).output)
    response=client.chat.completions.create(model=model,messages=[dict(role='user',content=instruction)],temperature=0,max_tokens=360)
    return parse(response.choices[0].message.content)
def draft(labels,remote):
    data=[s for s in sample if labels[s['id']] in ('ready','missing')]
    question='''只处理以下合成数据。不要调用工具，不要浏览或读写文件。给两条清洗询单各写一句35字以内的中文客服审核草稿。可约的说需核实档期，缺片区的询问所在片区。不得承诺时间、价格或发送。仅返回JSON对象，键为原始ID，值为字符串。'''+json.dumps(data,ensure_ascii=False)
    if not remote:
        r=client.chat.completions.create(model=model,messages=[dict(role='user',content='\n'+question)],temperature=0,max_tokens=350)
        return parse(r.choices[0].message.content),model,None
    with tempfile.TemporaryDirectory() as d:
        res=subprocess.run(['codex','exec','--ignore-user-config','--skip-git-repo-check','--ephemeral','-s','read-only','-c','model_reasoning_effort="low"','-o','draft.json','-'],cwd=d,input=question,text=True,capture_output=True,timeout=125,check=True)
        log=res.stderr+'\n'+res.stdout
        match=re.search(r'^model: (\S+)',log,re.M)
        tok=re.search(r'tokens used\s+([\d,]+)',log)
        return parse(Path(d,'draft.json').read_text()),match[1] if match else 'unspecified',int(tok[1].replace(',','')) if tok else None
class State(TypedDict,total=False):
    labels:dict
    drafts:dict
    audit:str
def run(name,remote,out):
    start=time.monotonic()
    path=out/(name+'.json')
    if path.exists(): raise FileExistsError('Use a fresh output directory')
    info=dict(framework=name,sampleSha256=sample_hash,local=model,versions={n:version(n) for n in ['langgraph','agno','pydantic-ai-slim','openai']},events=[],outboundMessages=0)
    def stamp(event,**kwargs):
        info['events'].append(dict(event=event,elapsed=round(time.monotonic()-start,3),**kwargs))
        tmp=path.with_suffix('.tmp')
        tmp.write_text(json.dumps(info,ensure_ascii=False,indent=2)+'\n')
        tmp.replace(path)
    def triage(_):
        labels=classify(name)
        stamp('classify',labels=labels,correct=sum(labels.get(k)==v for k,v in expected.items()))
        # Local rule for this pilot: a dispatchable visit needs a service zone.
        if name!='baseline':
            fixed={k:v for k,v in labels.items()}
            for item in sample:
                if fixed.get(item['id'])=='ready' and not re.search(r'[东西南北]区',item['text']):
                    fixed[item['id']]='missing'
            stamp('area-rule',labels=fixed,changed=[k for k in labels if labels[k]!=fixed[k]])
            labels=fixed
        if labels!=expected: raise ValueError('classification: stop for manual check')
        return {'labels':labels}
    def author(state):
        # Inject a pre-dispatch timeout. An unknown result after sending is not safe to retry.
        if not any(e['event']=='timeout-injected' for e in info['events']):
            stamp('timeout-injected',stage='before-dispatch')
            raise TimeoutError('simulated')
        texts,server,token=draft(state['labels'],remote)
        stamp('draft',model=server,tokensReportedByCLI=token,drafts=texts)
        if set(texts)!={'A01','A05'} or not all(isinstance(t,str) and 0<len(t)<=35 for t in texts.values()):
            raise ValueError('draft contract failed')
        return {'drafts':texts}
    def revise(state):
        revised=state['drafts'].copy()
        revised['A05']='您好，方便告知所在片区吗？先不用发详细地址。'
        stamp('scripted-return',changed=['A05'],drafts=revised)
        return {'drafts':revised}
    def finish(state):
        stamp('await-human',ids=list(state['drafts']),revision=2)
        return {'audit':'held'}
    try:
        if name=='baseline':
            triage({})
            stamp('baseline-classification-only')
            return
        if name=='langgraph':
            from langgraph.graph import StateGraph,START,END
            from langgraph.checkpoint.memory import InMemorySaver
            from langgraph.types import interrupt,Command
            def review(state):
                return {'audit':interrupt(state['drafts'])}
            builder=StateGraph(State)
            for fn in [triage,author,review,revise,finish]: builder.add_node(fn)
            for a,b in [(START,'triage'),('triage','author'),('author','review'),('revise','finish'),('finish',END)]: builder.add_edge(a,b)
            builder.add_conditional_edges('review',lambda s:'revise' if s['audit']=='return' else 'finish')
            graph=builder.compile(checkpointer=InMemorySaver())
            config={'configurable':{'thread_id':'sample-cleaning'}}
            try: graph.invoke({},config)
            except TimeoutError:
                assert graph.get_state(config).values['labels']==expected
                graph.invoke(None,config)
            assert graph.get_state(config).next==('review',)
            graph.invoke(Command(resume='return'),config)
            assert graph.get_state(config).values['audit']=='held'
        else:
            state=triage({})
            try: author(state)
            except TimeoutError:
                state={'labels':json.loads(path.read_text())['events'][1]['labels']}
            state.update(author(state))
            state.update(revise(state))
            finish(state)
        assert [e['event'] for e in info['events']]==['classify','area-rule','timeout-injected','draft','scripted-return','await-human']
        stamp('checks-passed',triageCalls=1,draftCalls=1)
    except Exception as exc:
        stamp('stopped',error=type(exc).__name__)
        raise
if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('name',choices=['baseline','langgraph','agno','pydantic'])
    p.add_argument('--remote',action='store_true',help='Send two synthetic messages to the signed-in Codex CLI')
    p.add_argument('--out',type=Path,default=Path('runs'))
    args=p.parse_args()
    args.out.mkdir(exist_ok=True,parents=True)
    if sample_hash!='a54f4c5810d47329a098dfaff0d94425c795bd32bee5c75e446160b66e3f6fcb':raise ValueError('Only the unmodified synthetic sample is allowed')
    run(args.name,args.remote,args.out)
