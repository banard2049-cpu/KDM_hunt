// Arc Survivor fields, philosophy metadata and knowledge catalog shared by all survivor views.
// IDs, tenets, levels, observation ranks and slot limits follow Scribe for KD:M 2.59.0.
(function (root) {
  'use strict';
  const philosophies = {
  "lanternism": {
    "title": "Lanternism",
    "zh": "提灯主义",
    "neurosis": "phototaxis",
    "tenet": "deathCollector",
    "maxRank": 4,
    "milestones": [
      4,
      7,
      10
    ],
    "summary": "死亡照亮前路。围绕陨落的提灯地形与死亡标识运转，受「趋光」束缚并研习信条「死亡收集」。",
    "tier": 1
  },
  "collectivism": {
    "title": "Collectivism",
    "zh": "集体主义",
    "neurosis": "selfless",
    "tenet": "allForOne",
    "maxRank": 4,
    "milestones": [
      6,
      10,
      14
    ],
    "summary": "众人拾柴火焰高。提升营地生存点上限，出发时自身生存点归零，依靠共享他人生存点与协同作战。",
    "tier": 2
  },
  "homicidalism": {
    "title": "Homicidalism",
    "zh": "凶杀主义",
    "neurosis": "murderer",
    "tenet": "darkImpulse",
    "maxRank": 4,
    "milestones": [
      6,
      10,
      14
    ],
    "summary": "杀戮带来力量。独处时会杀害同伴并累计人头数，沉思晋升时需承受营地处决检定。",
    "aliases": "杀戮主义"
  },
  "marrowism": {
    "title": "Marrowism",
    "zh": "骨髓主义",
    "neurosis": "arrogance",
    "tenet": "osteophage",
    "maxRank": 4,
    "milestones": [
      6,
      10,
      14
    ],
    "summary": "骨与肉的狂傲之道。排斥异派知识（在论坛获得其他哲学的知识时额外花费 2 灵光），通过吞食骨头资源强化自身。"
  },
  "romanticism": {
    "title": "Romanticism",
    "zh": "浪漫主义",
    "neurosis": "dilettante",
    "tenet": "wanderlust",
    "maxRank": 4,
    "milestones": [
      6,
      10,
      14
    ],
    "summary": "追逐灵感的博学者。出发时随机领悟或替换知识，将狩猎经验转化为灵光并突破知识槽位上限。"
  },
  "champion": {
    "title": "Champion",
    "zh": "拥护者",
    "neurosis": "compelled",
    "tenet": "chosen",
    "maxRank": 4,
    "milestones": [
      4,
      6,
      12
    ],
    "summary": "被命运驱策的传说之人。无论退休或跳过狩猎都必须出征，以危险奉行谱写四段终局传说。",
    "aliases": "冠军",
    "tier": 3
  },
  "ambitionism": {
    "title": "Ambitionism",
    "zh": "雄心主义",
    "neurosis": "spoiled",
    "tenet": "",
    "maxRank": 4,
    "milestones": [
      6,
      10,
      14
    ],
    "summary": "以营地集体认知为阶梯。等级 1 沉思时决定专属信条，若决战结果未提升集体认知则会赌气跳过下次狩猎。",
    "aliases": "野心主义",
    "extraNeurosis": "privileged",
    "tier": 3
  },
  "impermanism": {
    "title": "Impermanism",
    "zh": "无常主义",
    "neurosis": "unrestrained",
    "tenet": "shatterstar",
    "maxRank": 4,
    "milestones": [
      4,
      7,
      10
    ],
    "summary": "万物皆碎，唯变永恒。除重拳与利齿外，装备栏中的所有武器都具有脆弱，借脆弱武器与裂纹爆发力量、替换失调与知识。",
    "tier": 1
  },
  "optimism": {
    "title": "Optimism",
    "zh": "乐观主义",
    "neurosis": "important",
    "tenet": "positivity",
    "maxRank": 4,
    "milestones": [
      6,
      10,
      14
    ],
    "summary": "盲目自信的荣耀先锋。出发时，若计入加成后的护甲总值高于其他每名出发的幸存者，就补满生存点，否则失去所有生存点。满生存点抵达时获得重掷与回避收益。",
    "tier": 2
  },
  "faceism": {
    "title": "Faceism",
    "zh": "面庞主义",
    "neurosis": "fixated",
    "tenet": "physiognomy",
    "maxRank": 4,
    "milestones": [
      4,
      7,
      10
    ],
    "summary": "凝视无处不在的石面。只能在怪物的面向范围内或怪物被击倒时攻击它，擅长操控决战地形并磨砺刚毅石心。",
    "aliases": "面相主义",
    "tier": 1
  },
  "verminism": {
    "title": "Verminism",
    "zh": "寄生虫主义",
    "neurosis": "frailty",
    "tenet": "hissingArms",
    "maxRank": 4,
    "milestones": [
      6,
      10,
      14
    ],
    "summary": "外强中脆的虫群共生者。压力（力悴）+1，令所有非双手武器获得成对，以高频连击施毒与暴击。",
    "aliases": "害虫主义",
    "tier": 2
  },
  "deadism": {
    "title": "Deadism",
    "zh": "死亡主义",
    "neurosis": "disembodied",
    "tenet": "deathPoet",
    "maxRank": 4,
    "milestones": [
      4,
      10,
      12
    ],
    "summary": "视现世为彼岸的亡魂诗人。无法获得疯狂值，在大脑创伤中汲取力量标识并借死亡诗篇转嫁致命创伤。",
    "tier": 1
  },
  "gourmandism": {
    "title": "Gourmandism",
    "zh": "美食主义",
    "neurosis": "ravenous",
    "tenet": "health",
    "maxRank": 4,
    "milestones": [
      6,
      10,
      14
    ],
    "summary": "暴食与锤炼肉体的饕客。结算决战结果时，若本提灯年未用「极饿」消耗并归档消耗品，力量 −1。可通过进食获得属性标识和肉身抗性。",
    "aliases": "饕餮主义",
    "tier": 2
  },
  "regalism": {
    "title": "Regalism",
    "zh": "王权主义",
    "neurosis": "inferiorityComplex",
    "tenet": "findTheCastle",
    "maxRank": 4,
    "milestones": [
      6,
      10,
      14
    ],
    "summary": "自卑与狂信交织的王权追随者。只有力量在出发的幸存者中最高时才能出发，以疯狂值驱动斜向移动、增伤甚至替代生存点。",
    "tier": 2
  },
  "survivalism": {
    "title": "Survivalism",
    "zh": "幸存主义",
    "neurosis": "selfish",
    "tenet": "tenacity",
    "maxRank": 4,
    "milestones": [
      4,
      7,
      10
    ],
    "summary": "为求自保不择手段的起始哲学。激励他人可能失效并强制发动肉盾，通过生存点标识、闪躲与属性训练求生。支持分歧路线。",
    "aliases": "生存主义",
    "tier": "starting",
    "hasDivergent": true
  },
  "dreamism": {
    "title": "Dreamism",
    "zh": "梦主义",
    "neurosis": "sleepless",
    "tenet": "guardian",
    "maxRank": 4,
    "milestones": [
      4,
      7,
      10
    ],
    "summary": "护梦者脚畔的无眠守望者。狩猎与决战期间不能获得生存点，擅长改写骰面、承担压力替队友重掷。支持分歧路线。",
    "aliases": "梦境主义",
    "tier": "core",
    "hasDivergent": true
  },
  "blessedFirst": {
    "title": "Blessed First",
    "zh": "蒙福初生",
    "neurosis": "woebegone",
    "tenet": "fortune&Misfortune",
    "maxRank": 4,
    "milestones": [
      6,
      10,
      14
    ],
    "summary": "漫游者「好运」专属哲学。令场上同伴武器获得笨拙，抵达时为自身赋予幸运标识并为同伴施加压力标识。",
    "aliases": "受祝初子 好运",
    "tier": "Luck",
    "pillar": "wanderer"
  },
  "hyperLight": {
    "title": "Hyper Light",
    "zh": "超光旅者",
    "neurosis": "afflicted",
    "tenet": "chaindash",
    "maxRank": 4,
    "milestones": [
      4,
      8,
      10
    ],
    "summary": "漫游者「终焉浪客」专属哲学。停下冲刺便会倒地流血，围绕连续冲刺解锁相位打击、守护疾冲与冲刺突刺。",
    "aliases": "终焉浪客 极光",
    "tier": "Death Drifter",
    "pillar": "wanderer"
  },
  "disintegration": {
    "title": "Disintegration",
    "zh": "崩解主义",
    "neurosis": "rotter",
    "tenet": "adrenaline",
    "maxRank": 3,
    "milestones": [
      5,
      9
    ],
    "summary": "漫游者「哥特」专属哲学（最高 3 级）。出发时护甲归零、归来时吞食人口，以系统压力换取每场决战额外移动与攻击激活。",
    "aliases": "哥特 瓦解",
    "tier": "Goth",
    "pillar": "wanderer"
  },
  "effervescence": {
    "title": "Effervescence",
    "zh": "沸涌主义",
    "neurosis": "compoundGrief",
    "tenet": "reframe",
    "maxRank": 4,
    "milestones": [
      4,
      6,
      13
    ],
    "summary": "漫游者「糖果」专属哲学。抵达时随机获得失调，再通过信条「重构」移除失调并转化为生存点。",
    "aliases": "糖果与可乐 欢腾",
    "tier": "Candy & Cola",
    "pillar": "wanderer"
  },
  "consumption": {
    "title": "Consumption",
    "zh": "摄食主义",
    "neurosis": "cravings",
    "tenet": "dubiousFare",
    "maxRank": 4,
    "milestones": [
      6,
      10,
      14
    ],
    "summary": "漫游者「埃涅阿斯」专属哲学。饥饿时会吞噬营地消耗品，可在决战中直接吞食怪物资源抽取永久属性或秘传战斗技艺。",
    "aliases": "埃涅阿斯 吞食",
    "tier": "Aeneas",
    "pillar": "wanderer"
  },
  "gatherism": {
    "title": "Gatherism",
    "zh": "采集主义",
    "neurosis": "inquisitive",
    "tenet": "invasive",
    "maxRank": 4,
    "milestones": [
      5,
      8,
      12
    ],
    "summary": "执迷生态调查的采集哲学。狩猎中必须优先调查，在地形旁无法花费生存点，擅长定制植物地形与草本事件加成。",
    "tier": 2
  },
  "immaculate": {
    "title": "Immaculate",
    "zh": "无瑕主义",
    "neurosis": "revered",
    "tenet": "virtuous",
    "maxRank": 4,
    "milestones": [
      4,
      10,
      15
    ],
    "summary": "漫游者「传教士」专属哲学。统领虔信者队伍，倒地时封锁其他虔信者生存点花费，在疯狂状态下强化全能力。",
    "aliases": "传教士 纯洁",
    "tier": "Preacher",
    "pillar": "wanderer"
  }
};
  const knowledges = {
  "chosen": {
    "title": "Chosen",
    "zh": "被选中",
    "aliases": "天选者",
    "keywords": [
      "tenet",
      "champion"
    ],
    "levels": {
      "1": {
        "description": "理论（尚无实际效果，积累足够奉行后晋升）。",
        "lumiCost": 0,
        "numRanks": 1,
        "condition": "当你执行一次危险奉行时，+1 奉行。"
      },
      "2": {
        "description": "你不愿面对某个邪恶计划要求你承担的责任。你可以擦除你拥有的其他知识的奉行。",
        "lumiCost": 0,
        "numRanks": 4,
        "condition": "当你使用本知识擦除 1 次奉行时，+1 奉行。"
      },
      "3": {
        "description": "你无法承受直面真相。你可以记录一项你尚未拥有的永久损伤，来擦除你拥有的另一项知识的 1 次奉行。",
        "lumiCost": 0
      }
    }
  },
  "storyOfTheFourHands": {
    "title": "Story of the Four Hands",
    "zh": "四只手的故事",
    "keywords": [
      "champion"
    ],
    "levels": {
      "1": {
        "description": "你的近战武器获得「致命 9」，且你使用近战武器攻击时忽略怪物的幸运。",
        "lumiCost": 4,
        "numRanks": 3,
        "condition": "危险奉行：当你造成暴击伤害后，+1 奉行。",
        "reward": "故事终结，阅读「拥护者 · 等级 4」。"
      }
    }
  },
  "storyOfTheGloaming": {
    "title": "Story of the Gloaming",
    "zh": "黄昏的故事",
    "keywords": [
      "champion"
    ],
    "levels": {
      "1": {
        "description": "每当你首次通过阻挡或偏转忽略一张已抽取 AI 卡的命中时，怪物受到 1 点伤害。",
        "lumiCost": 4,
        "numRanks": 2,
        "condition": "危险奉行：当你执行阻挡或偏转时，+1 奉行。",
        "reward": "故事终结，阅读「拥护者 · 等级 4」。"
      }
    }
  },
  "storyOfTheHuntersArrow": {
    "title": "Story of the Hunter's Arrow",
    "zh": "猎人之箭的故事",
    "keywords": [
      "champion"
    ],
    "levels": {
      "1": {
        "description": "当你使用远程武器命中时，必须展示整个命中部位牌堆，从中选择 1 张命中部位尝试致伤，然后洗混该牌堆。",
        "lumiCost": 4,
        "numRanks": 3,
        "condition": "危险奉行：当你使用远程武器命中时，+1 奉行。",
        "reward": "故事终结，阅读「拥护者 · 等级 4」。"
      }
    }
  },
  "storyOfTheRootcrown": {
    "title": "Story of the Rootcrown",
    "zh": "根冠的故事",
    "keywords": [
      "champion"
    ],
    "levels": {
      "1": {
        "description": "当另一名幸存者激励你时，他的身体剧烈爆裂为血雾并立即死亡。与他相邻的幸存者遭受 ★ 次严重损伤，与他相邻的怪物受到 ★ 点自动伤害（★ 为怪物等级）。",
        "lumiCost": 4,
        "numRanks": 2,
        "condition": "危险奉行：当你被激励时，+1 奉行。",
        "reward": "故事终结，阅读「拥护者 · 等级 4」。"
      }
    }
  },
  "allForOne": {
    "title": "All for One",
    "zh": "掌上明珠",
    "aliases": "万众一心 人人为我",
    "keywords": [
      "tenet",
      "collectivism"
    ],
    "levels": {
      "1": {
        "description": "征得同意后，你可以花费其他幸存者的生存点，视同花费你自己的生存点。每轮限一次。",
        "lumiCost": 1,
        "numRanks": 4,
        "condition": "当你花费其他幸存者的生存点时，+1 奉行。"
      },
      "2": {
        "description": "征得同意后，你可以花费其他幸存者的生存点，视同花费你自己的生存点。每轮限两次。",
        "lumiCost": 2,
        "numRanks": 8,
        "condition": "当你花费其他幸存者的生存点时，+1 奉行。"
      },
      "3": {
        "description": "征得同意后，你可以花费其他幸存者的生存点，视同花费你自己的生存点（无每轮次数限制）。",
        "lumiCost": 3
      }
    }
  },
  "eightEyes": {
    "title": "Eight Eyes",
    "zh": "八只眼睛",
    "keywords": [
      "collectivism"
    ],
    "lumiCost": 3,
    "description": "抵达时，如果幸存者们有视力的眼睛总数比怪物的眼睛多，幸存者伏击怪物。"
  },
  "legion": {
    "title": "Legion",
    "zh": "军团战法",
    "keywords": [
      "collectivism"
    ],
    "levels": {
      "1": {
        "description": "理论（尚无实际效果，积累足够奉行后晋升）。",
        "lumiCost": 0,
        "numRanks": 1,
        "condition": "当营地中有另一名幸存者获得「军团战法」时，+1 奉行。"
      },
      "2": {
        "description": "你可以花费 3 灵光向另一名幸存者传授「军团战法」。每提灯年限一次。",
        "lumiCost": 2,
        "numRanks": 1,
        "condition": "当营地中有 8 名或以上幸存者拥有「军团战法」时，+1 奉行。"
      },
      "3": {
        "description": "决战板上每有一名拥有「军团战法」的幸存者，你获得 +1 力量。",
        "lumiCost": 4
      }
    }
  },
  "myrmidonsCall": {
    "title": "Myrmidon's Call",
    "zh": "忠诚呼喊",
    "keywords": [
      "collectivism"
    ],
    "lumiCost": 3,
    "description": "你执行激励无需花费生存点。当你激励一名幸存者时，对方获得 +2 移动标识直到本轮结束。"
  },
  "teamSacrifice": {
    "title": "Team Sacrifice",
    "zh": "团队牺牲",
    "keywords": [
      "collectivism"
    ],
    "lumiCost": 2,
    "description": "狩猎期间需要掷骰决定掉队者时，你可以主动选择成为掉队者。当你作为掉队者时，你的掷骰结果 +3。"
  },
  "appreciation": {
    "title": "Appreciation",
    "zh": "粒粒皆辛苦",
    "keywords": [
      "gourmandism"
    ],
    "lumiCost": 5,
    "description": "决战期间，当你将要归档一张资源或装备时，掷 1d10。结果为 6+ 时，改为保留该卡牌。"
  },
  "digestion": {
    "title": "Digestion",
    "zh": "消化吸收",
    "keywords": [
      "gourmandism"
    ],
    "levels": {
      "1": {
        "description": "你可以花费一次激活机会来消耗你的 1 枚正面属性标识并将其归档。每提灯年限一次。",
        "lumiCost": 2,
        "numRanks": 3,
        "condition": "当你消耗 1 枚属性标识时，+1 奉行。"
      },
      "2": {
        "description": "你可以花费一次激活机会来消耗你的 1 枚正面属性标识，将其归档并获得永久 +1 该属性。每提灯年限一次。",
        "lumiCost": 6
      }
    }
  },
  "gastromancer": {
    "title": "Gastromancer",
    "zh": "腹有乾坤",
    "keywords": [
      "gourmandism"
    ],
    "lumiCost": 4,
    "description": "肚里还能装下更多。当你出发时，获得「第二个胃」幸存者状态卡。"
  },
  "health": {
    "title": "Health",
    "zh": "健康",
    "keywords": [
      "tenet",
      "gourmandism"
    ],
    "levels": {
      "1": {
        "description": "当你在狩猎或决战阶段执行消耗时，获得 +1 力量标识。",
        "lumiCost": 2,
        "numRanks": 4,
        "condition": "当你在狩猎或决战阶段执行消耗时，+1 奉行。"
      },
      "2": {
        "description": "当你在狩猎或决战阶段执行消耗时，获得 +1 力量或 +1 精准标识。",
        "lumiCost": 3,
        "numRanks": 5,
        "condition": "当你在狩猎或决战阶段执行消耗时，+1 奉行。"
      },
      "3": {
        "description": "当你在狩猎或决战阶段执行消耗时，获得 +1 力量、+1 精准或 +1 速度标识。",
        "lumiCost": 4
      }
    }
  },
  "juggernaut": {
    "title": "Juggernaut",
    "zh": "大主宰",
    "keywords": [
      "gourmandism"
    ],
    "levels": {
      "1": {
        "description": "你积累了足以抵御危险的体魄。当你遭受一次严重损伤时，可以归档 2 枚正面属性标识来忽略它。",
        "lumiCost": 3,
        "numRanks": 4,
        "condition": "当你使用本知识时，+1 奉行。"
      },
      "2": {
        "description": "强健的体魄将你与灾厄隔绝。当你遭受一次严重损伤时，可以归档 1 枚正面属性标识来忽略它。",
        "lumiCost": 6
      }
    }
  },
  "believeInYourself": {
    "title": "Believe in Yourself",
    "zh": "相信自己",
    "keywords": [
      "optimism"
    ],
    "levels": {
      "1": {
        "description": "你信任自己，处于无防备状态。抵达时，若你的生存点达到营地生存点上限，获得 +1 回避标识。",
        "lumiCost": 2,
        "numRanks": 3,
        "condition": "决战结果阶段，若你的重伤格均未被填充，+1 奉行。"
      },
      "2": {
        "description": "你信任自己，处于无防备状态。抵达时，若你的生存点达到营地生存点上限，获得 +2 回避标识。",
        "lumiCost": 3,
        "numRanks": 4,
        "condition": "决战结果阶段，若你的轻伤格与重伤格均未被填充，+1 奉行。"
      },
      "3": {
        "description": "你充满自信，处于无防备状态。抵达时，若你的生存点达到营地生存点上限，获得 +3 回避标识。",
        "lumiCost": 6
      }
    }
  },
  "betterThanThis": {
    "title": "Better Than This",
    "zh": "不过如此",
    "keywords": [
      "optimism"
    ],
    "lumiCost": 3,
    "levels": {
      "1": {
        "description": "你把消极念头转化为积极能量。你的行动期间，可以花费至多 5 点疯狂值来获得等量生存点。每场决战限一次。",
        "lumiCost": 3,
        "numRanks": 2,
        "condition": "危险奉行：当你遭受一次大脑创伤时，+1 奉行。",
        "reward": "失去本知识并随机获得一项失调。"
      }
    }
  },
  "braggart": {
    "title": "Braggart",
    "zh": "夸夸其谈",
    "keywords": [
      "optimism"
    ],
    "lumiCost": 2,
    "levels": {
      "1": {
        "description": "你深知自己有多伟大。当你激励一名幸存者时，滔滔不绝地吹嘘自己：你获得 +2 生存点，对方因懊恼失去 1 生存点。",
        "lumiCost": 2,
        "numRanks": 3,
        "condition": "危险奉行：当你被激励时，+1 奉行。",
        "reward": "失去本知识并随机获得一项失调。"
      }
    }
  },
  "positivity": {
    "title": "Positivity",
    "zh": "积极心",
    "aliases": "积极",
    "keywords": [
      "tenet",
      "optimism"
    ],
    "levels": {
      "1": {
        "description": "抵达时，若你的生存点达到营地生存点上限，获得 1 枚重掷标识。",
        "lumiCost": 2,
        "numRanks": 3,
        "condition": "决战结果阶段，若你的生存点达到营地生存点上限，+1 奉行。"
      },
      "2": {
        "description": "抵达时，若你的生存点达到营地生存点上限，获得 2 枚重掷标识。",
        "lumiCost": 4,
        "numRanks": 5,
        "condition": "决战结果阶段，你每拥有 1 枚重掷标识，+1 奉行。"
      },
      "3": {
        "description": "抵达时，若你的生存点达到营地生存点上限，获得 2 枚重掷标识。当你的重掷结果为 9+ 时，额外获得 1 枚重掷标识。",
        "lumiCost": 5
      }
    }
  },
  "affirmation": {
    "title": "Affirmation",
    "zh": "宣誓确认",
    "keywords": [
      "regalism"
    ],
    "lumiCost": 8,
    "description": "一切都是真的！你可以将疯狂值视同生存点来花费。"
  },
  "callTheStorm": {
    "title": "Call the Storm",
    "zh": "呼唤风暴",
    "keywords": [
      "regalism"
    ],
    "lumiCost": 2,
    "description": "信仰引导着你。每轮限一次，你可以花费 2 点疯狂值，使你的下一次伤害尝试获得等同于武器熟练度等级的力量加成。"
  },
  "callsToArms": {
    "title": "Call to Arms",
    "zh": "战争号令",
    "keywords": [
      "regalism"
    ],
    "lumiCost": 3,
    "description": "你忠诚而坚韧的战吼鼓舞士气。你的行动期间，可以将所有其他幸存者的疯狂值设为与你的疯狂值相等。每场决战限一次。"
  },
  "combatConviction": {
    "title": "Combat Conviction",
    "zh": "战斗信念",
    "keywords": [
      "regalism"
    ],
    "levels": {
      "1": {
        "description": "利落的一击印证了你的信念。使用剑打出完美一击时，获得 +1d5 点疯狂值。",
        "lumiCost": 2,
        "numRanks": 2,
        "condition": "当你使用剑打出完美一击时，+1 奉行。"
      },
      "2": {
        "description": "战斗印证了你的信念。使用剑打出完美一击，或阻挡、偏转一次命中时，获得 +1d5 点疯狂值。",
        "lumiCost": 3
      }
    }
  },
  "findTheCastle": {
    "title": "Find the Castle",
    "zh": "追寻城堡",
    "aliases": "寻找城堡",
    "keywords": [
      "tenet",
      "regalism"
    ],
    "levels": {
      "1": {
        "description": "你发现了一种新的步法。处于疯狂状态时，你可以在一次移动行动中沿对角线移动 1 格。",
        "lumiCost": 3,
        "numRanks": 8,
        "condition": "当你使用本知识时，+1 奉行。"
      },
      "2": {
        "description": "你离它更近了。处于疯狂状态时，你可以在一次移动行动中沿对角线移动至多 2 格。",
        "lumiCost": 4,
        "numRanks": 8,
        "condition": "当你使用本知识时，+1 奉行。"
      },
      "3": {
        "description": "咫尺之遥。处于疯狂状态时，你可以在一次移动行动中沿对角线移动至多 3 格。",
        "lumiCost": 5
      }
    }
  },
  "sword&ShieldStyle": {
    "title": "Sword & Shield Style",
    "zh": "剑盾架势",
    "keywords": [
      "regalism"
    ],
    "lumiCost": 3,
    "description": "当你拥有剑专精时，同时视为拥有盾专精；反之亦然。"
  },
  "envenomEdge": {
    "title": "Envenom Edge",
    "zh": "刀刃涂毒",
    "keywords": [
      "verminism"
    ],
    "levels": {
      "1": {
        "description": "当你在一次攻击中造成 2 次或以上命中时，怪物获得 1 枚中毒标识。当怪物拥有 3 枚或以上中毒标识时，受毒素影响承受 1 点伤害，随后归档其所有中毒标识。",
        "lumiCost": 3,
        "numRanks": 3,
        "condition": "当怪物因中毒承受伤害时，+1 奉行。"
      },
      "2": {
        "description": "当你在一次攻击中造成 2 次或以上命中时，怪物获得 1 枚中毒标识。当怪物拥有 2 枚或以上中毒标识时，受毒素影响承受 1 点伤害，随后归档其所有中毒标识。",
        "lumiCost": 5
      }
    }
  },
  "hissingArms": {
    "title": "Hissing Arms",
    "zh": "嘶嘶之臂",
    "aliases": "嘶鸣之臂",
    "keywords": [
      "tenet",
      "verminism"
    ],
    "levels": {
      "1": {
        "description": "你所有的非双手武器获得「成对」。当你的装备栏中有成对武器时，可以花费一次激活机会获得「偏转 1」。",
        "lumiCost": 3,
        "numRanks": 3,
        "condition": "当你进行成对攻击时，+1 奉行。"
      },
      "2": {
        "description": "你所有的非双手武器获得「成对」。当你的装备栏中有成对武器时，可以花费一次激活机会获得「偏转 2」。",
        "lumiCost": 4,
        "numRanks": 8,
        "condition": "当你进行成对攻击时，+1 奉行。"
      },
      "3": {
        "description": "你所有的非双手武器获得「成对」。当你的装备栏中有成对武器时，可以花费一次激活机会获得「偏转 3」。",
        "lumiCost": 5
      }
    }
  },
  "mirrorEyes": {
    "title": "Mirror Eyes",
    "zh": "镜像之眼",
    "keywords": [
      "verminism"
    ],
    "levels": {
      "1": {
        "description": "理论（尚无实际效果，积累足够奉行后晋升）。",
        "lumiCost": 0,
        "numRanks": 3,
        "condition": "当你单次攻击造成 2 次或以上命中时，+1 奉行。"
      },
      "2": {
        "description": "当你进行成对攻击时，获得「准确 1」（完美一击时，你结算的第 1 个命中部位自动造成暴击伤害）。",
        "lumiCost": 4,
        "numRanks": 3,
        "condition": "当你单次攻击造成 3 次或以上命中时，+1 奉行。"
      },
      "3": {
        "description": "当你进行成对攻击时，获得「准确 2」（完美一击时，你结算的前 2 个命中部位自动造成暴击伤害）。",
        "lumiCost": 6
      }
    }
  },
  "queenOfHands": {
    "title": "Queen of Hands",
    "zh": "千手女皇",
    "keywords": [
      "verminism"
    ],
    "lumiCost": 8,
    "description": "+2 速度、+1 压力。当你的装备栏左纵列与右纵列相同时，你可以在抽取命中部位前取消任意次命中；每取消 1 次命中，本次攻击剩余时间内获得 +1 幸运。"
  },
  "aspirationalEthos": {
    "title": "Aspirational Ethos",
    "zh": "雄心壮志",
    "keywords": [
      "ambitionism"
    ],
    "lumiCost": 5,
    "description": "营地每拥有 10 点集体认知，你获得 +1 力量。"
  },
  "deathEducation": {
    "title": "Death Education",
    "zh": "死亡教育",
    "keywords": [
      "ambitionism"
    ],
    "lumiCost": 6,
    "description": "营地每拥有 20 点集体认知，你使用范围、阻挡、偏转、心锁和致命的效果各增加 1。"
  },
  "fontOfIngenuity": {
    "title": "Font of Ingenuity",
    "zh": "灵活备战",
    "keywords": [
      "ambitionism"
    ],
    "lumiCost": 7,
    "description": "当你出发时，将所有未花费的奋斗点等量转换为你自己的重掷标识。"
  },
  "fortune&Misfortune": {
    "title": "Fortune & Misfortune",
    "zh": "祸福相倚",
    "aliases": "幸运与不幸",
    "keywords": [
      "tenet",
      "wanderer",
      "luck"
    ],
    "pillar": "wanderer",
    "levels": {
      "1": {
        "description": "抵达时，你获得 +1 幸运标识，所有其他幸存者各获得 +1 压力标识。",
        "lumiCost": 3,
        "numRanks": 9,
        "condition": "当你造成暴击伤害时，+1 奉行。"
      },
      "2": {
        "description": "抵达时，你获得 +2 幸运标识，所有其他幸存者各获得 +2 压力标识。",
        "lumiCost": 6,
        "numRanks": 6,
        "condition": "当一名带有压力标识的幸存者因严重损伤死亡时，+1 奉行。"
      },
      "3": {
        "description": "抵达时，你获得 +3 幸运标识，所有其他幸存者各获得 +3 压力标识。",
        "lumiCost": 9
      }
    }
  },
  "wanderlust": {
    "title": "Wanderlust",
    "zh": "冒险狂热",
    "aliases": "流浪癖",
    "keywords": [
      "tenet",
      "romanticism"
    ],
    "lumiCost": 2,
    "levels": {
      "1": {
        "description": "每一次新的经历都带来灵感泉源。当你在狩猎或决战阶段（包括决战结果）获得狩猎经验时，获得等量灵光。",
        "lumiCost": 2,
        "numRanks": 1,
        "condition": "当你携带 6 点或以上灵光出发时，+1 奉行。",
        "reward": "顿悟「想象论」（Imagination）。"
      }
    }
  },
  "darkness": {
    "title": "Darkness",
    "zh": "黑暗",
    "keywords": [
      "starting"
    ],
    "levels": {
      "1": {
        "description": "有什么东西在暗中觊觎你。+1 折磨（折磨：你的大脑创伤掷骰结果减去你的折磨值）。",
        "lumiCost": 0,
        "numRanks": 5,
        "condition": "当你受到大脑伤害时，+1 奉行。"
      },
      "2": {
        "description": "你任由黑暗涌入心智。你的大脑创伤掷骰结果 +1。",
        "lumiCost": 3
      }
    }
  },
  "despair": {
    "title": "Despair",
    "zh": "绝望",
    "keywords": [
      "starting"
    ],
    "levels": {
      "1": {
        "description": "理论（尚无实际效果，积累足够奉行后晋升）。",
        "lumiCost": 0,
        "numRanks": 1,
        "condition": "当你遭受大脑创伤时，+1 奉行。"
      },
      "2": {
        "description": "若噩梦成真，你是否便活在噩梦之中？当你出发时，获得 +1 疯狂值。",
        "lumiCost": 0,
        "numRanks": 3,
        "condition": "当你遭受大脑创伤时，+1 奉行。"
      },
      "3": {
        "description": "噩梦是真实的，而梦亦是死者的智慧；入眠时他们赐予你指引。当你出发时，获得 +2 疯狂值。",
        "lumiCost": 1
      }
    }
  },
  "fear": {
    "title": "Fear",
    "zh": "恐惧",
    "keywords": [
      "starting"
    ],
    "levels": {
      "1": {
        "description": "理论（尚无实际效果，积累足够奉行后晋升）。",
        "lumiCost": 0,
        "numRanks": 3,
        "condition": "当你受到伤害时，+1 奉行。"
      },
      "2": {
        "description": "当怪物将你选为目标时，你可以花费 1 生存点来主动遭受「逃跑」大脑创伤。每场决战限一次。",
        "lumiCost": 1
      }
    }
  },
  "hunger": {
    "title": "Hunger",
    "zh": "饥饿",
    "keywords": [
      "starting"
    ],
    "levels": {
      "1": {
        "description": "你体内充满了从内部蚕食你的微小怪物。+1 压力（压力：你的严重损伤掷骰结果减去你的压力值）。",
        "lumiCost": 0,
        "numRanks": 1,
        "condition": "决战结果阶段，+1 奉行。"
      },
      "2": {
        "description": "你必须吞食怪物以喂饱腹中之兽。当你出发时，获得 +1 生存点。",
        "lumiCost": 0,
        "numRanks": 3,
        "condition": "当你执行消耗时，+1 奉行。"
      },
      "3": {
        "description": "通过高度专注与控制呼吸，你引导阑尾分泌独特肠道菌群以超量吸收养分。当你出发时，获得 +2 生存点。",
        "lumiCost": 1
      }
    }
  },
  "blackheart": {
    "title": "Blackheart",
    "zh": "黑色心脏",
    "keywords": [
      "deadism"
    ],
    "lumiCost": 3,
    "description": "抵达时，获得 1 枚 +1 力量标识。你的大脑创伤掷骰结果加上你拥有的 +1 力量标识数量。"
  },
  "darkEye": {
    "title": "Dark Eye",
    "zh": "黑暗之眼",
    "keywords": [
      "deadism"
    ],
    "levels": {
      "1": {
        "description": "理论（尚无实际效果，积累足够奉行后晋升）。",
        "lumiCost": 0,
        "numRanks": 6,
        "condition": "当你打出完美一击时，+1 奉行。"
      },
      "2": {
        "description": "+1 精准、+1 压力。你的完美一击范围增加 1。",
        "lumiCost": 3
      }
    }
  },
  "deathPoet": {
    "title": "Death Poet",
    "zh": "死亡诗人",
    "keywords": [
      "tenet",
      "deadism"
    ],
    "levels": {
      "1": {
        "description": "当你遭受大脑创伤时，获得 1 枚 +1 力量标识。每场决战限一次。",
        "lumiCost": 1,
        "numRanks": 2,
        "condition": "当你遭受大脑创伤时，+1 奉行。"
      },
      "2": {
        "description": "当你遭受大脑创伤时，获得 1 枚 +1 力量标识。",
        "lumiCost": 2,
        "numRanks": 5,
        "condition": "当你遭受大脑创伤时，+1 奉行。"
      },
      "3": {
        "description": "当你遭受大脑创伤时，获得 1 枚 +1 力量标识。若你将因大脑创伤死亡，你吟诵一首痛彻心扉的诗篇将痛苦外化，改为所有其他幸存者各遭受 3 点大脑伤害。每场决战限一次。",
        "lumiCost": 3
      }
    }
  },
  "dissociation": {
    "title": "Dissociation",
    "zh": "置身物外",
    "keywords": [
      "deadism"
    ],
    "lumiCost": 2,
    "description": "你把世界看作棋盘，把自己看作棋子。当你遭受一次大脑创伤时，将你的幸存者放置到当前位置 5 格内的任意未被占据格中。"
  },
  "evermore": {
    "title": "Evermore",
    "zh": "轮回不息",
    "keywords": [
      "deadism"
    ],
    "levels": {
      "1": {
        "description": "你确信此世已是彼岸。你获得「不死之身」：若你将要死亡，掷 1d10；结果为 6+ 时，你奇迹般地存活下来。",
        "lumiCost": 3,
        "numRanks": 3,
        "condition": "每当你奇迹般地存活下来时，+1 奉行。"
      },
      "2": {
        "description": "你大错特错了！即便身处轮回也依然会死，且下一世更加残酷。花费一次激活机会：你的恐惧达到顶峰，遭受一次随机大脑创伤。",
        "lumiCost": 1
      }
    }
  },
  "physiognomy": {
    "title": "Physiognomy",
    "zh": "相面术",
    "keywords": [
      "tenet",
      "faceism"
    ],
    "levels": {
      "1": {
        "description": "你专事研究无处不在的石面。决战设置期间，额外抽取 1 张地形卡并按其设置规则放置。",
        "lumiCost": 2,
        "numRanks": 5,
        "condition": "当你激活地形时，+1 奉行。"
      },
      "2": {
        "description": "决战设置期间，额外抽取 2 张地形卡，选择其中 1 张按其设置规则放置。",
        "lumiCost": 3
      }
    }
  },
  "sculptorsApprentice": {
    "title": "Sculptor's Apprentice",
    "zh": "雕塑家的学徒",
    "keywords": [
      "faceism"
    ],
    "lumiCost": 4,
    "description": "狩猎或决战期间，你让心中的石头跳动，所有命中部位各增加 9 点护甲。决战结果阶段，你追随歌唱的石面去寻找雕塑家，从此杳无音讯。"
  },
  "stoneHeart": {
    "title": "Stone Heart",
    "zh": "石之心",
    "keywords": [
      "faceism"
    ],
    "levels": {
      "1": {
        "description": "理论（尚无实际效果，积累足够奉行后晋升）。",
        "lumiCost": 0,
        "numRanks": 1,
        "condition": "当你遭受一次严重损伤时，+1 奉行。"
      },
      "2": {
        "description": "你的严重损伤掷骰结果 +1。",
        "lumiCost": 2,
        "numRanks": 5,
        "condition": "当你遭受一次严重损伤时，+1 奉行。"
      },
      "3": {
        "description": "你的严重损伤掷骰结果 +2。",
        "lumiCost": 5
      }
    }
  },
  "unyielding": {
    "title": "Unyielding",
    "zh": "刚毅",
    "keywords": [
      "faceism"
    ],
    "levels": {
      "1": {
        "description": "理论（尚无实际效果，积累足够奉行后晋升）。",
        "lumiCost": 0,
        "numRanks": 5,
        "condition": "当你被一张 AI 卡选为目标时，+1 奉行。"
      },
      "2": {
        "description": "每次命中对你造成的伤害减少 1 点（最低为 1）。",
        "lumiCost": 3
      }
    }
  },
  "deconstructiveMind": {
    "title": "Deconstructive Mind",
    "zh": "思维解构",
    "keywords": [
      "impermanism"
    ],
    "levels": {
      "1": {
        "description": "思想并非永恒。当你获得一项失调时，可以用它替换你已有的一项失调。",
        "lumiCost": 2,
        "numRanks": 6,
        "condition": "当你使用本知识时，+1 奉行。"
      },
      "2": {
        "description": "当你获得一项失调时，可以改为获得 +1 灵光。每提灯年限一次。",
        "lumiCost": 4
      }
    }
  },
  "hardyEgo": {
    "title": "Hardy Ego",
    "zh": "本心不移",
    "keywords": [
      "impermanism"
    ],
    "lumiCost": 1,
    "description": "当你将要遭受一次大脑创伤时，改为抽取 2 张知识卡，选择其中 1 张替换本知识。"
  },
  "limitBreak": {
    "title": "Limit Break",
    "zh": "突破极限",
    "keywords": [
      "impermanism"
    ],
    "lumiCost": 4,
    "description": "决战开始时，你可以选择突破极限。若如此做，你的移动、精准、回避、力量和幸运各 +1，你将在决战结果阶段死亡。临终前，提名另一名幸存者获得本知识。"
  },
  "shatterstar": {
    "title": "Shatterstar",
    "zh": "碎裂能手",
    "aliases": "碎星",
    "keywords": [
      "tenet",
      "impermanism"
    ],
    "levels": {
      "1": {
        "description": "当你使用脆弱武器攻击时，它令你振奋，本次攻击获得 +1 力量。",
        "lumiCost": 1,
        "numRanks": 4,
        "condition": "当你使用脆弱武器攻击时，+1 奉行。"
      },
      "2": {
        "description": "当你使用脆弱武器攻击时，它令你振奋，本次攻击获得 +2 力量。",
        "lumiCost": 2,
        "numRanks": 3,
        "condition": "当你归档一件脆弱武器时，+1 奉行。"
      },
      "3": {
        "description": "当你将要归档一件没有裂纹标识的脆弱武器时，改为在该武器上放置 1 枚裂纹标识。当你使用脆弱武器攻击时，本次攻击获得 +2 力量；若该武器带有裂纹标识，改为获得 +5 力量。",
        "lumiCost": 3
      }
    }
  },
  "stoneWrecker": {
    "title": "Stone Wrecker",
    "zh": "撼石者",
    "keywords": [
      "impermanism"
    ],
    "lumiCost": 3,
    "description": "每场决战限一次，若你与石柱地形相邻，可以花费一次激活机会拔起石柱作为武器：归档该地形板块并获得「石柱」稀有装备。若决战结果阶段你仍持有该装备，将其归档。"
  },
  "breakingPoint": {
    "title": "The Breaking Point",
    "zh": "弱点破坏",
    "aliases": "突破点",
    "keywords": [
      "impermanism"
    ],
    "lumiCost": 1,
    "description": "你总能洞察破绽。对带有持续性损伤的命中部位进行伤害尝试时，获得 +1 幸运。"
  },
  "deathCollector": {
    "title": "Death Collector",
    "zh": "死亡收集",
    "aliases": "死亡收集者",
    "keywords": [
      "tenet",
      "lanternism"
    ],
    "levels": {
      "1": {
        "description": "当决战板上的一名幸存者死亡时，将其模型替换为「陨落的提灯」地形板块。",
        "lumiCost": 1,
        "numRanks": 1,
        "condition": "当你激活一个陨落的提灯时，+1 奉行。"
      },
      "2": {
        "description": "当决战板上的一名幸存者死亡时，将其模型替换为「陨落的提灯」地形板块。只要你拥有死亡标识，获得 +1 力量和 +1 精准。",
        "lumiCost": 1,
        "numRanks": 3,
        "condition": "当你激活一个陨落的提灯时，+1 奉行。"
      },
      "3": {
        "description": "当决战板上的一名幸存者死亡时，将其模型替换为「陨落的提灯」地形板块。只要你拥有死亡标识，获得 +1 力量、+1 精准和 +1 回避。",
        "lumiCost": 2
      }
    }
  },
  "ghostzerker": {
    "title": "Ghostzerker",
    "zh": "幽灵狂战士",
    "keywords": [
      "lanternism"
    ],
    "lumiCost": 5,
    "description": "潜意识（狂暴时仍可使用）。亡者之光在你体内闪耀，将你拥有的所有标识（包括幸存者状态卡上的标识）均视为死亡标识。"
  },
  "lanternsSouls": {
    "title": "Lanterns' Souls",
    "zh": "提灯之魂",
    "keywords": [
      "lanternism"
    ],
    "lumiCost": 2,
    "description": "你领悟了提灯的真相。当你出发时，任选一种颜色获得 +1 契合块。"
  },
  "lightEater": {
    "title": "Light Eater",
    "zh": "食光者",
    "keywords": [
      "lanternism"
    ],
    "lumiCost": 3,
    "description": "潜意识（狂暴时仍可使用）。抵达时，获得 1 枚死亡标识。花费一次激活机会：消耗并归档 1 枚死亡标识，遭受「狂暴」大脑创伤。"
  },
  "lightStealer": {
    "title": "Light Stealer",
    "zh": "窃光者",
    "keywords": [
      "lanternism"
    ],
    "lumiCost": 1,
    "description": "当你成功对怪物造成伤害后，可以结束本次攻击并尝试窃取怪物灵魂：用备用提灯拍击怪物并掷 1d10，结果为 3+ 时提灯闪烁苏醒，获得 1 枚死亡标识。每场决战限 ★ 次（★ 为怪物等级）。"
  },
  "lightWarrior": {
    "title": "Light Warrior",
    "zh": "卫光者",
    "keywords": [
      "lanternism"
    ],
    "lumiCost": 2,
    "description": "抵达时，获得 1 枚死亡标识。花费一次激活机会：你每拥有 1 枚死亡标识便获得 +2 力量，持续至下一次攻击结束；随后掷 1d10，结果为 1 时消耗并归档 1 枚死亡标识，遭受「狂暴」大脑创伤。"
  },
  "lightWhisperer": {
    "title": "Light Whisperer",
    "zh": "语光者",
    "keywords": [
      "lanternism"
    ],
    "lumiCost": 2,
    "description": "抵达时，获得 1 枚死亡标识。花费一次激活机会：展示命中部位牌堆顶等同于你死亡标识数量的卡牌并按任意顺序放回；随后掷 1d10，结果为 1 时消耗并归档 1 枚死亡标识，遭受「狂暴」大脑创伤。"
  },
  "accuracyTraining": {
    "title": "Accuracy Training",
    "zh": "精准训练",
    "keywords": [
      "survivalism"
    ],
    "levels": {
      "1": {
        "description": "理论（尚无实际效果，积累足够奉行后晋升）。",
        "lumiCost": 0,
        "numRanks": 6,
        "condition": "当你成功命中怪物时，+1 奉行（每次攻击限一次）。"
      },
      "2": {
        "description": "+1 精准。",
        "lumiCost": 1
      }
    }
  },
  "deathSense": {
    "title": "Death Sense",
    "zh": "死亡感知",
    "keywords": [
      "survivalism"
    ],
    "levels": {
      "1": {
        "description": "理论（尚无实际效果，积累足够奉行后晋升）。",
        "lumiCost": 1,
        "numRanks": 8,
        "condition": "当你执行闪躲时，+1 奉行。"
      },
      "2": {
        "description": "你每轮可以额外执行 1 次闪躲。",
        "lumiCost": 1,
        "numRanks": 4,
        "condition": "当你在同一轮中第二次执行闪躲时，+1 奉行。"
      },
      "3": {
        "description": "你每轮可以额外执行 1 次闪躲，且可以在自己攻击期间或处于厄运状态时执行闪躲。",
        "lumiCost": 5
      }
    }
  },
  "deathsEdge": {
    "title": "Death's Edge",
    "zh": "死亡边缘",
    "keywords": [
      "survivalism"
    ],
    "lumiCost": 2,
    "description": "+1 压力。你每拥有 1 点压力，获得 +1 力量。"
  },
  "demagogue": {
    "title": "Demagogue",
    "zh": "煽动者",
    "keywords": [
      "survivalism"
    ],
    "levels": {
      "1": {
        "description": "当你激励另一名幸存者时，对方获得 +1 疯狂值。",
        "lumiCost": 1,
        "numRanks": 3,
        "condition": "当你执行激励时，+1 奉行。"
      },
      "2": {
        "description": "当你激励另一名幸存者时，对方获得 +2 疯狂值。",
        "lumiCost": 1,
        "numRanks": 6,
        "condition": "当你执行激励时，+1 奉行。"
      },
      "3": {
        "description": "+1 折磨。当你执行激励时，场上所有未失聪的幸存者均受影响；每名被你激励的幸存者获得 +2 疯狂值。",
        "lumiCost": 3
      }
    }
  },
  "desperateStrike": {
    "title": "Desperate Strike",
    "zh": "绝望打击",
    "keywords": [
      "survivalism"
    ],
    "levels": {
      "1": {
        "description": "理论（尚无实际效果，积累足够奉行后晋升）。",
        "lumiCost": 0,
        "numRanks": 1,
        "condition": "当你打出完美一击时，+1 奉行。"
      },
      "2": {
        "description": "绝望化作你的力量。打出完美一击时，本次攻击获得 +2 力量。",
        "lumiCost": 1,
        "numRanks": 6,
        "condition": "当你打出完美一击时，+1 奉行。"
      },
      "3": {
        "description": "你精通爆发绝望之力。打出完美一击时，本次攻击获得 +4 力量。",
        "lumiCost": 2
      }
    }
  },
  "evasionTraining": {
    "title": "Evasion Training",
    "zh": "回避训练",
    "keywords": [
      "survivalism"
    ],
    "levels": {
      "1": {
        "description": "理论（尚无实际效果，积累足够奉行后晋升）。",
        "lumiCost": 0,
        "numRanks": 5,
        "condition": "当你被选为目标时，+1 奉行。"
      },
      "2": {
        "description": "+1 回避、+1 折磨。你保持脚步轻盈：出发时，腿部命中部位减少 2 点护甲。",
        "lumiCost": 2
      }
    }
  },
  "meatShield": {
    "title": "Meat Shield",
    "zh": "肉盾",
    "keywords": [
      "survivalism"
    ],
    "lumiCost": 1,
    "description": "结算怪物的「移动 & 攻击」行动前，你可以与一名相邻幸存者交换位置，由他替你承受本次全部伤害！被交换的幸存者不能执行肉盾或闪躲。"
  },
  "rollingDive": {
    "title": "Rolling Dive",
    "zh": "跌扑滚翻",
    "keywords": [
      "survivalism"
    ],
    "lumiCost": 1,
    "description": "+1 折磨。当你与怪物相邻时，可以花费一次移动机会，将你的幸存者放置到与怪物相邻的任意其他未被占据格中。"
  },
  "strengthTraining": {
    "title": "Strength Training",
    "zh": "力量训练",
    "keywords": [
      "survivalism"
    ],
    "levels": {
      "1": {
        "description": "理论（尚无实际效果，积累足够奉行后晋升）。",
        "lumiCost": 0,
        "numRanks": 6,
        "condition": "当你对怪物造成伤害时，+1 奉行（每次攻击限一次）。"
      },
      "2": {
        "description": "+1 力量、+1 压力。",
        "lumiCost": 2
      }
    }
  },
  "tenacity": {
    "title": "Tenacity",
    "zh": "顽强",
    "aliases": "坚韧",
    "keywords": [
      "tenet",
      "survivalism"
    ],
    "levels": {
      "1": {
        "description": "出发时，获得 1 枚生存点标识。你可以在任何时候花费 1 枚生存点标识来获得 +1 生存点。",
        "lumiCost": 1,
        "numRanks": 2,
        "condition": "当你花费 1 枚生存点标识时，+1 奉行。"
      },
      "2": {
        "description": "出发时，获得 2 枚生存点标识。你可以在任何时候花费 1 枚生存点标识来获得 +1 生存点。",
        "lumiCost": 2,
        "numRanks": 6,
        "condition": "当你花费 1 枚生存点标识时，+1 奉行。"
      },
      "3": {
        "description": "出发时，获得 3 枚生存点标识。你可以在任何时候花费 1 枚生存点标识来获得 +1 生存点。",
        "lumiCost": 4
      }
    }
  },
  "tumble": {
    "title": "Tumble",
    "zh": "翻滚",
    "keywords": [
      "survivalism"
    ],
    "levels": {
      "1": {
        "description": "当某物将要与你碰撞时，掷 1d10。结果为 7+ 时，你成功翻滚脱险，代替被碰撞，将你的幸存者以站立状态放置在碰撞路径外最近的未被占据格。",
        "lumiCost": 0,
        "numRanks": 2,
        "condition": "当你成功执行翻滚时，+1 奉行。"
      },
      "2": {
        "description": "当某物将要与你碰撞时，掷 1d10。结果为 6+ 时，你成功翻滚脱险，代替被碰撞，将你的幸存者以站立状态放置在碰撞路径外最近的未被占据格。",
        "lumiCost": 1,
        "numRanks": 5,
        "condition": "当你成功执行翻滚时，+1 奉行。"
      },
      "3": {
        "description": "当某物将要与你碰撞时，掷 1d10。结果为 5+ 时，你成功翻滚脱险，代替被碰撞，将你的幸存者以站立状态放置在碰撞路径外最近的未被占据格。",
        "lumiCost": 2
      }
    }
  },
  "adrenalineJunkie": {
    "title": "Adrenaline Junkie",
    "zh": "肾上腺素成瘾",
    "keywords": [
      "dreamism"
    ],
    "lumiCost": 2,
    "description": "当你以 3 点或更高速度发起攻击并抽到陷阱时，你欢欣鼓舞，获得 +1 幸运标识。"
  },
  "deamlessSleep": {
    "title": "Dreamless Sleep",
    "zh": "无梦睡眠",
    "keywords": [
      "dreamism"
    ],
    "levels": {
      "1": {
        "description": "本知识只能通过其自身的奉行移除。你睡得安稳无梦，忽略你所有失调的效果。",
        "lumiCost": 0,
        "numRanks": 1,
        "condition": "危险奉行：当营地没有「护梦者」营地地点且你出发时，+1 奉行。",
        "reward": "失去本知识并获得永久 +1 折磨。"
      }
    }
  },
  "fingernailDoor": {
    "title": "Fingernail Door",
    "zh": "指甲之门",
    "keywords": [
      "dreamism"
    ],
    "levels": {
      "1": {
        "description": "当你掷出提灯 10 时，在结算任何效果前，将那颗骰子物理翻转为 1 点，并获得 +1 疯狂值。",
        "lumiCost": 1,
        "numRanks": 5,
        "condition": "当你使用本知识时，+1 奉行。"
      },
      "2": {
        "description": "当你掷出提灯 10 时，在结算任何效果前，将那颗骰子物理翻转为 1 点，并获得 +3 疯狂值。",
        "lumiCost": 2,
        "numRanks": 3,
        "condition": "决战结果阶段，若你拥有 13 点或以上疯狂值，+1 奉行。"
      },
      "3": {
        "description": "决战期间，第一次由其他幸存者掷出提灯 10 时，在结算所有效果前，将那颗骰子物理翻转为 1 点，你获得永久 +1 幸运。",
        "lumiCost": 7
      }
    }
  },
  "guardian": {
    "title": "Guardian",
    "zh": "守护者",
    "keywords": [
      "tenet",
      "dreamism"
    ],
    "levels": {
      "1": {
        "description": "同伴是你肩上的重担。一名相邻幸存者掷骰后，你可以进行干预，获得 1 枚 +1 压力（力悴）标识，并重掷该幸存者刚掷出的其中一颗骰子。每场决战限一次。",
        "lumiCost": 2,
        "numRanks": 2,
        "condition": "当你使用本知识时，+1 奉行。"
      },
      "2": {
        "description": "一名在你视野内的幸存者掷骰后，你可以进行干预，获得 1 枚 +1 压力（力悴）标识，并重掷该幸存者刚掷出的其中一颗骰子。每场决战限一次。",
        "lumiCost": 3,
        "numRanks": 4,
        "condition": "当你使用本知识时，+1 奉行。"
      },
      "3": {
        "description": "一名在你视野内的幸存者掷骰后，你可以进行干预，获得 1 枚 +1 压力（力悴）标识，并重掷该幸存者刚掷出的其中一颗骰子。每场决战限两次。",
        "lumiCost": 4
      }
    }
  },
  "highRoller": {
    "title": "High Roller",
    "zh": "豪赌客",
    "keywords": [
      "dreamism"
    ],
    "levels": {
      "1": {
        "description": "+1 折磨。你可以偷取对你发起的攻击掷骰中的一颗 d10：该次攻击速度 −1（取消该次命中），保持该骰面结果留置一旁（已留置时不能再偷取）。你进行伤害尝试掷骰后，可用偷取的 d10 及其结果替换其中一个掷骰结果。",
        "lumiCost": 5,
        "numRanks": 5,
        "condition": "当你用偷取的 d10 替换掷骰结果时，+1 奉行。"
      },
      "2": {
        "description": "+1 折磨。你可以偷取对你发起的攻击掷骰中的一颗 d10：该次攻击速度 −1（取消该次命中），保持该骰面结果留置一旁（已留置时不能再偷取）。在你攻击期间，可用偷取的 d10 及其结果替换任意一个掷骰结果。",
        "lumiCost": 8
      }
    }
  },
  "serialCode": {
    "title": "Serial Code",
    "zh": "生死簿",
    "aliases": "序列号",
    "keywords": [
      "dreamism"
    ],
    "levels": {
      "1": {
        "description": "理论（尚无实际效果，积累足够奉行后晋升）。",
        "lumiCost": 2,
        "numRanks": 1,
        "condition": "营地目睹「游戏」事件后，当你出发时，+1 奉行。"
      },
      "2": {
        "description": "你瞥见了护梦者为你制定的计划一角。若你将要死亡，你奇迹般地存活下来，遭受永久 −1 幸运并失去本知识。一生限一次。",
        "lumiCost": 4
      }
    }
  },
  "stoneArchitect": {
    "title": "Stone Architect",
    "zh": "石头工程师",
    "keywords": [
      "dreamism"
    ],
    "lumiCost": 2,
    "description": "+1 折磨。当你作为生还的幸存者归来时，为梦境工程增加 +1 建造点数。"
  },
  "gamblersGrace": {
    "title": "Gambler's Grace",
    "zh": "赌徒的恩宠",
    "keywords": [
      "dreamism"
    ],
    "lumiCost": 8,
    "pillar": "wanderer",
    "description": "+2 压力、+1 幸运。当你在狩猎或决战阶段掷出自然 1 时，失去 1 生存点并重掷该骰。"
  },
  "bloodDancer": {
    "title": "Blood Dancer",
    "zh": "血舞者",
    "keywords": [
      "monster",
      "crimson crocodile"
    ],
    "levels": {
      "1": {
        "description": "理论（尚无实际效果，积累足够奉行后晋升）。",
        "lumiCost": 0,
        "numRanks": 4,
        "condition": "当你获得 1 枚流血标识时，+1 奉行。"
      },
      "2": {
        "description": "你每拥有 1 枚流血标识便获得 +1 力量。只要你拥有流血标识，便沉溺于鲜血之中并处于无防备状态。",
        "lumiCost": 3,
        "numRanks": 6,
        "condition": "当你处于无防备状态对怪物造成伤害时，+1 奉行。"
      },
      "3": {
        "description": "你每拥有 1 枚流血标识便获得 +1 力量。",
        "lumiCost": 4
      }
    }
  },
  "herbGrinder": {
    "title": "Herb Grinder",
    "zh": "草药研磨",
    "keywords": [
      "monster",
      "screaming antelope"
    ],
    "levels": {
      "1": {
        "description": "理论（尚无实际效果，积累足够奉行后晋升）。",
        "lumiCost": 0,
        "numRanks": 1,
        "condition": "当你获得「新鲜的草药」时，+1 奉行。"
      },
      "2": {
        "description": "花费一次移动和一次激活机会：归档 1 张「新鲜的草药」研磨成药膏，你或一名相邻幸存者完全治愈 2 个命中部位。",
        "lumiCost": 2,
        "numRanks": 4,
        "condition": "当你获得「新鲜的草药」时，+1 奉行。"
      },
      "3": {
        "description": "花费一次移动和一次激活机会：归档 1 张「新鲜的草药」研磨成药膏，你或一名相邻幸存者完全治愈所有命中部位。",
        "lumiCost": 3
      }
    }
  },
  "plausibility": {
    "title": "Plausibility",
    "zh": "似是而非",
    "keywords": [
      "monster",
      "phoenix"
    ],
    "levels": {
      "1": {
        "description": "理论（尚无实际效果，积累足够奉行后晋升）。",
        "lumiCost": 1,
        "numRanks": 2,
        "condition": "当你遭受一次严重损伤时，+1 奉行。"
      },
      "2": {
        "description": "当你遭受一次严重损伤后，获得 1 枚重掷标识。",
        "lumiCost": 4,
        "numRanks": 4,
        "condition": "当你在严重损伤掷骰中使用重掷标识时，+1 奉行。"
      },
      "3": {
        "description": "当你遭受一次严重损伤时，在掷骰前先获得 1 枚重掷标识。",
        "lumiCost": 6
      }
    }
  },
  "relativity": {
    "title": "Relativity",
    "zh": "万事相关",
    "keywords": [
      "monster",
      "king"
    ],
    "lumiCost": 5,
    "description": "+1 折磨、+1 压力。决战结果阶段，每名幸存者必须自选一项自己拥有的知识获得 +1 奉行。"
  },
  "relentless": {
    "title": "Relentless",
    "zh": "无慈悲",
    "keywords": [
      "monster",
      "smog singers"
    ],
    "levels": {
      "1": {
        "description": "理论（尚无实际效果，积累足够奉行后晋升）。",
        "lumiCost": 0,
        "numRanks": 1,
        "condition": "当怪物在你攻击期间移动远离你时，+1 奉行。"
      },
      "2": {
        "description": "当怪物在你攻击期间移动远离你时，你必须执行追逐（每次攻击限一次）。追逐：获得一次必须立即用于朝怪物移动的移动机会；若移动后与怪物相邻，额外抽取 1 张命中部位。",
        "lumiCost": 2,
        "numRanks": 4,
        "condition": "当你追逐并对怪物造成伤害时，+1 奉行。"
      },
      "3": {
        "description": "当怪物在你攻击期间移动远离你时，你可以执行追逐（每次攻击限一次）。",
        "lumiCost": 3
      }
    }
  },
  "tacticalDrag": {
    "title": "Tactical Drag",
    "zh": "战术拖拽",
    "keywords": [
      "monster",
      "white lion"
    ],
    "levels": {
      "1": {
        "description": "理论（尚无实际效果，积累足够奉行后晋升）。",
        "lumiCost": 0,
        "numRanks": 3,
        "condition": "当你花费一次移动机会逃离区域效果时，+1 奉行。"
      },
      "2": {
        "description": "花费一次移动机会拖拽一名相邻幸存者，全速移动远离怪物，将该幸存者以击倒状态放置在你相邻格，随后你也因力竭被击倒。",
        "lumiCost": 2,
        "numRanks": 4,
        "condition": "当另一名幸存者将因区域效果被攻击或受伤，且你通过拖拽使其免于该结果时，+1 奉行。"
      },
      "3": {
        "description": "花费一次移动机会拖拽一名相邻幸存者，全速移动远离怪物，将该幸存者以击倒状态放置在你相邻格（你自己不会因此倒地）。",
        "lumiCost": 3
      }
    }
  },
  "darkImpulse": {
    "title": "Dark Impulse",
    "zh": "黑暗冲动",
    "keywords": [
      "tenet",
      "homicidalism"
    ],
    "levels": {
      "1": {
        "description": "理论（尚无实际效果，积累足够奉行后晋升）。",
        "lumiCost": 0,
        "numRanks": 1,
        "condition": "当你对怪物造成致命一击或杀害一名幸存者时，+1 奉行。"
      },
      "2": {
        "description": "生命的逝去令你精神振奋。当你对怪物造成致命一击或杀害一名幸存者时，掷 1d10；结果为 6+ 时，获得 +1 力量。",
        "lumiCost": 4,
        "numRanks": 1,
        "condition": "当你成为决战胜利后唯一生还归来的幸存者时，+1 奉行。"
      },
      "3": {
        "description": "所有人都应当支持你的英雄行为。当你与另一名幸存者相邻时，可以花费 1 生存点将其杀害。每当你杀死另一名幸存者时，获得对方所有数值为正的属性。",
        "lumiCost": 6
      }
    }
  },
  "psychopathy": {
    "title": "Psychopathy",
    "zh": "精神变态",
    "keywords": [
      "homicidalism"
    ],
    "levels": {
      "1": {
        "description": "决战期间，你受到的所有大脑伤害减少 1 点（最低为 1）。",
        "lumiCost": 2,
        "numRanks": 8,
        "condition": "决战期间，当你受到大脑伤害时，+1 奉行。"
      },
      "2": {
        "description": "决战期间，你受到的所有大脑伤害减少 2 点（最低为 1）。",
        "lumiCost": 4,
        "numRanks": 6,
        "condition": "当你遭受一次大脑创伤时，+1 奉行。",
        "reward": "顿悟「虚空」（Void）。"
      }
    }
  },
  "razorsEdge": {
    "title": "Razor's Edge",
    "zh": "刀刃锋利",
    "keywords": [
      "homicidalism"
    ],
    "lumiCost": 4,
    "levels": {
      "1": {
        "description": "当你没有任何护甲点时，你的近战武器攻击获得「毁灭 1」。",
        "lumiCost": 4,
        "numRanks": 2,
        "condition": "危险奉行：当你对怪物造成伤害时，+1 奉行。",
        "reward": "获得 +1 压力并擦除本知识的所有奉行。"
      }
    }
  },
  "void": {
    "title": "Void",
    "zh": "虚空",
    "keywords": [
      "homicidalism"
    ],
    "lumiCost": 6,
    "description": "心智沉入深渊。+2 折磨。花费一次移动和一次激活机会：直到本次决战结束，你不受威吓行动影响，且不能获得知识、奉行、失调、生存点和疯狂值。"
  },
  "marrowMonarch": {
    "title": "Marrow Monarch",
    "zh": "骨髓君王",
    "keywords": [
      "marrowism"
    ],
    "lumiCost": 6,
    "description": "骨髓主义者获得「割喉」能力：打出完美一击时，在本次攻击结束后获得一次必须立即花费的激活机会。每轮限一次。"
  },
  "osteophage": {
    "title": "Osteophage",
    "zh": "噬骨细胞",
    "aliases": "食骨者",
    "keywords": [
      "tenet",
      "marrowism"
    ],
    "levels": {
      "1": {
        "description": "你可以归档 1 份骨头资源来消耗它；若如此做，获得「饥不择食」损伤。",
        "lumiCost": 0,
        "numRanks": 3,
        "condition": "当你消耗 1 份骨头资源时，+1 奉行。"
      },
      "2": {
        "description": "你可以归档 1 份骨头资源来消耗它并获得「饥不择食」损伤。当你装备栏中没有护甲和盾出发时，本知识每有 1 次奉行，所有命中部位各增加 1 点护甲。",
        "lumiCost": 2,
        "numRanks": 5,
        "condition": "当你消耗 1 份骨头资源时，+1 奉行。"
      },
      "3": {
        "description": "每提灯年限一次，你可以归档 1 份骨头资源来消耗它并治愈你的幸存者。当你装备栏中没有护甲和盾出发时，所有命中部位各增加 6 点护甲。",
        "lumiCost": 5
      }
    }
  },
  "perfectPhysique": {
    "title": "Perfect Physique",
    "zh": "完美身形",
    "keywords": [
      "marrowism"
    ],
    "lumiCost": 1,
    "description": "你的行动开始时，可以剧烈收紧全身每块肌肉，获得 +3 力量和 −3 移动直到本轮结束。"
  },
  "stoneSkin": {
    "title": "Stone Skin",
    "zh": "石肤",
    "keywords": [
      "marrowism"
    ],
    "levels": {
      "1": {
        "description": "你被一层硬壳护卫。当一次命中导致你填充重伤格时，取消该次命中剩余的伤害。",
        "lumiCost": 2,
        "numRanks": 9,
        "condition": "当你填充一个重伤格时，+1 奉行。"
      },
      "2": {
        "description": "你被坚固甲壳护卫。当一次命中导致你填充任意损伤格（轻伤或重伤）时，取消该次命中剩余的伤害。",
        "lumiCost": 4,
        "numRanks": 1,
        "condition": "当你达到骨髓主义等级 4 时，+1 奉行。"
      },
      "3": {
        "description": "你的每个命中部位获得 1 个额外轻伤格。当一次命中导致你填充任意损伤格（轻伤或重伤）时，取消该次命中剩余的伤害。",
        "lumiCost": 8
      }
    }
  },
  "surgicalPrecision": {
    "title": "Surgical Precision",
    "zh": "手术般的精准",
    "keywords": [
      "marrowism"
    ],
    "lumiCost": 2,
    "description": "若你的装备栏中只有带「骨头」关键词的装备，你的武器失去「脆弱」并获得「锐利」。"
  },
  "eudaimonia": {
    "title": "Eudaimonia",
    "zh": "幸福论",
    "keywords": [
      "romanticism"
    ],
    "lumiCost": 6,
    "description": "每当你完成 1 次奉行时，获得 +1 认知。进行伤害掷骰前，你可以花费任意数量的认知，使本次伤害尝试获得等量幸运。"
  },
  "fortisFortuna": {
    "title": "Fortis Fortuna",
    "zh": "神眷论",
    "keywords": [
      "romanticism"
    ],
    "levels": {
      "1": {
        "description": "你在战场上大放异彩。打出完美一击时，获得 +1 灵光。每轮限一次。",
        "lumiCost": 2,
        "numRanks": 5,
        "condition": "当你花费灵光时，获得等量奉行。"
      },
      "2": {
        "description": "来自荣耀的远见。打出完美一击时，获得 +1 灵光。",
        "lumiCost": 4,
        "numRanks": 8,
        "condition": "当你花费灵光时，获得等量奉行。"
      },
      "3": {
        "description": "打出完美一击时，获得 +1 灵光。抵达时，你可以花费 3 灵光使你的完美一击范围在本提灯年中扩大 1 点。",
        "lumiCost": 5
      }
    }
  },
  "freedom": {
    "title": "Freedom",
    "zh": "自由论",
    "keywords": [
      "romanticism"
    ],
    "lumiCost": 6,
    "description": "每轮限一次，你可以花费 1 灵光来执行一次生存点行动（即使本轮你已经执行过该种生存点行动）。"
  },
  "imagination": {
    "title": "Imagination",
    "zh": "想象论",
    "keywords": [
      "romanticism"
    ],
    "lumiCost": 4,
    "levels": {
      "1": {
        "description": "你可以花费 3 灵光获得 +1 武器熟练度等级。每提灯年限一次。",
        "lumiCost": 4,
        "numRanks": 1,
        "condition": "当你携带 12 点或以上灵光出发时，+1 奉行。",
        "reward": "顿悟「自由论」（Freedom）。"
      }
    }
  },
  "potentiaEst": {
    "title": "Potentia Est",
    "zh": "力量论",
    "keywords": [
      "romanticism"
    ],
    "levels": {
      "1": {
        "description": "你试探心智的边界。你可以拥有的知识总数上限增加 1（提升至 4）。",
        "lumiCost": 2,
        "numRanks": 3,
        "condition": "当你携带 4 项知识出发时，+1 奉行。"
      },
      "2": {
        "description": "+1 折磨。你可以拥有的知识总数上限增加 2（提升至 5）。",
        "lumiCost": 4
      }
    }
  },
  "dutybound": {
    "title": "Dutybound",
    "zh": "义不容辞",
    "keywords": [
      "monster",
      "black knight"
    ],
    "levels": {
      "1": {
        "description": "理论（尚无实际效果，积累足够奉行后晋升）。",
        "lumiCost": 1,
        "numRanks": 2,
        "condition": "当你出发时，+1 奉行。"
      },
      "2": {
        "description": "若你因退休或其他原因无法出发，你可以获得 +1 压力，使自己在本提灯年照常出发。",
        "lumiCost": 4,
        "numRanks": 2,
        "condition": "当你获得压力时，+1 奉行。"
      },
      "3": {
        "description": "若你因退休或其他原因无法出发，你可以获得 +1 压力，使自己在本提灯年照常出发。抵达时，获得等同于你压力值的偏转标识。",
        "lumiCost": 6
      }
    }
  },
  "frogKick": {
    "title": "Frog Kick",
    "zh": "蛙踢",
    "keywords": [
      "monster",
      "frogdog"
    ],
    "levels": {
      "1": {
        "description": "蓄力双腿准备迎战。花费一次移动和一次激活机会：使用拳与牙攻击并获得 +1 精准。患有腿部肢解时无法使用。",
        "lumiCost": 1,
        "numRanks": 5,
        "condition": "当你使用拳与牙攻击时，+1 奉行。"
      },
      "2": {
        "description": "强健后腿踢出猛击。花费一次移动和一次激活机会：使用拳与牙攻击并获得 +1 精准和 +2 力量。患有腿部肢解时无法使用。",
        "lumiCost": 2,
        "numRanks": 8,
        "condition": "当你使用拳与牙造成伤害时，+1 奉行。"
      },
      "3": {
        "description": "怒足狂踢。花费一次移动机会：使用拳与牙攻击并获得 +1 精准和 +2 力量。患有腿部肢解时无法使用。",
        "lumiCost": 4
      }
    }
  },
  "chaindash": {
    "title": "Chain Dash",
    "zh": "连锁冲刺",
    "keywords": [
      "death drifter",
      "wanderer",
      "tenet",
      "knowledge"
    ],
    "pillar": "wanderer",
    "levels": {
      "1": {
        "description": "理论（尚无实际效果，积累足够奉行后晋升）。",
        "lumiCost": 0,
        "numRanks": 3,
        "condition": "当你执行冲刺时，+1 奉行。"
      },
      "2": {
        "description": "执行冲刺后掷 1d10：5+ 时可无视每轮限制立即再执行一次冲刺；10+ 时该次额外冲刺无需花费生存点。奉行达 3/6/9 时分别领悟「相位打击」「守护疾冲」「冲刺突刺」。",
        "lumiCost": 4,
        "numRanks": 9,
        "condition": "当你作为生还的幸存者归来时，+1 奉行。"
      }
    }
  },
  "phasingstrike": {
    "title": "Phasing Strike",
    "zh": "相位打击",
    "keywords": [
      "death drifter",
      "wanderer",
      "knowledge"
    ],
    "lumiCost": 4,
    "pillar": "wanderer",
    "description": "当你通过冲刺移动时，可以穿过（但不能停留在）怪物占据的格子。穿过怪物后掷 1d10，结果为 9+ 时怪物受到 1 点伤害。"
  },
  "dashingthrust": {
    "title": "Dashing Thrust",
    "zh": "冲刺突刺",
    "keywords": [
      "death drifter",
      "wanderer",
      "knowledge"
    ],
    "lumiCost": 4,
    "pillar": "wanderer",
    "description": "执行冲刺后若你与怪物相邻，可花费 1 生存点使用近战武器造成一次自动命中并尝试致伤；若成功致伤，怪物遭受击退 2 并额外受到 1 点伤害。每轮限一次。"
  },
  "guardingrush": {
    "title": "Guarding Rush",
    "zh": "守护疾冲",
    "keywords": [
      "death drifter",
      "wanderer",
      "knowledge"
    ],
    "lumiCost": 4,
    "pillar": "wanderer",
    "description": "+1 移动。当你执行冲刺时，获得 1 枚持续至本轮结束的偏转标识。每轮限三次。"
  },
  "adrenaline": {
    "title": "Adrenaline",
    "zh": "肾上腺素",
    "keywords": [
      "goth",
      "wanderer",
      "tenet",
      "knowledge"
    ],
    "pillar": "wanderer",
    "levels": {
      "1": {
        "description": "你的行动开始时，可以获得一次必须用于移动的移动机会。每场决战限一次。",
        "lumiCost": 2,
        "numRanks": 6,
        "condition": "当你对怪物造成伤害时，+1 奉行。"
      },
      "2": {
        "description": "+1 压力。你的行动开始时，每项各限每场决战一次：①获得一次必须用于移动的移动机会；②获得一次必须用于激活武器的激活机会。",
        "lumiCost": 4,
        "numRanks": 12,
        "condition": "当你对怪物造成伤害时，+1 奉行。"
      },
      "3": {
        "description": "+2 压力。你的行动开始时，每项各限每场决战一次：①获得一次必须用于移动的移动机会；②获得一次必须用于激活武器的激活机会；③获得一次移动或激活机会。",
        "lumiCost": 6,
        "numRanks": 24,
        "condition": "当你对怪物造成伤害时，+1 奉行。"
      },
      "4": {
        "description": "+3 压力。你的行动开始时，每项各限每场决战一次：①获得一次必须用于移动的移动机会；②获得一次必须用于激活武器的激活机会；③获得一次移动或激活机会；④获得 +1 力量标识、+1 速度标识，或所有命中部位各增加 3 点护甲。",
        "lumiCost": 7
      }
    }
  },
  "reframe": {
    "title": "Reframe",
    "zh": "重构",
    "keywords": [
      "candy & cola",
      "wanderer",
      "tenet",
      "knowledge"
    ],
    "pillar": "wanderer",
    "levels": {
      "1": {
        "description": "理论（尚无实际效果，积累足够奉行后晋升）。",
        "lumiCost": 0,
        "numRanks": 2,
        "condition": "当你获得一项失调时，+1 奉行。"
      },
      "2": {
        "description": "你的行动期间，可以花费 2 生存点移除你已有的一项失调。每轮限一次。",
        "lumiCost": 2,
        "numRanks": 8,
        "condition": "当你移除一项失调时，+1 奉行。"
      },
      "3": {
        "description": "你的行动期间，可以移除你已有的一项失调来获得 +2 生存点。每轮限一次。",
        "lumiCost": 5
      }
    }
  },
  "dubiousFare": {
    "title": "Dubious Fare",
    "zh": "可疑食物",
    "keywords": [
      "aeneas",
      "wanderer",
      "tenet",
      "knowledge"
    ],
    "pillar": "wanderer",
    "levels": {
      "1": {
        "description": "你可以消耗并归档 1 张节点 1 猎物怪物的怪物资源并掷 1d10（不屈资源结果 +3）：1–8 获得 +2 生存点和 +2 疯狂值；9–11 获得永久 +1 力量；12+ 获得该怪物的秘传战斗技艺。",
        "lumiCost": 2,
        "numRanks": 5,
        "condition": "当你消耗资源使用本知识时，+1 奉行。"
      },
      "2": {
        "description": "你可以消耗并归档 1 张节点 1 或 2 猎物怪物的怪物资源并掷 1d10（不屈资源结果 +3）：1–7 获得 +1 勇气和 +2 生存点；8–11 获得永久 +1 力量；12+ 获得该怪物的秘传战斗技艺。",
        "lumiCost": 4,
        "numRanks": 3,
        "condition": "当你消耗不屈资源使用本知识时，+1 奉行。"
      },
      "3": {
        "description": "你可以消耗并归档 1 张节点 1、2 或 3 猎物怪物的怪物资源并掷 1d10（不屈资源结果 +3）：1–5 获得 +1 勇气和 +2 生存点；6–9 获得永久 +1 力量；10+ 获得该怪物的秘传战斗技艺。",
        "lumiCost": 6
      }
    }
  },
  "botanicalTracker": {
    "title": "Botanical Tracker",
    "zh": "植物追踪者",
    "keywords": [
      "gatherism",
      "knowledge"
    ],
    "lumiCost": 5,
    "description": "狩猎阶段设置完成后，将「翠绿林地」（Virid Grove）事件放置在任意一个狩猎格上。"
  },
  "florafantasia": {
    "title": "Florafantasia",
    "zh": "花幻交响",
    "keywords": [
      "gatherism",
      "knowledge"
    ],
    "levels": {
      "1": {
        "description": "你与世界之声共鸣。当怪物位于地形上或与地形相邻时，你可以每轮不限次数、无需花费生存点地闪躲该怪物的命中。",
        "lumiCost": 3,
        "numRanks": 6,
        "condition": "危险奉行：当你使用本知识进行闪躲时，+1 奉行。",
        "reward": "过量沉迷：失去本知识并遭受「狂暴」大脑创伤。"
      }
    }
  },
  "hemerochory": {
    "title": "Hemerochory",
    "zh": "伴人播迁",
    "keywords": [
      "gatherism",
      "knowledge"
    ],
    "lumiCost": 3,
    "description": "你可以携带 1 张资源卡出发（若具有易腐关键词也不会在出发时损毁）。任意狩猎回合开始、揭示狩猎事件前，你可以播撒并归档该资源，获得 +★ 生存点（★ 为怪物等级）。"
  },
  "phytologist": {
    "title": "Phytologist",
    "zh": "植物学家",
    "keywords": [
      "gatherism",
      "knowledge"
    ],
    "levels": {
      "1": {
        "description": "植物相关事件、「草药采集」或「翠绿林地」的掷骰结果可 +2。每提灯年限一次。",
        "lumiCost": 1,
        "numRanks": 2,
        "condition": "当你使用本知识时，+1 奉行。"
      },
      "2": {
        "description": "所有植物相关事件、「草药采集」与「翠绿林地」的掷骰结果 +3。",
        "lumiCost": 2,
        "numRanks": 5,
        "condition": "当本加成使你的掷骰结果达到 10+ 时，+1 奉行。"
      },
      "3": {
        "description": "所有植物相关事件、植物相关地形、「草药采集」与「翠绿林地」的掷骰结果加上你的认知。",
        "lumiCost": 5
      }
    }
  },
  "invasive": {
    "title": "Invasive",
    "zh": "入侵物种",
    "aliases": "入侵",
    "keywords": [
      "gatherism",
      "knowledge",
      "tenet"
    ],
    "levels": {
      "1": {
        "description": "决战设置期间，若需要设置随机地形卡，可用地形牌堆中自选的 1 张采集主义地形卡替换其中 1 张。",
        "lumiCost": 2,
        "numRanks": 2,
        "condition": "当你以此法替换地形卡时，+1 奉行。"
      },
      "2": {
        "description": "决战设置期间，从地形牌堆中自选 1 张采集主义地形卡并按其设置规则放置。",
        "lumiCost": 2,
        "numRanks": 5,
        "condition": "当你激活采集主义地形时，+1 奉行。"
      },
      "3": {
        "description": "决战设置期间，从地形牌堆中自选 1 张植物相关地形卡（花、果、草、树等）按设置规则放置。你的行动开始时，获得一次只能用于激活地形的激活机会。",
        "lumiCost": 5
      }
    }
  },
  "jointArray": {
    "title": "Joint Array",
    "zh": "联合阵列",
    "keywords": [
      "knowledge",
      "cult",
      "monster",
      "red witches"
    ],
    "levels": {
      "1": {
        "description": "理论（尚无实际效果，积累足够奉行后晋升）。",
        "lumiCost": 0,
        "numRanks": 4,
        "condition": "当另一名拥有「联合阵列」的幸存者对怪物造成伤害时，+1 奉行。"
      },
      "2": {
        "description": "当你攻击时，若本轮已有另一名拥有「联合阵列」的幸存者造成过伤害，取消你所选第 1 个命中部位上的反应。",
        "lumiCost": 2,
        "numRanks": 3,
        "condition": "当另一名幸存者利用「联合阵列」取消反应时，+1 奉行。"
      },
      "3": {
        "description": "幸存者回合开始时选择一项持续至本轮结束：①你攻击时若本轮尚无其他幸存者造成伤害，本次攻击获得 +4 力量；②你攻击时若本轮已有另一名拥有「联合阵列」的幸存者造成过伤害，取消所选第 1 个命中部位上的反应。",
        "lumiCost": 5
      }
    }
  },
  "feedbackLoop": {
    "title": "Feedback Loop",
    "zh": "反馈回路",
    "keywords": [
      "knowledge",
      "monster",
      "pariah"
    ],
    "levels": {
      "1": {
        "description": "每个提灯年你首次获得一枚标识时，额外获得一枚相同标识。",
        "lumiCost": 2,
        "numRanks": 2,
        "condition": "当你通过本知识获得标识时，+1 奉行。"
      },
      "2": {
        "description": "当你获得一枚标识时，可以额外获得一枚相同标识。每提灯年限一次。",
        "lumiCost": 3,
        "numRanks": 3,
        "condition": "当你通过本知识获得标识时，+1 奉行。"
      },
      "3": {
        "description": "当你或另一名幸存者获得一枚标识时，你可以令其额外获得一枚相同标识。每提灯年限一次。",
        "lumiCost": 4
      }
    }
  },
  "virtuous": {
    "title": "Virtuous",
    "zh": "美德",
    "keywords": [
      "knowledge",
      "tenet",
      "wanderer",
      "preacher"
    ],
    "pillar": "wanderer",
    "levels": {
      "1": {
        "description": "你的行动开始时，若你是虔信者，获得 +1 疯狂值；否则将你的疯狂值设为 0。",
        "lumiCost": 1,
        "numRanks": 4,
        "condition": "当你出发时，每有一名与你同行出发的虔信者，+1 奉行。"
      },
      "2": {
        "description": "你的行动开始时，若你是虔信者，获得 +1 疯狂值；否则将你的疯狂值设为 0。当你处于疯狂状态时，获得 +1 速度。",
        "lumiCost": 2,
        "numRanks": 3,
        "condition": "当你出发时，若所有出发幸存者均为虔信者，+1 奉行。"
      },
      "3": {
        "description": "你的行动开始时，若决战板上所有幸存者均为虔信者，获得 +1 疯狂值；否则将你的疯狂值设为 0。当你处于疯狂状态时，获得 +1 移动、+1 精准和 +1 速度。",
        "lumiCost": 4
      }
    }
  },
  "packleader": {
    "title": "Packleader",
    "zh": "族群首领",
    "keywords": [
      "knowledge",
      "monster",
      "screaming god"
    ],
    "levels": {
      "1": {
        "description": "你不能与其他拥有「族群首领」的幸存者一同出发。你的行动期间花费移动机会后，可指定另一名幸存者获得一次必须立即使用的移动机会。每场决战限一次。",
        "lumiCost": 2,
        "numRanks": 2,
        "condition": "当你使用本知识时，+1 奉行。"
      },
      "2": {
        "description": "你不能与其他拥有「族群首领」的幸存者一同出发。你的行动期间花费移动机会后，可指定另一名幸存者获得一次必须立即使用的移动机会。每轮限一次。",
        "lumiCost": 5,
        "numRanks": 8,
        "condition": "若你在一次行动中移动了 12 格或以上，+1 奉行。"
      },
      "3": {
        "description": "你不能与其他拥有「族群首领」的幸存者一同出发。每当你花费移动机会后，可指定另一名幸存者获得一次必须立即使用的移动机会（无次数限制）。",
        "lumiCost": 7
      }
    }
  }
};
  const tenets = Object.fromEntries(
    Object.entries(knowledges)
      .filter(([, v]) => Array.isArray(v.keywords) && v.keywords.includes('tenet'))
      .map(([k, v]) => [k, {title: v.title, zh: v.zh, aliases: v.aliases || ''}])
  );
  const neurosisToPhilosophy = {
    phototaxis: 'lanternism',
    selfless: 'collectivism',
    murderer: 'homicidalism',
    arrogance: 'marrowism',
    dilettante: 'romanticism',
    compelled: 'champion',
    spoiled: 'ambitionism',
    privileged: 'ambitionism',
    unrestrained: 'impermanism',
    important: 'optimism',
    fixated: 'faceism',
    frailty: 'verminism',
    disembodied: 'deadism',
    ravenous: 'gourmandism',
    inferiorityComplex: 'regalism',
    selfish: 'survivalism',
    sleepless: 'dreamism',
    woebegone: 'blessedFirst',
    afflicted: 'hyperLight',
    rotter: 'disintegration',
    compoundGrief: 'effervescence',
    cravings: 'consumption',
    inquisitive: 'gatherism',
    revered: 'immaculate'
  };
  const order = Object.keys(philosophies);
  const knowledgeOrder = Object.keys(knowledges);
  const romans = ['', 'I', 'II', 'III', 'IV', 'V'];
  const roman = n => romans[n] || String(n || '');
  const record = value => value && typeof value === 'object' && !Array.isArray(value);
  const number = value => Number.isFinite(value) ? value : 0;
  const humanize = value => String(value || '')
    .replace('deamless', 'dreamless')
    .replace(/&/g, ' & ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^./, char => char.toUpperCase());

  function cleanCustomText(value) {
    return String(value || '')
      .replace(/%b%/g, '')
      .replace(/\ue603/g, '移动机会')
      .replace(/\ue605/g, '激活机会')
      .replace(/\ue606/g, '★')
      .replace(/\ue60b/g, '点护甲')
      .replace(/[\ue000-\uf8ff]/g, '')
      .trim();
  }

  function get(id, settlement) {
    if (id == null || id === '') return null;
    const key = String(id);
    if (Object.hasOwn(philosophies, key)) return {name: key, ...philosophies[key]};
    const custom = settlement?.customArc?.philosophies?.[key];
    if (record(custom)) {
      return {
        name: key,
        title: String(custom.title || humanize(key)),
        zh: String(custom.zh || custom.title || humanize(key)),
        neurosis: typeof custom.neurosis === 'string' ? custom.neurosis : '',
        tenet: typeof custom.tenet === 'string' ? custom.tenet : '',
        maxRank: Number.isInteger(custom.maxRank) && custom.maxRank > 0 ? custom.maxRank : 4,
        milestones: Array.isArray(custom.milestones) ? custom.milestones.filter(Number.isInteger) : [],
        hasDivergent: custom.hasDivergent === true,
        summary: cleanCustomText(custom.summary) || '自定义弧光哲学。'
      };
    }
    return {
      name: key, title: humanize(key), zh: '', neurosis: '', tenet: '',
      maxRank: 4, milestones: [], summary: '自定义弧光哲学。'
    };
  }
  function label(id, settlement) {
    const meta = get(id, settlement);
    return meta ? meta.zh || meta.title : '';
  }
  function title(id, settlement) {
    const meta = get(id, settlement);
    return meta ? meta.title : '';
  }
  function subtitle(id, settlement) {
    const meta = get(id, settlement);
    return meta && meta.title && meta.title !== label(id, settlement) ? meta.title : '';
  }
  function aliases(id, settlement) {
    const meta = get(id, settlement);
    return meta?.aliases || '';
  }
  function describePhilosophy(id, settlement) {
    const meta = get(id, settlement);
    if (!meta) return '';
    const parts = [];
    if (meta.summary) parts.push(meta.summary);
    const details = [];
    if (Array.isArray(meta.milestones) && meta.milestones.length)
      details.push('沉思狩猎经验节点：' + meta.milestones.join(' / '));
    details.push('最高等级：' + meta.maxRank + (meta.hasDivergent ? '（支持 Δ 分歧）' : ''));
    if (meta.tenet) details.push('默认信条：' + knowledgeLabel(meta.tenet, null, settlement));
    else if (meta.name === 'ambitionism') details.push('默认信条：等级 1 沉思后自选');
    parts.push(details.join(' · '));
    return parts.join('\n');
  }

  function knowledgeMeta(id, settlement) {
    if (id == null || id === '') return null;
    const key = String(id);
    if (Object.hasOwn(knowledges, key)) return {name: key, ...knowledges[key]};
    const custom = settlement?.customArc?.knowledge?.[key] || settlement?.customArc?.knowledges?.[key];
    if (record(custom)) {
      let levels = null;
      if (record(custom.levels) && Object.keys(custom.levels).length) {
        levels = {};
        for (const [lk, lv] of Object.entries(custom.levels)) {
          if (!record(lv)) continue;
          levels[lk] = {
            description: cleanCustomText(lv.description) || '自定义知识等级效果。',
            lumiCost: Number.isInteger(lv.lumiCost) ? lv.lumiCost : 0,
            numRanks: Number.isInteger(lv.numRanks) ? lv.numRanks : 0,
            condition: cleanCustomText(lv.levelCondition || lv.condition),
            reward: cleanCustomText(lv.levelUpReward || lv.reward)
          };
        }
      }
      return {
        name: key,
        title: String(custom.title || humanize(key)),
        zh: String(custom.zh || custom.title || humanize(key)),
        aliases: '',
        keywords: Array.isArray(custom.keywords) ? custom.keywords : [],
        lumiCost: Number.isInteger(custom.lumiCost) ? custom.lumiCost : 0,
        description: levels ? '' : (cleanCustomText(custom.description) || '自定义弧光知识。'),
        levels
      };
    }
    return {
      name: key, title: humanize(key), zh: '', aliases: '', keywords: [],
      lumiCost: 0, description: '自定义弧光知识。', levels: null
    };
  }
  function hasLevels(id, settlement) {
    const deck = settlement?.knowledgeDeck;
    if (record(deck) && Object.hasOwn(deck, id)) {
      if (deck[id] === true) return false;
      if (Number.isInteger(deck[id])) return true;
    }
    const meta = knowledgeMeta(id, settlement);
    return !!(meta && record(meta.levels) && Object.keys(meta.levels).length);
  }
  function maxKnowledgeLevel(id, settlement) {
    const meta = knowledgeMeta(id, settlement);
    if (!meta || !record(meta.levels)) return 1;
    const nums = Object.keys(meta.levels).map(Number).filter(Number.isFinite);
    return nums.length ? Math.max(...nums) : 1;
  }
  function knowledgeLabel(id, level, settlement) {
    const meta = knowledgeMeta(id, settlement);
    if (!meta) return '';
    const base = meta.zh || meta.title || humanize(id);
    if (level != null && maxKnowledgeLevel(id, settlement) > 1) return base + ' ' + roman(level);
    return base;
  }
  function knowledgeTitle(id, level, settlement) {
    const meta = knowledgeMeta(id, settlement);
    if (!meta) return '';
    const base = meta.title || humanize(id);
    if (level != null && maxKnowledgeLevel(id, settlement) > 1) return base + ' ' + roman(level);
    return base;
  }
  function knowledgeSubtitle(id, level, settlement) {
    const en = knowledgeTitle(id, level, settlement);
    const zh = knowledgeLabel(id, level, settlement);
    return en && en !== zh ? en : '';
  }
  function knowledgeAliases(id, settlement) {
    const meta = knowledgeMeta(id, settlement);
    if (!meta) return '';
    return [meta.aliases, ...(meta.keywords || [])].filter(Boolean).join(' ');
  }
  function formatLevelLine(id, meta, lk, lv, includeHeader, settlement) {
    const maxLv = maxKnowledgeLevel(id, settlement);
    const cost = lv.lumiCost ?? meta.lumiCost;
    const head = [];
    if (includeHeader && maxLv > 1) head.push(roman(Number(lk)) + ' 级');
    if (Number.isInteger(cost) && cost > 0) head.push('灵光 ' + cost);
    const prefix = head.length ? '【' + head.join(' · ') + '】' : '';
    const lines = [prefix + lv.description];
    if (lv.condition) {
      const boxes = lv.numRanks ? '（共 ' + lv.numRanks + ' 格）' : '';
      lines.push('奉行条件：' + lv.condition + boxes);
    }
    if (lv.reward) lines.push('满奉行结算：' + lv.reward);
    else if (lv.numRanks && Number(lk) < maxLv)
      lines.push('满奉行晋升：' + (meta.zh || meta.title) + ' ' + roman(Number(lk) + 1));
    return lines.join('\n');
  }
  function knowledgeDescribe(id, level, settlement) {
    const meta = knowledgeMeta(id, settlement);
    if (!meta) return '';
    if (!record(meta.levels)) {
      const cost = Number.isInteger(meta.lumiCost) && meta.lumiCost > 0 ? '【灵光 ' + meta.lumiCost + '】' : '';
      return cost + (meta.description || '');
    }
    if (level != null) {
      const key = String(Math.min(Math.max(1, Number(level) || 1), maxKnowledgeLevel(id, settlement)));
      const lv = meta.levels[key] || meta.levels['1'];
      return lv ? formatLevelLine(id, meta, key, lv, false, settlement) : '';
    }
    return Object.keys(meta.levels)
      .sort((a, b) => Number(a) - Number(b))
      .map(lk => formatLevelLine(id, meta, lk, meta.levels[lk], true, settlement))
      .join('\n\n');
  }

  function current(person) {
    return record(person?.philosophy) ? person.philosophy : {};
  }
  function knowledge(person, id) {
    const map = record(person?.knowledge) ? person.knowledge : {};
    const entry = map[id];
    if (entry === true) return {present: true, simple: true, level: 1, rank: null};
    if (record(entry)) return {present: true, simple: false, level: Math.max(1, number(entry.level || 1)), rank: Math.max(0, number(entry.rank))};
    return {present: false, simple: false, level: 1, rank: null};
  }
  function deckLevel(id, settlement) {
    if (!hasLevels(id, settlement)) return null;
    const raw = settlement?.knowledgeDeck?.[id];
    return Number.isInteger(raw) && raw >= 1 ? raw : 1;
  }
  function knowledgeState(person, id, settlement) {
    const key = String(id || '');
    const meta = knowledgeMeta(key, settlement);
    const entry = knowledge(person, key);
    const cur = current(person);
    const pMeta = get(cur.name, settlement);
    const tenetId = cur.tenet || pMeta?.tenet || '';
    const isTenet = !!key && key === tenetId;
    const leveled = entry.present ? !entry.simple : hasLevels(key, settlement);
    const maxLevel = leveled ? maxKnowledgeLevel(key, settlement) : 1;
    const level = leveled ? Math.min(Math.max(1, entry.level || 1), maxLevel) : 1;
    const lvMeta = leveled && record(meta?.levels) ? (meta.levels[String(level)] || meta.levels['1'] || {}) : null;
    const numRanks = lvMeta?.numRanks ? number(lvMeta.numRanks) : 0;
    const rank = leveled ? Math.max(0, number(entry.rank)) : null;
    const nextLevel = leveled && level < maxLevel ? level + 1 : null;
    const prevLevel = leveled && level > 1 ? level - 1 : null;
    const canAdvance = !!(nextLevel && numRanks > 0 && rank >= numRanks);
    const baseLabel = knowledgeLabel(key, null, settlement);
    const levelLabel = knowledgeLabel(key, leveled ? level : null, settlement);
    const sub = knowledgeSubtitle(key, leveled ? level : null, settlement);
    let detail = '尚未记录';
    if (entry.present) {
      if (!leveled) detail = '已习得';
      else if (numRanks > 0) detail = (maxLevel > 1 ? roman(level) + ' 级 · ' : '') + '奉行 ' + rank + ' / ' + numRanks;
      else detail = (maxLevel > 1 ? roman(level) + ' 级 · 已满级' : '已习得');
    }
    return {
      id: key,
      label: baseLabel,
      levelLabel,
      subtitle: sub,
      present: entry.present,
      simple: !leveled,
      isTenet,
      level: entry.present ? level : null,
      activeLevel: level,
      maxLevel,
      nextLevel,
      prevLevel,
      rank,
      numRanks,
      canAdvance,
      lumiCost: lvMeta?.lumiCost ?? meta?.lumiCost ?? 0,
      description: knowledgeDescribe(key, leveled ? level : null, settlement),
      condition: lvMeta?.condition || '',
      reward: lvMeta?.reward || '',
      detail,
      progress: !entry.present ? '未记录' : !leveled ? '已习得' : numRanks > 0 ? rank + '/' + numRanks : roman(level)
    };
  }

  function tenetLabel(id, settlement) {
    return knowledgeLabel(id, null, settlement);
  }
  function tenetTitle(id, settlement) {
    return knowledgeSubtitle(id, null, settlement);
  }
  function tenetState(person, settlement) {
    const philosophy = current(person), meta = get(philosophy.name, settlement);
    const id = philosophy.tenet || meta?.tenet || '';
    if (!id) {
      const ambition = philosophy.name === 'ambitionism';
      return {
        id: '', label: ambition ? '待选信条' : '未记录', subtitle: '',
        present: false, simple: true, level: null, activeLevel: 1, maxLevel: 1,
        nextLevel: null, prevLevel: null, rank: null, numRanks: 0, canAdvance: false,
        description: ambition ? '雄心主义在等级 1 沉思后自选一项知识作为信条。点击「选择信条」即可指定并同步到 Scribe。' : '',
        condition: '', reward: '',
        detail: ambition ? '雄心主义：点「选择信条」指定' : '尚未记录信条',
        progress: '—'
      };
    }
    return knowledgeState(person, id, settlement);
  }

  function neurosisId(person, settlement) {
    const cur = current(person);
    if (typeof cur.neurosis === 'string' && cur.neurosis) return cur.neurosis;
    return get(cur.name, settlement)?.neurosis || '';
  }
  function neurosisIds(person, settlement) {
    const out = new Set();
    const nId = neurosisId(person, settlement);
    if (nId) out.add(nId);
    const cur = current(person);
    if (cur.name) {
      const meta = get(cur.name, settlement);
      if (meta?.neurosis) out.add(meta.neurosis);
      if (meta?.extraNeurosis) out.add(meta.extraNeurosis);
    }
    return out;
  }
  function philosophyForNeurosis(abilityId) {
    return Object.hasOwn(neurosisToPhilosophy, abilityId) ? neurosisToPhilosophy[abilityId] : '';
  }

  function knowledgeEntries(person, settlement) {
    const map = record(person?.knowledge) ? person.knowledge : {};
    const cur = current(person), pMeta = get(cur.name, settlement);
    const tenetId = cur.tenet || pMeta?.tenet || '';
    const result = [];
    for (const key of Object.keys(map)) {
      if (!key || key === tenetId) continue;
      // Ignore legacy neurosis keys if an old local save wrote neurosis into knowledge
      if (Object.hasOwn(neurosisToPhilosophy, key) && !Object.hasOwn(knowledges, key)) continue;
      const st = knowledgeState(person, key, settlement);
      if (st.present) result.push(st);
    }
    return result;
  }

  function knowledgeLimit(person, settlement) {
    const map = record(person?.knowledge) ? person.knowledge : {};
    const keys = Object.keys(map).filter(k => map[k] && !(Object.hasOwn(neurosisToPhilosophy, k) && !Object.hasOwn(knowledges, k)));
    let max = 3;
    const pe = knowledge(person, 'potentiaEst');
    if (pe.present && !pe.simple) {
      if (pe.level === 1) max += 1;
      else if (pe.level >= 2) max += 2;
    }
    if (person?.id === 'deathDrifter' && number(person?.understanding) >= 9) max += 1;
    return {used: keys.length, max, full: keys.length >= max};
  }

  function canPonder(person, settlement) {
    const cur = current(person);
    if (!cur.name) return {ready: false, milestones: [], earnedRank: 0};
    const meta = get(cur.name, settlement);
    const milestones = Array.isArray(meta?.milestones) ? meta.milestones : [];
    const xp = number(person?.xp);
    const rank = Math.max(1, number(cur.rank || 1));
    const earnedRank = 1 + milestones.filter(m => xp >= m).length;
    const ready = !cur.divergent && !person?.hasPondered && rank < (meta?.maxRank || 4) && earnedRank > rank;
    const nextXp = milestones.find(m => m > xp) ?? null;
    return {ready, milestones, earnedRank, nextXp, hasPondered: !!person?.hasPondered};
  }

  function xpMilestones(person, settlement) {
    const isArc = settlement?.pillars?.arc === true || hasData(person);
    if (!isArc) return null;
    const cur = current(person);
    if (!cur.name) {
      return [
        {xp: 2, kind: 'adopt', label: '采纳哲学'},
        {xp: 16, kind: 'retire', label: '退休'}
      ];
    }
    if (cur.divergent) {
      return [
        {xp: 2, kind: 'rank', rank: 1, label: '等级 1'},
        {xp: 16, kind: 'retire', label: '退休'}
      ];
    }
    const meta = get(cur.name, settlement);
    const list = Array.isArray(meta?.milestones) ? meta.milestones : [];
    const out = [{xp: 2, kind: 'rank', rank: 1, label: '等级 1'}];
    list.forEach((m, idx) => {
      if (Number.isInteger(m) && m > 2 && m < 16)
        out.push({xp: m, kind: 'rank', rank: idx + 2, label: '等级 ' + (idx + 2)});
    });
    out.push({xp: 16, kind: 'retire', label: '退休'});
    return out;
  }
  function nextXpMilestone(person, settlement) {
    const list = xpMilestones(person, settlement);
    if (!list) return null;
    const xp = number(person?.xp);
    return list.find(item => item.xp > xp) || null;
  }
  function hasData(person) {
    if (!person) return false;
    const philosophy = current(person);
    const map = record(person.knowledge) ? person.knowledge : {};
    return number(person.lumi) !== 0 ||
      number(person.systemicPressure) !== 0 || number(person.tempSystemicPressure) !== 0 ||
      number(person.torment) !== 0 || number(person.tempTorment) !== 0 ||
      !!(philosophy.name || philosophy.rank || philosophy.divergent || philosophy.tenet) ||
      Object.keys(map).length > 0;
  }

  function visible(person, settlement, local = false) {
    return !!local || settlement?.pillars?.arc === true || hasData(person);
  }
  function options(person, settlement, local = false) {
    const hostList = Array.isArray(settlement?.allPhilosophies)
      ? settlement.allPhilosophies.filter(id => typeof id === 'string' && id)
      : [];
    const ids = local || !hostList.length ? order.slice() : hostList.slice();
    const currentId = current(person).name;
    if (currentId && !ids.includes(currentId)) ids.unshift(currentId);
    return [...new Set(ids)].map(id => get(id, settlement));
  }

  function availableKnowledgeIds(settlement, local = false) {
    if (local) return knowledgeOrder.slice();
    const hostList = Array.isArray(settlement?.allKnowledge)
      ? settlement.allKnowledge.filter(id => typeof id === 'string' && id)
      : [];
    const deckKeys = record(settlement?.knowledgeDeck)
      ? Object.keys(settlement.knowledgeDeck).filter(Boolean)
      : [];
    const customMap = record(settlement?.customArc?.knowledge)
      ? settlement.customArc.knowledge
      : record(settlement?.customArc?.knowledges)
        ? settlement.customArc.knowledges
        : null;
    const customKeys = customMap ? Object.keys(customMap).filter(Boolean) : [];
    const combined = [...new Set([...hostList, ...deckKeys, ...customKeys])];
    return combined.length ? combined : knowledgeOrder.slice();
  }

  function tenetOptions(person, settlement, local = false) {
    const cur = current(person), pMeta = get(cur.name, settlement);
    const ids = availableKnowledgeIds(settlement, local);
    const curTenet = cur.tenet || pMeta?.tenet || '';
    if (curTenet && !ids.includes(curTenet)) ids.unshift(curTenet);
    const pName = cur.name || '';
    return ids.slice().sort((a, b) => {
      const score = id => {
        if (id === pMeta?.tenet) return 0;
        const kws = knowledgeMeta(id, settlement)?.keywords || [];
        if (pName && kws.includes(pName) && kws.includes('tenet')) return 1;
        if (kws.includes('tenet')) return 2;
        if (pName && kws.includes(pName)) return 3;
        return 4;
      };
      return score(a) - score(b);
    });
  }

  function knowledgeOptions(person, settlement, local = false) {
    const owned = record(person?.knowledge) ? person.knowledge : {};
    const cur = current(person), pMeta = get(cur.name, settlement);
    const tenetId = cur.tenet || pMeta?.tenet || '';
    return availableKnowledgeIds(settlement, local).filter(id => !owned[id] && id !== tenetId);
  }

  function drawPhilosophy(person, settlement, local = false, random = Math.random) {
    const deck = !local && Array.isArray(settlement?.philosophyDeck) && settlement.philosophyDeck.length
      ? settlement.philosophyDeck.filter(id => typeof id === 'string' && id)
      : options(person, settlement, local).filter(m => m.pillar !== 'wanderer').map(m => m.name);
    if (!deck.length) return {error: '当前没有可随机抽取的哲学。'};
    const pick = deck[Math.floor(random() * deck.length)];
    const error = current(person).name === pick ? '当前已经采纳该哲学。' : '';
    return {pick, error};
  }

  function drawKnowledge(person, settlement, local = false, random = Math.random) {
    const deckKeys = !local && record(settlement?.knowledgeDeck) ? Object.keys(settlement.knowledgeDeck) : [];
    const pool = deckKeys.length ? deckKeys : availableKnowledgeIds(settlement, local);
    if (!pool.length) return {error: '当前没有可随机抽取的知识牌池。'};
    const pick = pool[Math.floor(random() * pool.length)];
    const owned = record(person?.knowledge) ? person.knowledge : {};
    const slots = knowledgeLimit(person, settlement);
    let error = '';
    if (owned[pick]) error = '已经拥有该知识，本次不重复添加。';
    else if (slots.full) error = '已达到 ' + slots.max + ' 项知识槽位上限（含信条）。';
    return {pick, error};
  }

  function summary(person, settlement) {
    const philosophy = current(person);
    const tenet = tenetState(person, settlement);
    if (!philosophy.name) return {label: '未选择哲学', detail: '点按采纳或修改', tenet, neurosisId: ''};
    const meta = get(philosophy.name, settlement);
    const ponder = canPonder(person, settlement);
    const rank = philosophy.divergent ? 'Δ 分歧' :
      Math.max(1, number(philosophy.rank || 1)) + ' / ' + meta.maxRank + (ponder.ready ? ' · 可沉思' : '');
    return {
      label: label(philosophy.name, settlement),
      detail: [meta.title && meta.title !== label(philosophy.name, settlement) ? meta.title : '', rank]
        .filter(Boolean).join(' · '),
      tenet,
      neurosisId: neurosisId(person, settlement)
    };
  }

  const api = {
    philosophies, knowledges, tenets, order, knowledgeOrder, roman,
    get, label, title, subtitle, aliases, describePhilosophy,
    knowledgeMeta, hasLevels, maxKnowledgeLevel,
    knowledgeLabel, knowledgeTitle, knowledgeSubtitle, knowledgeAliases, knowledgeDescribe,
    current, knowledge, deckLevel, knowledgeState, knowledgeEntries, knowledgeLimit,
    tenetLabel, tenetTitle, tenetState, neurosisId, neurosisIds, philosophyForNeurosis,
    canPonder, xpMilestones, nextXpMilestone, hasData, visible, options, tenetOptions, knowledgeOptions,
    drawPhilosophy, drawKnowledge, summary
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.KDMSurvivorArc = api;
})(globalThis);
