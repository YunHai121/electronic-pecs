/**
 * 电子PECS核心预设词库 (Core Preset Vocabulary - 小程序同款彩色图标版)
 * 采用国际临床AAC通用 Fitzgerald Key 词性色彩编码标准 + 小程序同款直观 Emoji 图标
 */

const FITZGERALD_COLORS = {
  starter: { bg: "#EFF6FF", border: "#3B82F6", badge: "句首" },
  social:  { bg: "#F5F3FF", border: "#8B5CF6", badge: "社交" },
  noun:    { bg: "#FFF7ED", border: "#F97316", badge: "名词" },
  verb:    { bg: "#F0FDF4", border: "#22C55E", badge: "动词" },
  adj:     { bg: "#F0F9FF", border: "#0EA5E9", badge: "感受" },
  people:  { bg: "#FEFCE8", border: "#EAB308", badge: "人物" },
  neutral: { bg: "#F8FAFC", border: "#94A3B8", badge: "干扰" }
};

// 句式起始卡列表 (支持 PECS Phase IV 请求、拒绝、Phase VI 陈述「我看到」「这是」「我有」)
const STARTER_CARDS = [
  { id: "core_want",     text: "我想要", pinyin: "wǒ xiǎng yào", category: "social", pos: "starter", tags: ["always", "general"], color: "#EFF6FF", borderColor: "#3B82F6", icon: "🙋" },
  { id: "core_see",      text: "我看到", pinyin: "wǒ kàn jiàn",  category: "social", pos: "starter", tags: ["class", "outdoor", "phase6"], color: "#ECFDF5", borderColor: "#10B981", icon: "👀" },
  { id: "core_this",     text: "这是",   pinyin: "zhè shì",      category: "social", pos: "starter", tags: ["class", "phase6"], color: "#FEF3C7", borderColor: "#F59E0B", icon: "👉" },
  { id: "core_have",     text: "我有",   pinyin: "wǒ yǒu",       category: "social", pos: "starter", tags: ["class", "phase6"], color: "#E0F2FE", borderColor: "#0284C7", icon: "🤲" },
  { id: "core_not_want", text: "我不要", pinyin: "wǒ bú yào",    category: "social", pos: "starter", tags: ["always", "emotion"], color: "#FEF2F2", borderColor: "#EF4444", icon: "🙅" },
  { id: "core_feel",     text: "我感觉", pinyin: "wǒ gǎn jué",   category: "social", pos: "starter", tags: ["always", "emotion"], color: "#F5F3FF", borderColor: "#8B5CF6", icon: "💭" }
];

