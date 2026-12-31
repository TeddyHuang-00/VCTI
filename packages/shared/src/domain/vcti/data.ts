import type { DimensionDescriptor, PersonalityProfile, ResultCode } from "./types";

export const dimensions: DimensionDescriptor[] = [
  {
    id: "MA",
    name: "实现方式",
    subtitle: "Manual vs AI Reliance",
    leftLetter: "M",
    rightLetter: "A",
    leftLabel: "亲手编写",
    rightLabel: "AI 协作",
    leftFullName: "Manual",
    rightFullName: "AI Reliance",
    summary: "谁来完成第一版实现？",
    detailTitle: "实现方式说明",
    detailBody:
      "你会亲手把思路写成代码，或让 AI 先完成实现，再逐步调整。两种习惯都可以保留对方案的决定权。",
  },
  {
    id: "DV",
    name: "理解路径",
    subtitle: "Deep Logic vs Vibe Logic",
    leftLetter: "D",
    rightLetter: "V",
    leftLabel: "原理推演",
    rightLabel: "直觉探索",
    leftFullName: "Deep Logic",
    rightFullName: "Vibe Logic",
    summary: "遇到陌生问题时，你从哪里开始？",
    detailTitle: "理解路径说明",
    detailBody: "你会沿调用链追溯原因，或通过试验来判断下一步。前者重视解释，后者依靠反馈。",
  },
  {
    id: "RJ",
    name: "验证节奏",
    subtitle: "Rigorous Audit vs Just Vibe It",
    leftLetter: "R",
    rightLetter: "J",
    leftLabel: "充分验证",
    rightLabel: "快速试用",
    leftFullName: "Rigorous Audit",
    rightFullName: "Just Vibe It",
    summary: "你在什么时候寻求反馈？",
    detailTitle: "验证节奏说明",
    detailBody:
      "你会在交付前尽量多做检查，或提早把可用版本交给小范围用户试用。项目风险也会影响你的选择。",
  },
  {
    id: "CP",
    name: "交付重心",
    subtitle: "Code Driven vs Product Driven",
    leftLetter: "C",
    rightLetter: "P",
    leftLabel: "代码维护",
    rightLabel: "产品体验",
    leftFullName: "Code Driven",
    rightFullName: "Product Driven",
    summary: "多出来的半天，你会花在哪里？",
    detailTitle: "交付重心说明",
    detailBody:
      "你会优先改善代码的可维护性，或让用户更快体验到功能。同一份时间预算，两种不同的投入顺序。",
  },
];

