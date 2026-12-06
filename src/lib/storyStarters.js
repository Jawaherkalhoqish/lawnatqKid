// Branching "Complete the Story" starters. Every choice leads to a different ending.
export const STORY_STARTERS = [
  {
    id: "cloud",
    ar: "الغيمة الصغيرة",
    en: "The little cloud",
    cover: "☁️",
    intro: {
      ar: "كانت هناك غيمة صغيرة تحب أن تلعب فوق الجبال، وفي يوم من الأيام قررت أن تنزل إلى القرية لترى ماذا يفعل الأطفال.",
      en: "There was a little cloud who loved playing above the mountains. One day she decided to float down to the village to see what the children were doing.",
    },
    steps: [
      {
        id: "s1",
        prompt: {
          ar: "ماذا رأت الغيمة أول شيء في القرية؟",
          en: "What did the cloud see first in the village?",
        },
        options: [
          { ar: "حديقة مليئة بالزهور", en: "A garden full of flowers", emoji: "🌷", next: "s2a" },
          { ar: "أطفالًا يلعبون بالكرة", en: "Children playing with a ball", emoji: "⚽", next: "s2b" },
          { ar: "بيتًا صغيرًا بحديقة", en: "A small house with a garden", emoji: "🏠", next: "s2c" },
        ],
      },
      {
        id: "s2a",
        prompt: { ar: "ماذا فعلت الغيمة مع الزهور؟", en: "What did the cloud do with the flowers?" },
        options: [
          { ar: "سقتها برذاذ خفيف", en: "Watered them with a light drizzle", emoji: "💧", next: "end-rain" },
          { ar: "صنعت لها ظلًا لطيفًا", en: "Made them a soft shade", emoji: "🌤️", next: "end-shade" },
        ],
      },
      {
        id: "s2b",
        prompt: { ar: "كيف ساعدت الغيمة الأطفال؟", en: "How did the cloud help the children?" },
        options: [
          { ar: "صنعت قوس قزح فوق الملعب", en: "Made a rainbow over the playground", emoji: "🌈", next: "end-rainbow" },
          { ar: "أرسلت نسيمًا باردًا", en: "Sent a cool breeze", emoji: "🍃", next: "end-shade" },
        ],
      },
      {
        id: "s2c",
        prompt: { ar: "ماذا وجدت الغيمة في الحديقة؟", en: "What did the cloud find in the garden?" },
        options: [
          { ar: "قطة صغيرة تبحث عن ماء", en: "A little cat looking for water", emoji: "🐱", next: "end-friend" },
          { ar: "طفلًا يرسم السماء", en: "A child drawing the sky", emoji: "🎨", next: "end-rainbow" },
        ],
      },
    ],
    endings: {
      "end-rain": {
        ar: "أمطرت الغيمة رذاذًا خفيفًا، فشربت الزهور وارتفعت رؤوسها، وعادت الغيمة إلى الجبال سعيدة لأنها ساعدت أصدقاءها الجدد.",
        en: "The cloud sprinkled a light rain, the flowers drank and lifted their heads, and the cloud floated back to the mountains happy to have helped new friends.",
        emoji: "🌧️",
      },
      "end-shade": {
        ar: "ظلّت الغيمة تحمي الأرض بظلّها اللطيف حتى غروب الشمس، وعرفت أن اللطف الصغير يصنع فرقًا كبيرًا.",
        en: "The cloud kept the ground cool with her gentle shade until sunset, learning that small kindness makes a big difference.",
        emoji: "🌥️",
      },
      "end-rainbow": {
        ar: "رسمت الغيمة قوس قزح عريضًا في السماء، فتوقف الجميع ليشاهدوا الألوان، وأصبحت الغيمة أشهر غيمة في القرية.",
        en: "The cloud painted a wide rainbow across the sky, everyone stopped to look at the colors, and she became the most famous cloud in the village.",
        emoji: "🌈",
      },
      "end-friend": {
        ar: "أمطرت الغيمة قطرات قليلة في طبق صغير، فشربت القطة ونامت مرتاحة، ومنذ ذلك اليوم صارا صديقين يلتقيان كل عصر.",
        en: "The cloud dropped a few drops into a small bowl, the cat drank and slept peacefully, and from that day they met every afternoon as friends.",
        emoji: "🐾",
      },
    },
  },
  {
    id: "cat",
    ar: "القطة التي فقدت لونها",
    en: "The cat who lost her colors",
    cover: "🐈",
    intro: {
      ar: "في صباح مشمس، استيقظت القطة ميمي فوجدت أن ألوانها اختفت وصارت بيضاء تمامًا. قررت أن تبحث عن ألوانها.",
      en: "On a sunny morning, Mimi the cat woke up to find her colors gone and her fur completely white. She decided to look for them.",
    },
    steps: [
      {
        id: "s1",
        prompt: { ar: "أين بحثت ميمي أول مرة؟", en: "Where did Mimi look first?" },
        options: [
          { ar: "في الحديقة بين الزهور", en: "In the garden among the flowers", emoji: "🌻", next: "s2a" },
          { ar: "في مرسم صغير مليء بالألوان", en: "In a little art studio full of colors", emoji: "🖌️", next: "s2b" },
        ],
      },
      {
        id: "s2a",
        prompt: { ar: "من ساعدها في الحديقة؟", en: "Who helped her in the garden?" },
        options: [
          { ar: "فراشة قالت لها إن اللون داخلها", en: "A butterfly who said her color is inside her", emoji: "🦋", next: "end-inner" },
          { ar: "نحلة أعطتها عسلًا ذهبيًا", en: "A bee who gave her golden honey", emoji: "🐝", next: "end-honey" },
        ],
      },
      {
        id: "s2b",
        prompt: { ar: "ماذا فعلت ميمي في المرسم؟", en: "What did Mimi do in the studio?" },
        options: [
          { ar: "رسمت نفسها بألوان كثيرة", en: "She painted herself in many colors", emoji: "🎨", next: "end-paint" },
          { ar: "نامت على لوحة لم تجف", en: "She slept on a wet painting", emoji: "😴", next: "end-paint" },
        ],
      },
    ],
    endings: {
      "end-inner": {
        ar: "فهمت ميمي أن لونها الحقيقي هو طيبتها ومرحها، وعندما ابتسمت عادت ألوانها أجمل من قبل.",
        en: "Mimi understood that her true color was her kindness and joy, and when she smiled her colors returned even brighter.",
        emoji: "✨",
      },
      "end-honey": {
        ar: "لطخت ميمي كفّها بالعسل الذهبي، ولامس ضوء الشمس فراءها فظهرت بقع ذهبية صغيرة، وأحبتها كثيرًا.",
        en: "Mimi dipped her paw in the golden honey, sunlight touched her fur, and little golden patches appeared that she loved.",
        emoji: "🍯",
      },
      "end-paint": {
        ar: "أصبح فراء ميمي لوحة مليئة بالألوان، فقررت أن تفتح مرسمًا صغيرًا يعلم فيه الأطفال الرسم.",
        en: "Her fur became a painting full of colors, and she opened a little studio to teach children how to paint.",
        emoji: "🖼️",
      },
    },
  },
  {
    id: "robot",
    ar: "الروبوت الذي يحب الرسم",
    en: "The robot who loved drawing",
    cover: "🤖",
    intro: {
      ar: "كان الروبوت زيزو يحب أن يرسم، لكن يديه المعدنيتين كانتا ترتجفان كلما حاول. قرر أن يتدرب كل يوم.",
      en: "Zizi the robot loved to draw, but his metal hands always shook. He decided to practice every day.",
    },
    steps: [
      {
        id: "s1",
        prompt: { ar: "ماذا رسم زيكو في أول يوم؟", en: "What did Zeeko draw on the first day?" },
        options: [
          { ar: "دائرة كبيرة", en: "A big circle", emoji: "⭕", next: "s2a" },
          { ar: "شمسًا صغيرة", en: "A little sun", emoji: "☀️", next: "s2b" },
        ],
      },
      {
        id: "s2a",
        prompt: { ar: "ماذا حدث للدائرة؟", en: "What happened to the circle?" },
        options: [
          { ar: "صارت وجهًا يبتسم", en: "It became a smiling face", emoji: "🙂", next: "end-face" },
          { ar: "صارت كرة يلعب بها", en: "It became a ball to play with", emoji: "⚽", next: "end-play" },
        ],
      },
      {
        id: "s2b",
        prompt: { ar: "من رأى رسمة الشمس؟", en: "Who saw the sun drawing?" },
        options: [
          { ar: "صديقه الذي طلب رسمة مثله", en: "His friend who asked for one too", emoji: "🤖", next: "end-friend" },
          { ar: "المعلمة التي علّقتها على الحائط", en: "The teacher who hung it on the wall", emoji: "🏫", next: "end-face" },
        ],
      },
    ],
    endings: {
      "end-face": {
        ar: "علّق زيكو الرسمة في غرفته، وتعلّم أن التجربة كل يوم تجعل يده أهدأ وأدق.",
        en: "Zeeko hung the drawing in his room and learned that practicing every day makes his hand steadier.",
        emoji: "🖼️",
      },
      "end-play": {
        ar: "لعب زيكو بالكرة مع أصدقائه، واكتشف أن الرسم يمكن أن يتحول إلى لعبة ممتعة.",
        en: "Zeeko played ball with his friends and discovered that drawing can turn into a fun game.",
        emoji: "🎈",
      },
      "end-friend": {
        ar: "رسم زيكو شمسين، واحدة له وأخرى لصديقه، وعلّقاها معًا وقالا إن الشمس تكفي الجميع.",
        en: "Zeeko drew two suns, one for himself and one for his friend, and they agreed the sun is big enough for everyone.",
        emoji: "🌞",
      },
    },
  },
  {
    id: "garden-night",
    ar: "حديقة النجوم",
    en: "The garden of stars",
    cover: "🌟",
    intro: {
      ar: "في ليلة هادئة، وجدت ليلى بابًا صغيرًا خلف شجرة التوت، وعندما فتحته وجدت حديقة تتساقط فيها النجوم مثل المطر.",
      en: "On a quiet night, Layan found a small door behind the berry tree. When she opened it, she found a garden where stars fell like rain.",
    },
    steps: [
      {
        id: "s1",
        prompt: { ar: "ماذا أخذت معها إلى الحديقة؟", en: "What did she take with her into the garden?" },
        options: [
          { ar: "سلة صغيرة", en: "A little basket", emoji: "🧺", next: "s2a" },
          { ar: "قلمها ودفترها", en: "Her pencil and notebook", emoji: "📓", next: "s2b" },
        ],
      },
      {
        id: "s2a",
        prompt: { ar: "ماذا وضعت في السلة؟", en: "What did she put in the basket?" },
        options: [
          { ar: "نجومًا صغيرة مضيئة", en: "Tiny glowing stars", emoji: "⭐", next: "end-stars" },
          { ar: "أزهارًا تتوهج في الليل", en: "Glowing flowers", emoji: "🌸", next: "end-garden" },
        ],
      },
      {
        id: "s2b",
        prompt: { ar: "ماذا رسمت في دفترها؟", en: "What did she draw in her notebook?" },
        options: [
          { ar: "خريطة للحديقة", en: "A map of the garden", emoji: "🗺️", next: "end-map" },
          { ar: "صورة القمر الجديد", en: "A picture of the new moon", emoji: "🌙", next: "end-face" },
        ],
      },
    ],
    endings: {
      "end-stars": {
        ar: "عادت إلى بيتها وهي تحمل نجمة صغيرة في السلة، وأخفتها تحت وسادتها لتحكي لها القصص كل ليلة.",
        en: "She went home carrying a tiny star in her basket and kept it under her pillow to tell her stories every night.",
        emoji: "🌟",
      },
      "end-garden": {
        ar: "زرعت زهرة متوهجة في حديقتها، وفي الصباح وجدت شجرة صغيرة تضيء كلما ابتسمت.",
        en: "She planted a glowing flower in her garden, and in the morning she found a small tree that glowed whenever she smiled.",
        emoji: "🌳",
      },
      "end-map": {
        ar: "رسمت خريطة الحديقة في دفترها، وأصبحت قصتها المفضلة تحكيها لكل من يزورها.",
        en: "She drew a map of the garden in her notebook, and it became her favorite story to tell every visitor.",
        emoji: "🗺️",
      },
      "end-face": {
        ar: "رسمت القمر الجديد، وعندما نظرت إليه من نافذتها في الليل ابتسم لها كما في الرسمة.",
        en: "She drew the new moon, and when she looked at it from her window that night it smiled back just like her drawing.",
        emoji: "🌙",
      },
    },
  },
];

export const starterById = (id) => STORY_STARTERS.find((s) => s.id === id) || null;