const DEFAULT_CARDS = [
  ...STARTER_CARDS,
  // --- 社交与礼貌 (Social) ---
  { id: "core_thanks", text: "谢谢",   pinyin: "xiè xie",      category: "social", pos: "social", tags: ["always", "social"], color: "#F5F3FF", borderColor: "#8B5CF6", icon: "🙏" },
  { id: "core_help",   text: "帮帮我", pinyin: "bāng bang wǒ", category: "social", pos: "social", tags: ["always", "class", "game"], color: "#FEF2F2", borderColor: "#EF4444", icon: "🆘" },
  { id: "core_more",   text: "还要",   pinyin: "hái yào",      category: "social", pos: "social", tags: ["always", "meal", "game"], color: "#F5F3FF", borderColor: "#8B5CF6", icon: "➕" },

  // --- 食物与饮品 (Food & Drink - 名词橙色系) ---
  { id: "food_water",   text: "水",   pinyin: "shuǐ",       category: "food", pos: "noun", tags: ["meal", "outdoor", "always"], color: "#FFF7ED", borderColor: "#F97316", icon: "💧" },
  { id: "food_milk",    text: "牛奶", pinyin: "niú nǎi",    category: "food", pos: "noun", tags: ["meal", "breakfast"], color: "#FFF7ED", borderColor: "#F97316", icon: "🥛" },
  { id: "food_apple",   text: "苹果", pinyin: "píng guǒ",   category: "food", pos: "noun", tags: ["meal", "snack"], color: "#FFF7ED", borderColor: "#F97316", icon: "🍎" },
  { id: "food_banana",  text: "香蕉", pinyin: "xiāng jiāo", category: "food", pos: "noun", tags: ["meal", "snack"], color: "#FFF7ED", borderColor: "#F97316", icon: "🍌" },
  { id: "food_biscuit", text: "饼干", pinyin: "bǐng gān",   category: "food", pos: "noun", tags: ["snack", "game"], color: "#FFF7ED", borderColor: "#F97316", icon: "🍪" },
  { id: "food_bread",   text: "面包", pinyin: "miàn bāo",   category: "food", pos: "noun", tags: ["meal", "breakfast"], color: "#FFF7ED", borderColor: "#F97316", icon: "🍞" },
  { id: "food_rice",    text: "米饭", pinyin: "mǐ fàn",     category: "food", pos: "noun", tags: ["meal"], color: "#FFF7ED", borderColor: "#F97316", icon: "🍚" },
  { id: "food_egg",     text: "鸡蛋", pinyin: "jī dàn",     category: "food", pos: "noun", tags: ["meal", "breakfast"], color: "#FFF7ED", borderColor: "#F97316", icon: "🥚" },

  // --- 玩具与游戏 (Toys & Play - 名词橙色系) ---
  { id: "toy_blocks",  text: "积木",   pinyin: "jī mù",        category: "toy", pos: "noun", tags: ["game", "class"], color: "#FFF7ED", borderColor: "#F97316", icon: "🧱" },
  { id: "toy_car",     text: "小汽车", pinyin: "xiǎo qì chē",  category: "toy", pos: "noun", tags: ["game", "outdoor"], color: "#FFF7ED", borderColor: "#F97316", icon: "🚗" },
  { id: "toy_bubbles", text: "吹泡泡", pinyin: "chuī pào pao", category: "toy", pos: "noun", tags: ["game", "outdoor"], color: "#FFF7ED", borderColor: "#F97316", icon: "🫧" },
  { id: "toy_book",    text: "绘本",   pinyin: "huì běn",      category: "toy", pos: "noun", tags: ["class", "game"], color: "#FFF7ED", borderColor: "#F97316", icon: "📖" },
  { id: "toy_ball",    text: "皮球",   pinyin: "pí qiú",       category: "toy", pos: "noun", tags: ["game", "outdoor"], color: "#FFF7ED", borderColor: "#F97316", icon: "⚽" },
  { id: "toy_puzzle",  text: "拼图",   pinyin: "pīn tú",       category: "toy", pos: "noun", tags: ["class", "game"], color: "#FFF7ED", borderColor: "#F97316", icon: "🧩" },
  { id: "toy_music",   text: "音乐",   pinyin: "yīn yuè",      category: "toy", pos: "noun", tags: ["game", "emotion"], color: "#FFF7ED", borderColor: "#F97316", icon: "🎵" },

  // --- 动作与动词 (Actions - 动词绿色系) ---
  { id: "act_eat",  text: "吃",     pinyin: "chī",        category: "action", pos: "verb", tags: ["meal", "always"], color: "#F0FDF4", borderColor: "#22C55E", icon: "🍽️" },
  { id: "act_drink",text: "喝",     pinyin: "hē",         category: "action", pos: "verb", tags: ["meal", "always"], color: "#F0FDF4", borderColor: "#22C55E", icon: "🥤" },
  { id: "act_hug",  text: "抱抱",   pinyin: "bào bao",    category: "action", pos: "verb", tags: ["emotion", "always"], color: "#F0FDF4", borderColor: "#22C55E", icon: "🫂" },
  { id: "act_play", text: "玩",     pinyin: "wán",        category: "action", pos: "verb", tags: ["game", "outdoor"], color: "#F0FDF4", borderColor: "#22C55E", icon: "🤸" },
  { id: "act_stop", text: "停下",   pinyin: "tíng xià",   category: "action", pos: "verb", tags: ["always", "class"], color: "#F0FDF4", borderColor: "#22C55E", icon: "🛑" },
  { id: "act_go",   text: "出去玩", pinyin: "chū qù wán", category: "action", pos: "verb", tags: ["outdoor", "always"], color: "#F0FDF4", borderColor: "#22C55E", icon: "🚪" },

  // --- 日常与自理 (Daily Routine - 动词绿色系) ---
  { id: "daily_toilet",  text: "去厕所", pinyin: "qù cè suǒ",  category: "daily", pos: "verb", tags: ["toilet", "always"], color: "#F0FDF4", borderColor: "#22C55E", icon: "🚽" },
  { id: "daily_wash",    text: "洗手",   pinyin: "xǐ shǒu",    category: "daily", pos: "verb", tags: ["toilet", "meal"], color: "#F0FDF4", borderColor: "#22C55E", icon: "🧼" },
  { id: "daily_sleep",   text: "睡觉",   pinyin: "shuì jiào",  category: "daily", pos: "verb", tags: ["night", "rest"], color: "#F0FDF4", borderColor: "#22C55E", icon: "😴" },
  { id: "daily_clothes", text: "穿衣服", pinyin: "chuān yī fu",category: "daily", pos: "verb", tags: ["morning", "outdoor"], color: "#F0FDF4", borderColor: "#22C55E", icon: "👕" },

  // --- 情绪表达 (Emotions - 感受蓝色系) ---
  { id: "emo_happy", text: "开心",   pinyin: "kāi xīn",   category: "emotion", pos: "adj", tags: ["emotion", "always"], color: "#F0F9FF", borderColor: "#0EA5E9", icon: "😊" },
  { id: "emo_sad",   text: "难过",   pinyin: "nán guò",   category: "emotion", pos: "adj", tags: ["emotion", "always"], color: "#F0F9FF", borderColor: "#0EA5E9", icon: "😢" },
  { id: "emo_angry", text: "生气",   pinyin: "shēng qì",  category: "emotion", pos: "adj", tags: ["emotion", "always"], color: "#F0F9FF", borderColor: "#0EA5E9", icon: "😠" },
  { id: "emo_pain",  text: "不舒服", pinyin: "bù shū fu", category: "emotion", pos: "adj", tags: ["emotion", "always"], color: "#F0F9FF", borderColor: "#0EA5E9", icon: "🤒" },

  // --- 人物与称谓 (People - 人物黄色系) ---
  { id: "person_mom",     text: "妈妈", pinyin: "mā ma",   category: "people", pos: "people", tags: ["always", "social"], color: "#FEFCE8", borderColor: "#EAB308", icon: "👩" },
  { id: "person_dad",     text: "爸爸", pinyin: "bà ba",   category: "people", pos: "people", tags: ["always", "social"], color: "#FEFCE8", borderColor: "#EAB308", icon: "👨" },
  { id: "person_teacher", text: "老师", pinyin: "lǎo shī", category: "people", pos: "people", tags: ["class", "always"], color: "#FEFCE8", borderColor: "#EAB308", icon: "👩‍🏫" }
];

