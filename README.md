<div align="center">

# 知产小助 · IP Copilot

**给第一次做品牌的人用的商标预判工具**

说出品牌名和打算怎么用它，查看近似线索、比对理由和需要补充的材料。

[**在线体验 ↗**](https://linnizhou-cpu.github.io/ip-copilot/)　·　[示例报告](https://linnizhou-cpu.github.io/ip-copilot/小满茶事-示例报告.html)　·　[下载离线版](https://github.com/linnizhou-cpu/ip-copilot/raw/refs/heads/main/知产小助-交互原型.html)　·　[规则引擎](frontend/public/demo-engine.js)

</div>

[![同一个名字「山野来信」，在服装吊牌和咖啡豆包装上触发两种不同的演示结果](docs/brand-comparison.svg)](https://linnizhou-cpu.github.io/ip-copilot/)

## 同一个名字，为什么要先问用途？

「山野来信」在演示库里已有一条同名记录，商品是咖啡豆。假如只搜名字，做服装和卖咖啡的人看到的第一条结果完全相同。知产小助先确认名字会出现在哪里，再把用途带入比对。

打开[在线演示](https://linnizhou-cpu.github.io/ip-copilot/)，分别试试这两句话。

> 我想注册「山野来信」，印在服装吊牌上，只用中文。

> 我想注册「山野来信」，印在咖啡豆包装上，只用中文。

两次都能找到 `DEMO-030-02`。打开「风险与引证」，可以看到第一轮标注为跨类同名，第二轮标注为同类同名。**改变的是经营用途，命中的样本没有变。**

演示库 S1 含 15 条虚构记录，覆盖 10 个类别。高、中、低表示当前规则下的复核优先程度。演示未连接官方商标库，无法据此推算注册成功率。

## 从一条线索到一份报告

直接打开[「小满茶事」示例报告](https://linnizhou-cpu.github.io/ip-copilot/小满茶事-示例报告.html)，可以沿着三种不同的命中理由回看原始样本。

| 虚构样本 | 命中理由 | 需要核对的问题 |
| --- | --- | --- |
| 小满茶事 · `DEMO-043-01` | 名称相同，类别相同 | 计划提供的现制茶饮服务与样本中的茶馆服务有哪些重合？ |
| 晓满茶室 · `DEMO-043-02` | 命中读音映射 | 哪几个字读音相近？两组文字的含义和外观有什么差别？ |
| 小满茶集 · `DEMO-030-01` | 共享连续片段「小满茶」 | 这个名字只用于店招，还是也会印在茶叶包装上？ |

回到交互版，打开报告的「改名方向」，点击「用这个名字查」即可沿用原来的用途重新比对。勾选「材料清单」后，可以下载含勾选状态的 HTML 报告，或通过浏览器打印为 PDF。

## 规则如何工作

| 环节 | 实现 | 设计考虑 |
| --- | --- | --- |
| 补问 | [`brief` 与 `infer`](frontend/public/demo-engine.js) | 先提取品牌名，再从剩余描述推断业务。比如「麦田面包」做服装，名称里的“面包”不会被当成经营项目。 |
| 比对 | [`search`](frontend/public/demo-engine.js) | 分别检查规范化后的同名、有限同音字映射和连续文字重合。排序时优先展示同类别的强匹配，同时保留跨类线索。 |
| 分级 | [`assess`](frontend/public/demo-engine.js) | 分开处理“成功读取但无命中”和“样本读取失败”。后者显示未完成检索，并提示人工复核。 |
| 复查 | [报告与会话管理](frontend/public/copilot.js) | 相同条件可复用文字比对结果。改变用途或标志形式会重新计算。每份报告保留自己的材料勾选状态。 |

图片只做本页预览和基础格式检查，图案近似需要人工判断。异议、复审和境外申请等问题会进入资料整理流程。复核单可下载，由用户决定如何交给专业人士。

## 本地运行

从仓库根目录直接用浏览器打开 [`frontend/public/ip-copilot.html`](frontend/public/ip-copilot.html)，保留同目录的脚本、样式和插画即可。也可以下载上方的单文件离线版。两种方式均无需账号、API 密钥或云服务。

<details>
<summary><b>开发与验证</b> · 运行测试、检查样本、构建单文件版本</summary>

使用支持 `node --test` 的 Node.js，在仓库根目录运行以下命令。演示部分无需安装第三方依赖。

```bash
node --test demo-engine.test.cjs
node build-prototype.mjs
```

[12 项规则测试](demo-engine.test.cjs)覆盖意图分流、名称提取、结果排序、样本异常和缓存条件等行为。要复现上面的用途对照，可以在仓库根目录运行 `node`，再粘贴以下代码。

```js
const engine = require("./frontend/public/demo-engine.js")
for (const use of ["服装吊牌", "咖啡豆包装"]) {
  const input = engine.brief(`我想注册「山野来信」，印在${use}上，只用中文。`)
  const result = engine.assess(input)
  console.log(use, result.level, result.hits[0].id)
}
// 服装吊牌 medium DEMO-030-02
// 咖啡豆包装 high DEMO-030-02
```

[构建脚本](build-prototype.mjs)把样式、脚本和两张插画内联到 `知产小助-交互原型.html`。本页报告和复核草稿只保存在内存中，刷新前请导出。导出的单份报告不含上传图样和其他查询记录。

</details>

## 项目来源

本仓库基于 ASU Cloud Innovation Center 的 *Patent Novelty Assessment System*。中文商标演示新增了[对话界面](frontend/public/ip-copilot.html)、[比对规则](frontend/public/demo-engine.js)、[报告交互](frontend/public/copilot.js)与[离线打包](build-prototype.mjs)。上游 Next.js 专利应用和 AWS 后端保留在仓库中，单独运行。

[产品说明与试用步骤](知产小助-项目说明.md) · [插画说明](docs/插画说明.md) · [上游文档与作者署名](UPSTREAM.md) · [MIT License](LICENSE)
