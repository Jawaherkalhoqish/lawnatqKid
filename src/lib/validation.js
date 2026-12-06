import { PASSWORD_RULES } from "@/lib/password";

export { PASSWORD_RULES };
export const isStrongPassword = (value) => PASSWORD_RULES.every((rule) => rule.test(value || ""));
export const isValidEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value || "").trim());
export const isValidPhone = (value) => /^[+0-9\s-]{7,20}$/.test(String(value || "").trim());