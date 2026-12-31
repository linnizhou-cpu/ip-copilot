/* Synthetic catalogue and deterministic screening. No network or generated case numbers. */
(function (root) {
  "use strict";
  const version = "S1";
  const sources = {
    timing: "https://www.cnipa.gov.cn/jact/front/mailpubdetail.do?sysid=13&transactId=508419",
    search: "https://sbj.cnipa.gov.cn/sbj/sbcx/",
    office: "https://sbj.cnipa.gov.cn/",
    nice: "https://nclpub.wipo.int/enfr/pdf-download.pdf?dateInForce=20260101&lang=en&tab=class_headings",
    distinct: "https://www.cnipa.gov.cn/art/2022/2/8/art_66_173095.html",
    practice: "https://sbj.cnipa.gov.cn/sbj/zcwj/202112/W020231026360192689363.pdf#page=21",
    food: "https://www.cnipa.gov.cn/jact/front/mailpubdetail.do?sysid=13&transactId=23653"
  };
  // Only the following broad directions are covered by the examples.
  const scopes = {
    43: ["餐饮服务", "现制茶饮、咖啡馆或堂食服务", "对照店招、点单页和外卖服务，看顾客在什么地方认出这家店。"],
    30: ["茶、咖啡与烘焙食品", "茶叶、咖啡豆、面包或糕点", "列出贴有这个名字的具体商品。茶叶、咖啡豆和糕点要分开核对。"],
    32: ["部分非酒精饮料", "果汁、汽水等饮料", "核实配方与商品名称，茶、奶等不同基底的饮品要分别确认。"],
    25: ["服装鞋帽", "T 恤、成衣、鞋或帽子", "区分拟销售的成衣、鞋和帽子，列出实际使用吊牌的商品。"],
    18: ["箱包", "手提包、背包和行李箱", "核实包袋的用途和材质，并列出实际使用品牌标识的产品。"],
    16: ["文具纸品", "笔记本、纸品或印刷品", "列出使用品牌的纸制品和文具，区分实体商品与电子内容。"],
    41: ["教育培训", "教学、培训或授课服务", "按实际课程、培训方式和授课对象整理服务项目。"],
    42: ["软件服务", "在线提供非下载软件、软件开发", "说明客户如何使用软件，并区分在线服务与可下载产品。"],
    9: ["可下载软件", "可下载的应用程序", "说明用户要下载什么产品以及软件的具体功能。"],
    3: ["日化用品", "化妆品、香水或非药用洗护品", "列明实际产品、成分与用途，分开核对不同的洗护产品。"]
  };
  const corpus = [
    ["DEMO-043-01","小满茶事",43,"茶馆服务","已注册","青禾饮品社"],
    ["DEMO-043-02","晓满茶室",43,"咖啡馆、茶馆","申请中","晴川茶坊"],
    ["DEMO-030-01","小满茶集",30,"茶叶","已注册","叶子商行"],
    ["DEMO-030-02","山野来信",30,"咖啡豆","已注册","澄溪食品社"],
    ["DEMO-043-03","山野来客",43,"餐厅服务","申请中","青枝小馆"],
    ["DEMO-030-03","麦田手记",30,"面包、糕点","申请中","麦之歌烘焙社"],
    ["DEMO-025-01","远山衣集",25,"外套、衬衣","已注册","峦川服装社"],
    ["DEMO-025-02","晴日织物",25,"T 恤","申请中","布丁衣社"],
    ["DEMO-018-01","原屿",18,"背包","已注册","明屿商行"],
    ["DEMO-016-01","纸上花园",16,"笔记本","已注册","桔灯文具社"],
    ["DEMO-032-01","晴柚水",32,"果汁","申请中","晴川饮品社"],
    ["DEMO-041-01","星禾学堂",41,"培训","已注册","星语工作室"],
    ["DEMO-042-01","云栖智联",42,"在线软件服务","申请中","云木科技社"],
    ["DEMO-009-01","风铃记事",9,"可下载应用程序","已注册","朝夕科技社"],
    ["DEMO-003-01","棠栖",3,"香水","申请中","栖香工作室"]
  ].map(([id,name,code,goods,status,owner]) => ({id,name,code,goods,status,owner}));

  function normalize(value) {
    return String(value || "").normalize("NFKC").toLowerCase().replace(/[\s\p{P}\p{S}]/gu,"");
  }
  function intent(value) {
    if (/复审|异议|驳回|侵权|跨境|海[外关]|境外|国际注册|权属|归属纠纷|撤三|无效宣告|抢注|被盗用|仿冒|抄袭|盗版|维权|著作权|版权|诉讼|律师函|欧盟|马德里注册|国外注册|美标注册|出海注册|国际商标|海外商标|[在到去向](?:美国|日本|英国|韩国)/i.test(value)) return "review";
    if (/专利|技术交底|发明/.test(value) && !/商标|品牌|店名/.test(value)) return "patent";
    return "mark";
  }

  function nameFrom(raw) {
    const s = raw.trim();
    const quoted = s.match(/[“「『‘"'《【]([^“”「」『』‘’"'《》【】\n]+)[”」』’"'》】]/);
    if (quoted) return quoted[1].trim();
    const lead = s.match(/(?:(?:商标|品牌|店)?名(?:字|称)?(?:是|为|叫做?|[:：])|叫做?|想用|打算用|取名为?|起名为?|商标名[称字]?[:：]?|品牌名[:：]?|想把|打算把|注册(?:一个|一件|个)?(?:商标)?(?:名为|叫做?|名字叫)?|^用)\s*([^，,。！？?!、；;：:\n]+)/);
    let name = (lead ? lead[1] : s.split(/[,，。？?！!；;\n]/)[0])
      .replace(/(?:注册为|注册成|申请为|这个|作为|做为|当作|用作|作为我的|用于|用来|来卖|开一家|打算|主要|做个|拿来|能否|是否|想开|想做|想卖|可以|好不好|能不能|能注册|可不可以|行吗|怎么样|值得|的商标|的品牌|的奶茶店|的茶饮店|的咖啡店|的店名|的服装店|的品牌名|开奶茶店|做什么|是做|卖的是|卖|做|用在|[\s]+(?:开|卖|做|奶茶|咖啡|服饰|餐饮|茶叶|面包|服装|茶饮)).*$/u,"")
      .replace(/(?:商标|品牌|注册|这个名|行不行|做商标|的店|可以吗|可注册吗|能报吗|好吗|吗)$/,"").trim();
    if (!lead && /^(我|帮我|请问|想|准备|计划|打算|开|卖|做|注册|查|一个|品牌|商标|经营|新开|开了|你好|怎么)/.test(s)) return "";
    return /^(名字|名叫|商标|不确定|还没想好|不知道|没有|一个|这个|纯图形|图形|哪个|什么)$/.test(name) || !normalize(name) || [...name].length>40 ? "" : name;
  }
  function infer(text) {
    const codes=[];
    const add = code => {if(scopes[code] && !codes.includes(code)) codes.push(code)};
    for(const m of text.matchAll(/第?0?(\d{1,2})\s*类/g)) add(Number(m[1]));
    if (/现[制做调].{0,4}(?:饮|茶|餐|咖啡)|奶茶店|咖啡[馆厅店]|烘焙店|店里现做|餐饮|餐馆|餐厅|堂食|火锅|饭店|茶[馆楼室]|茶饮店|饮品店|小吃店|[门开]店.*(?:茶|饮|咖啡|甜品)|外卖/.test(text)) add(43);
    if (/茶叶|袋泡茶|包装茶|茶包|茶饼|咖啡豆|挂耳|咖啡粉|饼干|曲奇|糕点|蛋糕|吐司|面包|烘焙食品|巧克力|糖果/.test(text)) add(30);
    if (/果汁|汽水|苏打水|矿泉水/.test(text) && (!codes.includes(43)||/包装|灌装|瓶装/.test(text))) add(32);
    if (/服装|女装|童装|男装|衣服|服饰|潮牌|短袖|卫衣|T[恤桖]|衬[衫衣]|鞋|帽子|裤子|裙子|成衣/i.test(text)) add(25);
    if (/箱包|手袋|提包|背包|包袋|旅行箱|女包|帆布包/.test(text)) add(18);
    if (/文具|纸品|手账|印刷品|笔记本(?!电脑)/.test(text)) add(16);
    if (/授课|教学|教育|培训|网课|课程/.test(text)) add(41);
    if (/SaaS|在线软件|软件[开服]|云服务|网站开发|非下载软件/i.test(text)) add(42);
    if (/可下载|手机应用|APP|客户端|应用程序/i.test(text)) add(9);
    if (/美妆|化妆品|护肤|香水|洗发|日化|口红/.test(text)) add(3);
    return codes;
  }
  function formFrom(s) {
    const reduced = s.replace(/(?:不含|没有|无|不带|不要|不加|不用)(?:任何)?(?:图形|图案|英文|logo|图标)(?:(?:和|或|、)(?:图形|英文|logo))?/gi,"");
    if (/图形|图案|图文|图标|图样|logo|配图|标志图/i.test(reduced)) return "含图形";
    if (/英文|拼音|中英|字母/.test(reduced)) return "含英文或拼音";
    if (/纯[中文字]+|只[有用要是含]*[中文字]+|文字商标|仅文字|只查文字|不带图|^中文$|^文字$|就文字|汉字商标|纯汉字/.test(s)||reduced!==s) return "纯文字";
    return "";
  }

  function brief(raw, hasImage=false) {
    const name=nameFrom(raw);
    const context=name?raw.replace(name,""):raw;
    const codes=infer(context);
    return {
      name,codes,scene:codes.length?describe(codes):"", context,
      form:hasImage?"含图形":formFrom(context)||(/[a-z]/i.test(name)?"含英文或拼音":""),
      inferred:codes.length>0, defaultForm:false, uncertain:false, hasImage,
      later:/专利|技术交底|发明/.test(raw)
    };
  }
  function describe(codes) {return codes.map(c=>scopes[c][0]).join("、")}
  function keyOf(b) {return [version,normalize(b.name),b.codes.slice().sort(),b.form,b.uncertain,b.defaultForm,b.inferred,b.later,b.uncertain?b.scene:''].join("|")}

  function sharedRun(left,right) {
    const a=Array.from(left);
    for(let n=a.length;n>=2;n--){
      for(let i=0;i+n<=a.length;i++){
        const run=a.slice(i,i+n).join("");
        if(right.includes(run)) return run;
      }
    }
    return "";
  }
  const sounds=[..."小晓滿满茶查事室屿宇禾和栖西信欣"].reduce((map,ch,i,arr)=>{
    map[ch]=arr[i-i%2];return map;
  },{});
  const soundKey=s=>Array.from(s,c=>sounds[c]||c).join("");
  function search(b, records=corpus) {
    if (!Array.isArray(records)||!records.length) throw Error("样本不可用");
    const a=normalize(b.name);
    if(!a) throw Error("缺少商标名称");
    const hits=[];
    for(const entry of records) {
      if(!entry.id||!entry.owner||!entry.status||!entry.name||!entry.goods||!scopes[entry.code]) throw Error("样本字段缺失");
      const right=normalize(entry.name);
      const exact=a===right;
      const sound=!exact && soundKey(a)===soundKey(right);
      const run=sharedRun(a,right);
      const size=Math.max(Array.from(a).length,Array.from(right).length);
      const overlap=Array.from(run).length/size;
      const contained=!!run && (run===a||run===right);
      if(!exact&&!sound&&!contained&&overlap<0.5) continue;
      const same=b.codes.includes(entry.code);
      const important=same&&(exact||sound||overlap>=0.75||contained);
      const reason=exact?"名称文字相同":sound?"样本读音相近":`共同包含「${run}」`;
      hits.push({...entry,same,important,exact,reason,
        comparison:same?`都涉及第 ${entry.code} 类，需要核对「${entry.goods}」与实际业务的重合范围。`:
          b.codes.length?`这条样本在第 ${entry.code} 类，类别不同。还需比较实际用途、销售渠道和顾客群。`:"尚未确定经营范围，无法比较商品或服务。",
        rank: (important?100:0) + (exact?60:sound?50:30*overlap)+(same?8:0)});
    }
    return hits.sort((x,y)=>y.rank-x.rank);
  }

  const generic = {
    43:/^(餐饮|咖啡|奶茶|茶饮|奶茶店|咖啡馆|饮品店|现制茶饮|茶馆|餐厅|饭店|火锅|餐饮服务|好喝的奶茶)$/,
    30:/^(茶|绿茶|红茶|茶叶|咖啡|咖啡豆|面包|蛋糕|糕点|饼干|烘焙食品)$/,
    25:/^(棉质)?(服装|鞋|帽|鞋帽|t恤|童装|女装|衣服)$/,
    3:/^(护肤品|香水|化妆品)$/,18:/^(包|背包|箱包)$/,9:/^软件$/,16:/^(文具|笔记本)$/,
    41:/^(教育|培训|教育培训)$/,42:/^(软件开发|软件服务)$/,32:/^(汽水|果汁)$/
  };

  function assess(b, records=corpus) {
    const name=normalize(b.name);
    if(!name||[...b.name].length>40) throw Error("请填写 1 至 40 个字符的商标名");
    const flags=[];
    const flag=(kind,title,reason,reference="")=>flags.push({kind,title,reason,reference});
    let hits=[], failed=false;
    try{hits=search(b,records)}catch{
      failed=true;
      flag("source","未完成检索","本地样本读取异常，无法据此排除冲突。请重新比对或整理人工复核材料。");
    }
    if (b.codes.some(c=>generic[c]?.test(name)))
      flag("strict","名称可能只描述了品类","名称与经营品类的常用名称重合。请另外准备具有辨识度的品牌词，交由专业人士核实显著性。","distinct");
    if (/国徽|中国国旗|中华人民共和国|红十字|红新月/.test(name))
      flag("strict","需要排查禁用标志","名称触发了特定标志的示例词表，请暂停使用这一方案，核实标志本身及使用条件。","office");
    if (b.uncertain || !b.codes.length)
      flag("check","使用范围待确认","经营范围未完全确定。若显示暂定类别，请逐项核实实际商品或服务后再比对。");
    if (b.form==="含图形") flag("check","图样需要人工比对","这里只核对文字。要另看图案的主体、布局、轮廓和文字在整体标识中的位置。");
    if (b.form==="含英文或拼音" && !/[a-z]/i.test(b.name))
      flag("check","外文部分待核对","本次名称未包含外文，请补入实际使用的英文或拼音，再单独比对组合形式。");
    if (b.defaultForm) flag("check","标志形式未定","暂以文字为准，确定是否搭配图形或外文后再核对。");
    if(normalize(b.name).length===1)flag("check","单字线索有限","单字的字形与读音需要单独核对，样本覆盖有限。");
    const high=hits.some(hit=>hit.important)||flags.some(f=>f.kind==="strict");
    const level=failed?"medium":high?"high":hits.length||flags.length?"medium":"low";
    return {hits,flags,failed,level,mustReview:level==="high"||flags.length>0,at:Date.now(),version};
  }
  function directions(b) {
    const name=normalize(b.name);
    const pool=b.codes.includes(43)||b.codes.includes(30)
      ? ["雾芽小筑","一盏南枝","鹿与晚风"]
      : b.codes.includes(25)||b.codes.includes(18)
      ? ["青岚织局","折光漫行","棉岛旅人"]
      : ["谷屿来风","禾灯小径","云雀拾光"];
    const choices=pool.filter(x=>normalize(x)!==name);
    const lead=Array.from(b.name).slice(0,2).join("");
    return [
      [choices[0],"换掉主词","从品牌独有的形象出发，替换原来的核心字词，避免只加一个行业后缀。"],
      [choices[1],"改变读音和节奏",`把「${lead}」开头的读音换掉。大声念两遍，比较新旧名字在口头点单或转述时是否仍容易混淆。`],
      [choices[2]||"桥边橙树","换一个联想", "用地点、人物或场景讲品牌故事，避免直接用商品名或形容词概括卖点。"]
    ];
  }
  const api={version, sources, scopes, corpus,normalize, intent, nameFrom, infer, formFrom,
    describe,brief,keyOf,search,assess,directions};
  if(typeof module!=="undefined"&&module.exports) module.exports=api;
  else root.IPCopilotDemo=api;
})(globalThis);