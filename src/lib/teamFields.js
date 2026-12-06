// Contribution areas a LAWNATQ team applicant can pick from.
export const TEAM_AREAS = [
  { key: "content", ar: "المحتوى والكتابة الإبداعية", en: "Content & creative writing" },
  { key: "design", ar: "التصميم والهوية البصرية", en: "Design & visual identity" },
  { key: "tech", ar: "التقنية والتطوير", en: "Technology & development" },
  { key: "support", ar: "دعم الأسر والمجتمع", en: "Family & community support" },
  { key: "ops", ar: "التشغيل وإدارة البرامج", en: "Operations & program management" },
];

export function teamAreaLabel(value, lang) {
  const match = TEAM_AREAS.find((area) => area.key === value || area.ar === value || area.en === value);
  if (!match) return value || "—";
  return lang === "ar" ? match.ar : match.en;
}