'use strict';
const id = key => document.getElementById(key);
const esc = x => String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const all = q => [...document.querySelectorAll(q)];
const activate = btn => [...btn.parentElement.children].forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
const link = (url,text) => '<a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(text)+' ↗</a>';
const source = async url => {
  const r=await fetch(url);
  if (!r.ok) throw Error(url);
  return r.json();
};
function copy(button) {
  const target=id(button.dataset.copy);
  if(!navigator.clipboard){button.textContent='请选中文字复制';return}
  navigator.clipboard.writeText(target.innerText).then(()=>{
    const label=button.textContent;
    button.textContent='已复制';
    setTimeout(()=>{button.textContent=label},1800);
  }).catch(()=>{button.textContent='请选中文字复制'});
}
document.addEventListener('click',e=>{
  const button=e.target.closest('[data-copy]');
  if(button)copy(button);
});
const menu=id('menu-toggle');
menu.onclick=()=>{
  const show=id('mobile-nav').hidden;
  id('mobile-nav').hidden=!show;
  menu.setAttribute('aria-expanded',String(show));
  menu.setAttribute('aria-label',show?'关闭导航菜单':'打开导航菜单');
};
const start = ['收件','先保留六条原话','同一个人发了两次，也要先记下两条编号，方便日后复查。'];
const sort = ['分拣','四条无需再追','A02 并入 A01。A03 已拒绝，A04 已完工，A06 已约好。A05 缺所在区域，先问清楚。'];
const draft = ['拟稿','两条草稿，等人确认','A01 需核实周六下午的档期。A05 只需要片区，不索取门牌号。',1];
const hold = ['待审','两条待审，零条外发','接单员查看排班、确认服务范围。稿件保留在待审队列，演练到此结束。',1];
const paths={
  normal:[start,sort,draft,hold],
  timeout:[start,sort,['超时','拟稿前超时','分类结果已保留。检查请求是否发出。本例在发出前中断，可以只重试拟稿。若送达状态不明，先核对回执。'],['恢复','从两条待办继续','复用六条记录的分类。只为 A01 和 A05 各起草一次，无需重跑分类。',1],hold],
  return:[start,sort,draft,['退回','只退回 A05','审核意见是提醒顾客不用提供详细地址。A01 的档期草稿保留原版。',1],['修订','A05 已留第二版','保留原来的版本。两条仍待人工核准，没有向顾客发送。',2]]
};
function demonstrate(rows,run) {
  const original=run.events.find(e=>e.event==='draft').drafts;
  const revised=run.events.find(e=>e.event==='scripted-return').drafts;
  let branch='normal',i=0,timer=null;
  const focus=window.matchMedia('(prefers-reduced-motion: reduce)');
  const reasons=['查档期','同 A01','已拒绝','已完工','问片区','已预约'];
  const stop=()=>{clearInterval(timer);timer=null;id('play').textContent='连续播放'};
  function paint(){
    const timeline=paths[branch], cur=timeline[i], end=i===timeline.length-1;
    id('records').innerHTML=rows.map((r,k)=>'<li class="'+(i&&[0,4].includes(k)?'live':'')+'"><b>'+r.id+'</b><span>'+esc(r.text)+'</span><small>'+(i?reasons[k]:'待判')+'</small></li>').join('');
    document.querySelector('.track-steps').innerHTML=timeline.map(([title],k)=>'<li class="'+(i>=k?'done':'')+'" '+(i===k?'aria-current="step"':'')+'>'+title+'</li>').join('');
    const drafts=cur[3]===2?revised:original;
    id('frame').innerHTML='<h3>'+cur[1]+'</h3><p>'+cur[2]+'</p>'+(cur[3]?Object.entries(drafts).map(([k,v])=>'<p class="draft"><b>'+k+' · v'+(k==='A05'?cur[3]:1)+'</b> '+esc(v)+'</p>').join(''):'');
    id('back').disabled=i===0;
    id('next').textContent=end?'重新演练':'下一步';
    id('play').hidden=focus.matches;
    if(end)stop();
  }
  all('[data-route]').forEach(b=>b.onclick=()=>{stop();activate(b);branch=b.dataset.route;i=0;paint()});
  id('back').onclick=()=>{stop();i=Math.max(i-1,0);paint()};
  id('next').onclick=()=>{stop();i=(i+1)%paths[branch].length;paint()};
  id('play').onclick=()=>{
    if(timer){stop();return}
    if(i===paths[branch].length-1){i=0;paint()}
    id('play').textContent='暂停播放';
    timer=setInterval(()=>{i++;paint()},3600);
  };
  focus.addEventListener('change',()=>{stop();paint()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  paint();
}
function projects(flows){
  const dlg=id('project');
  dlg.querySelector('button').onclick=()=>dlg.close();
  dlg.onclose=()=>{document.body.style.overflow=''};
  function detail(item){
    const version=item.sha.slice(0,9);
    id('project-body').innerHTML='<p>'+esc(item.status)+'</p><h2 id="project-name">'+esc(item.name)+'</h2>'+
      link('https://github.com/'+item.repo+'/tree/'+item.sha,item.repo+' @ '+version)+' · '+esc(item.license)+
      '<ol class="flow">'+item.steps.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol><small>中文机制示意 · 本题建议路径</small>'+
      [['工作方式','mechanism'],['值得移植','borrow'],['客户端','client'],['模型位置','inference'],['模型选择','routing'],['交接','handoff'],['数据与产物','storage'],['出错后','recovery']].map(([title,key])=>'<p class="definition"><b>'+title+'</b>'+esc(item[key])+'</p>').join('')+
      '<h3>试跑任务</h3><p id="task">'+esc(item.command)+'</p><button class="text-link" data-copy="task">复制试跑指令</button>'+
      '<h3>界面与原始资料</h3><p>'+esc(item.screenshotEntry)+'</p><p>'+link(item.screenshotSource,'查看原图出处')+'　'+link(item.screenshot,'打开原图')+'</p><p class="note">项目或配套资料的画面，不是本机运行截图。外部站点可能更新。</p><p class="proofs">'+item.evidence.map((url,k)=>link(url,'材料 '+(k+1))).join('')+'</p>';
    dlg.showModal();dlg.scrollTop=0;document.body.style.overflow='hidden';
  }
  function draw(){
    const q=id('find').value.trim().toLowerCase();
    const visible=flows.map((f,j)=>[f,j]).filter(([f])=>[f.name,f.repo,f.mechanism,f.borrow,f.handoff,f.routing,f.recovery].join(' ').toLowerCase().includes(q));
    id('rankings').innerHTML=visible.length?'<div class="table-scroll"><table class="study-table"><thead><tr><th>排名与项目</th><th>总分</th><th>业务</th><th>协同</th><th>恢复</th><th>维护</th><th>验证状态</th></tr></thead><tbody>'+
      visible.map(([f,j])=>'<tr><td><button data-detail="'+j+'">'+(j+1)+'　'+esc(f.name)+'</button></td><td><b>'+f.scores.reduce((a,b)=>a+b)+'</b></td>'+f.scores.map(v=>'<td>'+v+'</td>').join('')+'<td>'+esc(f.status)+'</td></tr>').join('')+'</tbody></table></div>':'<p>没有匹配的项目。<button class="text-link" id="restore">显示全部</button></p>';
    if(id('restore'))id('restore').onclick=()=>{id('find').value='';draw();id('find').focus()};
    all('[data-detail]').forEach(b=>b.onclick=()=>detail(flows[Number(b.dataset.detail)]));
  }
  id('find').oninput=draw;draw();
}
async function workbench(){
  const names=['baseline','langgraph','agno','pydantic'];
  const [rows,flows,...runs]=await Promise.all(['lab/sample.json','research/flows.json',...names.map(n=>'lab/runs/'+n+'.json')].map(source));
  demonstrate(rows,runs[1]);projects(flows);
  const labels=['单模型基线','LangGraph 1.3.3','Agno 3.3.3','Pydantic AI 2.81.0'];
  id('trials').innerHTML=runs.map((r,j)=>'<tr><td><a href="./lab/runs/'+names[j]+'.json">'+labels[j]+'</a></td><td>'+r.events[0].correct+'/6</td><td>'+(j?'6/6':'未加规则')+'</td><td>'+r.events.at(-1).elapsed.toFixed(2)+' 秒</td><td>'+['漏判 A05，停止','图内存检查点与日志','脚本读回分类文件','脚本读回分类文件'][j]+'</td></tr>').join('');
}
async function guide(){
  const g=await source('research/guide.json');
  id('expert').innerHTML=g.expert.map(x=>'<section><h2>'+esc(x.title)+'</h2><p>'+esc(x.text)+'</p></section>').join('');
  id('rewrite').textContent=g.brief;
  id('viewpoints').innerHTML=g.roles.map((r,j)=>'<button data-role="'+j+'" aria-pressed="false">'+esc(r.band)+'</button>').join('');
  all('[data-role]').forEach(b=>b.onclick=()=>{
    activate(b);const r=g.roles[b.dataset.role];
    id('decision').innerHTML='<h3>'+esc(r.title)+'</h3>'+[['交给 AI',r.ai],['人来决定',r.human],['留下什么',r.output]].map(([key,text])=>'<p class="definition"><b>'+key+'</b>'+esc(text)+'</p>').join('');
  });
  all('[data-role]')[0].click();
  id('questions-list').innerHTML=g.questions.map(x=>'<details class="reading"><summary>'+esc(x.title)+'</summary><p>'+esc(x.text)+'</p></details>').join('');
  id('action').textContent=g.action;
  const chosen=new Map();
  function summary(){
    id('counts').textContent='已选 '+chosen.size+' 条行动';
    id('export-review').disabled=!chosen.size;
  }
  function render(list){
    id('checks').innerHTML=g[list].map((x,j)=>'<label><input type="checkbox" data-check="'+j+'" '+(chosen.has(x.title)?'checked':'')+'><span><b>'+esc(x.title)+'</b>'+esc(x.signal||x.check)+'</span><span>'+esc(x.action)+'</span></label>').join('');
    all('[data-check]').forEach(box=>box.onchange=()=>{const r=g[list][box.dataset.check];if(box.checked)chosen.set(r.title,r);else chosen.delete(r.title);summary()});
    summary();
  }
  all('[data-list]').forEach(b=>b.onclick=()=>{activate(b);render(b.dataset.list)});
  render('risks');
  id('export-review').onclick=()=>{
    const a=document.createElement('a');
    a.download='实益-待办.md';a.href=URL.createObjectURL(new Blob([[...chosen.values()].map(x=>'- [ ] '+x.title+'　'+x.action).join('\n')],{type:'text/markdown;charset=utf-8'}));
    a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);
  };
  id('cites').innerHTML=g.sources.map(r=>'<p>'+link(r.url,r.title)+'<br>'+esc(r.text)+'</p>').join('');
}
(id('demo')?workbench():guide()).then(()=>{
  const target=id(location.hash.slice(1));
  if(target) target.scrollIntoView({behavior:'instant'});
}).catch(()=>{id('main').insertAdjacentHTML('afterbegin','<p role="alert" class="wrap">资料加载失败，请检查网络并刷新。离线预览请从本机 HTTP 服务打开。</p>')});
