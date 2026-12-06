// Built-in line-art templates for "Complete the Drawing".
// Simple outlined shapes a child can color and finish. viewBox: 0 0 400 300.
const S = 'fill="none" stroke="#B9A6D9" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"';
const F = 'fill="#FFFFFF" stroke="#B9A6D9" stroke-width="5" stroke-linejoin="round"';

const person = (x, y, r = 26) =>
  `<circle cx="${x}" cy="${y}" r="${r}" ${F}/><path d="M${x - 34} ${y + 96} q34 -58 68 0" ${S}/>`;

export const DRAWING_TEMPLATES = [
  {
    key: "family",
    ar: "العائلة",
    en: "The family",
    svg: `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg"><path d="M20 262h360" ${S}/>${person(110, 120, 24)}${person(190, 110, 28)}${person(268, 128, 22)}${person(330, 136, 18)}</svg>`,
  },
  {
    key: "house",
    ar: "المنزل",
    en: "The house",
    svg: `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg"><path d="M20 260h360" ${S}/><rect x="110" y="140" width="180" height="120" ${F}/><path d="M96 142 200 62l104 80" ${S}/><rect x="130" y="170" width="44" height="40" ${S}/><rect x="226" y="170" width="44" height="40" ${S}/><rect x="182" y="200" width="40" height="60" ${F}/><path d="M250 76V46h22v44" ${S}/><circle cx="330" cy="70" r="22" ${S}/></svg>`,
  },
  {
    key: "school",
    ar: "المدرسة",
    en: "The school",
    svg: `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg"><path d="M20 262h360" ${S}/><rect x="90" y="120" width="220" height="142" ${F}/><path d="M78 120 200 58l122 62" ${S}/><rect x="180" y="196" width="44" height="66" ${F}/><rect x="112" y="146" width="34" height="34" ${S}/><rect x="256" y="146" width="34" height="34" ${S}/><path d="M200 58V24h34" ${S}/></svg>`,
  },
  {
    key: "self",
    ar: "أنا",
    en: "Myself",
    svg: `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg"><circle cx="200" cy="112" r="62" ${F}/><path d="M138 112q10-58 62-58t62 58" ${S}/><circle cx="180" cy="106" r="6" fill="#B9A6D9"/><circle cx="220" cy="106" r="6" fill="#B9A6D9"/><path d="M180 134q20 18 40 0" ${S}/><path d="M132 262q8-84 68-84t68 84" ${F}/></svg>`,
  },
  {
    key: "parents",
    ar: "الأم والأب",
    en: "Mother and father",
    svg: `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg"><path d="M20 262h360" ${S}/>${person(140, 110, 32)}${person(266, 104, 34)}<path d="M206 148q0 30 0 0" ${S}/></svg>`,
  },
  {
    key: "friends",
    ar: "الأصدقاء",
    en: "Friends",
    svg: `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg"><path d="M20 262h360" ${S}/>${person(96, 128, 22)}${person(200, 108, 26)}${person(304, 128, 22)}</svg>`,
  },
  {
    key: "animals",
    ar: "الحيوانات",
    en: "Animals",
    svg: `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg"><path d="M20 262h360" ${S}/><circle cx="150" cy="150" r="58" ${F}/><path d="M108 108 92 66l44 22M192 108l16-42-44 22" ${S}/><circle cx="130" cy="142" r="6" fill="#B9A6D9"/><circle cx="170" cy="142" r="6" fill="#B9A6D9"/><path d="M140 168q10 12 20 0" ${S}/><path d="M268 262q-16-56 22-70t34 70" ${F}/><circle cx="318" cy="168" r="26" ${F}/></svg>`,
  },
  {
    key: "trees",
    ar: "الأشجار",
    en: "Trees",
    svg: `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg"><path d="M20 262h360" ${S}/><path d="M170 262V170" ${S}/><circle cx="170" cy="128" r="56" ${F}/><circle cx="128" cy="152" r="34" ${F}/><circle cx="214" cy="152" r="34" ${F}/><path d="M290 262v-56" ${S}/><circle cx="290" cy="182" r="34" ${F}/></svg>`,
  },
  {
    key: "flowers",
    ar: "الزهور",
    en: "Flowers",
    svg: `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg"><path d="M20 262h360" ${S}/><path d="M150 262V150M250 262V166" ${S}/><circle cx="150" cy="126" r="20" ${F}/><circle cx="118" cy="150" r="18" ${F}/><circle cx="182" cy="150" r="18" ${F}/><circle cx="150" cy="174" r="18" ${F}/><circle cx="250" cy="142" r="16" ${F}/><circle cx="222" cy="164" r="14" ${F}/><circle cx="278" cy="164" r="14" ${F}/></svg>`,
  },
  {
    key: "sun",
    ar: "الشمس",
    en: "The sun",
    svg: `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg"><circle cx="200" cy="140" r="62" ${F}/><g ${S}><path d="M200 40v-24M200 240v24M100 140H76M324 140h-24M129 69l-18-18M289 229l18 18M271 69l18-18M111 229l-18 18"/></g><path d="M20 274h360" ${S}/></svg>`,
  },
  {
    key: "clouds",
    ar: "الغيوم",
    en: "Clouds",
    svg: `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg"><path d="M96 150a40 40 0 0 1 78-18 34 34 0 0 1 56 30 30 30 0 0 1-12 58H104a34 34 0 0 1-8-70Z" ${F}/><path d="M232 104a28 28 0 0 1 54-8 24 24 0 0 1 34 24 22 22 0 0 1-8 42h-72a24 24 0 0 1-8-58Z" ${F}/><path d="M20 262h360" ${S}/><path d="M120 232v18M170 232v18M220 232v18" ${S}/></svg>`,
  },
  {
    key: "garden",
    ar: "الحديقة",
    en: "The garden",
    svg: `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg"><path d="M20 250h360" ${S}/><path d="M40 250v-70h44v70M104 250v-70h44v70M168 250v-70h44v70" ${S}/><circle cx="290" cy="120" r="34" ${F}/><path d="M290 154v96" ${S}/><circle cx="262" cy="184" r="16" ${F}/><circle cx="318" cy="184" r="16" ${F}/><circle cx="290" cy="212" r="16" ${F}/></svg>`,
  },
  {
    key: "car",
    ar: "السيارة",
    en: "The car",
    svg: `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg"><path d="M20 262h360" ${S}/><path d="M60 200h280l-24-52H110Z" ${F}/><rect x="112" y="158" width="58" height="34" ${S}/><rect x="196" y="158" width="58" height="34" ${S}/><circle cx="120" cy="206" r="26" ${F}/><circle cx="286" cy="206" r="26" ${F}/><path d="M330 176h26" ${S}/></svg>`,
  },
  {
    key: "sea",
    ar: "البحر",
    en: "The sea",
    svg: `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg"><circle cx="310" cy="76" r="34" ${F}/><path d="M20 210q40-24 80 0t80 0 80 0 80 0" ${S}/><path d="M20 240q40-24 80 0t80 0 80 0 80 0" ${S}/><path d="M120 210l30-60 40 60Z" ${F}/><path d="M150 150v-40l40 26" ${S}/></svg>`,
  },
  {
    key: "toys",
    ar: "الألعاب",
    en: "Toys",
    svg: `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg"><path d="M20 262h360" ${S}/><circle cx="120" cy="186" r="56" ${F}/><path d="M64 186q56 34 112 0M120 130v112" ${S}/><rect x="206" y="182" width="60" height="60" ${F}/><rect x="268" y="142" width="44" height="100" ${F}/><path d="M290 142v-30" ${S}/><path d="M290 112l-26 12 26 14Z" ${F}/></svg>`,
  },
  {
    key: "food",
    ar: "الطعام",
    en: "Food",
    svg: `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg"><path d="M20 262h360" ${S}/><path d="M100 200a48 48 0 0 1 96 0Z" ${F}/><path d="M148 200v44" ${S}/><path d="M148 152q14-22 30-10" ${S}/><rect x="230" y="170" width="110" height="74" rx="10" ${F}/><path d="M230 196h110" ${S}/><path d="M252 170v-22M290 170v-30M322 170v-22" ${S}/></svg>`,
  },
  {
    key: "fantasy",
    ar: "شخصيات خيالية",
    en: "Fantasy characters",
    svg: `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg"><path d="M20 262h360" ${S}/><rect x="120" y="150" width="160" height="112" ${F}/><path d="M110 150 200 96l90 54" ${S}/><rect x="176" y="206" width="48" height="56" ${F}/><path d="M96 150v-46l30 18 30-32 30 32 30-18v46" ${S}/><path d="M330 96l10 22 24 4-18 16 6 24-22-12-22 12 6-24-18-16 24-4Z" ${F}/></svg>`,
  },
  {
    key: "shapes",
    ar: "أشكال",
    en: "Shapes",
    svg: `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg"><circle cx="96" cy="96" r="52" ${F}/><rect x="180" y="44" width="104" height="104" ${F}/><path d="M200 246l56-96 56 96Z" ${F}/><path d="M330 196l10 24 26 4-20 18 6 26-22-14-24 14 6-26-20-18 26-4Z" ${F}/><path d="M20 262h360" ${S}/></svg>`,
  },
];

export const templateByKey = (key) => DRAWING_TEMPLATES.find((t) => t.key === key) || null;

export const svgToDataUrl = (svg) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;