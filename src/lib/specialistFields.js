import { Activity, HeartHandshake, MessageCircle, Palette, Puzzle } from "lucide-react";

export const SPECIALIST_FIELDS = [
  {
    key: "art",
    ar: "العلاج بالفن",
    en: "Art therapy",
    descAr: "مساحة تعبير بالرسم والألوان بمرافقة مختص.",
    descEn: "A space to express through drawing and colour, guided by a specialist.",
    icon: Palette,
    tone: "bg-grape/10 text-grape",
  },
  {
    key: "occupational",
    ar: "العلاج الوظيفي",
    en: "Occupational therapy",
    descAr: "دعم المهارات الحركية والحسية ومهارات الحياة اليومية.",
    descEn: "Support for motor, sensory and everyday life skills.",
    icon: Activity,
    tone: "bg-sky/10 text-sky",
  },
  {
    key: "speech",
    ar: "التخاطب والنطق واللغة",
    en: "Speech & language",
    descAr: "متابعة النطق واللغة والتواصل عند الأطفال.",
    descEn: "Support for speech, language and communication.",
    icon: MessageCircle,
    tone: "bg-mint/10 text-mint",
  },
  {
    key: "play",
    ar: "العلاج باللعب",
    en: "Play therapy",
    descAr: "اللعب كوسيلة آمنة للتعبير والتفاعل.",
    descEn: "Play as a safe way to express and connect.",
    icon: Puzzle,
    tone: "bg-sun/15 text-[#b07d00]",
  },
  {
    key: "family",
    ar: "الإرشاد الأسري",
    en: "Family counselling",
    descAr: "دعم الأسرة في فهم احتياجات الطفل ورحلته.",
    descEn: "Supporting families in understanding a child's needs and journey.",
    icon: HeartHandshake,
    tone: "bg-coral/10 text-coral",
  },
];