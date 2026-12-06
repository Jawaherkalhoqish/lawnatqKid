export const MOODS = [
  { key: "happy", emoji: "😄", ar: "سعيد", en: "Happy", tone: "bg-mint/15 border-mint/40" },
  { key: "sad", emoji: "😢", ar: "حزين", en: "Sad", tone: "bg-sky/15 border-sky/40" },
  { key: "angry", emoji: "😠", ar: "غاضب", en: "Angry", tone: "bg-coral/15 border-coral/40" },
  { key: "scared", emoji: "😨", ar: "خائف", en: "Scared", tone: "bg-[#A052FF]/15 border-[#A052FF]/40" },
  { key: "okay", emoji: "🙂", ar: "بخير", en: "Okay", tone: "bg-sun/15 border-sun/40" },
  { key: "private", emoji: "🤐", ar: "لا أريد أن أقول", en: "I don't want to say", tone: "bg-slate-100 border-slate-300" },
];

export const moodByKey = (key) => MOODS.find((m) => m.key === key) || null;

// Approved drawing palette — 14 base colours, each with a light, base and dark shade.
// Only these colours are offered in free drawing and complete-the-drawing.
export const DRAWING_PALETTE = [
  { key: "red", ar: "أحمر", en: "Red", shades: ["#FFCDD2", "#E53935", "#B71C1C"] },
  { key: "yellow", ar: "أصفر", en: "Yellow", shades: ["#FFF59D", "#FDD835", "#F9A825"] },
  { key: "blue", ar: "أزرق", en: "Blue", shades: ["#90CAF9", "#1E88E5", "#0D47A1"] },
  { key: "light_green", ar: "أخضر فاتح", en: "Light green", shades: ["#DCEDC8", "#8BC34A", "#558B2F"] },
  { key: "dark_green", ar: "أخضر غامق", en: "Dark green", shades: ["#A5D6A7", "#2E7D32", "#1B5E20"] },
  { key: "sky", ar: "سماوي", en: "Sky blue", shades: ["#B3E5FC", "#4FC3F7", "#0288D1"] },
  { key: "navy", ar: "كحلي", en: "Navy", shades: ["#9FA8DA", "#303F9F", "#1A237E"] },
  { key: "purple", ar: "بنفسجي", en: "Purple", shades: ["#D1B3FF", "#8A4FFF", "#5E35B1"] },
  { key: "pink", ar: "بينك", en: "Pink", shades: ["#F8BBD0", "#EC407A", "#AD1457"] },
  { key: "black", ar: "أسود", en: "Black", shades: ["#616161", "#212121", "#000000"] },
  { key: "light_brown", ar: "بني فاتح", en: "Light brown", shades: ["#E7D7C9", "#C8A27A", "#A1887F"] },
  { key: "dark_brown", ar: "بني غامق", en: "Dark brown", shades: ["#8D6E63", "#5D4037", "#3E2723"] },
  { key: "gray", ar: "رمادي", en: "Grey", shades: ["#E0E0E0", "#9E9E9E", "#616161"] },
  { key: "mauve", ar: "موف", en: "Mauve", shades: ["#E1BEE7", "#B39DDB", "#7B1FA2"] },
];

// Names handed to the drawing analysis so it describes the same approved colours.
export const PALETTE_NAMES = DRAWING_PALETTE.map((color) => color.en);

export const WEEKDAYS = [
  { value: 0, ar: "الأحد", en: "Sunday" },
  { value: 1, ar: "الاثنين", en: "Monday" },
  { value: 2, ar: "الثلاثاء", en: "Tuesday" },
  { value: 3, ar: "الأربعاء", en: "Wednesday" },
  { value: 4, ar: "الخميس", en: "Thursday" },
  { value: 5, ar: "الجمعة", en: "Friday" },
  { value: 6, ar: "السبت", en: "Saturday" },
];

export const CONVERSATION_STARTERS = {
  ar: [
    "حدثني عن هذه الرسمة.",
    "ما الجزء الذي استمتعت برسمه؟",
    "لو كانت هذه الرسمة قصة، ماذا سيحدث فيها؟",
    "ما أكثر شيء أعجبك في النشاط؟",
    "هل تحب أن نرسم شيئًا آخر معًا؟",
    "هل تود أن تحكي لي أكثر عن هذه الشخصية؟",
  ],
  en: [
    "Tell me about this drawing.",
    "Which part did you enjoy drawing?",
    "If this drawing were a story, what would happen in it?",
    "What did you like most about the activity?",
    "Would you like to draw something else together?",
    "Would you like to tell me more about this character?",
  ],
};

export const ACTIVITY_SUGGESTIONS = {
  ar: [
    { title: "ارسم مكانك المفضّل", text: "اطلب من طفلك رسم مكان يحب الذهاب إليه، ثم اسأله: ما أجمل شيء فيه؟" },
    { title: "قصة من ثلاث جمل", text: "اطلب من طفلك أن يحكي قصة قصيرة عن شخصية في رسمته، جملة واحدة في كل مرة." },
    { title: "لون اليوم", text: "اطلب من طفلك اختيار لون يمثل يومه، ثم ارسم معه شيئًا بهذا اللون." },
    { title: "أكمل الرسم معًا", text: "ارسم خطًا واحدًا ثم اطلب من طفلك أن يكمل الرسمة بطريقته." },
    { title: "صندوق الذكريات", text: "اختاروا رسمة قديمة معًا وتحدثوا عن اليوم الذي رُسمت فيه." },
  ],
  en: [
    { title: "Free drawing together", text: "Draw alongside your child and let them lead the idea." },
    { title: "A three-sentence story", text: "Ask your child to tell a short story about a character in their drawing, one sentence at a time." },
    { title: "Today's color", text: "Ask your child to pick a color for their day, then draw something in that color together." },
    { title: "Finish the drawing together", text: "Draw one line, then let your child finish the picture their own way." },
    { title: "Memory box", text: "Pick an old drawing together and talk about the day it was made." },
  ],
};

export const ACTIVITY_LABELS = {
  free_drawing: { ar: "رسم حر", en: "Free drawing" },
  complete_drawing: { ar: "أكمل الرسم", en: "Complete the drawing" },
  my_story: { ar: "قصتي أنا", en: "My story" },
  complete_story: { ar: "أكمل القصة", en: "Complete the story" },
  upload: { ar: "رسمة مرفوعة", en: "Uploaded drawing" },
};