// "Lina's Story" — one interactive branching story with a shared opening and two paths.
const BASE = "https://base44.app/api/apps/6b14a7e7aeea18df67081707/files/mp/public/6b14a7e7aeea18df67081707/";

export const LINA_IMAGES = {
  family: `${BASE}92d2dd27ad03d803f1981535cd1fd704_lina_01.png`,
  twoPlaces: `${BASE}08b2b8045aacfa066cee2ba6b2ee1652_lina_02.png`,
  sandChoice: `${BASE}bad4086e06b0723f07eccda10f213f02_lina_03.png`,
  shellsChoice: `${BASE}7be20fc03ebba0c99a9ff9eb01bcbed1_lina_04.png`,
  build: `${BASE}88faacda6d678c40704d86f1214bd805_lina_05.png`,
  finished: `${BASE}eaefc433cac18bce3912cb09ecf1d097_lina_06.png`,
  walk: `${BASE}05492c45fa9e66d004ebf1a0e2902388_lina_07.png`,
  collect: `${BASE}dce635016f82a374c7e9f7189ccec1d6_lina_08.png`,
  necklace: `${BASE}7292b4aeb3c36e47a70628b14eb50faa_lina_09.png`,
};

export const LINA_STORY = {
  id: "lina",
  ar: "قصة لينا",
  en: "Lina's Story",
  cover: LINA_IMAGES.family,
  scenes: {
    s01: {
      image: LINA_IMAGES.family,
      text: {
        ar: "ذهبت لينا مع عائلتها إلى الشاطئ في يوم غائم.",
        en: "Lina went to the beach with her family on a cloudy day.",
      },
    },
    s02: {
      image: LINA_IMAGES.twoPlaces,
      text: {
        ar: "رأت لينا مكانين جميلين، أين تذهب؟",
        en: "Lina saw two lovely places. Where should she go?",
      },
      choices: [
        {
          id: "sand",
          image: LINA_IMAGES.sandChoice,
          label: { ar: "ألعب بالرمل", en: "Play in the Sand" },
        },
        {
          id: "shells",
          image: LINA_IMAGES.shellsChoice,
          label: { ar: "أجمع الأصداف", en: "Collect Seashells" },
        },
      ],
    },
    s05: {
      image: LINA_IMAGES.build,
      text: {
        ar: "ذهبت لينا إلى الرمل، وبدأت تبني قلعة كبيرة.",
        en: "Lina went to the sand and started building a big sandcastle.",
      },
    },
    s06: {
      image: LINA_IMAGES.finished,
      text: {
        ar: "انتهت لينا من بناء قلعتها، وفرحت كثيرًا بشكلها الجميل.",
        en: "Lina finished building her sandcastle and was very happy with how beautiful it looked.",
      },
    },
    s07: {
      image: LINA_IMAGES.walk,
      text: {
        ar: "مشت لينا على الشاطئ، ووجدت أصدافًا بألوان جميلة.",
        en: "Lina walked along the beach and found beautiful colorful seashells.",
      },
    },
    s08: {
      image: LINA_IMAGES.collect,
      text: {
        ar: "جمعت لينا الأصداف في سلتها.",
        en: "Lina collected the seashells in her basket.",
      },
    },
    s09: {
      image: LINA_IMAGES.necklace,
      text: {
        ar: "صنعت منها قلادة جميلة.",
        en: "She made a beautiful necklace out of them.",
      },
    },
  },
  paths: {
    sand: ["s05", "s06"],
    shells: ["s07", "s08", "s09"],
  },
  pathLabels: {
    sand: { ar: "ألعب بالرمل", en: "Play in the Sand" },
    shells: { ar: "أجمع الأصداف", en: "Collect Seashells" },
  },
  ending: {
    ar: "أحسنت! انتهت قصة لينا الجميلة.",
    en: "Well done! Lina's lovely story has come to an end.",
  },
};