export const personalityProfiles: Record<ResultCode, PersonalityProfile> = {
  MDRC: {
    code: "MDRC",
    chineseName: "数字考古学家",
    englishName: "The Digital Archaeologist",
    summary:
      "你习惯先查清一段代码的来历，再亲手修改。遇到没写注释的老函数，你会从提交记录里还原当年的案发现场。",
    quote: "查到了，三年前写这行的人是我。",
    imageName: "MDRC.svg",
  },
  MDRP: {
    code: "MDRP",
    chineseName: "代码工匠",
    englishName: "The Code Artisan",
    summary: "你愿意亲手打磨最常用的那条路径。用户少点一次按钮，背后往往是你多写了十几个测试。",
    quote: "这个按钮可以删了，我测过。",
    imageName: "MDRP.svg",
  },
  MDJC: {
    code: "MDJC",
    chineseName: "直觉原教旨主义者",
    englishName: "The Intuition Purist",
    summary: "你喜欢把问题想透，再用尽量少的代码解决。你删掉的那些分支，通常已经在脑子里跑过一遍。",
    quote: "单元测试跑完了，在我脑内。",
    imageName: "MDJC.svg",
  },
  MDJP: {
    code: "MDJP",
    chineseName: "手动快跑者",
    englishName: "The Manual Sprinter",
    summary:
      "你擅长抓住需求里最关键的一步，手写出可以演示的版本。等讨论回到技术选型，你已经发了预览链接。",
    quote: "你们继续，我去把刚才那个做出来。",
    imageName: "MDJP.svg",
  },
  ADRC: {
    code: "ADRC",
    chineseName: "AI 架构师",
    englishName: "The AI Architect",
    summary:
      "你把边界、接口和验收条件写得很清楚，再让 AI 逐项实现。生成速度越快，你的审查清单就越长。",
    quote: "允许自由发挥。详见附件第九章。",
    imageName: "ADRC.svg",
  },
  ADRP: {
    code: "ADRP",
    chineseName: "效率之魔",
    englishName: "The Efficiency Demon",
    summary: "你会把一件大事拆成几件能同时开工的小事。AI 在写，测试在跑，你在算今天还能交付多少。",
    quote: "省下来的两小时，正好再做个功能。",
    imageName: "ADRP.svg",
  },
  ADJC: {
    code: "ADJC",
    chineseName: "上帝视角者",
    englishName: "The God-Viewer",
    summary:
      "你更关注模块之间如何配合，乐于让 AI 处理局部细节。一旦整体逻辑说得通，你就愿意让它先跑起来。",
    quote: "从架构图上看，系统非常健康。",
    imageName: "ADJC.svg",
  },
  ADJP: {
    code: "ADJP",
    chineseName: "实用主义提示词专家",
    englishName: "The Pragmatic Prompter",
    summary:
      "你知道该把哪些技术限制讲清楚，哪些细节留给 AI 试。你的提示词里有明确的终点，也有一条越来越长的禁令。",
    quote: "只改这个按钮。其他地方真的别动。",
    imageName: "ADJP.svg",
  },
  AVRC: {
    code: "AVRC",
    chineseName: "Vibe 纠错员",
    englishName: "The Vibe Debugger",
    summary:
      "你习惯用一组具体输入检查 AI 的交付。别人看到一个能用的表单，你看到的是还没试过的二十种填法。",
    quote: "名字里带两个空格，也算合法用户吧？",
    imageName: "AVRC.svg",
  },
  AVRP: {
    code: "AVRP",
    chineseName: "提示词炼金术师",
    englishName: "The Prompt Alchemist",
    summary:
      "你总会留下一套真实样例，对照每一版提示词的效果。最好的那一版，往往只比上一版多了一句话。",
    quote: "对照组没加「拜托了」。",
    imageName: "AVRP.svg",
  },
  AVJC: {
    code: "AVJC",
    chineseName: "代码诗人",
    englishName: "The Code Poet",
    summary:
      "你会请 AI 反复调整命名、层次和留白，直到代码读起来顺畅。哪怕只是一个返回值，也得有合适的出场时机。",
    quote: "这一行先空着，给读者一点时间。",
    imageName: "AVJC.svg",
  },
  AVJP: {
    code: "AVJP",
    chineseName: "纯血 Vibe-Coder",
    englishName: "The Pureblood Vibe-Coder",
    summary:
      "你擅长把模糊的想法讲给 AI，再用能点开的原型继续讨论。你的进度通常可以用浏览器标签页来衡量。",
    quote: "我还在描述需求，它已经发了网址。",
    imageName: "AVJP.svg",
  },
  MVRC: {
    code: "MVRC",
    chineseName: "焦虑的初学者",
    englishName: "The Anxious Novice",
    summary:
      "你习惯自己敲一遍示例，再换几组输入确认结果。每次解决一个小疑问，你的浏览器里就会多出几页文档。",
    quote: "这十二个标签页，关哪个都会出事。",
    imageName: "MVRC.svg",
  },
  MVRP: {
    code: "MVRP",
    chineseName: "战战兢兢的模仿者",
    englishName: "The Trembling Mimic",
    summary:
      "你喜欢从已经跑通的案例入手，一点点替换成自己的需求。每改一处就试一次，直到它真的能帮上忙。",
    quote: "教程说到这里就完成了。我的才刚开始。",
    imageName: "MVRP.svg",
  },
  MVJC: {
    code: "MVJC",
    chineseName: "伪装的极简主义者",
    englishName: "The Pseudo-Minimalist",
    summary:
      "你偏爱小而直接的实现，能用原生功能解决就自己动手。随着项目长大，你的工具函数开始彼此调用。",
    quote: "没装框架。顺手写了一个。",
    imageName: "MVJC.svg",
  },
  MVJP: {
    code: "MVJP",
    chineseName: "Vibe 尝试者",
    englishName: "The Vibe Try-Hard",
    summary:
      "你靠一轮轮小改动找到方向。有时你会请 AI 帮忙描述理想效果，最后还是亲手拖动那几个像素。",
    quote: "我给 AI 解释了十分钟，然后自己改了。",
    imageName: "MVJP.svg",
  },
  SING: {
    code: "SING",
    chineseName: "奇点人",
    englishName: "The Singularity",
    summary:
      "从想法到上线，你几乎把每一步都交给了 AI。眼下整个流程里，延迟最高的环节是你读完回复。",
    quote: "它问我是否继续。我点了永远允许。",
    imageName: "SING.svg",
    isEasterEgg: true,
  },
  BUG: {
    code: "BUG",
    chineseName: "Bug 制造机",
    englishName: "Bug Factory",
    summary:
      "你很快就能把新功能交给用户，用户也很快就能把新问题交给你。双方都保持着可观的交付速度。",
    quote: "本次修复两个问题，新增三个讨论。",
    imageName: "BUG.svg",
    isEasterEgg: true,
  },
  LEGEND: {
    code: "LEGEND",
    chineseName: "传说",
    englishName: "The Legend",
    summary:
      "你亲手实现、逐层追踪，还为边界条件留好了测试。队友打开你的提交记录，发现连撤销方案都写好了。",
    quote: "这段代码的作者还在。可以直接问我。",
    imageName: "LGND.svg",
    isEasterEgg: true,
  },
  VOID: {
    code: "VOID",
    chineseName: "虚无主义者",
    englishName: "The Void",
    summary:
      "你对多数做法都保留意见，具体怎么选要看项目、时间和当天的精神状态。量表几次试图归类，都收到了同一个回复。",
    quote: "看情况。",
    imageName: "VOID.svg",
    isEasterEgg: true,
  },
  HALL: {
    code: "HALL",
    chineseName: "幻想派",
    englishName: "The Delusional",
    summary:
      "你很擅长让 AI 把想法变成看得见的效果。当界面上的数据开始跳动时，你已经在规划下一版了。",
    quote: "图表非常实时。等会儿就接数据库。",
    imageName: "HALL.svg",
    isEasterEgg: true,
  },
  SUDO: {
    code: "SUDO",
    chineseName: "权限至上者",
    englishName: "The Overlord",
    summary: "你偏爱能立刻恢复工作的办法。重启之后页面终于正常了，你和故障之间也达成了暂时的默契。",
    quote: "根因还在调查。服务已经不记得了。",
    imageName: "SUDO.svg",
    isEasterEgg: true,
  },
};
