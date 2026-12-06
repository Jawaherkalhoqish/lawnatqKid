import { useEffect, useMemo, useState } from "react";
import { base44 } from "@/api/base44Client";

export function useRecords(entityName, query = {}, options = {}) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [version, setVersion] = useState(0);
  const key = useMemo(() => JSON.stringify({ query, options }), [query, options]);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    base44.entities[entityName]
      .filter(JSON.parse(key).query, JSON.parse(key).options)
      .then((result) => {
        if (!alive) return;
        setItems(Array.isArray(result) ? result : result?.items ?? []);
      })
      .catch(() => alive && setItems([]))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [entityName, key, version]);

  return { items, loading, reload: () => setVersion((v) => v + 1), setItems };
}