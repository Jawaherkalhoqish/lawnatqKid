// Admin access follows the account's app role, verified on the server against the
// platform (src/lib/auth-middleware.js -> requireAdmin), never the browser alone.
// The designated admin email is the account the platform invites and never demotes.
export const PRIMARY_ADMIN_EMAIL = "jawaheralhoqish@gmail.com";

export const ADMIN_ONLY_MESSAGE = {
  ar: "عذرًا، هذا الحساب لا يحمل دور الإدارة في لونُطق. سجّل الدخول بحساب الإدارة المعتمد.",
  en: "Sorry, this account does not hold the LAWNATQ admin role. Sign in with the approved admin account.",
};

export function isAdminUser(user) {
  return Boolean(user && user.role === "admin");
}