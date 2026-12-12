(() => {
  'use strict';
  const D = window.ATLAS_DATA;
  const M = window.AtlasMath;
  if (!D || !M) {
    document.getElementById('opportunity-grid').innerHTML = '<div class="empty-state"><h3>内容未能载入</h3><p>请刷新页面，或检查 data.js 与 math.js 是否上传完整。</p></div>';
    return;
  }
  const $ = id => document.getElementById(id);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const safeUrl = url => {try {const u = new URL(url); return ['https:','http:'].includes(u.protocol) ? esc(u.href) : '#';} catch {return '#';}};
  const external = (url,label) => `<a href="${safeUrl(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} <span aria-hidden="true">↗</span></a>`;
  const audienceNames = {local:'本地门店',business:'小微企业',individual:'个人'};
  const colors = {blue:['#e9eff7','#4c759a'],green:['#e9f0ec','#5c7f6c'],purple:['#eeeaf4','#827097'],peach:['#f5eeea','#a48775']};
  const icons = {
    store:'<path d="M12 27h40v29H12zM8 27l5-13h38l5 13M8 27c0 7 9 7 9 0 0 7 10 7 10 0 0 7 10 7 10 0 0 7 10 7 10 0 0 7 9 7 9 0M19 56V38h13v18M40 38h8v9h-8"/>',
    calendar:'<rect x="11" y="15" width="42" height="42" rx="6"/><path d="M11 28h42M22 9v13M42 9v13m-20 19 7 7 14-14"/>',
    meal:'<path d="M8 43h48M13 43c0-24 38-24 38 0M29 21h6M10 52h44M32 15v6"/>',
    receipt:'<path d="M17 8h30v49l-5-4-5 4-5-4-5 4-5-4-5 4zM24 21h16M24 30h16M24 39h9"/>',
    factory:'<path d="M8 54V29l15-9v9l15-9v34M38 54V30h18v24M44 30V10h8v20M14 40h5m8 0h5m-18 8h5m8 0h5m17-8h4m-4 8h4M5 54h54"/>',
    blueprint:'<path d="m9 31 23-20 23 20M15 26v29h34V26M26 55V37h12v18M7 60h50M22 26h5m10 0h5"/>',
    boxes:'<path d="m9 31 12-7 12 7v15l-12 7-12-7zm24 0 12-7 12 7v15l-12 7-12-7M21 24V9l12-7 12 7v15M9 31l12 7 12-7m0 0 12 7 12-7M21 38v15m24-15v15M21 9l12 7 12-7M33 16v15"/>',
    design:'<rect x="9" y="10" width="46" height="44" rx="4"/><path d="M9 21h46M20 14h1m5 0h1m-9 29 10-10 8 7 8-11 6 14zM19 59h26"/>',
    person:'<circle cx="32" cy="20" r="11"/><path d="M12 55v-7c0-18 40-18 40 0v7M25 43l7 7 7-7"/>',
    laptop:'<rect x="12" y="11" width="40" height="32" rx="3"/><path d="M12 43 6 53h52l-6-10M24 53h16M27 22l-6 5 6 5m10-10 6 5-6 5"/>',
    table:'<rect x="10" y="11" width="44" height="43" rx="3"/><path d="M10 23h44M10 34h44M10 44h44M24 23v31M40 23v31"/>',
    camera:'<path d="M10 20h12l5-7h12l5 7h10v33H10z"/><circle cx="32" cy="36" r="10"/><path d="M45 26h3"/>',
    briefcase:'<rect x="8" y="21" width="48" height="33" rx="4"/><path d="M23 21v-9h18v9M8 33c13 9 35 9 48 0M28 34h8v9h-8"/>'
  };
  const icon = name => `<svg class="large-icon" viewBox="0 0 64 64" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">${icons[name] || icons.store}</svg>`;
  const state = {audience:'all',query:'',expanded:false,tool:'all',source:'all',compare:[],calcMode:'service'};
  const audiencesContext = {
    all:'先看真实客户、剩余产能与可修复的损失。城市等级本身不代表需求。',
    local:'优先看已有咨询或老客的门店，先核实服务质量与剩余产能。',
    business:'从一个产品线、一段流程切入，核对规格、审批、交付与成本。',
    individual:'以真实技能和实际买方为起点，完整核算收入、成本与工时。'
  };
  const getOpportunity = id => D.opportunities.find(o => o.id === id);
  const getProject = id => D.projects.featured.find(p => p.id === id);
  function notify(message) {
    $('toast').textContent = message; $('toast').hidden = false;
    clearTimeout(notify.timer); notify.timer = setTimeout(() => {$('toast').hidden = true;},3200);
  }
  function renderOpportunities() {
    const q = state.query.trim().toLocaleLowerCase();
    const list = D.opportunities.filter(o => (state.audience === 'all' || o.audience === state.audience) && (!q || [o.title,o.industry,o.summary,o.payer,o.environment,...o.deliverables].join(' ').toLocaleLowerCase().includes(q)));
    const previewIds = ['home-service','repeat-visits','quote-followup','creative-studio','skilled-person','digital-freelance'];
    const visible = state.expanded || state.audience !== 'all' || q ? list : previewIds.map(id=>list.find(o=>o.id===id)).filter(Boolean);
    $('opportunity-count').textContent = `${list.length} 个方向`;
    $('audience-context').textContent = audiencesContext[state.audience];
    $('opportunity-empty').hidden = list.length !== 0;
    $('show-all-opportunities').hidden = state.audience !== 'all' || Boolean(q) || list.length <= 6;
    $('show-all-opportunities').textContent = state.expanded ? '收起部分方向' : `查看全部 ${list.length} 个方向`;
    $('opportunity-grid').innerHTML = visible.map(o => {
      const c = colors[o.color] || colors.blue;
      return `<article class="opportunity-card"><div class="card-art" style="--art-bg:${c[0]};--art-ink:${c[1]}"><span class="card-tag">${esc(audienceNames[o.audience])} · ${esc(o.priority)}</span>${icon(o.icon)}</div><div class="card-content"><h3>${esc(o.title)}</h3><p class="card-description">${esc(o.summary)}</p><p class="card-meta"><b>适合</b> ${esc(o.industry)}</p><div class="card-actions"><button class="text-link" data-open-opportunity="${o.id}" aria-label="了解${esc(o.industry)}方向">了解这个方向 <span aria-hidden="true">›</span></button><label class="compare-toggle"><input type="checkbox" data-compare="${o.id}" ${state.compare.includes(o.id)?'checked':''} aria-label="将${esc(o.industry)}加入对比">加入对比</label></div></div></article>`;
    }).join('');
    document.querySelectorAll('[data-open-opportunity]').forEach(b => b.addEventListener('click',() => openOpportunity(b.dataset.openOpportunity)));
    document.querySelectorAll('[data-compare]').forEach(c => c.addEventListener('change',() => toggleCompare(c)));
  }
  function toggleCompare(input) {
    const id = input.dataset.compare;
    if (input.checked && !state.compare.includes(id)) {
      if (state.compare.length >= 3) {input.checked = false; notify('一次最多比较 3 个方向，请先移除一个。'); return;}
      state.compare.push(id);
    } else state.compare = state.compare.filter(i => i !== id);
    $('compare-bar').hidden = state.compare.length === 0;
    $('compare-count').textContent = `已选 ${state.compare.length} 个方向`;
  }
  function openDialog(id) {
    const d = $(id); if (d.open) d.close(); d.showModal(); document.body.style.overflow='hidden';
  }
  function openOpportunity(id) {
    const o = getOpportunity(id); if (!o) return;
    const projects = o.projects.map(getProject).filter(Boolean);
    const sources = o.sources.map(id => D.sources.find(s => s.id === id)).filter(Boolean);
    $('detail-content').innerHTML = `<div class="dialog-inner"><span class="dialog-tag">${esc(audienceNames[o.audience])} · ${esc(o.industry)}</span><h2 id="detail-title">${esc(o.title)}</h2><p class="dialog-lead">${esc(o.summary)}</p><div class="dialog-two-column"><section class="dialog-section"><h3>谁付款</h3><p>${esc(o.payer)}</p></section><section class="dialog-section"><h3>价值从哪里来</h3><p>${esc(o.mechanism)}</p></section></div><section class="dialog-section"><h3>具体交付</h3><ul>${o.deliverables.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></section><section class="dialog-section"><h3>从这些原始材料开始</h3><ul>${o.originals.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><p style="margin-top:12px">${esc(o.firstStep)}</p></section><div class="dialog-two-column"><section class="dialog-section"><h3>怎样收费</h3><p>${esc(o.pricing)}</p></section><section class="dialog-section"><h3>拿什么验收</h3><p>${esc(o.metric)}</p></section></div><div class="dialog-callout"><b>什么情况下暂缓</b><br>${esc(o.stop)}</div><section class="dialog-section"><h3>先比较替代方案</h3><p>${esc(o.alternative)}</p></section><section class="dialog-section"><h3>可研究的工具</h3>${projects.length?`<div class="source-links">${projects.map(p=>external(p.url,p.name)).join('')}</div><p style="font-size:12px;margin-top:10px">仅作技术候选；许可、费用和国内渠道接入须另核。项目未安装或接入。</p>`:'<p>先核实岗位与实际工作，不需要预先安装商业软件。</p>'}</section><section class="dialog-section"><h3>相关一手参照</h3><div class="source-links">${sources.map(s=>external(s.url,`${s.organization}：${s.title}`)).join('')}</div></section><div class="dialog-actions"><button class="button primary" id="detail-plan">用这个方向建立计划</button><button class="text-link" id="detail-calc">算一笔账</button></div><p class="dialog-unknown">当前为待验证建议：当地购买意愿、成本、交易与增量收益均未核实。</p></div>`;
    $('detail-plan').addEventListener('click',()=>{$('detail-dialog').close();selectPlan(id);});
    $('detail-calc').addEventListener('click',()=>{$('detail-dialog').close();location.hash='calculator';});
    openDialog('detail-dialog');
  }
  function openCompare() {
    const list = state.compare.map(getOpportunity).filter(Boolean);
    const fields = [['适合谁','industry'],['实际付款方','payer'],['增加价值的机制','mechanism'],['交付内容','deliverables'],['关键原件','originals'],['收费方式','pricing'],['验收指标','metric'],['暂缓条件','stop']];
    $('compare-content').innerHTML = `<p class="dialog-lead">按可接近的客户、真实问题和可交付能力比较，不按城市标签或工具热度排序。</p><div class="table-scroll"><table class="comparison-table"><thead><tr><th scope="col">比较项目</th>${list.map(o=>`<th scope="col">${esc(o.industry)}</th>`).join('')}</tr></thead><tbody>${fields.map(([title,key])=>`<tr><td>${title}</td>${list.map(o=>`<td>${Array.isArray(o[key])?o[key].map(esc).join('<br>'):esc(o[key])}</td>`).join('')}</tr>`).join('')}<tr><td>下一步</td>${list.map(o=>`<td><button class="text-link" data-plan-from-compare="${o.id}">建立试单计划</button></td>`).join('')}</tr></tbody></table></div><p class="note">并排比较帮助缩小调查范围，不构成已经验证的推荐排序。</p>`;
    document.querySelectorAll('[data-plan-from-compare]').forEach(b=>b.addEventListener('click',()=>{$('compare-dialog').close();selectPlan(b.dataset.planFromCompare);}));
    openDialog('compare-dialog');
  }
  const toolCategory = p => ['n8n','activepieces','dify'].includes(p.id)?'automation':p.id==='chatwoot'?'support':'crm';
  function renderProjects() {
    const list = D.projects.featured.filter(p=>state.tool==='all'||toolCategory(p)===state.tool);
    $('tool-count').textContent=`${list.length} 个项目`;
    $('project-grid').innerHTML=list.map((p,i)=>`<article class="project-card"><div class="project-top"><div class="project-logo" aria-hidden="true" style="background:${['#e9eff8','#f0edf7','#eaf0ed','#f4eee9'][i%4]}">${esc(p.name.slice(0,1))}</div><div><h3>${esc(p.name)}${p.pool==='supplementary'?'<span class="supplement">补充候选</span>':''}</h3><span class="project-repo">${esc(p.repo)}</span></div></div><p>${esc(p.summary)}</p><div class="project-bottom"><span class="project-license">${esc(p.license.split('；')[0].slice(0,35))}</span><button class="text-link" data-project="${p.id}" aria-label="查看${esc(p.name)}适用与局限">适用与局限 <span aria-hidden="true">›</span></button></div></article>`).join('');
    document.querySelectorAll('[data-project]').forEach(b=>b.addEventListener('click',()=>openProject(b.dataset.project)));
  }
  function openProject(id) {
    const p=getProject(id); if(!p)return;
    $('detail-content').innerHTML=`<div class="dialog-inner"><span class="dialog-tag">GitHub项目 · ${p.pool==='top20'?`本轮原榜第 ${p.rank} 位`:'按任务补充的候选'}</span><h2 id="detail-title">${esc(p.name)}</h2><p class="dialog-lead">${esc(p.summary)}</p><div class="tool-steps">${p.covers.map(x=>`<span>${esc(x)}</span>`).join('')}</div><section class="dialog-section"><h3>适用对象</h3><p>${p.category.map(x=>esc(audienceNames[x])).join('、')}</p></section><section class="dialog-section"><h3>许可与成本边界</h3><p>${esc(p.license)}</p><p style="margin-top:10px">${esc(p.limitation)}</p></section><section class="dialog-section"><h3>核查到哪一步</h3><p>${esc(p.verification)}</p><p style="font-size:12px;margin-top:10px">${esc(p.checkedAt)} Star快照：${Number(p.stars).toLocaleString('zh-CN')}。关注度不等于质量或收益。</p></section><section class="dialog-section"><h3>回到原件</h3><div class="source-links">${p.sourceUrls.map((u,i)=>external(u,i===0?'项目仓库':i===1?'功能与部署说明':'许可证原文')).join('')}</div></section><div class="dialog-callout">先跑通业务与人工基线，再决定是否采用。国内微信、美团、抖音等渠道未验证接通。</div></div>`;
    openDialog('detail-dialog');
  }
  function renderRanking() {
    const m=D.projects.metadata;
    $('ranking-method').textContent=`查询：${m.query}。日期：${m.date}（Asia/Shanghai）；Star降序，匹配 ${Number(m.totalCount).toLocaleString('zh-CN')} 项，读取前20；incomplete_results=${m.incompleteResults}。范围为客户关系与业务跟进工具，不是全球创业或职业榜。`;
    $('ranking-link').href=m.rankingUrl;
    $('top20-body').innerHTML=D.projects.top20.map(p=>`<tr><td>${p.rank}</td><td>${external(p.url,p.repo)}</td><td>${Number(p.stars).toLocaleString('zh-CN')}</td><td>${esc(p.license||'未识别')}</td><td>${esc(p.useCase)}<br><small>${esc(p.limitation)}</small></td></tr>`).join('');
  }
  const sourceGroup=s=>['vendor','policy'].includes(s.type)?'practice':s.type;
  const sourceNames={method:'方法原件',research:'实证研究',vendor:'厂商功能',policy:'网络机制'};
  function renderSources() {
    const list=D.sources.filter(s=>state.source==='all'||sourceGroup(s)===state.source);
    $('source-count').textContent=`${list.length} 项原件`;
    $('source-list').innerHTML=list.map(s=>`<details class="source-row"><summary><span class="source-region">${esc(s.region)}</span><span class="source-name">${esc(s.title)}<span class="source-org">${esc(s.organization)}</span></span><span class="source-type">${esc(sourceNames[s.type]||s.tag)}</span><span class="plus" aria-hidden="true">+</span></summary><div class="source-content"><div><h4>原件说了什么</h4><p>${esc(s.summary)}</p></div><div><h4>可以借鉴的做法</h4><p>${esc(s.transfer)}</p></div><div style="grid-column:1/-1"><h4>不能直接外推的部分</h4><p>${esc(s.limitation)}</p></div><div class="source-original">${external(s.url,'查看一手原件')}<small>发布：${esc(s.date)} · 访问：${esc(s.accessed)}</small></div></div></details>`).join('');
  }
  const money=n=>'¥'+new Intl.NumberFormat('zh-CN',{maximumFractionDigits:2}).format(Math.abs(n)<.000001?0:n);
  const number=n=>new Intl.NumberFormat('zh-CN',{maximumFractionDigits:2}).format(n);
  let lastCalc=null;
  function readForm(form) {
    const inputs=[...form.querySelectorAll('input')];
    for(const i of inputs){if(i.value.trim()===''||!i.validity.valid)throw new RangeError('请完整填写范围内的非负数；订单为整数，个人工时须大于 0。');}
    return inputs;
  }
  function updateCalc() {
    try{
      $('calc-error').hidden=true;
      if(state.calcMode==='service'){
        const inputs=readForm($('service-form'));const v=Object.fromEntries(inputs.map(i=>[i.name,Number(i.value)]));const r=M.service(v);
        $('result-label-one').textContent='客户增量经营收益';$('result-label-two').textContent='你的收益，计入劳动成本后';
        $('result-one').textContent=money(r.customer);$('result-two').textContent=money(r.provider);
        $('result-one').classList.toggle('negative',r.customer<0);$('result-two').classList.toggle('negative',r.provider<0);
        $('result-note-one').textContent='扣除营销、服务费及其他新增成本后。';$('result-note-two').textContent='尚未扣税费与未列入的固定开支。';
        $('break-label').textContent='覆盖客户投入所需增量订单';$('break-value').textContent=r.breakEven===null?'无法靠增单回本':`${r.breakEven} 笔`;
        $('calc-verdict').textContent=r.customer>0&&r.provider>0?'按这些假设，双方均有正收益。实际决策还需核实订单归因、完整成本与业务周期。':r.customer<0?'按这些假设，客户尚未覆盖新增投入。先调整范围、成本或方案，再考虑扩大。':r.provider<0?'按这些假设，你的交付成本高于收费。需要重新核对工作量和服务范围。':'当前输入存在一方收益为零；继续核实成本与风险余量。';
        $('formula-content').textContent=`客户收益＝新增完工订单×每单贡献毛利＋已实现节省－营销－服务费－其他新增成本与损失。\n你的收益＝服务费－现金成本－工时×劳动计价。\n贡献毛利须先扣随订单变化的材料、人工、平台费用与折扣；税费及未列成本另计。获客、沟通和返工均计入工时。\n盈亏平衡笔数按当前同等贡献取整；毛利为0且尚有未覆盖投入时无法靠增单回本。`;
        lastCalc={mode:'service',input:v,result:r};
      }else{
        readForm($('personal-form'));const v={revenue:Number($('personal-revenue').value),cost:Number($('personal-cost').value),hours:Number($('personal-hours').value),target:Number($('personal-target').value)};const r=M.personal(v);
        $('result-label-one').textContent='个人接单净收入';$('result-label-two').textContent='按全部投入时间计算的时薪';
        $('result-one').textContent=money(r.income);$('result-two').textContent=money(r.hourly)+' / 时';
        $('result-one').classList.toggle('negative',r.income<0);$('result-two').classList.toggle('negative',r.hourly<0);
        $('result-note-one').textContent='已履约实收减所填成本；未列税费等另计。';$('result-note-two').textContent='找客户、沟通、交通和返工都要计时。';
        $('break-label').textContent='扣除目标劳动计价后的余量';$('break-value').textContent=money(r.economic);
        $('calc-verdict').textContent=r.economic>0?'按这些假设，收入覆盖所填成本与目标劳动计价。仍需核实持续获客和重复交付。':r.economic<0?'当前时薪低于目标劳动计价。检查获客、交通、修改和返工是否消耗过多时间。':'按当前输入，恰好达到目标劳动计价。留意尚未列入的开支。';
        $('formula-content').textContent='净收入＝已履约实收－全部所填成本。\n实际时薪＝净收入÷全部工时。\n相对目标劳动计价的余量＝净收入－全部工时×目标劳动计价。\n这是经营比较口径，不是法定会计净利润或收入预测。';
        lastCalc={mode:'personal',input:v,result:r};
      }
    }catch(e){$('calc-error').textContent=e.message;$('calc-error').hidden=false;$('result-one').textContent='—';$('result-two').textContent='—';$('break-value').textContent='—';$('calc-verdict').textContent='修正输入后会重新计算。';lastCalc=null;}
  }
  function setCalcMode(mode){state.calcMode=mode;document.querySelectorAll('[data-calc-mode]').forEach(b=>{const selected=b.dataset.calcMode===mode;b.classList.toggle('active',selected);b.setAttribute('aria-pressed',selected);});$('service-form').hidden=mode!=='service';$('personal-form').hidden=mode!=='personal';updateCalc();}
  function download(filename,text,type='text/plain;charset=utf-8'){
    const blob=new Blob([text],{type});const u=URL.createObjectURL(blob);const a=document.createElement('a');a.href=u;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1500);
  }
  function exportCalc(){
    updateCalc();if(!lastCalc){notify('先修正测算输入，再导出。');return;}
    const labels={orders:'新增完工订单_笔',margin:'每单贡献毛利_元',savings:'已实现节省_元',marketing:'新增营销支出_元',fee:'服务费_元',losses:'其他新增成本损失_元',cash:'服务方现金成本_元',hours:'全部工时_小时',hourly:'劳动计价_元每小时',customer:'客户增量经营收益_元',provider:'服务方扣劳动后收益_元',breakEven:'盈亏平衡增量订单_笔',customerCost:'客户新增成本合计_元',contribution:'订单贡献合计_元',revenue:'已履约实收_元',cost:'全部所填成本_元',target:'目标劳动计价_元每小时',income:'个人净收入_元',economic:'扣目标劳动后的余量_元'};
    const rows=[['类型','项目','数值'],['说明','状态','假设演算_不是实际收益或预测'],['说明','模式',lastCalc.mode==='service'?'经营服务':'个人接单']];
    for(const [k,v]of Object.entries(lastCalc.input))rows.push(['输入',labels[k]||k,v]);
    for(const [k,v]of Object.entries(lastCalc.result))rows.push(['结果',lastCalc.mode==='personal'&&k==='hourly'?'实际时薪_元每小时':labels[k]||k,v===null?'无法靠增单回本':v]);
    const csv=rows.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\r\n');download('实益_假设收益测算.csv','\ufeff'+csv,'text/csv;charset=utf-8');notify('测算已导出，保留了输入与计算结果。');
  }
  const storageKey='local-value-atlas-plan-v1';
  function describePlan(){const o=getOpportunity($('plan-opportunity').value);$('plan-description').textContent=o?o.firstStep:'';}
  function readiness(){const checks=[...document.querySelectorAll('.readiness input:checked')];const n=checks.length;$('readiness-status').textContent=`准备项 ${n} / 4 · ${n===4?'可进入试单设计；购买与收益仍需真实验证。':'先补齐条件，再进入试单。'}`;}
  function selectPlan(id){if(getOpportunity(id)){$('plan-opportunity').value=id;describePlan();$('plan-feedback').textContent='已带入所选方向。填写本次试单条件后保存。';location.hash='plan';}}
  function getPlan(){return{version:1,id:$('plan-opportunity').value,city:$('plan-city').value.trim(),period:$('plan-period').value.trim(),readiness:[...document.querySelectorAll('.readiness input:checked')].map(c=>c.value),updated:new Date().toISOString()};}
  function restorePlan(){try{const raw=localStorage.getItem(storageKey);if(!raw)return;const p=JSON.parse(raw);if(p.version!==1||!getOpportunity(p.id))return;$('plan-opportunity').value=p.id;$('plan-city').value=typeof p.city==='string'?p.city.slice(0,80):'';$('plan-period').value=typeof p.period==='string'?p.period.slice(0,80):'';document.querySelectorAll('.readiness input').forEach(c=>c.checked=Array.isArray(p.readiness)&&p.readiness.includes(c.value));$('plan-feedback').textContent='已恢复此浏览器保存的计划。';}catch{$('plan-feedback').textContent='本机记录不可读取，可重新填写并下载。';}}
  function savePlan(){try{localStorage.setItem(storageKey,JSON.stringify(getPlan()));$('plan-feedback').textContent='已保存到当前浏览器。刷新后可继续；不会上传。';}catch{$('plan-feedback').textContent='浏览器未允许本机保存，请下载清单留存。';}}
  function downloadPlan(){
    const p=getPlan(),o=getOpportunity(p.id);const mark=k=>p.readiness.includes(k)?'x':' ';const sources=o.sources.map(id=>D.sources.find(s=>s.id===id)).filter(Boolean);const projects=o.projects.map(getProject).filter(Boolean);
    const text=`# 实益｜${o.industry}试单清单\n\n状态：待验证方案。没有开展客户访谈、交易、业务接入或收益验证。\n研究快照：${D.updated}\n目标城市/商圈：${p.city.replace(/[\r\n]/g,' ')||'待填写'}\n观察周期：${p.period.replace(/[\r\n]/g,' ')||'按完整询单到履约周期确定'}\n\n## 本次假设\n\n服务对象：${audienceNames[o.audience]}\n付款方：${o.payer}\n价值机制：${o.mechanism}\n首要访谈：${o.firstStep}\n\n## 需要原件\n\n${o.originals.map(x=>'- '+x).join('\n')}\n\n## 交付范围\n\n${o.deliverables.map(x=>'- '+x).join('\n')}\n费用约定：${o.pricing}\n\n## 开始条件\n\n- [${mark('records')}] 取得授权范围内的原始业务记录\n- [${mark('cost')}] 可核对订单、成本和全部工时\n- [${mark('owner')}] 明确付款决策人与交付负责人\n- [${mark('scope')}] 约定范围、费用和停止条件\n\n## 试验前写清楚\n\n- 主要验收指标：${o.metric}\n- 最低值得做的改善：待结合基线和全部成本填写\n- 样本与期限依据：业务周期、指标波动、决策需要与可承受损失；少量探索不作普遍结论\n- 比较现状、人工改善与AI辅助：${o.alternative}\n- 对照方法及适用假设：待根据现场条件选择，无法合理比较则只报告观察结果\n- 同期价格、季节、人员、促销与产能变化：逐项记录\n- 停止或调整条件：${o.stop}\n\n## 两笔账\n\n客户增量经营收益＝可归因新增完工订单贡献毛利＋实际节省－全部新增营销、实施、维护、退款和其他成本。\n服务方收益＝实收服务费－现金成本－全部工时对应的劳动成本。\n个人接单同时看扣成本收入÷全部工时。税费及未列固定成本另计。\n\n## 到期复盘\n\n- [ ] 原始记录、结算、成本和工时能相互核对\n- [ ] 接受、拒绝、退款、退出与错误均有记录\n- [ ] 已区分省时、现金流与增量收益\n- [ ] 能由未参与交付者按相同公式复算\n- [ ] 购买、获利和可复制性分开判断\n- [ ] 给出继续、调整或停止结论及反证\n\n## 一手参照\n\n${sources.map(s=>`- [${s.organization}：${s.title}](${s.url})\n  - 边界：${s.limitation}`).join('\n')}\n\n## 工具候选\n\n${projects.length?projects.map(t=>`- [${t.name}](${t.url})：${t.license}。${t.limitation}`).join('\n'):'先核实岗位和工作，不预先安装商业工具。'}\n\n本计划只包含你当前填写的条件和公开研究摘要，不代表实际业务已验证。\n`;
    download('实益_试单清单.md',text,'text/markdown;charset=utf-8');$('plan-feedback').textContent='已生成本地试单清单，包含取证、计算和停止条件。';
  }
  function init(){
    $('opportunity-total').textContent=D.opportunities.length;$('source-total').textContent=D.sources.length;
    document.querySelectorAll('[data-audience]').forEach(b=>b.addEventListener('click',()=>{state.audience=b.dataset.audience;state.expanded=false;document.querySelectorAll('[data-audience]').forEach(x=>{const yes=x===b;x.classList.toggle('active',yes);x.setAttribute('aria-pressed',yes);});renderOpportunities();}));
    $('opportunity-search').addEventListener('input',e=>{state.query=e.target.value;renderOpportunities();});
    $('reset-search').addEventListener('click',()=>{state.audience='all';state.query='';state.expanded=false;$('opportunity-search').value='';document.querySelector('[data-audience="all"]').click();});
    $('show-all-opportunities').addEventListener('click',()=>{state.expanded=!state.expanded;renderOpportunities();});
    $('open-compare').addEventListener('click',openCompare);$('clear-compare').addEventListener('click',()=>{state.compare=[];$('compare-bar').hidden=true;renderOpportunities();});
    document.querySelectorAll('[data-tool]').forEach(b=>b.addEventListener('click',()=>{state.tool=b.dataset.tool;document.querySelectorAll('[data-tool]').forEach(x=>{const yes=x===b;x.classList.toggle('active',yes);x.setAttribute('aria-pressed',yes);});renderProjects();}));
    document.querySelectorAll('[data-source]').forEach(b=>b.addEventListener('click',()=>{state.source=b.dataset.source;document.querySelectorAll('[data-source]').forEach(x=>{const yes=x===b;x.classList.toggle('active',yes);x.setAttribute('aria-pressed',yes);});renderSources();}));
    document.querySelectorAll('dialog').forEach(d=>{d.querySelector('.dialog-close').addEventListener('click',()=>d.close());d.addEventListener('close',()=>{if(!document.querySelector('dialog[open]'))document.body.style.overflow='';});d.addEventListener('click',e=>{const r=d.getBoundingClientRect();if(e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))d.close();});});
    document.querySelectorAll('[data-calc-mode]').forEach(b=>b.addEventListener('click',()=>setCalcMode(b.dataset.calcMode)));
    document.querySelectorAll('.calc-form input').forEach(i=>i.addEventListener('input',updateCalc));document.querySelectorAll('.calc-form').forEach(f=>f.addEventListener('submit',e=>e.preventDefault()));
    $('reset-calc').addEventListener('click',()=>{$('service-form').reset();$('personal-form').reset();updateCalc();notify('已恢复假设示例。');});$('export-calc').addEventListener('click',exportCalc);
    $('plan-opportunity').innerHTML=D.opportunities.map(o=>`<option value="${o.id}">${esc(o.industry)}</option>`).join('');$('plan-opportunity').addEventListener('change',describePlan);
    document.querySelectorAll('.readiness input').forEach(c=>c.addEventListener('change',readiness));$('save-plan').addEventListener('click',savePlan);$('download-plan').addEventListener('click',downloadPlan);
    $('clear-plan').addEventListener('click',()=>{try{localStorage.removeItem(storageKey);}catch{}$('plan-city').value='';$('plan-period').value='';document.querySelectorAll('.readiness input').forEach(c=>c.checked=false);$('plan-opportunity').selectedIndex=0;describePlan();readiness();$('plan-feedback').textContent='本机保存的计划已清除。';});
    $('download-research').addEventListener('click',()=>download('实益_研究索引_2026-12-13.json',JSON.stringify(D,null,2),'application/json;charset=utf-8'));
    $('menu-toggle').addEventListener('click',()=>{const open=$('menu-toggle').getAttribute('aria-expanded')!=='true';$('menu-toggle').setAttribute('aria-expanded',open);$('menu-toggle').setAttribute('aria-label',open?'关闭导航菜单':'打开导航菜单');$('mobile-nav').hidden=!open;});
    $('mobile-nav').querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{$('mobile-nav').hidden=true;$('menu-toggle').setAttribute('aria-expanded','false');$('menu-toggle').setAttribute('aria-label','打开导航菜单');}));
    renderOpportunities();renderProjects();renderRanking();renderSources();updateCalc();restorePlan();describePlan();readiness();
  }
  init();
})();
