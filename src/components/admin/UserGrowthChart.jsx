import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

// Monthly / weekly registrations straight from the database, already filtered by period.
export default function UserGrowthChart({ data = [], lang = "ar" }) {
  const L = (ar, en) => (lang === "ar" ? ar : en);
  const rows = data.map((row) => ({ ...row, label: String(row.key || "").slice(5) }));

  return (
    <div className="h-72 w-full" dir="ltr">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} barGap={4}>
          <CartesianGrid strokeDasharray="3 3" stroke="#EEE7FA" />
          <XAxis dataKey="label" tick={{ fontSize: 11 }} />
          <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
          <Tooltip />
          <Legend wrapperStyle={{ fontSize: 12, fontWeight: 700 }} />
          <Bar dataKey="parents" name={L("أولياء الأمور", "Parents")} fill="#8A4FFF" radius={[6, 6, 0, 0]} />
          <Bar dataKey="children" name={L("الأطفال", "Children")} fill="#38BDF8" radius={[6, 6, 0, 0]} />
          <Bar dataKey="specialists" name={L("المختصون", "Specialists")} fill="#00C896" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}