// Phase III 3A：不喜欢/无关干扰物卡
const NON_PREFERRED_CARDS = [
  { id: "dist_stone", text: "小石头", pinyin: "xiǎo shí tou", category: "neutral", pos: "neutral", tags: ["distractor"], color: "#F1F5F9", borderColor: "#94A3B8", icon: "🪨" },
  { id: "dist_sock",  text: "旧袜子", pinyin: "jiù wà zi",    category: "neutral", pos: "neutral", tags: ["distractor"], color: "#F1F5F9", borderColor: "#94A3B8", icon: "🧦" },
  { id: "dist_cup",   text: "空纸杯", pinyin: "kōng zhǐ bēi", category: "neutral", pos: "neutral", tags: ["distractor"], color: "#F1F5F9", borderColor: "#94A3B8", icon: "🥤" },
  { id: "dist_leaf",  text: "干树叶", pinyin: "gān shù yè",   category: "neutral", pos: "neutral", tags: ["distractor"], color: "#F1F5F9", borderColor: "#94A3B8", icon: "🍂" }
];

// Phase VI：熟悉但非最喜欢的日常陈述物品
const FAMILIAR_COMMENT_CARDS = [
  { id: "comm_dog",    text: "小狗", pinyin: "xiǎo gǒu", category: "comment", pos: "noun", tags: ["phase6"], color: "#FFF7ED", borderColor: "#F97316", icon: "🐶" },
  { id: "comm_flower", text: "花朵", pinyin: "huā duǒ",  category: "comment", pos: "noun", tags: ["phase6"], color: "#FFF7ED", borderColor: "#F97316", icon: "🌸" },
  { id: "comm_tree",   text: "大树", pinyin: "dà shù",   category: "comment", pos: "noun", tags: ["phase6"], color: "#FFF7ED", borderColor: "#F97316", icon: "🌳" },
  { id: "comm_chair",  text: "椅子", pinyin: "yǐ zi",    category: "comment", pos: "noun", tags: ["phase6"], color: "#FFF7ED", borderColor: "#F97316", icon: "🪑" },
  { id: "comm_cup",    text: "杯子", pinyin: "bēi zi",   category: "comment", pos: "noun", tags: ["phase6"], color: "#FFF7ED", borderColor: "#F97316", icon: "☕" }
];

