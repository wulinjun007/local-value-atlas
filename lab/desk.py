"""Read local trial artifacts and supervise one fixed synthetic run at a time."""
import hashlib
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import re
import secrets
import subprocess
import sys
import threading
import time

ROOT = Path(__file__).resolve().parent
STORE = Path.home() / ".local" / "share" / "local-value-atlas" / "trials"
HOST = "127.0.0.1"
PORT = 8768
ADDRESS = f"{HOST}:{PORT}"
ORIGIN = f"http://{ADDRESS}"
TOKEN = secrets.token_urlsafe(32)
SAMPLE = "a54f4c5810d47329a098dfaff0d94425c795bd32bee5c75e446160b66e3f6fcb"
TOOLS = {"langgraph": "LangGraph", "agno": "Agno", "pydantic": "Pydantic AI"}
EXAMPLES = [*TOOLS, "baseline", "qwen3-parse-failure"]
LOCK = threading.Lock()
active = None
ticket = secrets.token_urlsafe(20)


def sample_ok():
    return (ROOT / "sample.json").is_file() and hashlib.sha256(
        (ROOT / "sample.json").read_bytes()
    ).hexdigest() == SAMPLE


def history():
    logs = {k: ROOT / "runs" / (k + ".json") for k in EXAMPLES}
    if STORE.exists():
        for path in sorted(STORE.glob("*/*.json"), reverse=True):
            if (path.stem in TOOLS and not path.is_symlink()
                    and not path.parent.is_symlink()
                    and re.fullmatch(r"[0-9]{8}-[0-9]{6}-[a-f0-9]{12}", path.parent.name)):
                logs[path.parent.name] = path
    return logs


def snapshot():
    with LOCK:
        current = dict(active) if active else None
        nonce = ticket
    data = {}
    for name, path in history().items():
        try:
            record = json.loads(path.read_text(encoding="utf-8"))
            if record["sampleSha256"] == SAMPLE and isinstance(record["events"], list):
                data[name] = record
        except (OSError, ValueError, KeyError, TypeError):
            continue
    return dict(active=current, ticket=nonce, tools=TOOLS, records=data, examples=EXAMPLES,
                sample=json.loads((ROOT / "sample.json").read_bytes()) if sample_ok() else [])


