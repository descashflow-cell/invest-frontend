import { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

const PERIODS = [
  { label: "1M", months: 1 },
  { label: "3M", months: 3 },
  { label: "6M", months: 6 },
  { label: "1Y", months: 12 },
  { label: "Tutto", months: null },
];

const currencyFormatter = new Intl.NumberFormat("it-IT", {
  style: "currency",
  currency: "EUR",
});

const formatDate = (date) =>
  new Date(date).toLocaleDateString("it-IT", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

export default function ETFChart({ chart }) {
  const [metric, setMetric] = useState("quote");
  const [period, setPeriod] = useState(null);

  const data = useMemo(() => {
    const quote = chart?.chart_data?.quote ?? {};
    const relative = chart?.chart_data?.relative ?? {};

    return Object.entries(quote)
      .map(([date, value]) => ({
        date,
        timestamp: new Date(date).getTime(),
        quote: Number(value),
        relative:
          relative[date] != null ? Number(relative[date]) : null,
      }))
      .filter((item) => Number.isFinite(item.timestamp))
      .sort((a, b) => a.timestamp - b.timestamp);
  }, [chart]);

  const filteredData = useMemo(() => {
    if (!data.length) return [];

    if (period === null) return data;

    const lastDate = new Date(data[data.length - 1].timestamp);
    lastDate.setUTCMonth(lastDate.getUTCMonth() - period);

    return data.filter(
      (item) => item.timestamp >= lastDate.getTime()
    );
  }, [data, period]);

  const selectedKey = metric;
  const values = filteredData
    .map((item) => item[selectedKey])
    .filter((value) => value != null);

  const minValue = values.length ? Math.min(...values) : 0;
  const maxValue = values.length ? Math.max(...values) : 0;
  const padding = (maxValue - minValue) * 0.1 || maxValue * 0.01 || 1;

  const formatValue = (value) =>
    metric === "quote"
      ? currencyFormatter.format(value)
      : `${value.toFixed(2)}%`;

  if (!data.length) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-gray-500">
        Nessun dato disponibile
      </div>
    );
  }

  return (
    <div className="w-full min-w-0 space-y-4">
      {/* Selettori */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 rounded-lg bg-gray-100 p-1">
          <button
            onClick={() => setMetric("quote")}
            className={`rounded-md px-3 py-1.5 text-sm ${
              metric === "quote"
                ? "bg-white shadow-sm text-black"
                : "text-gray-500"
            }`}
          >
            Prezzo (€)
          </button>

          <button
            onClick={() => setMetric("relative")}
            className={`rounded-md px-3 py-1.5 text-sm ${
              metric === "relative"
                ? "bg-white shadow-sm text-black"
                : "text-gray-500"
            }`}
          >
            Rendimento (%)
          </button>
        </div>

        <div className="flex gap-1">
          {PERIODS.map((item) => (
            <button
              key={item.label}
              onClick={() => setPeriod(item.months)}
              className={`rounded-md px-2.5 py-1.5 text-xs ${
                period === item.months
                  ? "bg-blue-600 text-white"
                  : "text-gray-500 hover:bg-gray-100"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Valore ultimo dato */}
      <div>
        <div className="text-2xl font-semibold">
          {formatValue(values[values.length - 1])}
        </div>
        <div className="text-xs text-gray-500">
          {formatDate(filteredData[filteredData.length - 1].date)}
        </div>
      </div>

      {/* Grafico */}
      <div className="h-[280px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={filteredData}
            margin={{ top: 10, right: 8, left: 0, bottom: 0 }}
          >
            <defs>
              <linearGradient id="etfGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#38BDF8" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#38BDF8" stopOpacity={0} />
              </linearGradient>
            </defs>

            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#e5e7eb"
            />

            <XAxis
              dataKey="date"
              tickFormatter={(value) =>
                new Date(value).toLocaleDateString("it-IT", {
                  day: "2-digit",
                  month: "short",
                  year: "2-digit",
                  timeZone: "UTC",
                })
              }
              tick={{ fontSize: 11, fill: "#9ca3af" }}
              axisLine={false}
              tickLine={false}
              minTickGap={30}
            />

            <YAxis
              domain={[minValue - padding, maxValue + padding]}
              tickFormatter={(value) =>
                metric === "quote"
                  ? `${value.toFixed(0)} €`
                  : `${value.toFixed(0)}%`
              }
              tick={{ fontSize: 11, fill: "#9ca3af" }}
              axisLine={false}
              tickLine={false}
              width={55}
            />

            <Tooltip
              labelFormatter={formatDate}
              formatter={(value) => [formatValue(value), metric === "quote" ? "Prezzo" : "Rendimento"]}
              contentStyle={{
                borderRadius: "8px",
                border: "1px solid #e5e7eb",
                fontSize: "12px",
              }}
            />

            <Area
              type="monotone"
              dataKey={selectedKey}
              stroke="#38BDF8"
              strokeWidth={2}
              fill="url(#etfGradient)"
              dot={false}
              activeDot={{ r: 4, strokeWidth: 0 }}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
