// Run from any directory with Node. All inputs are local and no package install is needed.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { Script } from "node:vm";
const dir = new URL("./frontend/public/", import.meta.url);
const read = (file,format="utf8") => readFileSync(new URL(file,dir),format);
const output = new URL("./知产小助-交互原型.html",import.meta.url);
const css=read("copilot.css");
let html=read("ip-copilot.html").replace('<link rel="stylesheet" href="copilot.css">',()=>"<style>\n"+css+"\n</style>");
const scripts=[];
for(const file of ["demo-engine.js","copilot.js"]){
  const body=read(file);
  new Script(body,{filename:file});
  if(/<\/script/i.test(body))throw Error("Unsafe inline script ending");
  scripts.push("<script>\n"+body+"\n</script>");
  html=html.replace('<script defer src="'+file+'"></script>',"");
}
html=html.replace("</body>",()=>scripts.join("\n")+"\n</body>");
for (const file of ["shop-cat.png","shop-examples.png"]){
  if(html.split(file).length!==2)throw Error("Expected one use of "+file);
  html=html.replace(file,()=>"data:image/png;base64,"+read(file,"base64"));
}
if(/<script\s+[^>]*src|<link rel="stylesheet"|src="shop-|url\(shop-/.test(html))throw Error("Unbundled resource");
writeFileSync(output,html,"utf8");
console.log("离线版已生成",fileURLToPath(output),Buffer.byteLength(html),"bytes");