def execute(job):
    cmd = [sys.executable, str(ROOT / "trial.py"), job["framework"],
           "--out", str(STORE / job["id"])]
    if job["remote"]:
        cmd.append("--remote")
    # Never forward browser content or arbitrary arguments to the subprocess.
    result = "试跑已停止。检查环境和记录，别直接重跑。"
    try:
        env = dict(os.environ, AGNO_TELEMETRY="false", LANGSMITH_TRACING="false",
                   LANGCHAIN_TRACING_V2="false", OTEL_SDK_DISABLED="true",
                   NO_PROXY="127.0.0.1,localhost", no_proxy="127.0.0.1,localhost")
        STORE.mkdir(mode=0o700, parents=True, exist_ok=True)
        dest = STORE / job["id"]
        dest.mkdir(mode=0o700)
        proc = subprocess.run(cmd, cwd=dest, env=env, stdin=subprocess.DEVNULL,
                              stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        if proc.returncode == 0:
            result = "已结束，请核对运行记录。"
    except OSError:
        result = "启动失败。检查本机目录写入权限和 Python 环境。"
    finally:
        with LOCK:
            job.update(running=False, result=result)


def start(params):
    global active, ticket
    if (not isinstance(params, dict) or set(params) != {"framework", "route", "confirm", "ticket"}
            or params["framework"] not in tuple(TOOLS)
            or params["route"] not in ("local", "remote")
            or params["confirm"] is not (params["route"] == "remote")
            or not sample_ok()):
        return 400
    with LOCK:
        if (active and active["running"]) or params["ticket"] != ticket:
            return 409
        ticket = secrets.token_urlsafe(20)
        active = dict(id=time.strftime("%Y%m%d-%H%M%S-") + secrets.token_hex(6),
                      framework=params["framework"], remote=params["confirm"], running=True)
        threading.Thread(target=execute, args=(active,), daemon=False).start()
    return 202


class Handler(BaseHTTPRequestHandler):
    def valid(self):
        return (self.headers.get_all("Host") == [ADDRESS]
                and self.headers.get("Origin", ORIGIN) == ORIGIN
                and self.headers.get("Sec-Fetch-Site", "none") in ("none", "same-origin"))

    def send(self, code, value=None):
        html = value is PAGE
        body = (PAGE.replace("__TOKEN__", TOKEN) if html else
                json.dumps(value, ensure_ascii=False)).encode()
        self.send_response(code)
        self.send_header("Content-Type", ("text/html" if html else "application/json") + "; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("Content-Security-Policy",
                         f"default-src 'none'; script-src 'nonce-{TOKEN}'; style-src 'nonce-{TOKEN}'; "
                         "connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if not self.valid():
            return self.send(403)
        if self.path == "/":
            return self.send(200, PAGE)
        if self.path == "/state" and self.headers.get("X-Desk") == TOKEN:
            return self.send(200, snapshot())
        return self.send(404)

    def do_POST(self):
        if (self.path != "/run" or not self.valid() or self.headers.get_all("Origin") != [ORIGIN]
                or self.headers.get_all("X-Desk") != [TOKEN]
                or self.headers.get_all("Content-Type") != ["application/json"]
                or self.headers.get("Transfer-Encoding")):
            return self.send(403)
        try:
            size = int(self.headers.get("Content-Length", 0))
            if not 0 < size <= 1024:
                return self.send(400)
            payload = json.loads(self.rfile.read(size))
        except ValueError:
            return self.send(400)
        self.send(start(payload))


PAGE = r"""<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>实益 · 本机工作台</title>
<style nonce="__TOKEN__">
*{box-sizing:border-box}body{margin:0;background:#f5f5f7;color:#1d1d1f;font:16px/1.55 -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif}
main,header>div{width:min(1080px,92%);margin:auto}header{background:white}
header>div,.split{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
header>div{padding:16px 0}header b{font-size:21px}main{padding-bottom:54px}
h1{font-size:clamp(29px,4vw,44px);letter-spacing:-.04em;margin:42px 0 6px}
h2{font-size:23px;margin:0 0 12px}p{margin:0 0 14px}small,.hint{color:#565962;font-size:14px}
section,details{background:#fff;border-radius:20px;padding:24px;margin-top:18px;min-width:0}
.grid{display:grid;grid-template-columns:1.08fr 1fr;gap:18px}
button,select,textarea{font:inherit;border-radius:12px;padding:10px 14px;max-width:100%;color:inherit}
select,textarea{border:1px solid #acb1bb;background:white}
label{display:block}textarea{width:100%;resize:vertical;display:block;margin:5px 0 12px}
textarea:read-only{background:#f5f5f7;border-color:transparent}
button{cursor:pointer;background:#eaf2ff;color:#005ab8;border:none;font-weight:500}
.primary{background:#0065ce;color:white}button:disabled{opacity:.55;cursor:default}
.controls{display:flex;flex-wrap:wrap;gap:12px;align-items:end}
.controls label{flex:1 1 200px}.controls select{display:block;width:100%;margin-top:3px}
#approval{padding:12px 0 0;color:#844000}#approval input{width:17px;height:17px}
#status,#feedback{margin:12px 0 0;font-size:15px;color:#274662}
#events{list-style:none;margin:15px 0;padding:0}#events li,.row{border-top:1px solid #dedee1;padding:12px 0}
#events li{display:grid;grid-template-columns:78px auto;gap:8px}time{font-variant-numeric:tabular-nums;color:#515860}
#events span,#events small{display:block;overflow-wrap:anywhere}.row b{margin-right:14px}
#original{margin:12px 0}summary{cursor:pointer;font-weight:600}
:focus-visible{outline:3px solid #0065ce;outline-offset:3px}
@media(max-width:760px){.grid{display:block}section,details{padding:19px}h1{margin-top:30px}#chooser{width:100%}}
</style></head><body>
<header><div><b>实益</b><small>本机工作台 · 上门清洗</small></div></header>
<main><h1>哪两条咨询需要回复？</h1><p>先看已完成的记录，检查店员接手时能看到什么。所有询单都是合成样本，工作台没有发送功能。</p>
<section><h2>运行一轮</h2><div class="controls">
<label>流程框架<select id="framework"><option value="langgraph">LangGraph</option><option value="agno">Agno</option><option value="pydantic">Pydantic AI</option></select></label>
<label>分类与起草<select id="route"><option value="local">全部在本机</option><option value="remote">本机分类，远程起草</option></select></label>
<button class="primary" id="run" disabled>开始试跑</button></div>
<label id="approval" hidden><input type="checkbox" id="agree" autocomplete="off"> 同意本次把两条合成咨询交给当前登录的 Codex CLI 远程起草，可能消耗账户额度。</label>
<p id="status" role="status"></p></section>
<details><summary>查看六条原始咨询及分类</summary><div id="sample"></div></details>
<section class="split"><b>查看记录</b><select aria-label="选择运行记录" id="chooser"></select></section>
<div class="grid"><section><h2>处理过程</h2><p id="source" class="hint"></p><ol id="events"></ol><small>耗时从单次脚本计时起点累计。超时在请求发出前注入，退回由脚本演练。</small></section>
<section><h2>人工复核</h2><p id="reviewNote"></p><div id="original" class="hint"></div>
<div id="editor" hidden>
<label>A01 · 核对档期<textarea id="A01" rows="3" maxlength="35" readonly></textarea></label>
<label>A05 · 追问片区<textarea id="A05" rows="3" maxlength="35" readonly></textarea></label>
<div class="controls"><button id="edit">退回修改</button><button id="save" class="primary" disabled>保存审核副本</button><button id="reset">还原记录</button></div>
<p id="feedback" role="status"></p></div>
<small>副本仅保存在当前浏览器。请勿粘贴真实客户资料。刷新或切换记录会丢弃未保存的编辑。</small>
</section></div></main>
<script nonce="__TOKEN__">
const by=id=>document.getElementById(id);
const headers={'X-Desk':'__TOKEN__'};
const title={classify:'本机分类','area-rule':'检查片区','timeout-injected':'模拟超时，保留分类',draft:'生成两条草稿','scripted-return':'脚本退回修改 A05','await-human':'暂停，等待人工审核','checks-passed':'流程检查通过',stopped:'已停止'};
const label={ready:'待查档期',missing:'缺少片区',duplicate:'重复咨询',declined:'拒绝联系',booked:'已预约',done:'已完工'};
const names={baseline:'单模型基线','qwen3-parse-failure':'输出解析失败'};
let state, current='', timer, sending=false, lastRender='';
function node(type,text){const n=document.createElement(type);n.textContent=text;return n}
function choices(){
 const remote=by('route').value==='remote';
 by('approval').hidden=!remote;
 by('run').disabled=!state||!state.sample.length||sending||!!state.active?.running||(remote&&!by('agree').checked);
}
function edit(on){
 for(const id of ['A01','A05'])by(id).readOnly=!on;
 by('edit').disabled=on;by('save').disabled=!on;
}
function key(){return 'atlas-review-1:'+current}
function render(){
 const r=state.records[current],events=r?.events||[],step=k=>events.find(e=>e.event===k);
 const pending=state.active?.id===current&&state.active.running;
 const fingerprint=JSON.stringify([current,events,pending]);
 if(lastRender===fingerprint)return;
 lastRender=fingerprint;
 by('source').textContent=r?'分类模型 '+r.local+' · 外发给客户 '+r.outboundMessages+' 条':pending?'等待本机分类结果。':'没有生成记录，请检查 Python 依赖和服务。';
 by('events').replaceChildren();
 for(const e of events){
  const item=node('li',''),text=node('span',title[e.event]||e.event);
  const desc=e.model||e.error||(e.correct!=null?'与六条标准答案一致 '+e.correct+' 条':e.changed?'变动 '+(e.changed.join('、')||'无'):'');
  if(desc)text.append(node('small',desc));
  item.append(node('time',e.elapsed+' 秒'),text);by('events').append(item);
 }
 by('sample').replaceChildren();
 for(const s of state.sample){
  const row=node('div','');row.className='row';
  const a=step('classify')?.labels?.[s.id],b=step('area-rule')?.labels?.[s.id];
  row.append(node('b',s.id),node('small',(label[a]||'未分类')+(b&&b!==a?' → '+label[b]:'')),node('div',s.text));by('sample').append(row);
 }
 const final=step('scripted-return')?.drafts;
 by('editor').hidden=!final||!step('checks-passed');
 by('reviewNote').textContent=by('editor').hidden?'这条记录没有通过检查的待审草稿。':'请核对时段是否仍待确认，是否只询问了必要信息。';
 by('original').textContent=final?'A05 初稿 · '+step('draft').drafts.A05:'';
 by('feedback').textContent='';
 if(by('editor').hidden)return;
 let copy;
 try{copy=JSON.parse(localStorage.getItem(key()))}catch{}
 for(const id of ['A01','A05'])by(id).value=copy?.[id]||final[id];
 edit(false);if(copy)by('feedback').textContent='已载入本机审核副本。';
}
async function sync(selectNew=false){
 clearTimeout(timer);
 try{
  const response=await fetch('/state',{headers});
  if(!response.ok)throw Error();
  state=await response.json();
  const a=state.active;
  const ids=[...new Set([a?.id,...Object.keys(state.records)])].filter(Boolean);
  if(!ids.includes(current)||selectNew)current=ids[0];
  if([...by('chooser').options].map(o=>o.value).join()!==ids.join()){
   by('chooser').replaceChildren();
   for(const id of ids){
    const name=names[id]||state.tools[state.records[id]?.framework||a?.framework]||id;
    by('chooser').add(new Option((state.examples.includes(id)?'示例 · ':id.slice(0,15)+' · ')+name,id));
   }
  }
  by('chooser').value=current;
  by('status').textContent=!state.sample.length?'样本缺失或已改动，已禁止运行。':a?.running?'运行中，'+state.tools[a.framework]+(a.remote?' · 远程起草':' · 本机起草')+'。可切换记录查看。':a?.result||'默认用本机 qwen2.5-coder:7b。浏览示例不会启动模型。';
  render();
  if(a?.running)timer=setTimeout(()=>sync(),1000);
 }catch{state=null;by('status').textContent='连接失败。请确认本机工作台正在运行并刷新，勿重复提交。'}
 choices();
}
by('chooser').onchange=e=>{if(state){current=e.target.value;render()}};
by('route').onchange=by('framework').onchange=()=>{by('agree').checked=false;choices()};
by('agree').onchange=choices;
by('edit').onclick=()=>{edit(true);by('A05').focus();by('feedback').textContent='修改不会触发模型或写回原始日志。'};
by('save').onclick=()=>{
 const copy={A01:by('A01').value.trim(),A05:by('A05').value.trim()};
 if(!copy.A01||!copy.A05){by('feedback').textContent='请保留两条待审回复。';return}
 try{localStorage.setItem(key(),JSON.stringify(copy));edit(false);by('feedback').textContent='已保存本机审核副本，未发送。'}
 catch{by('feedback').textContent='浏览器不允许保存，请先保留文字。'}
};
by('reset').onclick=()=>{
 try{localStorage.removeItem(key());lastRender='';render();by('feedback').textContent='已移除副本，恢复到待审记录。'}
 catch{by('feedback').textContent='还原失败，请检查浏览器存储权限。'}
};
by('run').onclick=async()=>{
 if(by('run').disabled)return;
 const body=JSON.stringify({framework:by('framework').value,route:by('route').value,confirm:by('agree').checked,ticket:state.ticket});
 sending=true;by('agree').checked=false;choices();
 try{
  const response=await fetch('/run',{method:'POST',headers:{...headers,'Content-Type':'application/json'},body});
  await sync(response.ok);
  if(!response.ok)by('status').textContent='请求被拒绝。请先核对已有运行记录，避免重复执行。';
 }catch{state=null;by('status').textContent='未收到确认。先刷新查看运行状态，勿重复提交。'}
 finally{sending=false;choices()}
};
by('agree').checked=false;
sync();
</script></body></html>"""

if __name__ == "__main__":
    with ThreadingHTTPServer((HOST, PORT), Handler) as server:
        print(f"实益本机工作台 {ORIGIN}/", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            print("页面服务已停止。请等待已开始的试跑结束。")
