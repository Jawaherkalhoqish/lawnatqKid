export const PASSWORD_RULES = [
  { key: "len", ar: "٨ أحرف على الأقل", en: "At least 8 characters", test: (v) => v.length >= 8 },
  { key: "upper", ar: "حرف إنجليزي كبير", en: "One uppercase letter", test: (v) => /[A-Z]/.test(v) },
  { key: "lower", ar: "حرف إنجليزي صغير", en: "One lowercase letter", test: (v) => /[a-z]/.test(v) },
  { key: "number", ar: "رقم واحد على الأقل", en: "At least one number", test: (v) => /[0-9]/.test(v) },
  { key: "symbol", ar: "رمز خاص مثل @ # ! $", en: "One symbol such as @ # ! $", test: (v) => /[^A-Za-z0-9]/.test(v) },
];

export const isStrongPassword = (value) => PASSWORD_RULES.every((rule) => rule.test(value || ""));

export const isValidEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value || "").trim());