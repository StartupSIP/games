/*
 * Lesson content for 学 Play.
 *
 * Each item:
 *   hanzi    – the Chinese characters
 *   pinyin   – romanisation WITH tone marks, syllables SPACE-separated
 *              (the space split is used to colour each syllable by tone)
 *   toneNums – array of tone numbers, one per syllable. 1-4 = tones, 0 = neutral
 *   en       – English meaning
 *   emoji    – optional visual cue
 *   hsk      – HSK level 1-6
 *   type     – "word" | "phrase" | "idiom"
 *   theme    – loose grouping, used for nicer lesson titles
 *
 * To add your own vocabulary, just append objects to LESSON_DATA below.
 */
window.LESSON_DATA = [
  /* ---------------- HSK 1 — words ---------------- */
  { hanzi: "我", pinyin: "wǒ", toneNums: [3], en: "I, me", emoji: "🙋", hsk: 1, type: "word", theme: "people" },
  { hanzi: "你", pinyin: "nǐ", toneNums: [3], en: "you", emoji: "👉", hsk: 1, type: "word", theme: "people" },
  { hanzi: "好", pinyin: "hǎo", toneNums: [3], en: "good", emoji: "👍", hsk: 1, type: "word", theme: "basics" },
  { hanzi: "人", pinyin: "rén", toneNums: [2], en: "person", emoji: "🧑", hsk: 1, type: "word", theme: "people" },
  { hanzi: "水", pinyin: "shuǐ", toneNums: [3], en: "water", emoji: "💧", hsk: 1, type: "word", theme: "food & drink" },
  { hanzi: "茶", pinyin: "chá", toneNums: [2], en: "tea", emoji: "🍵", hsk: 1, type: "word", theme: "food & drink" },
  { hanzi: "猫", pinyin: "māo", toneNums: [1], en: "cat", emoji: "🐱", hsk: 1, type: "word", theme: "animals" },
  { hanzi: "狗", pinyin: "gǒu", toneNums: [3], en: "dog", emoji: "🐶", hsk: 1, type: "word", theme: "animals" },
  { hanzi: "大", pinyin: "dà", toneNums: [4], en: "big", emoji: "🐘", hsk: 1, type: "word", theme: "basics" },
  { hanzi: "小", pinyin: "xiǎo", toneNums: [3], en: "small", emoji: "🐜", hsk: 1, type: "word", theme: "basics" },
  { hanzi: "吃", pinyin: "chī", toneNums: [1], en: "to eat", emoji: "🍚", hsk: 1, type: "word", theme: "food & drink" },
  { hanzi: "喝", pinyin: "hē", toneNums: [1], en: "to drink", emoji: "🥤", hsk: 1, type: "word", theme: "food & drink" },
  { hanzi: "爱", pinyin: "ài", toneNums: [4], en: "to love", emoji: "❤️", hsk: 1, type: "word", theme: "feelings" },
  { hanzi: "家", pinyin: "jiā", toneNums: [1], en: "home, family", emoji: "🏠", hsk: 1, type: "word", theme: "people" },
  { hanzi: "书", pinyin: "shū", toneNums: [1], en: "book", emoji: "📖", hsk: 1, type: "word", theme: "school" },
  { hanzi: "钱", pinyin: "qián", toneNums: [2], en: "money", emoji: "💰", hsk: 1, type: "word", theme: "shopping" },
  { hanzi: "火", pinyin: "huǒ", toneNums: [3], en: "fire", emoji: "🔥", hsk: 1, type: "word", theme: "nature" },
  { hanzi: "月", pinyin: "yuè", toneNums: [4], en: "moon, month", emoji: "🌙", hsk: 1, type: "word", theme: "nature" },

  /* ---------------- HSK 2 — words ---------------- */
  { hanzi: "苹果", pinyin: "píng guǒ", toneNums: [2, 3], en: "apple", emoji: "🍎", hsk: 2, type: "word", theme: "food & drink" },
  { hanzi: "鸡蛋", pinyin: "jī dàn", toneNums: [1, 4], en: "egg", emoji: "🥚", hsk: 2, type: "word", theme: "food & drink" },
  { hanzi: "牛奶", pinyin: "niú nǎi", toneNums: [2, 3], en: "milk", emoji: "🥛", hsk: 2, type: "word", theme: "food & drink" },
  { hanzi: "学习", pinyin: "xué xí", toneNums: [2, 2], en: "to study", emoji: "📚", hsk: 2, type: "word", theme: "school" },
  { hanzi: "工作", pinyin: "gōng zuò", toneNums: [1, 4], en: "work, job", emoji: "💼", hsk: 2, type: "word", theme: "work" },
  { hanzi: "时间", pinyin: "shí jiān", toneNums: [2, 1], en: "time", emoji: "⏰", hsk: 2, type: "word", theme: "time" },
  { hanzi: "朋友", pinyin: "péng yǒu", toneNums: [2, 3], en: "friend", emoji: "🧑‍🤝‍🧑", hsk: 2, type: "word", theme: "people" },
  { hanzi: "高兴", pinyin: "gāo xìng", toneNums: [1, 4], en: "happy", emoji: "😄", hsk: 2, type: "word", theme: "feelings" },
  { hanzi: "漂亮", pinyin: "piào liang", toneNums: [4, 0], en: "pretty", emoji: "💃", hsk: 2, type: "word", theme: "basics" },
  { hanzi: "天气", pinyin: "tiān qì", toneNums: [1, 4], en: "weather", emoji: "🌤️", hsk: 2, type: "word", theme: "nature" },
  { hanzi: "医院", pinyin: "yī yuàn", toneNums: [1, 4], en: "hospital", emoji: "🏥", hsk: 2, type: "word", theme: "places" },
  { hanzi: "火车", pinyin: "huǒ chē", toneNums: [3, 1], en: "train", emoji: "🚆", hsk: 2, type: "word", theme: "travel" },
  { hanzi: "便宜", pinyin: "pián yi", toneNums: [2, 0], en: "cheap", emoji: "🏷️", hsk: 2, type: "word", theme: "shopping" },
  { hanzi: "颜色", pinyin: "yán sè", toneNums: [2, 4], en: "colour", emoji: "🎨", hsk: 2, type: "word", theme: "basics" },
  { hanzi: "身体", pinyin: "shēn tǐ", toneNums: [1, 3], en: "body, health", emoji: "💪", hsk: 2, type: "word", theme: "health" },

  /* ---------------- HSK 3 — words ---------------- */
  { hanzi: "环境", pinyin: "huán jìng", toneNums: [2, 4], en: "environment", emoji: "🌳", hsk: 3, type: "word", theme: "nature" },
  { hanzi: "经理", pinyin: "jīng lǐ", toneNums: [1, 3], en: "manager", emoji: "👔", hsk: 3, type: "word", theme: "work" },
  { hanzi: "决定", pinyin: "jué dìng", toneNums: [2, 4], en: "to decide", emoji: "✅", hsk: 3, type: "word", theme: "basics" },
  { hanzi: "习惯", pinyin: "xí guàn", toneNums: [2, 4], en: "habit", emoji: "🔁", hsk: 3, type: "word", theme: "basics" },
  { hanzi: "经验", pinyin: "jīng yàn", toneNums: [1, 4], en: "experience", emoji: "🧭", hsk: 3, type: "word", theme: "work" },
  { hanzi: "护照", pinyin: "hù zhào", toneNums: [4, 4], en: "passport", emoji: "🛂", hsk: 3, type: "word", theme: "travel" },
  { hanzi: "健康", pinyin: "jiàn kāng", toneNums: [4, 1], en: "healthy", emoji: "🩺", hsk: 3, type: "word", theme: "health" },
  { hanzi: "聪明", pinyin: "cōng míng", toneNums: [1, 2], en: "clever", emoji: "🧠", hsk: 3, type: "word", theme: "feelings" },
  { hanzi: "礼物", pinyin: "lǐ wù", toneNums: [3, 4], en: "gift", emoji: "🎁", hsk: 3, type: "word", theme: "shopping" },
  { hanzi: "音乐", pinyin: "yīn yuè", toneNums: [1, 4], en: "music", emoji: "🎵", hsk: 3, type: "word", theme: "hobbies" },
  { hanzi: "城市", pinyin: "chéng shì", toneNums: [2, 4], en: "city", emoji: "🏙️", hsk: 3, type: "word", theme: "places" },
  { hanzi: "重要", pinyin: "zhòng yào", toneNums: [4, 4], en: "important", emoji: "⭐", hsk: 3, type: "word", theme: "basics" },
  { hanzi: "担心", pinyin: "dān xīn", toneNums: [1, 1], en: "to worry", emoji: "😟", hsk: 3, type: "word", theme: "feelings" },
  { hanzi: "选择", pinyin: "xuǎn zé", toneNums: [3, 2], en: "to choose", emoji: "🔀", hsk: 3, type: "word", theme: "basics" },

  /* ---------------- HSK 4 — words ---------------- */
  { hanzi: "经济", pinyin: "jīng jì", toneNums: [1, 4], en: "economy", emoji: "📈", hsk: 4, type: "word", theme: "work" },
  { hanzi: "竞争", pinyin: "jìng zhēng", toneNums: [4, 1], en: "to compete", emoji: "🏁", hsk: 4, type: "word", theme: "work" },
  { hanzi: "专业", pinyin: "zhuān yè", toneNums: [1, 4], en: "profession, major", emoji: "🎓", hsk: 4, type: "word", theme: "work" },
  { hanzi: "尊重", pinyin: "zūn zhòng", toneNums: [1, 4], en: "to respect", emoji: "🙇", hsk: 4, type: "word", theme: "feelings" },
  { hanzi: "丰富", pinyin: "fēng fù", toneNums: [1, 4], en: "rich, abundant", emoji: "🌈", hsk: 4, type: "word", theme: "basics" },
  { hanzi: "热情", pinyin: "rè qíng", toneNums: [4, 2], en: "enthusiastic", emoji: "🤗", hsk: 4, type: "word", theme: "feelings" },
  { hanzi: "标准", pinyin: "biāo zhǔn", toneNums: [1, 3], en: "standard", emoji: "📏", hsk: 4, type: "word", theme: "basics" },
  { hanzi: "顾客", pinyin: "gù kè", toneNums: [4, 4], en: "customer", emoji: "🛍️", hsk: 4, type: "word", theme: "shopping" },
  { hanzi: "误会", pinyin: "wù huì", toneNums: [4, 4], en: "misunderstanding", emoji: "😕", hsk: 4, type: "word", theme: "feelings" },
  { hanzi: "招聘", pinyin: "zhāo pìn", toneNums: [1, 4], en: "to recruit", emoji: "📋", hsk: 4, type: "word", theme: "work" },
  { hanzi: "鼓励", pinyin: "gǔ lì", toneNums: [3, 4], en: "to encourage", emoji: "📣", hsk: 4, type: "word", theme: "feelings" },
  { hanzi: "气候", pinyin: "qì hòu", toneNums: [4, 4], en: "climate", emoji: "🌍", hsk: 4, type: "word", theme: "nature" },
  { hanzi: "保护", pinyin: "bǎo hù", toneNums: [3, 4], en: "to protect", emoji: "🛡️", hsk: 4, type: "word", theme: "nature" },
  { hanzi: "证明", pinyin: "zhèng míng", toneNums: [4, 2], en: "to prove", emoji: "📑", hsk: 4, type: "word", theme: "basics" },

  /* ---------------- HSK 5 — words ---------------- */
  { hanzi: "效率", pinyin: "xiào lǜ", toneNums: [4, 4], en: "efficiency", emoji: "⚡", hsk: 5, type: "word", theme: "work" },
  { hanzi: "策略", pinyin: "cè lüè", toneNums: [4, 4], en: "strategy", emoji: "♟️", hsk: 5, type: "word", theme: "work" },
  { hanzi: "趋势", pinyin: "qū shì", toneNums: [1, 4], en: "trend", emoji: "📊", hsk: 5, type: "word", theme: "work" },
  { hanzi: "心理", pinyin: "xīn lǐ", toneNums: [1, 3], en: "psychology, mindset", emoji: "🧩", hsk: 5, type: "word", theme: "feelings" },
  { hanzi: "创造", pinyin: "chuàng zào", toneNums: [4, 4], en: "to create", emoji: "💡", hsk: 5, type: "word", theme: "basics" },
  { hanzi: "实现", pinyin: "shí xiàn", toneNums: [2, 4], en: "to realise, achieve", emoji: "🎯", hsk: 5, type: "word", theme: "basics" },
  { hanzi: "资源", pinyin: "zī yuán", toneNums: [1, 2], en: "resource", emoji: "🪙", hsk: 5, type: "word", theme: "work" },
  { hanzi: "平衡", pinyin: "píng héng", toneNums: [2, 2], en: "balance", emoji: "⚖️", hsk: 5, type: "word", theme: "basics" },
  { hanzi: "陌生", pinyin: "mò shēng", toneNums: [4, 1], en: "unfamiliar", emoji: "🚪", hsk: 5, type: "word", theme: "feelings" },
  { hanzi: "灵活", pinyin: "líng huó", toneNums: [2, 2], en: "flexible", emoji: "🤸", hsk: 5, type: "word", theme: "basics" },
  { hanzi: "投资", pinyin: "tóu zī", toneNums: [2, 1], en: "to invest", emoji: "💹", hsk: 5, type: "word", theme: "work" },
  { hanzi: "形象", pinyin: "xíng xiàng", toneNums: [2, 4], en: "image, impression", emoji: "🖼️", hsk: 5, type: "word", theme: "basics" },

  /* ---------------- HSK 6 — words ---------------- */
  { hanzi: "潜力", pinyin: "qián lì", toneNums: [2, 4], en: "potential", emoji: "🚀", hsk: 6, type: "word", theme: "work" },
  { hanzi: "理念", pinyin: "lǐ niàn", toneNums: [3, 4], en: "philosophy, idea", emoji: "🧭", hsk: 6, type: "word", theme: "basics" },
  { hanzi: "兼顾", pinyin: "jiān gù", toneNums: [1, 4], en: "to balance (both)", emoji: "🤹", hsk: 6, type: "word", theme: "basics" },
  { hanzi: "顽强", pinyin: "wán qiáng", toneNums: [2, 2], en: "tenacious", emoji: "🪨", hsk: 6, type: "word", theme: "feelings" },
  { hanzi: "局限", pinyin: "jú xiàn", toneNums: [2, 4], en: "limitation", emoji: "🚧", hsk: 6, type: "word", theme: "basics" },
  { hanzi: "渗透", pinyin: "shèn tòu", toneNums: [4, 4], en: "to permeate", emoji: "🌊", hsk: 6, type: "word", theme: "nature" },
  { hanzi: "卓越", pinyin: "zhuó yuè", toneNums: [2, 4], en: "outstanding", emoji: "🏆", hsk: 6, type: "word", theme: "work" },
  { hanzi: "凝聚", pinyin: "níng jù", toneNums: [2, 4], en: "to unite, cohere", emoji: "🧲", hsk: 6, type: "word", theme: "work" },
  { hanzi: "审慎", pinyin: "shěn shèn", toneNums: [3, 4], en: "prudent", emoji: "🔍", hsk: 6, type: "word", theme: "feelings" },
  { hanzi: "枢纽", pinyin: "shū niǔ", toneNums: [1, 3], en: "hub, pivot", emoji: "🕸️", hsk: 6, type: "word", theme: "places" },

  /* ---------------- Everyday phrases ---------------- */
  { hanzi: "你好", pinyin: "nǐ hǎo", toneNums: [3, 3], en: "Hello", emoji: "👋", hsk: 1, type: "phrase", theme: "greetings" },
  { hanzi: "谢谢", pinyin: "xiè xie", toneNums: [4, 0], en: "Thank you", emoji: "🙏", hsk: 1, type: "phrase", theme: "greetings" },
  { hanzi: "对不起", pinyin: "duì bu qǐ", toneNums: [4, 0, 3], en: "Sorry", emoji: "😔", hsk: 1, type: "phrase", theme: "greetings" },
  { hanzi: "没关系", pinyin: "méi guān xi", toneNums: [2, 1, 0], en: "It's okay", emoji: "🙆", hsk: 1, type: "phrase", theme: "greetings" },
  { hanzi: "再见", pinyin: "zài jiàn", toneNums: [4, 4], en: "Goodbye", emoji: "👋", hsk: 1, type: "phrase", theme: "greetings" },
  { hanzi: "我饿了", pinyin: "wǒ è le", toneNums: [3, 4, 0], en: "I'm hungry", emoji: "🍜", hsk: 1, type: "phrase", theme: "food & drink" },
  { hanzi: "多少钱", pinyin: "duō shao qián", toneNums: [1, 0, 2], en: "How much is it?", emoji: "💵", hsk: 1, type: "phrase", theme: "shopping" },
  { hanzi: "我不懂", pinyin: "wǒ bù dǒng", toneNums: [3, 4, 3], en: "I don't understand", emoji: "🤔", hsk: 1, type: "phrase", theme: "travel" },
  { hanzi: "请问", pinyin: "qǐng wèn", toneNums: [3, 4], en: "Excuse me (may I ask)", emoji: "🙋", hsk: 2, type: "phrase", theme: "travel" },
  { hanzi: "厕所在哪里", pinyin: "cè suǒ zài nǎ lǐ", toneNums: [4, 3, 4, 3, 3], en: "Where is the toilet?", emoji: "🚻", hsk: 2, type: "phrase", theme: "travel" },
  { hanzi: "我要这个", pinyin: "wǒ yào zhè ge", toneNums: [3, 4, 4, 0], en: "I want this one", emoji: "👆", hsk: 2, type: "phrase", theme: "shopping" },
  { hanzi: "太贵了", pinyin: "tài guì le", toneNums: [4, 4, 0], en: "Too expensive!", emoji: "😮", hsk: 2, type: "phrase", theme: "shopping" },
  { hanzi: "很好吃", pinyin: "hěn hǎo chī", toneNums: [3, 3, 1], en: "Very tasty", emoji: "😋", hsk: 2, type: "phrase", theme: "food & drink" },
  { hanzi: "慢一点", pinyin: "màn yì diǎn", toneNums: [4, 4, 3], en: "A little slower, please", emoji: "🐢", hsk: 2, type: "phrase", theme: "travel" },
  { hanzi: "祝你好运", pinyin: "zhù nǐ hǎo yùn", toneNums: [4, 3, 3, 4], en: "Good luck to you", emoji: "🍀", hsk: 3, type: "phrase", theme: "greetings" },
  { hanzi: "没问题", pinyin: "méi wèn tí", toneNums: [2, 4, 2], en: "No problem", emoji: "👌", hsk: 3, type: "phrase", theme: "work" },
  { hanzi: "我同意", pinyin: "wǒ tóng yì", toneNums: [3, 2, 4], en: "I agree", emoji: "🤝", hsk: 3, type: "phrase", theme: "work" },
  { hanzi: "辛苦了", pinyin: "xīn kǔ le", toneNums: [1, 3, 0], en: "Thanks for your hard work", emoji: "💪", hsk: 3, type: "phrase", theme: "work" },

  /* ---------------- Idioms (chengyu) ---------------- */
  { hanzi: "马马虎虎", pinyin: "mǎ mǎ hū hū", toneNums: [3, 3, 1, 1], en: "so-so, careless (lit. horse horse tiger tiger)", emoji: "🐴", hsk: 4, type: "idiom", theme: "idioms" },
  { hanzi: "入乡随俗", pinyin: "rù xiāng suí sú", toneNums: [4, 1, 2, 2], en: "When in Rome (follow local customs)", emoji: "🌏", hsk: 5, type: "idiom", theme: "idioms" },
  { hanzi: "一举两得", pinyin: "yì jǔ liǎng dé", toneNums: [4, 3, 3, 2], en: "Kill two birds with one stone", emoji: "🎯", hsk: 5, type: "idiom", theme: "idioms" },
  { hanzi: "画蛇添足", pinyin: "huà shé tiān zú", toneNums: [4, 2, 1, 2], en: "To overdo it (lit. draw legs on a snake)", emoji: "🐍", hsk: 5, type: "idiom", theme: "idioms" },
  { hanzi: "对牛弹琴", pinyin: "duì niú tán qín", toneNums: [4, 2, 2, 2], en: "Wasted effort (lit. play music to a cow)", emoji: "🐮", hsk: 5, type: "idiom", theme: "idioms" },
  { hanzi: "守株待兔", pinyin: "shǒu zhū dài tù", toneNums: [3, 1, 4, 4], en: "Wait passively for luck", emoji: "🐇", hsk: 6, type: "idiom", theme: "idioms" },
  { hanzi: "井底之蛙", pinyin: "jǐng dǐ zhī wā", toneNums: [3, 3, 1, 1], en: "Narrow-minded (frog in a well)", emoji: "🐸", hsk: 6, type: "idiom", theme: "idioms" },
  { hanzi: "塞翁失马", pinyin: "sài wēng shī mǎ", toneNums: [4, 1, 1, 3], en: "A blessing in disguise", emoji: "🐎", hsk: 6, type: "idiom", theme: "idioms" },
  { hanzi: "亡羊补牢", pinyin: "wáng yáng bǔ láo", toneNums: [2, 2, 3, 2], en: "Better late than never (mend the fold)", emoji: "🐑", hsk: 6, type: "idiom", theme: "idioms" },
  { hanzi: "一帆风顺", pinyin: "yì fān fēng shùn", toneNums: [4, 1, 1, 4], en: "Smooth sailing", emoji: "⛵", hsk: 5, type: "idiom", theme: "idioms" },
  { hanzi: "全力以赴", pinyin: "quán lì yǐ fù", toneNums: [2, 4, 3, 4], en: "Give it your all", emoji: "🔥", hsk: 6, type: "idiom", theme: "idioms" },
  { hanzi: "脚踏实地", pinyin: "jiǎo tà shí dì", toneNums: [3, 4, 2, 4], en: "Down-to-earth, grounded", emoji: "🦶", hsk: 6, type: "idiom", theme: "idioms" },

  { hanzi: "熟能生巧", pinyin: "shú néng shēng qiǎo", toneNums: [2, 2, 1, 3], en: "Practice makes perfect", emoji: "🛠️", hsk: 5, type: "idiom", theme: "idioms" },
];

