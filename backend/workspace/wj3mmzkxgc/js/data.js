// ==================== 模拟数据 ====================

const CATEGORIES = [
  { id: "all", name: "全部", emoji: "🍽️" },
  { id: "fastfood", name: "快餐便当", emoji: "🍔" },
  { id: "noodle", name: "面食粥店", emoji: "🍜" },
  { id: "hotpot", name: "火锅烤肉", emoji: "🍲" },
  { id: "dessert", name: "甜品饮品", emoji: "🧋" },
  { id: "fruit", name: "果蔬生鲜", emoji: "🍓" },
  { id: "bbq", name: "夜宵烧烤", emoji: "🍢" },
  { id: "snack", name: "小吃卤味", emoji: "🥟" },
  { id: "japan", name: "日韩料理", emoji: "🍣" },
  { id: "west", name: "西餐披萨", emoji: "🍕" },
];

const BANNERS = [
  {
    bg: "linear-gradient(135deg, #ff7a1a 0%, #ffb03a 100%)",
    title: "新客专享 · 立减 15 元",
    desc: "首单下单即享，无门槛红包",
    emoji: "🧧",
  },
  {
    bg: "linear-gradient(135deg, #ff5f6d 0%, #ff9966 100%)",
    title: "午后茶歇 5 折起",
    desc: "奶茶咖啡甜品，下午 3 点开抢",
    emoji: "🧋",
  },
  {
    bg: "linear-gradient(135deg, #f7971e 0%, #ffd200 100%)",
    title: "会员日 · 满 30 免配送",
    desc: "每周三，全平台配送费全免",
    emoji: "🛵",
  },
];

