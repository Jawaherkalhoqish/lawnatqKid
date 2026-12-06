// Preview / development only: a UI-only admin session that opens the admin
// dashboard without real credentials, so the dashboard can be inspected while
// building. `import.meta.env.DEV` is false in the published build, so every
// branch below is inert in production and the real admin check stays in force.
const KEY = "lawnatq_dev_admin";

export const DEV_ADMIN_ENABLED = Boolean(import.meta.env.DEV);

export const DEV_ADMIN_USER = {
  id: "dev-admin",
  email: "dev-admin@lawnatq.local",
  full_name: "معاينة الإدارة",
  role: "admin",
};

export function isDevAdmin() {
  if (!DEV_ADMIN_ENABLED) return false;
  try {
    return window.localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

export function startDevAdmin() {
  if (!DEV_ADMIN_ENABLED) return;
  try {
    window.localStorage.setItem(KEY, "1");
  } catch {
    // storage blocked: the bypass simply does not apply
  }
}

export function stopDevAdmin() {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    // nothing to clear
  }
}