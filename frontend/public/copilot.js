/* All drafts, uploads, previous results and check marks live only in this page. */
(() => {
  "use strict";
  const E=window.IPCopilotDemo;
  const $=s=>document.querySelector(s);
  const app=$("#app"), modal=$("#modal"), file=$("#file");
  const paths={
    help:'<circle cx="12" cy="12" r="9.25"/><path d="M9.3 9a2.8 2.8 0 0 1 5.52.6c0 2.1-2.82 2.5-2.82 4M12 17h.01"/>',
    arrow:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
    back:'<path d="M5 12h15m-9-6-6 6 6 6"/>',
    next:'<path d="m9 6 6 6-6 6"/>',
    prev:'<path d="m15 6-6 6 6 6"/>',
    enter:'<path d="M6 17 18 5M6 5h12v12"/>',
    image:'<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="9" cy="9" r="2"/><path d="m4 18 5-5 3 3 4.5-5 4.5 5"/>',
    cross:'<path d="m6 6 12 12M6 18 18 6"/>',
    tick:'<path d="m4.5 12 4.7 5L20 6.5"/>',
    edit:'<path d="M13 5H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8M18 3a2.2 2.2 0 0 1 3 3L11 16l-4 1 1-4Z"/>',
    doc:'<path d="M13.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8.5Zm0 0v6.5H20M8 13h8m-8 4h6"/>',
    shield:'<path d="m12 2 8.5 3v6c0 5-4 8.65-8.5 11-4.5-2.35-8.5-6-8.5-11V5Zm-4 9 2.7 2.7 5.6-5.3"/>',
    download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
    print:'<path d="M6 9V3h12v6M6 18H3V9h18v9h-3M6 14h12v7H6zm11-2h1"/>',
    plus:'<path d="M12 5v14M5 12h14"/>',
    lens:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
    review:'<circle cx="10" cy="7" r="4"/><path d="M3 21v-2a7 6 0 0 1 11-5M15 18l2 2 5-6"/>',
    warn:'<path d="M10.2 4a2.1 2.1 0 0 1 3.6 0l8 14a2 2 0 0 1-1.8 3H4a2 2 0 0 1-1.8-3zM12 9v4m0 4h.01"/>',
    lock:'<rect x="4" y="10" width="16" height="11" rx="3"/><path d="M7 10V7a5 5 0 0 1 10 0v3M12 14v3"/>',
    flash:'<path fill="currentColor" stroke="none" d="M10 1c1.7 7 2.6 9.3 10 11-7.4 1.8-8.3 3-10 11C8.6 15.6 7.3 13.5 0 12 7.3 10.1 8 8.5 10 1ZM20 0c.6 2.8 1.2 3.4 4 4-2.8.6-3.4 1.2-4 4-.6-2.8-1.2-3.4-4-4 2.8-.6 3.4-1.2 4-4Z"/>'
  };
  const icon=n=>`<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths[n]}</svg>`;
  const cat=`<svg class="avatar" aria-hidden="true"><use href="#cat"/></svg>`;
  document.querySelectorAll("[data-icon]").forEach(el=>el.replaceWith(document.createRange().createContextualFragment(icon(el.dataset.icon))));
  const esc=s=>String(s??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;");
  const btn=(action,body,style="",val="")=>`<button type="button" class="${style}" data-action="${action}" data-value="${esc(val)}">${body}</button>`;
  const link=(where,label)=>`<a href="${E.sources[where]}" rel="noopener noreferrer" target="_blank">${label} ${icon("enter")}</a>`;
  const time=at=>new Date(at).toLocaleString("zh-CN",{year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hour12:false});

  const examples=[
    ["小满茶事","现制茶饮店","我想注册一个叫「小满茶事」的商标，卖茶饮。"],
    ["山野来信","原创服装品牌","我想用「山野来信」做服装品牌，印在原创 T 恤的吊牌上。"],
    ["麦屿日记","手作烘焙坊","我卖手工面包，想在包装上印「麦屿日记」，只用中文。"]
  ];
  const levels={
    high:["高风险","建议暂停提交，先排查冲突","尽量在定招牌或印包装前排除主要冲突。"],
    medium:["中风险","调整用法后再评估","把需要进一步确认的项目单独列出来。"],
    low:["低风险","可以先准备材料","样本里未见明显冲突，仍需查官方记录。"]
  };
  const labels=["预判结论","风险与引证","改名方向","类别建议","材料清单","下一步"];
  const disclaimer="本报告为风险提示与信息整理，不构成法律意见，不承诺注册结果。";
  let draft, current, page=0, view="", picture=null, uploadToken=0, lastDraft="", toastID;
  let mode="mark", reusing=false;
  const reports=[], reviews=[];
  function toast(message) {
    const status=$("#status");
    clearTimeout(toastID);
    status.textContent=message;
    toastID=setTimeout(()=>status.textContent="",3600);
  }
  function show(viewName,html,top=true) {
    if(modal.open) modal.close();
    view=viewName;
    document.body.dataset.view=viewName;
    document.querySelectorAll("nav button").forEach(el=>{
      if(el.dataset.action===((view==="history"||view==="report")?"history":"home")) el.setAttribute("aria-current","page");
      else el.removeAttribute("aria-current");
    });
    app.innerHTML=html;
    if(top) {window.scrollTo(0,0);app.focus({preventScroll:true})}
  }
  function popup(title,body,wide=false){
    modal.className=wide?"wide":"";
    modal.innerHTML=`<div class="modal-head"><h2 id="modal-title">${title}</h2><button class="close" aria-label="关闭" data-action="close">${icon("cross")}</button></div>${body}`;
    if(!modal.open)modal.showModal();
    modal.scrollTop=0;
  }
  function imageToken(){
    return picture?`<span class="attached"><img src="${picture.url}" alt="已添加的图样">${esc(picture.summary)} ${btn("remove",icon("cross")+'<span class="sr">移除图样</span>')}</span>`:"";
  }
  function composer(placeholder,button="开始预判",compact=false) {
    return `<form id="composer" class="composer ${compact?"compact":""}">
      <textarea id="sentence" rows="2" maxlength="240" aria-label="${compact?'回复小助':'描述商标名称和业务'}" placeholder="${placeholder}"></textarea>
      <div id="attachment">${imageToken()}</div>
      <div class="composer-row">
        ${btn("attach",icon("image")+"添加图样","add-image")}
        <span class="key-tip">Enter 发送</span>
        <button type="submit" class="primary">${button} ${icon("arrow")}</button>
      </div>
      <div id="error" role="alert"></div>
    </form>`;
  }
  function clearImage(){
    uploadToken++;
    if(picture) URL.revokeObjectURL(picture.url);
    picture=null;file.value="";
  }
  function home(prefill=""){
    clearImage();draft=null;current=null;lastDraft=prefill;
    show("home",`<div class="landing">
      <section class="intro">
        <div class="welcome">
          <div class="hello">${icon("flash")} 你好，我是知产小助</div>
          <h1>这个名字，<span>值得注册<svg aria-hidden="true" viewBox="0 0 190 16" preserveAspectRatio="none"><path d="M3 11Q66 -2 180 5Q192 6 188 11Q104 7 39 14L43 11Q20 15 3 15Z" fill="#ffbf31"/></svg></span>吗？</h1>
          <p>告诉我商标名和你做的生意，看看风险在哪、该选哪一类。</p>
        </div>
        <img class="scene" src="shop-cat.png" alt="戴蓝帽的小助在茶饮店前用放大镜查看品牌吊牌">
      </section>
      ${composer("比如，我想注册一个叫「小满茶事」的商标，卖茶饮……")}
      <section class="examples">
        <div class="section-head">
          <h2>试试这些例子</h2>
          ${btn("sample",icon("doc")+"查看示例报告"+icon("next"),"link")}
        </div>
        <div class="samples">
          ${examples.map(([name,scene],i)=>btn("try",`<span aria-hidden="true" class="spot s${i}"></span><span class="sample-text"><strong>${name}</strong><small>${scene}</small></span>${icon("enter")}`,"sample",i)).join("")}
        </div>
      </section>
    </div>`);
    $("#sentence").value=prefill;
    if(prefill)$("#sentence").focus();
  }
  function fallBack(text) {
    if($("#error"))$("#error").textContent=text;
    else toast(text);
    $("#sentence")?.focus();
  }
  async function attach(f) {
    if(!f)return;
    const token=++uploadToken;
    if(!["image/png","image/jpeg","image/webp"].includes(f.type)||f.size>5*1024*1024){
      fallBack("请选一张 5 MB 以内的 PNG、JPG 或 WebP 图样。");return;
    }
    const url=URL.createObjectURL(f);
    try{
      const img=new Image();
      img.src=url;await img.decode();
      if(token!==uploadToken){URL.revokeObjectURL(url);return}
      const {naturalWidth:w,naturalHeight:h}=img;
      clearImage();
      picture={url,summary:(w/h>1.2?"横向":h/w>1.2?"纵向":"近方形")+"图样 · "+w+" × "+h};
      if(draft) {const rest=$("#sentence")?.value;if(!draft.hasImage)draft.beforeImage=draft.form;draft.form="含图形";draft.hasImage=true;dialogue();if(rest&&$("#sentence"))$("#sentence").value=rest}
      else $("#attachment").innerHTML=imageToken();
      if($("#error"))$("#error").textContent="";
      toast("已在本页预览。图案近似需人工复核。");
    } catch {URL.revokeObjectURL(url); if(token===uploadToken) fallBack("未能打开这张图，请换一张清晰的图样。")}
  }

  const forms=["纯文字","含英文或拼音","含图形"];
  const allCodes=Object.keys(E.scopes).map(Number);
  const scopeName=code=>`第 ${code} 类 · ${E.scopes[code][0]}`;
  function missing() {
    if(!draft.name)return "name";
    if(!draft.scene)return "scene";
    if(!draft.form)return "form";
    return "";
  }
  function question(what){
    if(what==="name")return ["你想查的商标叫什么？","只发完整名字就好，包含英文的话也写上。",[]];
    if(what==="scene"){
      const tea=/茶|饮料|咖啡|饮品/.test(draft.context+draft.name);
      return [tea?"这个名字，主要会用在哪里？":"顾客会在哪种商品或服务上看到它？",
        tea?"同一个品牌，店招和包装上的检索范围可能不同。":"不用查分类表，选个场景或直接说你在卖什么。",
        tea?["店里现做茶饮","包装茶叶或咖啡豆","门店和茶叶包装","瓶装果汁","还不确定"]:
            ["餐饮门店","面包和糕点","服装鞋帽","教育培训","在线软件","还不确定"]];
    }
    return ["这个商标长什么样？","带有图案的标志需要另外核对构图。也可以添加图样，只在本页预览。",[...forms,"还不确定"]];
  }
  function start(text){
    if(!E.normalize(text)&&!picture)return fallBack("先说说想查的名字，或点下方任意示例。");
    mode=E.intent(text);
    if(mode!=="mark")return handoff(mode);
    if(!text&&picture)return handoff("drawing");
    if(/只有图形|纯图形|没有文字/.test(text))return handoff("drawing");
    lastDraft=text;
    draft={...E.brief(text,!!picture),messages:[text],replies:0};
    if(picture)draft.beforeImage=E.formFrom(text);
    if(!E.normalize(draft.name)||[...draft.name].length>40) draft.name="";
    dialogue();
  }
  function reply(value) {
    if(!value.trim()) return fallBack("写下回答，或选择上方的选项。");
    const route=E.intent(value);
    if(route!=="mark")return handoff(route);
    if(/只有图形|纯图形|没有文字/.test(value))return handoff("drawing");
    const what=missing(), [q]=question(what);
    if(what==="name"){
      const name=E.nameFrom(value)||value.trim();
      if(!E.normalize(name)||[...name].length>40)return fallBack("请写下要核对的名字，最多 40 个字符。");
      draft.name=name;
      if(/[a-z]/i.test(name)&&!draft.form)draft.form=forms[1];
    }
    if(!draft.scene){
      const codes=E.infer(what==="name"?value.replace(draft.name,""):value);
      if(codes.length||what==="scene"){
        draft.inferred=!question("scene")[2].includes(value);
        draft.uncertain=!codes.length;
        const teaDefault=!codes.length&&/^(还不确定|不知道|不确定|不清楚|都可以)$/.test(value)&&/茶饮|奶茶|饮品/.test(draft.context);
        draft.codes=teaDefault?[43]:codes;
        if(teaDefault) draft.inferred=true;
        draft.scene=draft.codes.length?E.describe(draft.codes):value.slice(0,40);
      }
    }
    if(!draft.form){
      draft.form=E.formFrom(what==="name"?value.replace(draft.name,""):value);
      if(what==="form" && !draft.form){draft.form=forms[0];draft.defaultForm=true}
    }
    draft.messages.push(q,value);
    draft.replies++;
    dialogue();
  }
  function stepper(stage) {
    return `<ol class="steps" aria-label="预判进度">${["说需求","补充信息","检索比对","风险分级","预判报告"].map((item,i)=>`<li class="${i<stage?"done":stage===i?"now":""}" ${i===stage?'aria-current="step"':""}><span>${i<stage?icon("tick"):i+1}</span>${item}</li>`).join("")}</ol>`;
  }

  function briefGrid(b){
    return `<dl class="facts">
      <div><dt>商标名称</dt><dd>${esc(b.name)}</dd></div>
      <div><dt>使用范围${b.inferred&&b.codes.length?b.uncertain?" · 暂定":" · 据描述推断":""}</dt>
        <dd>${b.codes.length?b.codes.map(scopeName).join("<br>"):esc(b.scene)+" · 类别待核实"}</dd></div>
      <div><dt>商标形式</dt><dd>${esc(b.form)}${b.defaultForm?"（暂定）":""}${b.caption?`<small>${esc(b.caption)}</small>`:""}</dd></div>
    </dl>`;
  }
  function dialogue(){
    const what=missing(), [q,desc,options]=question(what);
    show("chat",`<div class="workspace">
      <div class="lane">${btn("rewind",icon("back")+"修改原话","subtle")}${stepper(1)}</div>
      <section class="panel chat">
        <div class="messages">${draft.messages.map((t,i)=>i%2?`<div class="from">${cat}<div>${esc(t)}</div></div>`:`<div class="mine"><span>${esc(t)}</span></div>`).join("")}</div>
        <div class="from lead">${cat}<div>
        <h2>${what?q:"核对一下，再开始比对"}</h2>
        <p>${what?desc:"类别按你的描述整理。若实际用途不同，可以直接修改。"}</p>
        ${what?`<div class="choices">${options.map(opt=>btn("reply",opt,"chip",opt)).join("")}</div>`:""}
        </div></div>
        ${what?composer(what==="name"?"例如，小满茶事":what==="scene"?"例如，开一家现做奶茶店，也卖袋泡茶":"例如，只用中文，或带一幅小猫图案","发送",true):
          `<div class="inspect">${briefGrid(draft)}<div id="attachment">${imageToken()}</div>
          ${draft.uncertain||draft.defaultForm?`<p class="hint">${draft.uncertain&&draft.codes.length?"根据你提到的茶饮，暂按门店现制服务比对。该默认基于你的描述推断，请按实际用途修改。":"部分信息还不确定，报告会提示人工核对。"}</p>`:""}
          ${draft.later?'<p class="hint">已记下专利问题，可以在报告的「下一步」整理交底材料。</p>':""}</div>
          <div class="action-row">${btn("edit",icon("edit")+"修改信息","subtle")}
          ${btn("run","确认并比对"+icon("arrow"),"primary")}</div>`}
      </section>
      ${what?`<p class="under">${btn("edit","直接核对已填信息"+icon("next"),"subtle")}</p>`:""}
    </div>`);
    $(".lead").scrollIntoView({block:"nearest"});
    if(what&&!options.length) $("#sentence").focus();
    if(!what)$(".action-row").scrollIntoView({block:"nearest"});
  }
  function edit(info){
    popup("核对商标信息",`<form id="edit">
      <label class="line">商标名称<input name="name" required maxlength="40" value="${esc(info.name)}" placeholder="输入完整名称"></label>
      <fieldset><legend>实际用途 <small>按需多选，拿不准可以留空</small></legend><div class="options">
      ${allCodes.map(c=>`<label class="option"><input type="checkbox" name="scope" value="${c}" ${info.codes.includes(c)?"checked":""}>${scopeName(c)}</label>`).join("")}
      </div></fieldset>
      <label class="line">商标形式<select name="form" ${picture?"disabled":""}>${[...forms,"还不确定"].map(f=>`<option ${f===(info.defaultForm||!info.form?"还不确定":info.form)?"selected":""}>${f}</option>`).join("")}</select></label>
      <p class="hint">只列出演示覆盖的用途。未确定的项目会进入人工核对清单。</p>
      <button class="primary" type="submit">确认信息 ${icon("tick")}</button></form>`,true);
    $("#edit").onsubmit=e=>{
      e.preventDefault();
      const f=new FormData(e.target), name=f.get("name").trim(), codes=f.getAll("scope").map(Number);
      if(!E.normalize(name)){const el=e.target.elements.name;el.setCustomValidity("请填写商标名称");el.oninput=()=>el.setCustomValidity("");el.reportValidity();return}
      const def=f.get("form")==="还不确定";
      draft={name,codes,scene:E.describe(codes)||"待确认",inferred:false,uncertain:!codes.length,
        form:picture?forms[2]:def?forms[0]:f.get("form"),defaultForm:def,hasImage:!!picture,
        later:info.later,messages:[`想查「${name}」${codes.length?"，用于"+E.describe(codes):""}。`],replies:0};
      if(E.intent(name)==="review"){modal.close();handoff("review");return}
      lastDraft=draft.messages[0];dialogue();
    };
  }
  function run(brief,isSample=false,force=false){
    const {name,codes,scene,form,inferred,uncertain,defaultForm,later}=brief;
    const b={name,codes,scene,form,inferred,uncertain,defaultForm,later,caption:picture&&!isSample?picture.summary:""};
    const key=E.keyOf(b);
    const cached=(!force && !isSample && !b.caption)?reports.find(r=>r.key===key&&!r.b.caption&&!r.result.failed):null;
    const result=cached?.result||E.assess(b);
    current={key,b,result,isSample,checks:[],directions:E.directions(b)};
    reusing=!!cached;
    if(!isSample){
      if(cached){current.checks=cached.checks;reports.splice(reports.indexOf(cached),1)}
      reports.unshift(current);
    }
    clearImage();
    if(isSample)return;
    overview();
    if(result.level==="high"||result.failed)reviewPrompt(current);
  }

  function verdict({result:r}){
    if(r.failed)return "样本暂时无法读取。先保存复核单，恢复检索后再判断。";
    const strong=r.hits.find(h=>h.important), strict=r.flags.find(f=>f.kind==="strict");
    if(strong)return `第 ${strong.code} 类已有${strong.exact?"同名":"近似"}样本「${strong.name}」，涉及${strong.goods}。先核对双方的具体业务，再定名字。`;
    if(strict)return strict.reason;
    const h=r.hits[0];
    if(h)return `与「${h.name}」${h.reason}。${h.comparison}`;
    if(r.flags.length)return r.flags[0].reason;
    return "在本地演示样本中没有找到明显近似的文字标志。请在正式申请前查询官方记录，并逐项确认商品或服务。";
  }
  function grade(rec){
    const l=rec.result.level;
    return `<span class="grade ${l}"><i></i>${levels[l][0]}</span>`;
  }
  function leadTitle(rec){
    return rec.result.failed?"本次检索没有完成":levels[rec.result.level][1];
  }
  function evidence({result:r},full=false){
    const flags=r.flags.map(f=>`<div class="flag">${icon("warn")}<div><strong>${esc(f.title)}</strong><p>${esc(f.reason)}</p>${f.reference?link(f.reference,"查看官方说明"):""}</div></div>`).join("");
    const list=r.hits.map((h,i)=>btn("evidence",
      `<span class="record"><strong>${esc(h.name)}</strong><small>第 ${h.code} 类 · ${esc(h.goods)}</small></span>
       <span class="match"><strong>${esc(h.reason)}</strong><small>${esc(h.id)} · ${esc(h.status)}</small></span>
       ${full?`<span class="record-extra">${esc(h.comparison)}<small>示例权利人　${esc(h.owner)}</small></span>`:""}${icon("next")}`,"hit",i)).join("");
    return `<div class="evidence">${flags}${list||(!r.failed?'<p class="note">本地样本没有符合规则的近似记录。真实数据库中的在先标志仍需另查。</p>':"")}</div>`;
  }
  function showEvidence(i){
    const h=current.result.hits[i];
    popup("比对依据",`<div class="pair"><div><small>你的商标</small><h3>${esc(current.b.name)}</h3></div>${icon("lens")}<div><small>近似样本</small><h3>${esc(h.name)}</h3></div></div>
      <h3>${esc(h.reason)}</h3><p>${esc(h.comparison)}</p>
      <dl class="record-data">${[["样本编号",h.id],["类别与项目","第 "+h.code+" 类 · "+h.goods],["样本状态",h.status],["示例权利人",h.owner],["比对时间",time(current.result.at)]].map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
      <p class="hint">以上为虚构示例。系统只比较文字片段和少量同音字，字形、含义与图案需人工核实。</p>${link("search","前往官方商标查询") }`);
  }
  function source(rec){
    return `本地虚构样本 ${rec.result.version} · ${time(rec.result.at)}`;
  }
  function reviewPrompt(rec){
    popup(rec.result.failed?"检索未完成，建议人工复核":"建议先做人工复核",`<div class="review-lead"><h3>${esc(rec.b.name)}</h3>${grade(rec)}</div>
      <p>${esc(verdict(rec))}</p>
      <div class="action-tip">${rec.result.failed?"可以重新检索或保存复核单。":"建议暂停提交，先把使用范围和风险线索整理给专业人士。"}复核单只保存在本页，不会自动发送。</div>
      <div class="buttons">${btn("packet",icon("review")+"生成复核单","primary","review")}${btn("close",rec.result.failed?"返回结果":"先看比对依据","subtle")}</div>`);
  }
  function overview(){
    const rec=current, {result:r,b}=rec;
    show("result",`<div class="workspace">
      <div class="lane">${btn("home",icon("back")+"重新预判","subtle")}${stepper(3)}</div>
      <section class="panel outcome">
        <div class="result-head"><div class="mark-name"><h1>${esc(b.name)}</h1>${grade(rec)}</div>
          ${btn("edit",icon("edit")+"修改信息","subtle")}</div>
        <div class="verdict ${r.level}"><h2>${leadTitle(rec)}</h2><p>${esc(verdict(rec))}</p>
          <div class="buttons">${btn("report","看完整报告"+icon("arrow"),"primary",0)}
          ${r.mustReview?btn("packet",icon("review")+"准备人工复核","secondary","review"):btn("report",r.level==="low"?"准备材料":"试试改名","secondary",r.level==="low"?4:2)}
          ${r.failed?btn("retry","重新检索","subtle"):""}</div>
        </div>
        ${briefGrid(b)}
        <div class="section-head"><h2>${r.failed?"检索提示":"比对依据"}${r.hits.length?`<em>${r.hits.length} 条</em>`:""}</h2>${btn("scope","如何分级"+icon("help"),"subtle")}</div>
        ${evidence(rec)}
        <p class="hint">${reusing?"已复用上次比对 · ":""}${source(rec)}　${disclaimer}</p>
      </section>
    </div>`);
  }
  function materials(rec){
    const graphic=rec.b.form==="含图形";
    return [
      ["确认申请主体","整理拟申请人名称、联系方式及对应的主体证明，按官方指南核实适用文件。"],
      ["定稿商标样式",graphic?"保留原始设计文件、创作过程和授权凭证，标清文字、构图与颜色。":"列出准确的文字、字体与排列方式，外文另附含义或读音。"],
      ["列出实际商品或服务","写下现在经营的具体项目和未来拟使用的项目，标明会出现商标的位置。"],
      ["记录官方查询结果","保存查询日期、近似标志和对应状态。申请前再核查一次。"],
      ["确认提交方式及费用","先核对官方办理指南与规费，如委托代理，另问服务范围、报价与后续答复安排。"],
      ["留存办理记录","提交后保存回执，安排人员跟进通知，按实际通知的期限处理。"]
    ];
  }
  function scopeAdvice({b}){
    return `<p>从顾客看到品牌的地方出发，逐项核实商品或服务名称。下面是检索方向，具体项目请以申请时的分类为准。</p>
      ${b.codes.length?b.codes.map(c=>`<div class="advice"><h3>${scopeName(c)}</h3><b>${E.scopes[c][1]}</b><p>${E.scopes[c][2]}</p></div>`).join(""):'<div class="advice"><h3>先明确用途</h3><p>用一句话写清卖什么、在哪里卖、名字印在哪里，再由专业人员核实类别。</p></div>'}
      ${b.codes.includes(43)&&!b.codes.includes(30)?'<p class="note">如果还出售自有品牌的包装茶叶、咖啡豆或糕点，可补查第 30 类相应商品。</p>':""}
      ${b.codes.includes(30)&&!b.codes.includes(43)?'<p class="note">如果也用该名称经营提供堂食或现制餐饮服务的门店，可另查第 43 类相应服务。</p>':""}
      <div class="buttons">${btn("edit","调整用途"+icon("edit"),"chip")}${link("nice","查看尼斯分类表（2026）")}${b.codes.includes(43)||b.codes.includes(30)?link("food","查看官方答复"):""}</div>`;
  }
  function nextSteps(rec){
    const {b,result:r}=rec;
    const ways=[
      ["自行准备申请","核对官方记录与办理指南，确认具体项目、提交途径和费用后再决定是否申请。",link("search","打开官方商标查询")],
      ["找专业人士复核","带上拟用名称、用途和近似记录，确认需要调整的部分。若收到驳回通知，请及时携带原文和收件日期咨询复审安排。",btn("packet","整理复核单"+icon("arrow"),"link","review")],
      ["委托代理机构","在商标局网站的商标代理栏目核对机构信息，询问检索、申请和后续答复是否分别收费。",link("office","查看商标局网站")]
    ];
    if(r.level!=="low")ways.unshift(ways.splice(1,1)[0]);
    if(b.later)ways.push(["另有专利需求","先梳理技术问题、方案和效果，避免在公开场合披露技术细节。",btn("packet","整理交底清单","link","patent")]);
    const backup=r.level==="medium"?`<div class="note"><strong>如果收到驳回通知</strong><br>保留完整通知和送达凭证，逐项标记驳回理由与引证，整理差异说明和使用材料。及时请专业人士核对期限、评估复审或另行申请。</div>`:"";
    return backup+ways.map(([name,body,act],i)=>`<div class="advice"><h3>${name}${!i?'<em>建议先做</em>':""}</h3><p>${body}</p>${act}</div>`).join("");
  }
  function advice(rec){
    const {result:r,b}=rec;
    if(r.failed)return "无法排除在先冲突，请先重新检索或选择人工复核。";
    if(r.level==="high")return "先暂停提交。准备三个备选名称，将商品和服务分开列出，并请专业人士复核。";
    if(r.level==="low")return "准备材料时也要预留时间。商标局 2025 年 10 月答复提到，一般审查约 4 个月，注册全程约 7 个月。实际进度因案而异。";
    if(b.form==="含图形")return "把文字和图案分开整理，再请专业人士比对整体构图。必要时更换图案组合，调整后再评估。";
    if(!b.codes.length||b.uncertain)return "先写明标志出现的位置，逐项核实暂定范围。类别未定前请先找专业人士复核。";
    if(r.flags.length)return "补齐标志信息，按实际样式重新比对。请先核实未覆盖的部分。";
    return "只保留实际经营的商品或服务，逐项核对顾客群和销售渠道。若有重合，先调整名称再考虑提交。";
  }
  function chapters(rec){
    const {result:r,b}=rec;
    return [
      `<div class="verdict ${r.level}"><div class="mark-name">${grade(rec)}<h2>${leadTitle(rec)}</h2></div><p>${esc(verdict(rec))}</p></div>
       <div class="source-row"><strong>${r.failed?"未完成比对":r.hits.length+" 条近似线索"}${r.flags.length?" · "+r.flags.length+" 项提醒":""}</strong>${btn("report","核对依据"+icon("next"),"link",1)}</div>
       ${briefGrid(b)}
       <div class="advice"><h3>${r.level==="low"?"安排时间":"接下来怎么做"}</h3><p>${advice(rec)}</p>
       ${r.level==="low"?link("timing","核对商标局原答复"):r.mustReview?btn("packet","准备人工复核"+icon("arrow"),"link","review"):btn("report","查看驳回预案"+icon("arrow"),"link",5)}</div>`,
      `<p>${r.failed?"未能完成样本比对。":`本次在 ${E.corpus.length} 条虚构记录中发现 ${r.hits.length} 条文字线索。`}仅比较文字和有限的同音字，字形、含义与图案仍需单独核对。</p>
       ${evidence(rec,true)}<div class="buttons">${link("search","查询真实商标记录")}</div>`,
      `<p>${r.level==="low"?"也可以保留原名，把下面的思路作为备选。":"先换一个有辨识度的核心词，再看近似情况是否改变。"}以下是创意示例，未经官方检索。</p>
       ${rec.directions.map(([n,t,d],i)=>`<div class="advice"><div class="section-head"><h3>${i+1}. ${t} · ${esc(n)}</h3>${btn("rename","用这个名字查"+icon("next"),"link",i)}</div><p>${esc(d)}</p></div>`).join("")}`,
      scopeAdvice(rec),
      `<p>按准备顺序逐项勾选，进度只在本页保留。提交前请核对最新的官方要求。</p>
       <div class="checklist">${materials(rec).map(([name,detail],i)=>`<label class="check"><input type="checkbox" data-check="${i}" ${rec.checks[i]?"checked":""}><span><strong>${name}</strong><small>${detail}</small></span></label>`).join("")}</div>${link("office","查看办理指南与收费信息")}`,
      nextSteps(rec)
    ];
  }
  function report(at=0){
    page=Number(at);
    const rec=current;
    const sections=chapters(rec);
    show("report",`<div class="workspace reading">
      <div class="lane">${btn(rec.isSample?"home":"result",icon("back")+(rec.isSample?"回到首页":"返回结论"),"subtle")}
      <div class="exports">${btn("print",icon("print")+"打印<span>或保存 PDF</span>","secondary")}
      ${btn("save-html",icon("download")+"下载报告","primary")}</div></div>
      <div class="book">
        <aside><div class="book-title">${cat}<div><small>${rec.isSample?"示例报告":"商标预判报告"}</small><h2>${esc(rec.b.name)}</h2></div></div>
          <div class="tabs">${labels.map((s,i)=>btn("report",`<span>0${i+1}</span>${s}`,page===i?"active":"",i)).join("")}</div>
          ${btn("home",icon("plus")+"再查一个","subtle")}
        </aside>
        <div class="panel paper">
          ${sections.map((content,i)=>`<article class="${page===i?"active":""}">
             <header><span>知产小助　/　${rec.isSample?"示例报告":"商标预判报告"}　/　${esc(rec.b.name)}</span><b>0${i+1} / 06</b></header>
             <div class="notice">${icon("shield")}${disclaimer}</div>
             <h1>${labels[i]}</h1>
             <div class="chapter">${content}</div>
             <footer>数据来自${source(rec)}<span>第 ${i+1} 页</span></footer>
          </article>`).join("")}
          <div class="pager">${page?btn("report",icon("prev")+"上一页","subtle",page-1):""}
          ${page<5?btn("report","下一页 · "+labels[page+1]+icon("next"),"primary",page+1):btn("home","再查一个名字"+icon("arrow"),"primary")}</div>
        </div>
      </div>
    </div>`);
    $(".tabs .active").setAttribute("aria-current","page");
    if($(".tabs").scrollWidth>$(".tabs").clientWidth)$(".tabs").scrollLeft=$(".tabs .active").offsetLeft-16;
  }
  function historyView(){
    clearImage();draft=null;
    show("history",`<div class="workspace archive">
      <div class="section-head"><h1>我的报告</h1>${btn("home",icon("plus")+"新建预判","primary")}</div>
      <p>仅保留本页的预判与复核草稿。刷新或关闭前，请保存需要的资料。</p>
      <div class="panel">
      ${reports.length?reports.map((rec,i)=>btn("open",`${icon("doc")}<span><strong>${esc(rec.b.name)}</strong><small>${esc(rec.b.scene)} · ${time(rec.result.at)}</small></span>${grade(rec)}${icon("next")}`,"saved",i)).join(""):`<div class="empty">${cat}<h2>还没有自己的报告</h2><p>从一个商标名开始，或先看看小满茶事的示例。</p>${btn("sample","查看示例报告"+icon("arrow"),"link")}</div>`}
      </div>
      ${reviews.length?`<h2>本地草稿</h2><div class="panel">${reviews.map((v,i)=>btn("download",`${icon("doc")}<span><strong>${esc(v.title)}</strong><small>仅供自行转交 · ${time(v.at)}</small></span>${icon("download")}`,"saved",i)).join("")}</div>`:""}
    </div>`);
  }
  const transfer={
    review:["人工复核单","建议带上这些资料咨询专业人士","权利争议、驳回复审和跨境事项需要结合具体文件与时限判断，本次不自动分级。",["商标原文、图样及实际商品或服务","在先记录、相关页面与使用时间线","如有通知，附上原件、收到日期和回复期限","希望确认的问题与可接受的调整方案"]],
    drawing:["图样复核单","这张图需要单独核对","纯图形需要结合构图、显著部分和在先图样比对。这里先帮你整理材料。",["清晰图样和设计源文件","图案主体、构图、颜色及拟使用位置","拟经营的实际商品或服务","创作记录、设计合同和授权文件"]],
    patent:["专利交底清单","先梳理你的技术方案","这里可以整理交底材料，无法判断新颖性或授权前景。请避免在公开渠道披露技术细节。",["想解决的技术问题与已有做法","方案的关键步骤、部件和连接关系","与现有做法的区别和实际效果","实施例、附图及已有测试记录","参与人、权属与已经公开的时间节点"]]
  };
  function handoff(kind){
    mode=kind;
    const [,title,intro,items]=transfer[kind];
    show("handoff",`<div class="workspace">
      <div class="lane">${btn("home",icon("back")+"回到首页","subtle")}</div>
      <section class="panel handoff"><div class="from lead">${cat}<div><h1>${title}</h1><p>${intro}</p></div></div>
      <div class="checklist">${items.map((x,i)=>`<label class="check"><input type="checkbox" data-item="${i}">${x}</label>`).join("")}</div>
      ${imageToken()}
      <div class="buttons">${btn("packet","生成"+transfer[kind][0]+icon("arrow"),"primary",kind)}${btn("home","重新描述","subtle")}</div></section>
    </div>`);
  }
  function packet(kind){
    const [label,,,items]=transfer[kind], rec=view==="handoff"?null:current;
    const title=(rec?rec.b.name+" · ":"")+label;
    const data=rec?["拟用商标　"+rec.b.name,"用途　"+(rec.b.codes.map(scopeName).join("、")||rec.b.scene),"标样　"+rec.b.form+(rec.b.caption?" · "+rec.b.caption:""),source(rec),
      levels[rec.result.level][0]+"　"+verdict(rec),
      ...rec.result.flags.map(f=>f.title+"　"+f.reason),
      ...rec.result.hits.map(h=>[h.id,h.name,h.status,h.owner,h.goods,h.reason,h.comparison].join("　"))]:[];
    const lines=items.map((x,i)=>`${$('[data-item="'+i+'"]')?.checked?"[已备]":"[　]"} ${x}`);
    const body=[title,"本地草稿 · 未对外发送",disclaimer,"",...(kind==="patent"?[]:data),"","需准备的资料",...lines,"","请另附实际图样和文件。示例记录均为虚构，需要另查真实在先记录。"].join("\r\n");
    const saved=reviews.find(v=>v.body===body);
    if(!saved)reviews.unshift({title,body,at:Date.now()});
    const index=saved?reviews.indexOf(saved):0;
    popup(label,`<p>已加入「我的报告」下的本地草稿。没有发送给律师或代理机构，也没有上传图样。</p><pre>${esc(body)}</pre>
      <div class="buttons">${btn("download",icon("download")+"下载草稿","primary",index)}${btn("close","返回","subtle")}</div>`);
  }
  // Export only the selected report, without scripts, images, or other cases.
  function exportReport(){
    const pages=Array.from(document.querySelectorAll(".paper article"),article=>{
      const clone=article.cloneNode(true);
      clone.querySelectorAll(".hit").forEach(el=>{
        const row=document.createElement("div");
        row.className="hit";row.append(...el.childNodes);el.replaceWith(row);
      });
      clone.querySelectorAll("button,svg").forEach(el=>el.remove());
      clone.querySelectorAll("input").forEach(el=>{
        el.toggleAttribute("checked",!!current.checks[Number(el.dataset.check)]);
        el.disabled=true;
      });
      return clone.outerHTML;
    }).join("\n");
    const title=`${current.b.name} · ${current.isSample?"示例报告":"商标预判报告"}`;
    const body=`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'">
      <title>${esc(title)}</title><style>
      *{box-sizing:border-box}body{background:#f1f6ff;font:15px/1.75 "Microsoft YaHei",sans-serif;color:#19335a;margin:0}
      article{margin:24px auto;padding:clamp(18px,5vw,50px);max-width:810px;background:white;border-radius:16px;overflow-wrap:anywhere}
      header,footer,.facts div,.hit,.check{display:flex;justify-content:space-between;gap:12px}
      header,footer,small,dt{font-size:13px;color:#567098}footer{margin-top:24px}footer span{flex-shrink:0}
      h1{font-size:24px}h2,h3{margin:8px 0 4px;font-size:18px}p,dl{margin:7px 0 12px}
      .notice,.note,.source-row,.verdict,.flag{border-radius:12px;background:#f1f6ff;padding:12px 16px;margin:14px 0}
      .notice{font-size:13px}.grade{font-weight:700}.high{color:#a53b1d;background:#fff1e9}.medium{color:#8a5108;background:#fff7e1}.low{color:#17624f;background:#eaf9ed}
      .hit,.check,.advice,.facts div{padding:12px 0;border-bottom:1px solid #dbe4f6;break-inside:avoid}.check,.hit{justify-content:flex-start}
      .hit span{flex:1}.hit span:last-child{flex:1.5}small{display:block}dt{min-width:90px}dd{margin:0}
      a{color:#2356d2;padding-right:14px}em{font-size:13px;color:#2356d2;margin-left:8px}
      @media screen and (max-width:560px){article{margin:8px}.hit{display:grid;grid-template-columns:1fr 1fr}.hit span:last-child{grid-column:1/-1}}
      @page{size:A4;margin:17mm}@media print{body{background:white;font-size:10.5pt}article{padding:0;margin:0;break-after:page;min-height:256mm;display:flex;flex-direction:column}article:last-child{break-after:auto}.chapter{flex:1}}
      </style></head><body>${pages}</body></html>`;
    download({title,body},"html");
  }
  function download(item,extension="txt"){
    const a=document.createElement("a");
    const u=URL.createObjectURL(new Blob(["\ufeff"+item.body],{type:extension==="html"?"text/html;charset=utf-8":"text/plain;charset=utf-8"}));
    a.href=u;a.download=item.title.replace(/[\\/:*?"<>|\n\r]/g,"_")+"."+extension;
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),3000);
  }
  function help(){
    popup("使用指南",`<div class="guide"><h3>1　告诉我名字和用途</h3><p>例如「我想注册一个叫小满茶事的商标，卖茶饮」。若有图样，可添加一张预览。</p>
      <h3>2　补充并核对信息</h3><p>最多追问三轮。已说明的信息会直接带入，可以在比对前调整用途和商标形式。</p>
      <h3>3　查看依据，保存报告</h3><p>点开近似样本查看理由，报告有六页。可下载独立网页，或在打印时选择保存为 PDF。刷新页面会清空本页记录。</p></div>
      ${btn("sample","打开示例报告"+icon("arrow"),"primary")}`);
  }
  function scope(){
    popup("演示范围与风险分级",`<p>当前版本用 ${E.corpus.length} 条虚构商标记录演示文字预判，未接入商标局数据库。所有输入和图样只在本页面处理。</p>
      <div class="guide">${[["high","同类同名、文字高度近似，或触发通用名称、禁用标志示例词表。"],["medium","跨类同名、局部近似，或用途、图样需要人工核实。检索失败时也按中风险提示。"],["low","在演示范围内未见明显冲突，仍需进行正式检索。"]].map(([l,s])=>`<div class="rule">${grade({result:{level:l}})}<p>${s}</p></div>`).join("")}</div>
      <p>只比对文字片段及少量同音字，无法全面判断字形、含义或图案近似。${disclaimer}</p>${link("search","打开官方商标查询")}`);
  }
  document.addEventListener("click",event=>{
    const action=event.target.closest("[data-action]");
    if(!action)return;
    const {action:a,value:v}=action.dataset;
    switch(a){
      case "home": return home();
      case "history": return historyView();
      case "help": return help();
      case "scope": return scope();
      case "close": return modal.close();
      case "attach": file.value="";return file.click();
      case "remove":
        clearImage();
        if(view==="handoff")return home();
        if(draft){draft.form=draft.beforeImage||"";draft.hasImage=false;return dialogue()}
        $("#attachment").innerHTML="";return;
      case "try": clearImage();return start(examples[Number(v)][2]);
      case "sample":
        clearImage();draft=null;
        run(E.brief("想在奶茶店用「小满茶事」，纯文字"),true);
        return report(0);
      case "reply": return reply(v);
      case "rewind": return home(lastDraft);
      case "edit": return edit(view==="chat"?draft:current.b);
      case "run": return run(draft);
      case "retry": return run(current.b,false,true);
      case "evidence": return showEvidence(Number(v));
      case "report": return report(v);
      case "result": return overview();
      case "save-html": return exportReport();
      case "print": return window.print();
      case "packet": return packet(v);
      case "download": return download(reviews[Number(v)]);
      case "open": current=reports[Number(v)];reusing=false;return report();
      case "rename":{
        const name=current.directions[Number(v)][0];
        lastDraft=`想查「${name}」${current.b.scene?"，用于"+current.b.scene:""}。`;
        draft={...current.b,name,caption:"",messages:[lastDraft],replies:0};
        return dialogue();
      }
    }
  });
  document.addEventListener("submit",e=>{
    if(e.target.id!=="composer")return;
    e.preventDefault();
    const text=$("#sentence").value.trim();
    if(view==="home")start(text);
    else reply(text);
  });
  document.addEventListener("keydown",e=>{
    if(e.target.id==="sentence"&&e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&e.keyCode!==229){
      e.preventDefault();e.target.form.requestSubmit();
    }
  });
  document.addEventListener("input",e=>{
    if(e.target.id==="sentence")$("#error").textContent="";
  });
  document.addEventListener("change",e=>{
    if(e.target.matches("[data-check]"))current.checks[Number(e.target.dataset.check)]=e.target.checked;
  });
  file.addEventListener("change",()=>attach(file.files[0]));
  home();
})();