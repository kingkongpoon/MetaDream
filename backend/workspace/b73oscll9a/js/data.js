// ===== 游戏数据 =====
const GAMES = [
  {
    id: 1, name: "艾尔登法环", icon: "⚔️", cat: "角色扮演",
    score: 9.6, gradient: "linear-gradient(135deg,#3a2b12,#8a6d1f)",
    tags: ["开放世界", "魂系", "黑暗奇幻"],
    desc: "FromSoftware 打造的开放世界魂系巅峰之作。在交界地探索广袤地图、挑战史诗级 Boss，自由构筑你的战斗流派。高难度与高自由度并存，探索感无与伦比。",
    platform: "PC / PS / Xbox", release: "2022", dev: "FromSoftware", price: "¥298",
    featured: true, reason: "编辑推荐：开放世界与魂系玩法的完美融合，百小时不腻。"
  },
  {
    id: 2, name: "塞尔达传说：王国之泪", icon: "🗡️", cat: "冒险",
    score: 9.7, gradient: "linear-gradient(135deg,#0f3a2e,#2e8b57)",
    tags: ["开放世界", "解谜", "创造"],
    desc: "海拉鲁的天空、大地与地底三层世界任你探索。究极手与余料建造系统带来近乎无限的创造可能，每一次解谜都有属于你自己的答案。",
    platform: "Nintendo Switch", release: "2023", dev: "任天堂", price: "¥419",
    featured: true, reason: "编辑推荐：把『创造力』做进玩法的教科书级设计。"
  },
  {
    id: 3, name: "博德之门3", icon: "🐉", cat: "角色扮演",
    score: 9.5, gradient: "linear-gradient(135deg,#3d1030,#7b2d5e)",
    tags: ["CRPG", "回合制", "多结局"],
    desc: "拉瑞安工作室的 CRPG 里程碑。基于 D&D 规则的深度回合制战斗、海量分支剧情与鲜活队友，你的每个选择都会真实改变世界走向。",
    platform: "PC / PS5 / Xbox", release: "2023", dev: "Larian Studios", price: "¥298",
    featured: true, reason: "编辑推荐：年度游戏大满贯，剧情自由度天花板。"
  },
  {
    id: 4, name: "黑神话：悟空", icon: "🐒", cat: "动作",
    score: 9.2, gradient: "linear-gradient(135deg,#2b1a0e,#a0522d)",
    tags: ["西游", "动作", "国风"],
    desc: "国产 3A 动作游戏标杆。化身天命人重走西游路，棍法、法术与变身系统交织出流畅爽快的战斗，美术与音乐尽显东方美学。",
    platform: "PC / PS5", release: "2024", dev: "游戏科学", price: "¥268",
    featured: false
  },
  {
    id: 5, name: "星露谷物语", icon: "🌾", cat: "模拟经营",
    score: 9.3, gradient: "linear-gradient(135deg,#1e3a12,#5d9c3f)",
    tags: ["种田", "像素", "治愈"],
    desc: "继承爷爷的农场，种菜、钓鱼、挖矿、交友，在鹈鹕镇过上理想中的田园生活。看似简单的像素画面下藏着惊人的内容深度。",
    platform: "全平台", release: "2016", dev: "ConcernedApe", price: "¥48",
    featured: false
  },
  {
    id: 6, name: "哈迪斯", icon: "🔥", cat: "独立",
    score: 9.4, gradient: "linear-gradient(135deg,#3a0d0d,#b03a2e)",
    tags: ["Roguelike", "动作", "希腊神话"],
    desc: "扮演冥王之子扎格列欧斯，一次次杀出冥界。顶级的手感、越死越强的成长循环与碎片化叙事完美结合，Roguelike 入门首选。",
    platform: "全平台", release: "2020", dev: "Supergiant Games", price: "¥92",
    featured: false
  },
  {
    id: 7, name: "文明6", icon: "🏛️", cat: "策略",
    score: 9.0, gradient: "linear-gradient(135deg,#12233a,#2e6da4)",
    tags: ["回合制", "4X", "再来一回合"],
    desc: "从远古部落到太空时代，带领你的文明走向辉煌。城建、外交、战争、文化多线发展，著名的『时间消失器』，慎入。",
    platform: "PC / 主机 / 移动端", release: "2016", dev: "Firaxis Games", price: "¥199",
    featured: false
  },
  {
    id: 8, name: "双人成行", icon: "💞", cat: "冒险",
    score: 9.4, gradient: "linear-gradient(135deg,#3a1230,#c2559d)",
    tags: ["双人合作", "解谜", "创意"],
    desc: "必须两人同玩的奇幻冒险。每一关都是全新玩法机制，创意密度惊人。和伴侣或好友一起，体验一场关于爱与协作的旅程。",
    platform: "PC / PS / Xbox / Switch", release: "2021", dev: "Hazelight", price: "¥198",
    featured: false
  },
  {
    id: 9, name: "空洞骑士", icon: "🪲", cat: "独立",
    score: 9.3, gradient: "linear-gradient(135deg,#101830,#3b4a7a)",
    tags: ["银河城", "手绘", "高难度"],
    desc: "在衰败的昆虫王国圣巢中探索。手绘美术、顶级配乐与扎实的银河城地图设计，2D 动作游戏的标杆之一。",
    platform: "全平台", release: "2017", dev: "Team Cherry", price: "¥48",
    featured: false
  },
  {
    id: 10, name: "极限竞速：地平线5", icon: "🏎️", cat: "竞速",
    score: 9.1, gradient: "linear-gradient(135deg,#0e2f3a,#1f8ea0)",
    tags: ["开放世界", "赛车", "墨西哥"],
    desc: "在墨西哥的沙漠、雨林与火山间自由驰骋。数百辆豪车、动态季节天气与顶级画面，开放世界竞速的天花板。",
    platform: "PC / Xbox", release: "2021", dev: "Playground Games", price: "¥248",
    featured: false
  },
  {
    id: 11, name: "城市：天际线", icon: "🏙️", cat: "模拟经营",
    score: 8.8, gradient: "linear-gradient(135deg,#1a2a3a,#4a7a9c)",
    tags: ["城建", "规划", "沙盒"],
    desc: "从一片空地开始规划你的梦想都市。道路、分区、公共服务环环相扣，交通治理是永恒的话题，城建爱好者必玩。",
    platform: "PC / 主机", release: "2015", dev: "Colossal Order", price: "¥138",
    featured: false
  },
  {
    id: 12, name: "杀戮尖塔", icon: "🃏", cat: "策略",
    score: 9.2, gradient: "linear-gradient(135deg,#2a123a,#6a3aa0)",
    tags: ["卡牌", "Roguelike", "构筑"],
    desc: "卡牌构筑 + Roguelike 的开山之作。每一次爬塔都是全新的卡组构筑体验，策略深度极高，一局接一局根本停不下来。",
    platform: "全平台", release: "2019", dev: "Mega Crit", price: "¥80",
    featured: false
  }
];