// 虚拟沟通伙伴卡通形象 (支持等待/伸手接卡/开心鼓掌三种状态)
const VIRTUAL_PARTNERS = {
  star: {
    id: 'star',
    name: '星宝伙伴',
    role: '同龄卡通伙伴',
    renderSVG: (mood = 'waiting') => {
      const smile = mood === 'happy'
        ? `<path d="M24 38c3 6 13 6 16 0" stroke="#B45309" stroke-width="3" stroke-linecap="round" fill="#F87171"/>`
        : `<path d="M26 38c2 3 10 3 12 0" stroke="#B45309" stroke-width="2.5" stroke-linecap="round"/>`;
      const hand = mood === 'reaching'
        ? `<path d="M46 42l12-6" stroke="#FDE68A" stroke-width="6" stroke-linecap="round"/><circle cx="58" cy="36" r="4" fill="#FDE68A" stroke="#D97706" stroke-width="1.5"/>`
        : mood === 'happy'
        ? `<path d="M14 40l-6-8M50 40l6-8" stroke="#FDE68A" stroke-width="5" stroke-linecap="round"/>`
        : `<path d="M16 44l-4 8M48 44l4 8" stroke="#FDE68A" stroke-width="5" stroke-linecap="round"/>`;
      return `<svg viewBox="0 0 64 64" fill="none">
        <defs><radialGradient id="g_prt_star" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#FEF08A"/><stop offset="1" stop-color="#F59E0B"/></radialGradient></defs>
        <circle cx="32" cy="32" r="20" fill="url(#g_prt_star)" stroke="#D97706" stroke-width="2.2"/>
        <path d="M16 24c2-8 10-12 16-12s14 4 16 12" fill="#38BDF8"/>
        <circle cx="25" cy="29" r="2.5" fill="#1E293B"/><circle cx="39" cy="29" r="2.5" fill="#1E293B"/>
        <circle cx="20" cy="34" r="3" fill="#FDA4AF" fill-opacity="0.6"/><circle cx="44" cy="34" r="3" fill="#FDA4AF" fill-opacity="0.6"/>
        ${smile}${hand}
      </svg>`;
    }
  },
  teacher: {
    id: 'teacher',
    name: '乐乐老师',
    role: '温柔特教伙伴',
    renderSVG: (mood = 'waiting') => {
      const smile = mood === 'happy'
        ? `<path d="M25 37c3 5 11 5 14 0" stroke="#DB2777" stroke-width="3" stroke-linecap="round"/>`
        : `<path d="M27 37c2 2 8 2 10 0" stroke="#DB2777" stroke-width="2.5" stroke-linecap="round"/>`;
      return `<svg viewBox="0 0 64 64" fill="none">
        <path d="M15 28c0-10 7-17 17-17s17 7 17 17v12H15V28z" fill="#78350F"/>
        <circle cx="32" cy="29" r="14" fill="#FEF3C7" stroke="#D97706" stroke-width="2"/>
        <circle cx="27" cy="28" r="2.2" fill="#1E293B"/><circle cx="37" cy="28" r="2.2" fill="#1E293B"/>
        ${smile}
        <path d="M16 56c0-8 7-13 16-13s16 5 16 13" fill="#34D399" stroke="#059669" stroke-width="2.2"/>
      </svg>`;
    }
  }
};

