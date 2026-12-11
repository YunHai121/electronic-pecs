/**
 * 电子PECS核心预设词库 (Core Preset Vocabulary - 具象卡通视觉版)
 * 采用国际临床AAC通用 Fitzgerald Key 词性色彩编码标准：
 * - 社交/礼貌/句式起始：淡紫/浅蓝
 * - 名词(食物/玩具/日常物品)：暖橙/琥珀
 * - 动词/动作：柔绿
 * - 形容词/情绪感受：浅蓝
 * - 人物称谓：柔黄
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
  {
    id: "core_want",
    text: "我想要",
    pinyin: "wǒ xiǎng yào",
    category: "social",
    pos: "starter",
    tags: ["always", "general"],
    color: "#EFF6FF",
    borderColor: "#3B82F6",
    icon: `<svg viewBox="0 0 64 64" fill="none">
      <circle cx="28" cy="20" r="10" fill="#FDE68A" stroke="#D97706" stroke-width="2.5"/>
      <circle cx="25" cy="19" r="1.5" fill="#1E293B"/><circle cx="31" cy="19" r="1.5" fill="#1E293B"/>
      <path d="M25 23c2 2 4 2 6 0" stroke="#D97706" stroke-width="2" stroke-linecap="round"/>
      <path d="M14 50c0-8 6-14 14-14s14 6 14 14" fill="#60A5FA" stroke="#2563EB" stroke-width="2.5"/>
      <path d="M36 32l14-4" stroke="#FDE68A" stroke-width="6" stroke-linecap="round"/>
      <circle cx="51" cy="27" r="4" fill="#FDE68A" stroke="#D97706" stroke-width="2"/>
      <path d="M46 16l3-3m5 5l3-1" stroke="#F59E0B" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: "core_see",
    text: "我看到",
    pinyin: "wǒ kàn jiàn",
    category: "social",
    pos: "starter",
    tags: ["class", "outdoor", "phase6"],
    color: "#ECFDF5",
    borderColor: "#10B981",
    icon: `<svg viewBox="0 0 64 64" fill="none">
      <ellipse cx="22" cy="32" rx="12" ry="15" fill="#FFFFFF" stroke="#059669" stroke-width="3"/>
      <ellipse cx="42" cy="32" rx="12" ry="15" fill="#FFFFFF" stroke="#059669" stroke-width="3"/>
      <circle cx="24" cy="32" r="5" fill="#1E293B"/><circle cx="44" cy="32" r="5" fill="#1E293B"/>
      <circle cx="25.5" cy="30" r="1.8" fill="#FFFFFF"/><circle cx="45.5" cy="30" r="1.8" fill="#FFFFFF"/>
      <path d="M10 18c4-3 10-3 14 0M40 18c4-3 10-3 14 0" stroke="#059669" stroke-width="3" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: "core_this",
    text: "这是",
    pinyin: "zhè shì",
    category: "social",
    pos: "starter",
    tags: ["class", "phase6"],
    color: "#FEF3C7",
    borderColor: "#F59E0B",
    icon: `<svg viewBox="0 0 64 64" fill="none">
      <rect x="14" y="28" width="22" height="22" rx="6" fill="#FDE68A" stroke="#D97706" stroke-width="2.5"/>
      <path d="M46 20L32 34" stroke="#2563EB" stroke-width="4" stroke-linecap="round"/>
      <path d="M32 26v8h8" stroke="#2563EB" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="48" cy="18" r="6" fill="#93C5FD" stroke="#2563EB" stroke-width="2.5"/>
    </svg>`
  },
  {
    id: "core_have",
    text: "我有",
    pinyin: "wǒ yǒu",
    category: "social",
    pos: "starter",
    tags: ["class", "phase6"],
    color: "#E0F2FE",
    borderColor: "#0284C7",
    icon: `<svg viewBox="0 0 64 64" fill="none">
      <path d="M16 36c0-4 4-8 16-8s16 4 16 8v12c0 4-4 6-16 6s-16-2-16-6V36z" fill="#FDE68A" stroke="#D97706" stroke-width="2.5"/>
      <circle cx="32" cy="24" r="10" fill="#FB7185" stroke="#E11D48" stroke-width="2.5"/>
      <path d="M29 21l3-3 3 3" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: "core_not_want",
    text: "我不要",
    pinyin: "wǒ bú yào",
    category: "social",
    pos: "starter",
    tags: ["always", "emotion"],
    color: "#FEF2F2",
    borderColor: "#EF4444",
    icon: `<svg viewBox="0 0 64 64" fill="none">
      <circle cx="32" cy="32" r="22" fill="#FEE2E2" stroke="#EF4444" stroke-width="3"/>
      <path d="M24 22v18M32 18v22M40 22v18" stroke="#DC2626" stroke-width="3.5" stroke-linecap="round"/>
      <line x1="16" y1="48" x2="48" y2="16" stroke="#DC2626" stroke-width="4" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: "core_feel",
    text: "我感觉",
    pinyin: "wǒ gǎn jué",
    category: "social",
    pos: "starter",
    tags: ["always", "emotion"],
    color: "#F5F3FF",
    borderColor: "#8B5CF6",
    icon: `<svg viewBox="0 0 64 64" fill="none">
      <path d="M32 52S10 38 10 23a11 11 0 0122-2 11 11 0 0122 2c0 15-22 29-22 29z" fill="#F472B6" stroke="#DB2777" stroke-width="2.5" stroke-linejoin="round"/>
      <circle cx="24" cy="22" r="3" fill="#FCE7F3"/>
    </svg>`
  }
];

const DEFAULT_CARDS = [
  ...STARTER_CARDS,
  // --- 社交与礼貌 (Social) ---
  {
    id: "core_thanks",
    text: "谢谢",
    pinyin: "xiè xie",
    category: "social",
    pos: "social",
    tags: ["always", "social"],
    color: "#F5F3FF",
    borderColor: "#8B5CF6",
    icon: `<svg viewBox="0 0 64 64" fill="none">
      <circle cx="32" cy="34" r="20" fill="#DDD6FE" stroke="#7C3AED" stroke-width="2.5"/>
      <path d="M22 36c3 6 17 6 20 0" stroke="#7C3AED" stroke-width="3" stroke-linecap="round"/>
      <circle cx="25" cy="28" r="2.5" fill="#5B21B6"/><circle cx="39" cy="28" r="2.5" fill="#5B21B6"/>
      <path d="M32 10l3 6 6 1-4 4 1 6-6-3-6 3 1-6-4-4 6-1z" fill="#FBBF24" stroke="#D97706" stroke-width="1.5"/>
    </svg>`
  },
  {
    id: "core_help",
    text: "帮帮我",
    pinyin: "bāng bang wǒ",
    category: "social",
    pos: "social",
    tags: ["always", "class", "game"],
    color: "#FEF2F2",
    borderColor: "#EF4444",
    icon: `<svg viewBox="0 0 64 64" fill="none">
      <circle cx="32" cy="32" r="22" fill="#FEE2E2" stroke="#EF4444" stroke-width="2.5"/>
      <rect x="27" y="16" width="10" height="32" rx="4" fill="#EF4444"/>
      <rect x="16" y="27" width="32" height="10" rx="4" fill="#EF4444"/>
    </svg>`
  },
  {
    id: "core_more",
    text: "还要",
    pinyin: "hái yào",
    category: "social",
    pos: "social",
    tags: ["always", "meal", "game"],
    color: "#F5F3FF",
    borderColor: "#8B5CF6",
    icon: `<svg viewBox="0 0 64 64" fill="none">
      <circle cx="24" cy="34" r="12" fill="#C4B5FD" stroke="#7C3AED" stroke-width="2.5"/>
      <circle cx="42" cy="30" r="12" fill="#A78BFA" stroke="#6D28D9" stroke-width="2.5"/>
      <path d="M42 24v12M36 30h12" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round"/>
    </svg>`
  },

  // --- 食物与饮品 (Food & Drink - 名词橙色系) ---
  {
    id: "food_water",
    text: "水",
    pinyin: "shuǐ",
    category: "food",
    pos: "noun",
    tags: ["meal", "outdoor", "always"],
    color: "#FFF7ED",
    borderColor: "#F97316",
    icon: `<svg viewBox="0 0 64 64" fill="none">
      <path d="M32 10c0 10-15 24-15 34a15 15 0 0030 0c0-10-15-24-15-34z" fill="#38BDF8" stroke="#0284C7" stroke-width="2.5"/>
      <path d="M25 42c0 4 3 7 7 7" stroke="#E0F2FE" stroke-width="3" stroke-linecap="round"/>
      <circle cx="27" cy="32" r="2.5" fill="#E0F2FE"/>
    </svg>`
  },
  {
    id: "food_milk",
    text: "牛奶",
    pinyin: "niú nǎi",
    category: "food",
    pos: "noun",
    tags: ["meal", "breakfast"],
    color: "#FFF7ED",
    borderColor: "#F97316",
    icon: `<svg viewBox="0 0 64 64" fill="none">
      <rect x="20" y="18" width="24" height="36" rx="5" fill="#FFFFFF" stroke="#0284C7" stroke-width="2.5"/>
      <path d="M20 26l12-10 12 10" fill="#BAE6FD" stroke="#0284C7" stroke-width="2.5" stroke-linejoin="round"/>
      <rect x="20" y="34" width="24" height="10" fill="#38BDF8"/>
      <circle cx="32" cy="39" r="3" fill="#FFFFFF"/>
    </svg>`
  },
  {
    id: "food_apple",
    text: "苹果",
    pinyin: "píng guǒ",
    category: "food",
    pos: "noun",
    tags: ["meal", "snack"],
    color: "#FFF7ED",
    borderColor: "#F97316",
    icon: `<svg viewBox="0 0 64 64" fill="none">
      <path d="M32 18c-5-4-15-4-19 5-5 12 1 30 19 32 18-2 24-20 19-32-4-9-14-9-19-5z" fill="#FB7185" stroke="#E11D48" stroke-width="2.5"/>
      <path d="M32 18V10" stroke="#78350F" stroke-width="3.5" stroke-linecap="round"/>
      <ellipse cx="38" cy="12" rx="6" ry="3.5" transform="rotate(-20 38 12)" fill="#4ADE80" stroke="#16A34A" stroke-width="2"/>
      <ellipse cx="23" cy="27" rx="3" ry="5" transform="rotate(18 23 27)" fill="#FECDD3"/>
    </svg>`
  },
  {
    id: "food_banana",
    text: "香蕉",
    pinyin: "xiāng jiāo",
    category: "food",
    pos: "noun",
    tags: ["meal", "snack"],
    color: "#FFF7ED",
    borderColor: "#F97316",
    icon: `<svg viewBox="0 0 64 64" fill="none">
      <path d="M14 42c8 13 29 14 40 1 3-4 4-9 2-13-8 7-21 7-29-2-4-5-6-11-6-16-6 9-9 20-7 30z" fill="#FACC15" stroke="#CA8A04" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M53 31l4-5" stroke="#78350F" stroke-width="3" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: "food_biscuit",
    text: "饼干",
    pinyin: "bǐng gān",
    category: "food",
    pos: "noun",
    tags: ["snack", "game"],
    color: "#FFF7ED",
    borderColor: "#F97316",
    icon: `<svg viewBox="0 0 64 64" fill="none">
      <circle cx="32" cy="32" r="22" fill="#FDBA74" stroke="#EA580C" stroke-width="2.5"/>
      <circle cx="24" cy="24" r="3" fill="#7C2D12"/>
      <circle cx="40" cy="25" r="2.8" fill="#7C2D12"/>
      <circle cx="31" cy="36" r="3.2" fill="#7C2D12"/>
      <circle cx="22" cy="39" r="2.5" fill="#7C2D12"/>
      <circle cx="41" cy="39" r="2.8" fill="#7C2D12"/>
    </svg>`
  },
  {
    id: "food_bread",
    text: "面包",
    pinyin: "miàn bāo",
    category: "food",
    pos: "noun",
    tags: ["meal", "breakfast"],
    color: "#FFF7ED",
    borderColor: "#F97316",
    icon: `<svg viewBox="0 0 64 64" fill="none">
      <path d="M12 32C12 19 21 14 32 14s20 5 20 18v16a4 4 0 01-4 4H16a4 4 0 01-4-4V32z" fill="#FDE68A" stroke="#D97706" stroke-width="2.5"/>
      <path d="M14 28c0-9 8-14 18-14s18 5 18 14" stroke="#B45309" stroke-width="4" stroke-linecap="round"/>
      <path d="M23 25l4 4m6-4l4 4" stroke="#D97706" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: "food_rice",
    text: "米饭",
    pinyin: "mǐ fàn",
    category: "food",
    pos: "noun",
    tags: ["meal"],
    color: "#FFF7ED",
    borderColor: "#F97316",
    icon: `<svg viewBox="0 0 64 64" fill="none">
      <path d="M16 30c4-11 28-11 32 0z" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2"/>
      <path d="M12 30h40c0 14-9 22-20 22S12 44 12 30z" fill="#38BDF8" stroke="#0284C7" stroke-width="2.5"/>
      <rect x="24" y="51" width="16" height="4" rx="2" fill="#0284C7"/>
      <circle cx="26" cy="24" r="1.5" fill="#94A3B8"/><circle cx="34" cy="23" r="1.5" fill="#94A3B8"/>
    </svg>`
  },
  {
    id: "food_egg",
    text: "鸡蛋",
    pinyin: "jī dàn",
    category: "food",
    pos: "noun",
    tags: ["meal", "breakfast"],
    color: "#FFF7ED",
    borderColor: "#F97316",
    icon: `<svg viewBox="0 0 64 64" fill="none">
      <path d="M32 10C22 10 15 24 15 38c0 9 7.5 16 17 16s17-7 17-16c0-14-7-28-17-28z" fill="#FEF3C7" stroke="#D97706" stroke-width="2.5"/>
      <ellipse cx="26" cy="26" rx="3" ry="6" transform="rotate(15 26 26)" fill="#FFFFFF"/>
    </svg>`
  },

  // --- 玩具与游戏 (Toys & Play - 名词橙色系) ---
  {
    id: "toy_blocks",
    text: "积木",
    pinyin: "jī mù",
    category: "toy",
    pos: "noun",
    tags: ["game", "class"],
    color: "#FFF7ED",
    borderColor: "#F97316",
    icon: `<svg viewBox="0 0 64 64" fill="none">
      <rect x="12" y="34" width="18" height="18" rx="3" fill="#4ADE80" stroke="#16A34A" stroke-width="2.5"/>
      <rect x="34" y="34" width="18" height="18" rx="3" fill="#60A5FA" stroke="#2563EB" stroke-width="2.5"/>
      <rect x="23" y="14" width="18" height="18" rx="3" fill="#FB7185" stroke="#E11D48" stroke-width="2.5"/>
    </svg>`
  },
  {
    id: "toy_car",
    text: "小汽车",
    pinyin: "xiǎo qì chē",
    category: "toy",
    pos: "noun",
    tags: ["game", "outdoor"],
    color: "#FFF7ED",
    borderColor: "#F97316",
    icon: `<svg viewBox="0 0 64 64" fill="none">
      <path d="M10 36l7-14h26l9 14v11H10V36z" fill="#F87171" stroke="#DC2626" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M21 24h18l5 10H16l5-10z" fill="#BAE6FD" stroke="#0284C7" stroke-width="2"/>
      <circle cx="20" cy="48" r="6" fill="#334155" stroke="#0F172A" stroke-width="2"/>
      <circle cx="20" cy="48" r="2.2" fill="#E2E8F0"/>
      <circle cx="44" cy="48" r="6" fill="#334155" stroke="#0F172A" stroke-width="2"/>
      <circle cx="44" cy="48" r="2.2" fill="#E2E8F0"/>
    </svg>`
  },
  {
    id: "toy_bubbles",
    text: "吹泡泡",
    pinyin: "chuī pào pao",
    category: "toy",
    pos: "noun",
    tags: ["game", "outdoor"],
    color: "#FFF7ED",
    borderColor: "#F97316",
    icon: `<svg viewBox="0 0 64 64" fill="none">
      <circle cx="22" cy="24" r="11" fill="#BAE6FD" fill-opacity="0.7" stroke="#0284C7" stroke-width="2.5"/>
      <circle cx="44" cy="18" r="8" fill="#FBCFE8" fill-opacity="0.7" stroke="#DB2777" stroke-width="2.5"/>
      <circle cx="42" cy="40" r="13" fill="#DDD6FE" fill-opacity="0.7" stroke="#7C3AED" stroke-width="2.5"/>
      <circle cx="18" cy="20" r="2.5" fill="#FFFFFF"/><circle cx="38" cy="35" r="3" fill="#FFFFFF"/>
      <path d="M12 52l12-12" stroke="#F59E0B" stroke-width="4" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: "toy_book",
    text: "绘本",
    pinyin: "huì běn",
    category: "toy",
    pos: "noun",
    tags: ["class", "game"],
    color: "#FFF7ED",
    borderColor: "#F97316",
    icon: `<svg viewBox="0 0 64 64" fill="none">
      <path d="M10 46c8-4 17-2 22 3 5-5 14-7 22-3V16c-8-4-17-2-22 3-5-5-14-7-22-3v30z" fill="#FEF08A" stroke="#CA8A04" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M32 19v30" stroke="#CA8A04" stroke-width="2.5"/>
      <circle cx="21" cy="29" r="4" fill="#FB7185"/><rect x="38" y="25" width="9" height="8" rx="2" fill="#60A5FA"/>
    </svg>`
  },
  {
    id: "toy_ball",
    text: "皮球",
    pinyin: "pí qiú",
    category: "toy",
    pos: "noun",
    tags: ["game", "outdoor"],
    color: "#FFF7ED",
    borderColor: "#F97316",
    icon: `<svg viewBox="0 0 64 64" fill="none">
      <circle cx="32" cy="32" r="22" fill="#FB923C" stroke="#EA580C" stroke-width="2.5"/>
      <path d="M32 10c7 10 7 34 0 44M11 25c12 4 30 4 42 0M11 39c12-4 30-4 42 0" stroke="#FFEDD5" stroke-width="2.5"/>
    </svg>`
  },
  {
    id: "toy_puzzle",
    text: "拼图",
    pinyin: "pīn tú",
    category: "toy",
    pos: "noun",
    tags: ["class", "game"],
    color: "#FFF7ED",
    borderColor: "#F97316",
    icon: `<svg viewBox="0 0 64 64" fill="none">
      <path d="M16 18h10a5 5 0 0110 0h10v10a5 5 0 010 10v10H36a5 5 0 01-10 0H16V38a5 5 0 010-10V18z" fill="#FDE047" stroke="#CA8A04" stroke-width="2.5"/>
    </svg>`
  },
  {
    id: "toy_music",
    text: "音乐",
    pinyin: "yīn yuè",
    category: "toy",
    pos: "noun",
    tags: ["game", "emotion"],
    color: "#FFF7ED",
    borderColor: "#F97316",
    icon: `<svg viewBox="0 0 64 64" fill="none">
      <circle cx="20" cy="46" r="7" fill="#818CF8" stroke="#4F46E5" stroke-width="2.5"/>
      <circle cx="44" cy="40" r="7" fill="#F472B6" stroke="#DB2777" stroke-width="2.5"/>
      <path d="M27 46V18l24-5v27" stroke="#4F46E5" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M27 24l24-5" stroke="#4F46E5" stroke-width="3"/>
    </svg>`
  },

  // --- 动作与动词 (Actions - 动词绿色系) ---
  {
    id: "act_eat",
    text: "吃",
    pinyin: "chī",
    category: "action",
    pos: "verb",
    tags: ["meal", "always"],
    color: "#F0FDF4",
    borderColor: "#22C55E",
    icon: `<svg viewBox="0 0 64 64" fill="none">
      <circle cx="32" cy="34" r="18" fill="#FFFFFF" stroke="#16A34A" stroke-width="2.5"/>
      <circle cx="32" cy="34" r="11" fill="#DCFCE7"/>
      <path d="M18 14v12a4 4 0 008 0V14M22 26v24M44 14v36" stroke="#15803D" stroke-width="3" stroke-linecap="round"/>
      <ellipse cx="44" cy="18" rx="4" ry="6" fill="#4ADE80" stroke="#15803D" stroke-width="2"/>
    </svg>`
  },
  {
    id: "act_drink",
    text: "喝",
    pinyin: "hē",
    category: "action",
    pos: "verb",
    tags: ["meal", "always"],
    color: "#F0FDF4",
    borderColor: "#22C55E",
    icon: `<svg viewBox="0 0 64 64" fill="none">
      <path d="M18 22h22v24a8 8 0 01-8 8h-6a8 8 0 01-8-8V22z" fill="#BAE6FD" stroke="#0284C7" stroke-width="2.5"/>
      <path d="M40 27h6a5 5 0 015 5v4a5 5 0 01-5 5h-6" stroke="#0284C7" stroke-width="3"/>
      <path d="M26 10l4 16" stroke="#F97316" stroke-width="3.5" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: "act_hug",
    text: "抱抱",
    pinyin: "bào bao",
    category: "action",
    pos: "verb",
    tags: ["emotion", "always"],
    color: "#F0FDF4",
    borderColor: "#22C55E",
    icon: `<svg viewBox="0 0 64 64" fill="none">
      <circle cx="24" cy="22" r="8" fill="#FDE68A" stroke="#D97706" stroke-width="2"/>
      <circle cx="40" cy="22" r="8" fill="#FDBA74" stroke="#EA580C" stroke-width="2"/>
      <path d="M14 48c0-8 5-13 11-13 3 0 6 2 7 5 1-3 4-5 7-5 6 0 11 5 11 13v4H14v-4z" fill="#86EFAC" stroke="#16A34A" stroke-width="2.5"/>
      <path d="M32 14l2-3 2 3-2 3z" fill="#FB7185"/>
    </svg>`
  },
  {
    id: "act_play",
    text: "玩",
    pinyin: "wán",
    category: "action",
    pos: "verb",
    tags: ["game", "outdoor"],
    color: "#F0FDF4",
    borderColor: "#22C55E",
    icon: `<svg viewBox="0 0 64 64" fill="none">
      <circle cx="32" cy="17" r="7" fill="#FDE68A" stroke="#D97706" stroke-width="2"/>
      <path d="M20 32l12-5 12 5M32 27v15M23 53l9-11 9 11" stroke="#16A34A" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="49" cy="22" r="5" fill="#FB923C"/>
    </svg>`
  },
  {
    id: "act_stop",
    text: "停下",
    pinyin: "tíng xià",
    category: "action",
    pos: "verb",
    tags: ["always", "class"],
    color: "#F0FDF4",
    borderColor: "#22C55E",
    icon: `<svg viewBox="0 0 64 64" fill="none">
      <polygon points="22 12 42 12 52 22 52 42 42 52 22 52 12 42 12 22" fill="#EF4444" stroke="#B91C1C" stroke-width="2.5"/>
      <rect x="20" y="29" width="24" height="6" rx="3" fill="#FFFFFF"/>
    </svg>`
  },
  {
    id: "act_go",
    text: "出去玩",
    pinyin: "chū qù wán",
    category: "action",
    pos: "verb",
    tags: ["outdoor", "always"],
    color: "#F0FDF4",
    borderColor: "#22C55E",
    icon: `<svg viewBox="0 0 64 64" fill="none">
      <circle cx="32" cy="32" r="22" fill="#DCFCE7" stroke="#16A34A" stroke-width="2.5"/>
      <path d="M18 32h26M34 20l12 12-12 12" stroke="#16A34A" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`
  },

  // --- 日常与自理 (Daily Routine) ---
  {
    id: "daily_toilet",
    text: "去厕所",
    pinyin: "qù cè suǒ",
    category: "daily",
    pos: "verb",
    tags: ["toilet", "always"],
    color: "#F0FDF4",
    borderColor: "#22C55E",
    icon: `<svg viewBox="0 0 64 64" fill="none">
      <rect x="18" y="14" width="14" height="24" rx="3" fill="#E0F2FE" stroke="#0284C7" stroke-width="2.5"/>
      <path d="M32 28h16c0 10-7 16-16 16h-4v8h14" fill="#FFFFFF" stroke="#0284C7" stroke-width="2.5" stroke-linejoin="round"/>
    </svg>`
  },
  {
    id: "daily_wash",
    text: "洗手",
    pinyin: "xǐ shǒu",
    category: "daily",
    pos: "verb",
    tags: ["toilet", "meal"],
    color: "#F0FDF4",
    borderColor: "#22C55E",
    icon: `<svg viewBox="0 0 64 64" fill="none">
      <path d="M32 10c0 6-6 11-6 15a6 6 0 0012 0c0-4-6-9-6-15z" fill="#38BDF8" stroke="#0284C7" stroke-width="2"/>
      <path d="M16 44c3-6 9-9 16-9s13 3 16 9v7H16v-7z" fill="#FDE68A" stroke="#D97706" stroke-width="2.5"/>
      <circle cx="24" cy="36" r="3" fill="#FFFFFF" stroke="#38BDF8" stroke-width="1.5"/>
      <circle cx="40" cy="35" r="2.5" fill="#FFFFFF" stroke="#38BDF8" stroke-width="1.5"/>
    </svg>`
  },
  {
    id: "daily_sleep",
    text: "睡觉",
    pinyin: "shuì jiào",
    category: "daily",
    pos: "verb",
    tags: ["night", "rest"],
    color: "#F0FDF4",
    borderColor: "#22C55E",
    icon: `<svg viewBox="0 0 64 64" fill="none">
      <rect x="12" y="34" width="40" height="14" rx="4" fill="#93C5FD" stroke="#2563EB" stroke-width="2.5"/>
      <rect x="15" y="28" width="12" height="8" rx="3" fill="#FFFFFF" stroke="#2563EB" stroke-width="2"/>
      <path d="M44 12a9 9 0 109 12 7 7 0 01-9-12z" fill="#FACC15" stroke="#CA8A04" stroke-width="2"/>
    </svg>`
  },
  {
    id: "daily_clothes",
    text: "穿衣服",
    pinyin: "chuān yī fu",
    category: "daily",
    pos: "verb",
    tags: ["morning", "outdoor"],
    color: "#F0FDF4",
    borderColor: "#22C55E",
    icon: `<svg viewBox="0 0 64 64" fill="none">
      <path d="M22 14l-10 10 6 6 4-5v25h20V25l4 5 6-6-10-10-10 4-10-4z" fill="#FBBF24" stroke="#D97706" stroke-width="2.5" stroke-linejoin="round"/>
    </svg>`
  },

  // --- 情绪表达 (Emotions - 感受蓝色系) ---
  {
    id: "emo_happy",
    text: "开心",
    pinyin: "kāi xīn",
    category: "emotion",
    pos: "adj",
    tags: ["emotion", "always"],
    color: "#F0F9FF",
    borderColor: "#0EA5E9",
    icon: `<svg viewBox="0 0 64 64" fill="none">
      <circle cx="32" cy="32" r="22" fill="#FDE047" stroke="#CA8A04" stroke-width="2.5"/>
      <circle cx="24" cy="26" r="3" fill="#1E293B"/><circle cx="40" cy="26" r="3" fill="#1E293B"/>
      <circle cx="19" cy="33" r="3.5" fill="#FB7185" fill-opacity="0.5"/>
      <circle cx="45" cy="33" r="3.5" fill="#FB7185" fill-opacity="0.5"/>
      <path d="M22 37c3 7 17 7 20 0" stroke="#B45309" stroke-width="3" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: "emo_sad",
    text: "难过",
    pinyin: "nán guò",
    category: "emotion",
    pos: "adj",
    tags: ["emotion", "always"],
    color: "#F0F9FF",
    borderColor: "#0EA5E9",
    icon: `<svg viewBox="0 0 64 64" fill="none">
      <circle cx="32" cy="32" r="22" fill="#BAE6FD" stroke="#0284C7" stroke-width="2.5"/>
      <circle cx="24" cy="27" r="3" fill="#1E293B"/><circle cx="40" cy="27" r="3" fill="#1E293B"/>
      <path d="M24 44c3-5 13-5 16 0" stroke="#0369A1" stroke-width="3" stroke-linecap="round"/>
      <path d="M22 32c0 3-2 5-2 5s-2-2-2-5a2 2 0 014 0z" fill="#0284C7"/>
    </svg>`
  },
  {
    id: "emo_angry",
    text: "生气",
    pinyin: "shēng qì",
    category: "emotion",
    pos: "adj",
    tags: ["emotion", "always"],
    color: "#F0F9FF",
    borderColor: "#0EA5E9",
    icon: `<svg viewBox="0 0 64 64" fill="none">
      <circle cx="32" cy="32" r="22" fill="#FCA5A5" stroke="#DC2626" stroke-width="2.5"/>
      <path d="M20 22l8 5M44 22l-8 5" stroke="#7F1D1D" stroke-width="3" stroke-linecap="round"/>
      <circle cx="24" cy="30" r="2.5" fill="#7F1D1D"/><circle cx="40" cy="30" r="2.5" fill="#7F1D1D"/>
      <path d="M23 44h18" stroke="#7F1D1D" stroke-width="3" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: "emo_pain",
    text: "不舒服",
    pinyin: "bù shū fu",
    category: "emotion",
    pos: "adj",
    tags: ["emotion", "always"],
    color: "#F0F9FF",
    borderColor: "#0EA5E9",
    icon: `<svg viewBox="0 0 64 64" fill="none">
      <circle cx="32" cy="32" r="22" fill="#E0F2FE" stroke="#0284C7" stroke-width="2.5"/>
      <rect x="20" y="23" width="24" height="8" rx="3" fill="#FFFFFF" stroke="#EF4444" stroke-width="2"/>
      <path d="M29 27h6M32 24v6" stroke="#EF4444" stroke-width="2"/>
      <path d="M25 43c2-3 12-3 14 0" stroke="#0369A1" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`
  },

  // --- 人物与称谓 (People - 人物黄色系) ---
  {
    id: "person_mom",
    text: "妈妈",
    pinyin: "mā ma",
    category: "people",
    pos: "people",
    tags: ["always", "social"],
    color: "#FEFCE8",
    borderColor: "#EAB308",
    icon: `<svg viewBox="0 0 64 64" fill="none">
      <path d="M18 28c0-10 6-16 14-16s14 6 14 16v8H18v-8z" fill="#78350F"/>
      <circle cx="32" cy="26" r="10" fill="#FDE68A" stroke="#D97706" stroke-width="2"/>
      <circle cx="28.5" cy="25" r="1.5" fill="#1E293B"/><circle cx="35.5" cy="25" r="1.5" fill="#1E293B"/>
      <path d="M29 29c2 2 4 2 6 0" stroke="#DB2777" stroke-width="2" stroke-linecap="round"/>
      <path d="M18 52c0-8 6-14 14-14s14 6 14 14" fill="#F472B6" stroke="#DB2777" stroke-width="2.5"/>
    </svg>`
  },
  {
    id: "person_dad",
    text: "爸爸",
    pinyin: "bà ba",
    category: "people",
    pos: "people",
    tags: ["always", "social"],
    color: "#FEFCE8",
    borderColor: "#EAB308",
    icon: `<svg viewBox="0 0 64 64" fill="none">
      <circle cx="32" cy="24" r="10" fill="#FDE68A" stroke="#D97706" stroke-width="2"/>
      <path d="M22 21c0-6 5-9 10-9s10 3 10 9" fill="#334155"/>
      <circle cx="28.5" cy="24" r="1.5" fill="#1E293B"/><circle cx="35.5" cy="24" r="1.5" fill="#1E293B"/>
      <path d="M28 28c2 2 6 2 8 0" stroke="#92400E" stroke-width="2" stroke-linecap="round"/>
      <path d="M18 52c0-8 6-14 14-14s14 6 14 14" fill="#38BDF8" stroke="#0284C7" stroke-width="2.5"/>
    </svg>`
  },
  {
    id: "person_teacher",
    text: "老师",
    pinyin: "lǎo shī",
    category: "people",
    pos: "people",
    tags: ["class", "always"],
    color: "#FEFCE8",
    borderColor: "#EAB308",
    icon: `<svg viewBox="0 0 64 64" fill="none">
      <circle cx="32" cy="25" r="10" fill="#FDE68A" stroke="#D97706" stroke-width="2"/>
      <rect x="24" y="22" width="6" height="4" rx="1" stroke="#334155" stroke-width="1.8"/>
      <rect x="34" y="22" width="6" height="4" rx="1" stroke="#334155" stroke-width="1.8"/>
      <path d="M18 52c0-8 6-14 14-14s14 6 14 14" fill="#34D399" stroke="#059669" stroke-width="2.5"/>
      <polygon points="18 15 32 9 46 15 32 19" fill="#475569"/>
    </svg>`
  }
];

// Phase III 3A：不喜欢/无关干扰物卡（具象中性物品，与孩子喜爱的食物/玩具形成鲜明区辨）
const NON_PREFERRED_CARDS = [
  {
    id: "dist_stone",
    text: "小石头",
    pinyin: "xiǎo shí tou",
    category: "neutral",
    pos: "neutral",
    tags: ["distractor"],
    color: "#F1F5F9",
    borderColor: "#94A3B8",
    icon: `<svg viewBox="0 0 64 64" fill="none">
      <path d="M14 42c0-12 8-22 18-22s18 8 18 20c0 6-6 10-18 10s-18-3-18-8z" fill="#CBD5E1" stroke="#64748B" stroke-width="2.5"/>
      <path d="M22 30l6 4m10-6l4 5" stroke="#94A3B8" stroke-width="2" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: "dist_sock",
    text: "旧袜子",
    pinyin: "jiù wà zi",
    category: "neutral",
    pos: "neutral",
    tags: ["distractor"],
    color: "#F1F5F9",
    borderColor: "#94A3B8",
    icon: `<svg viewBox="0 0 64 64" fill="none">
      <path d="M24 14h14v18l10 10a6 6 0 01-8 8L24 38V14z" fill="#E2E8F0" stroke="#64748B" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M24 20h14" stroke="#94A3B8" stroke-width="2.5"/>
    </svg>`
  },
  {
    id: "dist_cup",
    text: "空纸杯",
    pinyin: "kōng zhǐ bēi",
    category: "neutral",
    pos: "neutral",
    tags: ["distractor"],
    color: "#F1F5F9",
    borderColor: "#94A3B8",
    icon: `<svg viewBox="0 0 64 64" fill="none">
      <polygon points="18 18 46 18 41 50 23 50" fill="#F8FAFC" stroke="#64748B" stroke-width="2.5" stroke-linejoin="round"/>
      <ellipse cx="32" cy="18" rx="14" ry="4" fill="#E2E8F0" stroke="#64748B" stroke-width="2"/>
    </svg>`
  },
  {
    id: "dist_leaf",
    text: "干树叶",
    pinyin: "gān shù yè",
    category: "neutral",
    pos: "neutral",
    tags: ["distractor"],
    color: "#F1F5F9",
    borderColor: "#94A3B8",
    icon: `<svg viewBox="0 0 64 64" fill="none">
      <path d="M16 46c0-18 14-30 32-30 0 18-12 30-32 30z" fill="#D6D3D1" stroke="#78716C" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M16 46l24-22" stroke="#78716C" stroke-width="2" stroke-linecap="round"/>
    </svg>`
  }
];

// Phase VI：熟悉但非最喜欢的日常陈述物品（用于「我看到」「这是」「我有」）
const FAMILIAR_COMMENT_CARDS = [
  {
    id: "comm_dog",
    text: "小狗",
    pinyin: "xiǎo gǒu",
    category: "comment",
    pos: "noun",
    tags: ["phase6"],
    color: "#FFF7ED",
    borderColor: "#F97316",
    icon: `<svg viewBox="0 0 64 64" fill="none">
      <ellipse cx="18" cy="24" rx="5" ry="10" fill="#B45309"/>
      <ellipse cx="46" cy="24" rx="5" ry="10" fill="#B45309"/>
      <circle cx="32" cy="30" r="14" fill="#FDE68A" stroke="#D97706" stroke-width="2.5"/>
      <circle cx="27" cy="28" r="2" fill="#1E293B"/><circle cx="37" cy="28" r="2" fill="#1E293B"/>
      <ellipse cx="32" cy="34" rx="4" ry="2.5" fill="#1E293B"/>
      <path d="M29 38c2 2 4 2 6 0" stroke="#D97706" stroke-width="2" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: "comm_flower",
    text: "花朵",
    pinyin: "huā duǒ",
    category: "comment",
    pos: "noun",
    tags: ["phase6"],
    color: "#FFF7ED",
    borderColor: "#F97316",
    icon: `<svg viewBox="0 0 64 64" fill="none">
      <path d="M32 34v20" stroke="#16A34A" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="32" cy="18" r="7" fill="#F472B6"/><circle cx="42" cy="26" r="7" fill="#F472B6"/>
      <circle cx="22" cy="26" r="7" fill="#F472B6"/><circle cx="26" cy="36" r="7" fill="#F472B6"/>
      <circle cx="38" cy="36" r="7" fill="#F472B6"/>
      <circle cx="32" cy="27" r="6" fill="#FACC15" stroke="#CA8A04" stroke-width="2"/>
    </svg>`
  },
  {
    id: "comm_tree",
    text: "大树",
    pinyin: "dà shù",
    category: "comment",
    pos: "noun",
    tags: ["phase6"],
    color: "#FFF7ED",
    borderColor: "#F97316",
    icon: `<svg viewBox="0 0 64 64" fill="none">
      <rect x="28" y="34" width="8" height="20" rx="2" fill="#92400E"/>
      <circle cx="32" cy="24" r="14" fill="#4ADE80" stroke="#16A34A" stroke-width="2.5"/>
      <circle cx="22" cy="28" r="9" fill="#4ADE80" stroke="#16A34A" stroke-width="2"/>
      <circle cx="42" cy="28" r="9" fill="#4ADE80" stroke="#16A34A" stroke-width="2"/>
    </svg>`
  },
  {
    id: "comm_chair",
    text: "椅子",
    pinyin: "yǐ zi",
    category: "comment",
    pos: "noun",
    tags: ["phase6"],
    color: "#FFF7ED",
    borderColor: "#F97316",
    icon: `<svg viewBox="0 0 64 64" fill="none">
      <rect x="20" y="14" width="24" height="18" rx="3" fill="#FBBF24" stroke="#B45309" stroke-width="2.5"/>
      <rect x="18" y="32" width="28" height="6" rx="2" fill="#F59E0B" stroke="#B45309" stroke-width="2.5"/>
      <path d="M22 38v14M42 38v14" stroke="#92400E" stroke-width="3.5" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: "comm_cup",
    text: "杯子",
    pinyin: "bēi zi",
    category: "comment",
    pos: "noun",
    tags: ["phase6"],
    color: "#FFF7ED",
    borderColor: "#F97316",
    icon: `<svg viewBox="0 0 64 64" fill="none">
      <rect x="18" y="20" width="24" height="28" rx="5" fill="#93C5FD" stroke="#2563EB" stroke-width="2.5"/>
      <path d="M42 26h5a5 5 0 015 5v4a5 5 0 01-5 5h-5" stroke="#2563EB" stroke-width="3"/>
    </svg>`
  }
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
        <circle cx="32" cy="32" r="20" fill="#FDE68A" stroke="#F59E0B" stroke-width="2.5"/>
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
        <path d="M16 56c0-8 7-13 16-13s16 5 16 13" fill="#34D399" stroke="#059669" stroke-width="2.5"/>
      </svg>`;
    }
  }
};

// 常用生活汉字快速自动注音字典 (用于家长拍照制卡时自动补全拼音)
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

// 情境元数据定义
const CONTEXT_DEFINITIONS = [
  { id: "auto", name: "智能感知", icon: "✨", desc: "依据当前时间和活跃度动态推荐" },
  { id: "snack", name: "进餐点心", icon: "🥣", desc: "用餐、喝水、水果零食推荐", filterTags: ["meal", "snack"] },
  { id: "class", name: "桌面课堂", icon: "🎨", desc: "课堂练习、指令与桌面教具", filterTags: ["class", "social"] },
  { id: "game", name: "游戏娱乐", icon: "🧸", desc: "玩具、积木、音乐与互动", filterTags: ["game"] },
  { id: "toilet", name: "生活自理", icon: "🚽", desc: "如厕、洗手、睡觉、穿衣服", filterTags: ["toilet", "daily"] },
  { id: "emotion", name: "情绪感受", icon: "❤️", desc: "开心、不舒服、抱抱、难过", filterTags: ["emotion"] },
  { id: "outdoor", name: "外出公园", icon: "🌳", desc: "散步、小汽车、泡泡、回家", filterTags: ["outdoor"] }
];

// 分类元数据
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
