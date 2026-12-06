// The single account allowed to operate the LAWNATQ admin dashboard.
// The role alone is never enough: the platform role AND this email must match.
export const PRIMARY_ADMIN_EMAIL = "jawaheralhoqish@gmail.com";

export const ADMIN_ONLY_MESSAGE = {
  ar: "عذرًا، هذا الحساب غير مصرح له بالدخول. هذه المساحة مخصصة لفريق إدارة لونُطق فقط.",
  en: "Sorry, this account is not authorised. This area is reserved for the LAWNATQ admin team only.",
};

export function isPrimaryAdmin(user) {
  return Boolean(
    user &&
      user.role === "admin" &&
      String(user.email || "")
        .trim()
        .toLowerCase() === PRIMARY_ADMIN_EMAIL,
  );
}