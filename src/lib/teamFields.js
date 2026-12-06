// Contribution areas a LAWNATQ team applicant can pick from.
export const TEAM_AREAS = [
  { key: "content", ar: "المحتوى والكتابة الإبداعية", en: "Content & creative writing" },
  { key: "design", ar: "التصميم والهوية البصرية", en: "Design & visual identity" },
  { key: "tech", ar: "التقنية والتطوير", en: "Technology & development" },
  { key: "support", ar: "دعم الأسر والمجتمع", en: "Family & community support" },
  { key: "ops", ar: "التشغيل وإدارة البرامج", en: "Operations & program management" },
];

// Platform areas an approved team member can be granted access to.
export const TEAM_PERMISSIONS = [
  { key: "content", ar: "المحتوى والقصص", en: "Content & stories" },
  { key: "activities", ar: "الأنشطة والرسومات", en: "Activities & drawings" },
  { key: "specialists", ar: "المختصون", en: "Specialists" },
  { key: "appointments", ar: "المواعيد والحجوزات", en: "Appointments" },
  { key: "messages", ar: "رسائل التواصل", en: "Contact messages" },
  { key: "reports", ar: "التقارير والإحصائيات", en: "Reports & statistics" },
];

export function permissionLabel(key, lang) {
  const match = TEAM_PERMISSIONS.find((permission) => permission.key === key);
  if (!match) return key;
  return lang === "ar" ? match.ar : match.en;
}

export function teamAreaLabel(value, lang) {
  const match = TEAM_AREAS.find((area) => area.key === value || area.ar === value || area.en === value);
  if (!match) return value || "—";
  return lang === "ar" ? match.ar : match.en;
}