// ===== 资讯数据 =====
const NEWS = [
  { tag: "新游速递", title: "《黑神话：悟空》DLC 传闻升温，玩家期待值拉满", summary: "社区爆料称游戏科学正在筹备大型扩展内容，或将带来全新章节与 Boss 战，官方尚未回应。", date: "2025-06-18" },
  { tag: "行业动态", title: "夏季游戏节汇总：超过 40 款新作首次亮相", summary: "各大厂商在夏季发布会上密集公布新情报，独立游戏与国产作品占比显著提升。", date: "2025-06-15" },
  { tag: "版本更新", title: "《星露谷物语》1.6 版本移动端上线", summary: "新增节日、农场类型与大量生活质量改进，移动端玩家终于可以体验完整新内容。", date: "2025-06-12" },
  { tag: "评测前瞻", title: "《空洞骑士：丝之歌》试玩报告：更快、更狠、更美", summary: "大黄蜂的机动性全面升级，战斗节奏显著加快，地图设计延续系列高水准。", date: "2025-06-10" },
  { tag: "折扣情报", title: "Steam 夏促开启：史低游戏精选清单", summary: "本次夏促多款年度大作迎来历史最低价，我们整理了最值得入手的 20 款游戏。", date: "2025-06-08" },
  { tag: "电竞资讯", title: "全球电竞世界杯赛程公布，总奖金再创新高", summary: "涵盖多个热门项目，中国战队在多个项目中获得直邀资格，七月正式开赛。", date: "2025-06-05" }
];

const CATEGORIES = ["全部", "角色扮演", "动作", "冒险", "独立", "策略", "模拟经营", "竞速"];