/*
 * Per-character breakdowns for the interactive "成语 of the Day" lesson,
 * keyed by hanzi. Kept out of LESSON_DATA so the quiz pools stay lean.
 *   chars: [{ z: character, p: pinyin, m: meaning }]
 *   literal / note: shown beneath the idiom in the lesson
 */
window.IDIOM_LESSONS = {
  "熟能生巧": {
    literal: "familiar → able → produce → skill",
    note: "Do something often enough and skill is born of it — the perfect motto for learning Chinese!",
    chars: [
      { z: "熟", p: "shú", m: "familiar, well-practised" },
      { z: "能", p: "néng", m: "to be able to" },
      { z: "生", p: "shēng", m: "to produce, give rise to" },
      { z: "巧", p: "qiǎo", m: "skill, cleverness" },
    ],
  },
  "马马虎虎": {
    literal: "horse horse tiger tiger",
    note: "A playful way to say something is just so-so, or that someone is careless.",
    chars: [
      { z: "马", p: "mǎ", m: "horse" },
      { z: "马", p: "mǎ", m: "horse" },
      { z: "虎", p: "hū", m: "tiger" },
      { z: "虎", p: "hū", m: "tiger" },
    ],
  },
  "入乡随俗": {
    literal: "enter the village, follow its customs",
    note: "When you're somewhere new, do as the locals do — 'When in Rome'.",
    chars: [
      { z: "入", p: "rù", m: "to enter" },
      { z: "乡", p: "xiāng", m: "village, region" },
      { z: "随", p: "suí", m: "to follow" },
      { z: "俗", p: "sú", m: "customs" },
    ],
  },
  "一举两得": {
    literal: "one action, two gains",
    note: "One move that gets you two benefits — 'kill two birds with one stone'.",
    chars: [
      { z: "一", p: "yì", m: "one" },
      { z: "举", p: "jǔ", m: "an act, a move" },
      { z: "两", p: "liǎng", m: "two" },
      { z: "得", p: "dé", m: "to gain" },
    ],
  },
  "画蛇添足": {
    literal: "draw a snake and add feet",
    note: "Ruining something by adding what wasn't needed — overdoing it.",
    chars: [
      { z: "画", p: "huà", m: "to draw" },
      { z: "蛇", p: "shé", m: "snake" },
      { z: "添", p: "tiān", m: "to add" },
      { z: "足", p: "zú", m: "feet" },
    ],
  },
  "对牛弹琴": {
    literal: "play the zither to a cow",
    note: "Wasting good words on someone who can't appreciate them.",
    chars: [
      { z: "对", p: "duì", m: "toward, at" },
      { z: "牛", p: "niú", m: "cow" },
      { z: "弹", p: "tán", m: "to play (strings)" },
      { z: "琴", p: "qín", m: "zither, instrument" },
    ],
  },
  "守株待兔": {
    literal: "guard the stump, waiting for a rabbit",
    note: "Waiting foolishly for luck instead of working for it.",
    chars: [
      { z: "守", p: "shǒu", m: "to guard" },
      { z: "株", p: "zhū", m: "tree stump" },
      { z: "待", p: "dài", m: "to wait for" },
      { z: "兔", p: "tù", m: "rabbit" },
    ],
  },
  "井底之蛙": {
    literal: "a frog at the bottom of a well",
    note: "Someone with a narrow view, who thinks their small world is everything.",
    chars: [
      { z: "井", p: "jǐng", m: "well" },
      { z: "底", p: "dǐ", m: "bottom" },
      { z: "之", p: "zhī", m: "of" },
      { z: "蛙", p: "wā", m: "frog" },
    ],
  },
  "塞翁失马": {
    literal: "the old man of the frontier lost his horse",
    note: "A misfortune may turn out to be a blessing in disguise.",
    chars: [
      { z: "塞", p: "sài", m: "frontier" },
      { z: "翁", p: "wēng", m: "old man" },
      { z: "失", p: "shī", m: "to lose" },
      { z: "马", p: "mǎ", m: "horse" },
    ],
  },
  "亡羊补牢": {
    literal: "mend the pen after a sheep is lost",
    note: "It's never too late to fix a problem and prevent more loss.",
    chars: [
      { z: "亡", p: "wáng", m: "to lose" },
      { z: "羊", p: "yáng", m: "sheep" },
      { z: "补", p: "bǔ", m: "to mend, repair" },
      { z: "牢", p: "láo", m: "pen, fold" },
    ],
  },
  "一帆风顺": {
    literal: "one sail, a favourable wind",
    note: "Everything going smoothly — 'smooth sailing'.",
    chars: [
      { z: "一", p: "yì", m: "one, whole" },
      { z: "帆", p: "fān", m: "sail" },
      { z: "风", p: "fēng", m: "wind" },
      { z: "顺", p: "shùn", m: "favourable, smooth" },
    ],
  },
  "全力以赴": {
    literal: "go at it with all your strength",
    note: "Give something your absolute best effort.",
    chars: [
      { z: "全", p: "quán", m: "full, complete" },
      { z: "力", p: "lì", m: "strength" },
      { z: "以", p: "yǐ", m: "in order to" },
      { z: "赴", p: "fù", m: "to rush toward" },
    ],
  },
  "脚踏实地": {
    literal: "feet planted on solid ground",
    note: "Practical and grounded — working steadily, step by step.",
    chars: [
      { z: "脚", p: "jiǎo", m: "feet" },
      { z: "踏", p: "tà", m: "to step on" },
      { z: "实", p: "shí", m: "solid" },
      { z: "地", p: "dì", m: "ground" },
    ],
  },
};

