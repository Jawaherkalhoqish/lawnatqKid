import { base44 } from "@/api/base44Client";
import { isPrimaryAdmin } from "@/lib/adminAccess";

// Where a signed-in account belongs, decided only by its stored role:
// admin -> admin dashboard, specialist -> specialist dashboard, else parent dashboard.
export async function resolveHomePath() {
  let user = null;
  try {
    user = await base44.auth.me();
  } catch {
    return "/portal";
  }
  if (isPrimaryAdmin(user)) return "/admin";

  try {
    const rows = await base44.entities.TeamApplication.filter({ created_by_id: user.id });
    const list = Array.isArray(rows) ? rows : rows?.items ?? [];
    if (list.some((row) => ["approved", "pending"].includes(row.status))) return "/team";
  } catch {
    // fall through to the specialist and parent checks
  }

  try {
    const rows = await base44.entities.SpecialistProfile.filter({ created_by_id: user.id });
    const list = Array.isArray(rows) ? rows : rows?.items ?? [];
    if (list.length > 0) return "/specialist";
  } catch {
    // fall through to the parent dashboard
  }
  return "/parent";
}