// 常用生活汉字快速自动注音字典
const PINYIN_DICT = {
  "草": "cǎo", "莓": "méi", "海": "hǎi", "苔": "tái", "西": "xī", "瓜": "guā",
  "橙": "chéng", "子": "zi", "葡": "pú", "萄": "táo", "酸": "suān", "奶": "nǎi",
  "蛋": "dàn", "糕": "gāo", "糖": "táng", "果": "guǒ", "汁": "zhī", "水": "shuǐ",
  "面": "miàn", "条": "tiáo", "饺": "jiǎo", "包": "bāo", "肉": "ròu", "鱼": "yú",
  "鸡": "jī", "菜": "cài", "饭": "fàn", "汤": "tāng", "茶": "chá", "杯": "bēi",
  "碗": "wǎn", "勺": "sháo", "筷": "kuài", "球": "qiú", "车": "chē", "船": "chuán",
  "飞": "fēi", "机": "jī", "画": "huà", "笔": "bǐ", "纸": "zhǐ", "书": "shū",
  "滑": "huá", "梯": "tī", "秋": "qiū", "千": "qiān", "公": "gōng", "园": "yuán",
  "家": "jiā", "学": "xué", "校": "xiào", "医": "yī", "院": "yuàn", "狗": "gǒu",
  "猫": "māo", "鸟": "niǎo", "花": "huā", "树": "shù", "太": "tài", "阳": "yáng",
  "月": "yuè", "亮": "liàng", "星": "xīng", "雨": "yǔ", "雪": "xuě", "风": "fēng",
  "热": "rè", "冷": "lěng", "渴": "kě", "饿": "è", "累": "lèi", "怕": "pà",
  "哭": "kū", "笑": "xiào", "跑": "pǎo", "跳": "tiào", "坐": "zuò", "站": "zhàn",
  "看": "kàn", "听": "tīng", "说": "shuō", "唱": "chàng", "睡": "shuì", "醒": "xǐng",
  "洗": "xǐ", "擦": "cā", "穿": "chuān", "脱": "tuō", "开": "kāi", "关": "guān",
  "大": "dà", "小": "xiǎo", "多": "duō", "少": "shǎo", "好": "hǎo", "坏": "huài",
  "红": "hóng", "黄": "huáng", "蓝": "lán", "绿": "lǜ", "白": "bái", "黑": "hēi",
  "爷": "yé", "外": "wài", "婆": "pó", "哥": "gē", "姐": "jiě",
  "弟": "dì", "妹": "mèi", "叔": "shū", "姨": "yí", "我": "wǒ", "你": "nǐ", "他": "tā",
  "休": "xiū", "息": "xi", "电": "diàn", "视": "shì", "手": "shǒu", "鞋": "xié", "袜": "wà"
};

function autoGeneratePinyin(text) {
  if (!text) return "";
  return Array.from(text.trim()).map(ch => PINYIN_DICT[ch] || "").filter(Boolean).join(" ");
}

const CONTEXT_DEFINITIONS = [
  { id: "auto", name: "智能感知", icon: "✨", desc: "依据当前时间和活跃度动态推荐" },
  { id: "snack", name: "进餐点心", icon: "🥣", desc: "用餐、喝水、水果零食推荐", filterTags: ["meal", "snack"] },
  { id: "class", name: "桌面课堂", icon: "🎨", desc: "课堂练习、指令与桌面教具", filterTags: ["class", "social"] },
  { id: "game", name: "游戏娱乐", icon: "🧸", desc: "玩具、积木、音乐与互动", filterTags: ["game"] },
  { id: "toilet", name: "生活自理", icon: "🚽", desc: "如厕、洗手、睡觉、穿衣服", filterTags: ["toilet", "daily"] },
  { id: "emotion", name: "情绪感受", icon: "❤️", desc: "开心、不舒服、抱抱、难过", filterTags: ["emotion"] },
  { id: "outdoor", name: "外出公园", icon: "🌳", desc: "散步、小汽车、泡泡、回家", filterTags: ["outdoor"] }
];

const CATEGORY_DEFINITIONS = [
  { id: "all", name: "全部", icon: "🗂️" },
  { id: "food", name: "食物", icon: "🍽️" },
  { id: "toy", name: "玩具", icon: "🧸" },
  { id: "action", name: "动作", icon: "🏃" },
  { id: "daily", name: "自理", icon: "🧻" },
  { id: "emotion", name: "情绪", icon: "❤️" },
  { id: "people", name: "人物", icon: "👨‍👩‍👧" },
  { id: "social", name: "社交", icon: "🤝" }
];