/* Pick a different 成语 each calendar day, cycling through all idioms, so the
   "成语 of the Day" changes every day the user opens the app. */
(function () {
  const idioms = window.LESSON_DATA.filter((d) => d.type === "idiom");
  const d = new Date();
  const dayIdx = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
  const base = idioms[((dayIdx % idioms.length) + idioms.length) % idioms.length];
  window.FEATURED_IDIOM = Object.assign({}, base, window.IDIOM_LESSONS[base.hanzi] || {});
})();

/*
 * Reading passages — short, graded mini-stories for the Reading section.
 * Each line: hanzi, pinyin (with tone marks), en (translation).
 * Tap any line to hear it; pinyin and English can be toggled on/off so the
 * reader can try the characters first, then check themselves.
 */
window.READING_DATA = [
  {
    title: "我的家", titleEn: "My Family", level: 1, emoji: "🏠",
    lines: [
      { hanzi: "我家有四个人。", pinyin: "wǒ jiā yǒu sì gè rén.", en: "There are four people in my family." },
      { hanzi: "爸爸、妈妈、我和妹妹。", pinyin: "bà ba, mā ma, wǒ hé mèi mei.", en: "Dad, Mom, me, and little sister." },
      { hanzi: "我们都爱吃米饭。", pinyin: "wǒ men dōu ài chī mǐ fàn.", en: "We all love to eat rice." },
      { hanzi: "我有一只小猫。", pinyin: "wǒ yǒu yì zhī xiǎo māo.", en: "I have a little cat." },
      { hanzi: "它很可爱。", pinyin: "tā hěn kě ài.", en: "It is very cute." },
    ],
  },
  {
    title: "在学校", titleEn: "At School", level: 2, emoji: "🏫",
    lines: [
      { hanzi: "我每天去学校。", pinyin: "wǒ měi tiān qù xué xiào.", en: "I go to school every day." },
      { hanzi: "我喜欢学习中文。", pinyin: "wǒ xǐ huan xué xí zhōng wén.", en: "I like studying Chinese." },
      { hanzi: "同学们都很友好。", pinyin: "tóng xué men dōu hěn yǒu hǎo.", en: "My classmates are all friendly." },
      { hanzi: "下课以后,我们一起打篮球。", pinyin: "xià kè yǐ hòu, wǒ men yì qǐ dǎ lán qiú.", en: "After class, we play basketball together." },
    ],
  },
  {
    title: "周末", titleEn: "The Weekend", level: 3, emoji: "🌳",
    lines: [
      { hanzi: "周末我喜欢去公园。", pinyin: "zhōu mò wǒ xǐ huan qù gōng yuán.", en: "On weekends I like to go to the park." },
      { hanzi: "那里有很多树和花。", pinyin: "nà lǐ yǒu hěn duō shù hé huā.", en: "There are many trees and flowers there." },
      { hanzi: "有时候我和朋友一起骑自行车。", pinyin: "yǒu shí hou wǒ hé péng you yì qǐ qí zì xíng chē.", en: "Sometimes I ride bikes with friends." },
      { hanzi: "晚上我们一起吃晚饭,很开心。", pinyin: "wǎn shang wǒ men yì qǐ chī wǎn fàn, hěn kāi xīn.", en: "In the evening we eat dinner together — so happy." },
    ],
  },
];