const SHOPS = [
  {
    id: "s1",
    name: "橙意小厨 · 现炒快餐",
    cover: "🍛",
    bg: "linear-gradient(135deg, #ffe3c2, #fff6ea)",
    rating: 4.9,
    sales: 3280,
    deliveryTime: 28,
    deliveryFee: 3,
    minOrder: 20,
    promo: "满 30 减 8，满 50 减 15",
    tags: ["品质保障", "准时达"],
    category: "fastfood",
    notice: "本店食材当日采购，现点现炒",
    menu: [
      {
        group: "招牌套餐",
        items: [
          { id: "d1", name: "黑椒牛柳盖饭", desc: "现炒牛柳配洋葱彩椒，米饭管饱", price: 26, emoji: "🍛", sales: 892 },
          { id: "d2", name: "宫保鸡丁饭", desc: "花生酥脆，鸡丁滑嫩，微辣下饭", price: 22, emoji: "🍗", sales: 765 },
          { id: "d3", name: "红烧排骨饭", desc: "排骨炖足 90 分钟，酱香浓郁", price: 28, emoji: "🍖", sales: 603 },
        ],
      },
      {
        group: "清爽小菜",
        items: [
          { id: "d4", name: "蒜蓉西兰花", desc: "焯水快炒，清爽解腻", price: 10, emoji: "🥦", sales: 210 },
          { id: "d5", name: "凉拌黄瓜", desc: "现拍现拌，蒜香微酸", price: 8, emoji: "🥒", sales: 188 },
        ],
      },
      {
        group: "饮品",
        items: [
          { id: "d6", name: "冰镇酸梅汤", desc: "乌梅山楂熬制，生津解渴", price: 6, emoji: "🥤", sales: 466 },
        ],
      },
    ],
  },
  {
    id: "s2",
    name: "巷口牛肉面馆",
    cover: "🍜",
    bg: "linear-gradient(135deg, #ffe0d6, #fff7f3)",
    rating: 4.8,
    sales: 2650,
    deliveryTime: 32,
    deliveryFee: 2,
    minOrder: 15,
    promo: "新客立减 6 元",
    tags: ["老字号", "回头客多"],
    category: "noodle",
    notice: "牛骨汤每日现熬 6 小时",
    menu: [
      {
        group: "招牌面食",
        items: [
          { id: "d7", name: "红烧牛肉面", desc: "大块牛腱肉，汤浓面弹", price: 24, emoji: "🍜", sales: 1020 },
          { id: "d8", name: "番茄鸡蛋面", desc: "酸甜番茄汤底，鸡蛋现煎", price: 18, emoji: "🍅", sales: 540 },
          { id: "d9", name: "酸辣粉", desc: "红薯粉滑爽，酸辣开胃", price: 16, emoji: "🌶️", sales: 488 },
        ],
      },
      {
        group: "营养粥品",
        items: [
          { id: "d10", name: "皮蛋瘦肉粥", desc: "绵密香滑，撒葱花提香", price: 12, emoji: "🥣", sales: 355 },
          { id: "d11", name: "南瓜小米粥", desc: "南瓜清甜，养胃暖身", price: 10, emoji: "🎃", sales: 220 },
        ],
      },
      {
        group: "小食",
        items: [
          { id: "d12", name: "手工煎饺(6只)", desc: "底部金黄酥脆，肉馅多汁", price: 12, emoji: "🥟", sales: 430 },
        ],
      },
    ],
  },
  {
    id: "s3",
    name: "热辣江湖火锅",
    cover: "🍲",
    bg: "linear-gradient(135deg, #ffd9d0, #fff4f0)",
    rating: 4.7,
    sales: 1980,
    deliveryTime: 45,
    deliveryFee: 5,
    minOrder: 60,
    promo: "满 100 减 20",
    tags: ["锅底免费", "食材新鲜"],
    category: "hotpot",
    notice: "锅底、蘸料随餐赠送，加热即食",
    menu: [
      {
        group: "人气套餐",
        items: [
          { id: "d13", name: "双人火锅套餐", desc: "牛油锅底 + 肥牛 + 虾滑 + 素菜拼盘", price: 98, emoji: "🍲", sales: 366 },
          { id: "d14", name: "单人小火锅", desc: "菌汤锅底，肥牛卷配时蔬", price: 52, emoji: "🥘", sales: 421 },
        ],
      },
      {
        group: "经典涮品",
        items: [
          { id: "d15", name: "精品肥牛卷", desc: "雪花纹理，涮 8 秒即熟", price: 32, emoji: "🥩", sales: 288 },
          { id: "d16", name: "手打虾滑", desc: "大颗虾肉，Q 弹鲜甜", price: 28, emoji: "🦐", sales: 256 },
          { id: "d17", name: "鲜切土豆片", desc: "薄切土豆，吸汁入味", price: 8, emoji: "🥔", sales: 190 },
        ],
      },
    ],
  },
  {
    id: "s4",
    name: "橙子气泡茶饮",
    cover: "🧋",
    bg: "linear-gradient(135deg, #fff0c9, #fffaf0)",
    rating: 4.9,
    sales: 5120,
    deliveryTime: 20,
    deliveryFee: 0,
    minOrder: 12,
    promo: "第二杯半价",
    tags: ["免配送费", "新店特惠"],
    category: "dessert",
    notice: "全部现做，30 分钟内送达",
    menu: [
      {
        group: "招牌奶茶",
        items: [
          { id: "d18", name: "黑糖珍珠鲜奶", desc: "现熬黑糖珍珠，奶香浓郁", price: 15, emoji: "🧋", sales: 1520 },
          { id: "d19", name: "芋泥波波奶茶", desc: "荔浦芋头现蒸，绵密香甜", price: 16, emoji: "💜", sales: 980 },
          { id: "d20", name: "茉莉奶绿", desc: "茉莉清香，茶感清爽", price: 12, emoji: "🍵", sales: 760 },
        ],
      },
      {
        group: "鲜果茶",
        items: [
          { id: "d21", name: "满杯百香果", desc: "百香果 + 柠檬，酸甜解腻", price: 14, emoji: "🍊", sales: 645 },
          { id: "d22", name: "芝士芒芒", desc: "芒果果肉打底，芝士奶盖", price: 18, emoji: "🥭", sales: 522 },
        ],
      },
    ],
  },
  {
    id: "s5",
    name: "鲜果乐园 · 果切",
    cover: "🍓",
    bg: "linear-gradient(135deg, #ffe4ec, #fff8fa)",
    rating: 4.8,
    sales: 2210,
    deliveryTime: 25,
    deliveryFee: 4,
    minOrder: 20,
    promo: "满 40 减 10",
    tags: ["当日鲜切", "冷链配送"],
    category: "fruit",
    notice: "水果现切现送，不隔夜",
    menu: [
      {
        group: "果切拼盘",
        items: [
          { id: "d23", name: "缤纷果切盒", desc: "西瓜、哈密瓜、火龙果、芒果", price: 25, emoji: "🍉", sales: 588 },
          { id: "d24", name: "草莓盒子", desc: "当季奶油草莓，颗颗饱满", price: 32, emoji: "🍓", sales: 466 },
          { id: "d25", name: "泰式青木瓜沙拉", desc: "酸辣开胃，低卡轻食", price: 22, emoji: "🥗", sales: 203 },
        ],
      },
      {
        group: "整果",
        items: [
          { id: "d26", name: "阳光玫瑰青提(500g)", desc: "无籽脆甜，果香浓郁", price: 29, emoji: "🍇", sales: 312 },
        ],
      },
    ],
  },
  {
    id: "s6",
    name: "深夜烧烤研究所",
    cover: "🍢",
    bg: "linear-gradient(135deg, #fde2cf, #fff6ef)",
    rating: 4.6,
    sales: 1870,
    deliveryTime: 38,
    deliveryFee: 4,
    minOrder: 30,
    promo: "满 60 减 12",
    tags: ["夜宵首选", "炭火现烤"],
    category: "bbq",
    notice: "营业至凌晨 2 点，炭火慢烤",
    menu: [
      {
        group: "烤串",
        items: [
          { id: "d27", name: "羊肉串(10串)", desc: "内蒙羔羊肉，孜然椒盐", price: 35, emoji: "🍢", sales: 720 },
          { id: "d28", name: "烤鸡翅(4只)", desc: "蜜汁微辣，外焦里嫩", price: 26, emoji: "🍗", sales: 501 },
          { id: "d29", name: "烤茄子", desc: "蒜蓉肉末铺满，软糯入味", price: 12, emoji: "🍆", sales: 388 },
        ],
      },
      {
        group: "主食小吃",
        items: [
          { id: "d30", name: "烤冷面", desc: "东北风味，酸甜微辣", price: 10, emoji: "🥞", sales: 344 },
          { id: "d31", name: "冰镇啤酒(500ml)", desc: "配烤串更爽", price: 8, emoji: "🍺", sales: 410 },
        ],
      },
    ],
  },
  {
    id: "s7",
    name: "和风食堂 · 日式定食",
    cover: "🍣",
    bg: "linear-gradient(135deg, #ffe9d8, #fff9f2)",
    rating: 4.9,
    sales: 2760,
    deliveryTime: 35,
    deliveryFee: 3,
    minOrder: 25,
    promo: "满 45 减 10",
    tags: ["现做寿司", "精致便当"],
    category: "japan",
    notice: "寿司现点现卷，芥末酱油随餐",
    menu: [
      {
        group: "寿司刺身",
        items: [
          { id: "d32", name: "三文鱼厚切寿司(6贯)", desc: "挪威三文鱼，厚切入口即化", price: 42, emoji: "🍣", sales: 388 },
          { id: "d33", name: "鳗鱼手握(4贯)", desc: "蒲烧鳗鱼，酱香回甜", price: 32, emoji: "🍙", sales: 256 },
        ],
      },
      {
        group: "定食套餐",
        items: [
          { id: "d34", name: "照烧鸡腿定食", desc: "配米饭、味噌汤、小菜", price: 38, emoji: "🍱", sales: 420 },
          { id: "d35", name: "日式咖喱猪排饭", desc: "猪排现炸，咖喱微甜", price: 36, emoji: "🍛", sales: 355 },
        ],
      },
    ],
  },
  {
    id: "s8",
    name: "那不勒斯披萨工坊",
    cover: "🍕",
    bg: "linear-gradient(135deg, #ffe6cf, #fff8f1)",
    rating: 4.7,
    sales: 1540,
    deliveryTime: 40,
    deliveryFee: 5,
    minOrder: 40,
    promo: "披萨第二份半价",
    tags: ["手工饼底", "窑炉烤制"],
    category: "west",
    notice: "饼底当日发酵，窑炉 90 秒出炉",
    menu: [
      {
        group: "经典披萨",
        items: [
          { id: "d36", name: "玛格丽特披萨(9寸)", desc: "番茄、马苏里拉、罗勒叶", price: 48, emoji: "🍕", sales: 288 },
          { id: "d37", name: "夏威夷披萨(9寸)", desc: "菠萝与火腿的经典组合", price: 52, emoji: "🍍", sales: 205 },
        ],
      },
      {
        group: "意面小食",
        items: [
          { id: "d38", name: "奶油培根意面", desc: "奶油白酱，培根焦香", price: 32, emoji: "🍝", sales: 176 },
          { id: "d39", name: "香烤鸡翅(6只)", desc: "秘制腌料，配蒜香蘸酱", price: 28, emoji: "🍗", sales: 142 },
        ],
      },
    ],
  },
  {
    id: "s9",
    name: "阿婆卤味小吃",
    cover: "🥟",
    bg: "linear-gradient(135deg, #ffe8d1, #fff9f2)",
    rating: 4.8,
    sales: 3020,
    deliveryTime: 30,
    deliveryFee: 2,
    minOrder: 15,
    promo: "满 25 减 5",
    tags: ["秘制卤水", "下饭神器"],
    category: "snack",
    notice: "卤水老汤传承三十年，每日现卤",
    menu: [
      {
        group: "招牌卤味",
        items: [
          { id: "d40", name: "卤鸭脖(200g)", desc: "麻辣入味，越啃越香", price: 18, emoji: "🍗", sales: 620 },
          { id: "d41", name: "卤味拼盘", desc: "鸭翅、豆干、藕片、海带", price: 26, emoji: "🥡", sales: 488 },
          { id: "d42", name: "五香卤蛋(2个)", desc: "入味弹嫩，蛋白 Q 弹", price: 6, emoji: "🥚", sales: 350 },
        ],
      },
      {
        group: "主食",
        items: [
          { id: "d43", name: "卤肉饭", desc: "肥瘦相间，卤汁拌饭", price: 20, emoji: "🍚", sales: 410 },
        ],
      },
    ],
  },
  {
    id: "s10",
    name: "轻食沙拉实验室",
    cover: "🥗",
    bg: "linear-gradient(135deg, #e6f7e2, #f8fff6)",
    rating: 4.6,
    sales: 1320,
    deliveryTime: 26,
    deliveryFee: 3,
    minOrder: 18,
    promo: "轻食卡路里标注",
    tags: ["低卡健康", "健身友好"],
    category: "fastfood",
    notice: "每份沙拉标注热量，酱料可选",
    menu: [
      {
        group: "能量沙拉",
        items: [
          { id: "d44", name: "鸡胸肉牛油果沙拉", desc: "约 380 大卡，油醋汁", price: 28, emoji: "🥗", sales: 302 },
          { id: "d45", name: "金枪鱼藜麦沙拉", desc: "约 420 大卡，高蛋白", price: 30, emoji: "🐟", sales: 210 },
        ],
      },
      {
        group: "健康饮品",
        items: [
          { id: "d46", name: "羽衣甘蓝苹果汁", desc: "冷压鲜榨，无添加", price: 16, emoji: "🥬", sales: 158 },
        ],
      },
    ],
  },
];

const SORTS = [
  { id: "default", name: "综合排序" },
  { id: "sales", name: "销量最高" },
  { id: "rating", name: "评分最好" },
  { id: "distance", name: "距离最近" },
];

const DELIVERY_TIMES = ["立即送出", "12:30", "13:00", "18:00", "18:30"];
