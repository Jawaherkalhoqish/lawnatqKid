import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";

// The latest public site settings row (announcement + support contacts),
// edited by the admin from the dashboard. Loaded in the browser only.
export function useSiteSetting() {
  const [row, setRow] = useState(null);

  useEffect(() => {
    let alive = true;
    base44.entities.SiteSetting.filter({}, { sort: "-created_date", limit: 1 })
      .then((page) => {
        const item = (Array.isArray(page) ? page : page?.items ?? [])[0];
        if (alive) setRow(item ?? null);
      })
      .catch(() => null);
    return () => {
      alive = false;
    };
  }, []);

  return row;
}