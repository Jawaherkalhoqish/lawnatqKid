import { RefreshCw, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
// Shared list primitives used by every admin section page.

export function AdminToolbar({ search, onSearch, placeholder, onRefresh, busy, children }) {
  return (
    <div className="lq-card space-y-3 p-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute inset-y-0 start-3 my-auto h-4 w-4 text-ink/35" />
          <Input
            value={search}
            onChange={(event) => onSearch(event.target.value)}
            placeholder={placeholder}
            className="lq-input ps-9"
          />
        </div>
        {onRefresh && (
          <Button variant="outline" onClick={onRefresh} className="h-12 rounded-full font-black">
            <RefreshCw className={`me-2 h-4 w-4 ${busy ? "animate-spin" : ""}`} />
            تحديث
          </Button>
        )}
      </div>
      {children}
    </div>
  );
}

export function AdminTable({ columns, rows, empty }) {
  return (
    <div className="lq-card overflow-hidden p-0">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] text-start text-sm">
          <thead className="bg-muted/60">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  className="whitespace-nowrap px-3 py-2.5 text-start text-[11px] font-black text-ink/45"
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-3 py-10 text-center text-sm font-bold text-ink/50">
                  {empty}
                </td>
              </tr>
            ) : (
              rows.map((row, index) => (
                <tr key={row.id || index} className="border-t border-border/70">
                  {columns.map((column) => (
                    <td key={column.key} className="px-3 py-2.5 align-middle">
                      {column.render ? column.render(row) : <span className="text-xs font-bold text-ink/75">{row[column.key] ?? "—"}</span>}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function LoadingRow({ text = "جارٍ التحميل" }) {
  return <p className="py-10 text-center text-sm font-bold text-ink/50">{text}</p>;
}