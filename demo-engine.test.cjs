const test=require("node:test");
const assert=require("node:assert/strict");
const E=require("./frontend/public/demo-engine.js");

const drink=E.brief("我想注册一个叫小满茶事的商标，开奶茶店，只用中文。");
const bakery=E.brief("我卖手工面包，想在包装上印「麦屿日记」，只用中文。");

test("方案原句留待区分茶饮门店和包装商品",()=>{
  const b=E.brief("我想注册一个叫‘小满茶事’的商标，卖茶饮");
  assert.equal(b.name,"小满茶事");
  assert.deepEqual(b.codes,[]);
  assert.equal(b.form,"");
  assert.deepEqual(E.infer("店里现做茶饮"),[43]);
  assert.deepEqual(E.infer("包装茶叶或咖啡豆"),[30]);
  assert.deepEqual(E.infer("门店和茶叶包装"),[43,30]);
});
test("无引号的口语输入不会把叫字当成商标的一部分",()=>{
  assert.equal(drink.name,"小满茶事");
  assert.deepEqual(drink.codes,[43]);
  assert.equal(drink.form,"纯文字");
  assert.equal(E.nameFrom("我想把小满茶事注册成商标，开奶茶店"),drink.name);
});
test("品牌中的行业词不用于推断业务",()=>{
  assert.deepEqual(E.brief("我想注册「麦田面包」，做服装品牌").codes,[25]);
});
test("异议、复审和境外申请在自动分级之前分流",()=>{
  for(const q of ["商标驳回复审","注册异议","海外商标","商标侵权","商标权属争议"])assert.equal(E.intent(q),"review");
  assert.equal(E.intent("专利交底"),"patent");
  assert.equal(E.intent("商标和专利"),"mark");
  assert.ok(E.brief("想查「西屿」商标和专利").later);
});
test("同类同名排在同音和局部近似之前",()=>{
  const r=E.assess(drink);
  assert.equal(r.level,"high");
  assert.ok(r.mustReview);
  assert.deepEqual(r.hits.map(h=>h.name),["小满茶事","晓满茶室","小满茶集"]);
  assert.match(r.hits[1].reason,/读音/);
  for(const h of r.hits)assert.ok(E.corpus.find(c=>c.id===h.id && c.name===h.name && c.owner===h.owner && c.status===h.status));
});
test("跨类同名提示中风险",()=>{
  const b=E.brief("「山野来信」做服装品牌，印在 T 恤吊牌上，只用中文");
  assert.equal(E.assess(b).level,"medium");
  assert.equal(E.assess({...b,codes:[30]}).level,"high");
});
test("未发现近似记录不等于读取样本失败",()=>{
  assert.equal(E.assess(bakery).level,"low");
  for(const records of [[],null,[{id:"bad"}]]) {
    const r=E.assess(bakery,records);
    assert.equal(r.level,"medium");
    assert.ok(r.mustReview && r.failed);
    assert.equal(r.hits.length,0);
  }
});
test("图样、标志形式未定、类别缺失均应转复核",()=>{
  for(const patch of [{form:"含图形"},{form:"含英文或拼音"},{defaultForm:true},{codes:[]},{uncertain:true}]){
    const r=E.assess({...bakery,...patch});
    assert.ok(r.mustReview);
    assert.equal(r.level,"medium");
  }
});
test("通用名称与特定标志示例词表单独报警",()=>{
  for(const name of ["面包","红十字"])assert.equal(E.assess({...bakery,name}).level,"high");
  assert.equal(E.assess({...bakery,name:"面包"},[]).level,"medium");
});
test("键值区分用途和标志形式，忽略可规范化的空格",()=>{
  assert.equal(E.keyOf(drink),E.keyOf({...drink,name:"小 满 茶 事"}));
  assert.notEqual(E.keyOf(drink),E.keyOf({...drink,form:"含图形"}));
  assert.notEqual(E.keyOf(drink),E.keyOf({...drink,codes:[30]}));
});
test("给出三个不同的备选词且不重复原名",()=>{
  for(const b of [drink,bakery,{...drink,name:"雾芽小筑"}]){
    const names=E.directions(b).map(x=>x[0]);
    assert.equal(new Set([b.name,...names]).size,4);
  }
});
test("样本编号唯一，所有示例都有对应类别",()=>{
  assert.equal(E.corpus.length,new Set(E.corpus.map(x=>x.id)).size);
  for (const x of E.corpus)assert.ok(x.id.startsWith("DEMO-") && E.scopes[x.code]);
});