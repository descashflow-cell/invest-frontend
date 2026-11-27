import { useState, useEffect, useRef } from "react";
import FileDropZone from "./FileDropZone";
import {
  API,
  getPortfolio,
  retrieveInvestment,
  addInvestmentMultiple,
} from "@/lib/api";
import { formatEUR } from "@/lib/format";
import FullscreenLoader from "@/components/FullscreenLoader";
import { INV_COLORS } from "@/lib/utils";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { fetchEventSource } from "@microsoft/fetch-event-source";

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload || !payload.length) return null;
  const p = payload[0].payload;
  return (
    <div className="bg-[#0A0A0A] border border-white/10 rounded-lg px-3 py-2 text-xs">
      <div className="uppercase tracking-[0.18em] text-neutral-500 mb-1">
        {p.name}
      </div>
      <div className="font-mono-num text-white">
        {formatEUR(p.value || p.evaluated)}
      </div>
    </div>
  );
};

export default function PortfolioNewCard({ onChanged }) {
  const [total, setTotal] = useState(null);
  const [stock, setStock] = useState(null);
  const [cash, setCash] = useState(null);
  const [uploadedInvestments, setUploadedInvestments] = useState([]);
  const [selectAll, setSelectAll] = useState(false);
  const [loading, setLoading] = useState(true);
  const [uploadRefresh, setUploadRefresh] = useState(0);
  const [isins, setIsins] = useState(null);

  const abortController = useRef(null);

  const onUpload = async (source, file) => {
    const newInvestments = await retrieveInvestment(source, file);
    setUploadedInvestments((prev) => [
      ...prev,
      ...newInvestments.investments.map((inv) => ({
        ...inv,
        selected: false,
        portfolio_type: "stock-bond",
        type: "monthly",
      })),
    ]);
  };

  const handleSelect = (index) => {
    setUploadedInvestments((prev) => {
      const updated = prev.map((inv, i) =>
        i === index ? { ...inv, selected: !inv.selected } : inv,
      );

      setSelectAll(updated.length > 0 && updated.every((inv) => inv.selected));

      return updated;
    });
  };

  const handleSelectAll = () => {
    setSelectAll((prev) => !prev);
    setUploadedInvestments((prev) =>
      prev.map((investment) => ({ ...investment, selected: !selectAll })),
    );
  };
  const handleAddSelected = async () => {
    const selectedInvestments = uploadedInvestments.filter(
      (inv) => inv.selected,
    );
    // Implement the logic to add the selected investments to the portfolio
    console.log("Adding selected investments:", selectedInvestments);
    if (selectedInvestments.length > 0) {
      await addInvestmentMultiple(selectedInvestments);
      setUploadedInvestments([]);
      setUploadRefresh((prev) => prev + 1);
      onChanged?.();
    }
  };

  const handlePortfolioChange = (index, value) => {
    setUploadedInvestments((prev) =>
      prev.map((inv, i) =>
        i === index ? { ...inv, portfolio_type: value } : inv,
      ),
    );
  };

  const handleTypeChange = (index, value) => {
    setUploadedInvestments((prev) =>
      prev.map((inv, i) =>
        i === index ? { ...inv, type: value } : inv,
      ),
    );
  };

  useEffect(() => {
    setLoading(true);
    getPortfolio()
      .then((res) => {
        const stockItem =
          res.categories.find((c) => c.type === "stock-bond") || {};
        const cashItem = res.categories.find((c) => c.type === "cash") || {};
        setTotal({
          ...res.total,
          items: [
            { name: "Stock/Bond", value: stockItem.evaluated || 0 },
            { name: "Cash", value: cashItem.evaluated || 0 },
          ],
        });
        setStock(stockItem);
        setCash(cashItem);
        setIsins([stockItem.assets.map(a => a.isin), cashItem.assets.map(a => a.isin)].flat().filter(Boolean));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [uploadRefresh]);

  // useEffect(() => {
  //   if(!isins || isins.length === 0) return;
  //   const controller = new AbortController();
  //   abortController.current = controller;

  //   const startStream = async () => {
  //     try {
  //       await fetchEventSource(`${API}/portfolio-new/prices/stream`, {
  //         method: "POST",
  //         headers: {
  //           "Content-Type": "application/json",
  //           Authorization: `Bearer ${localStorage.getItem("cf_token")}`,
  //         },
  //         body: JSON.stringify({
  //           isins: isins
  //         }),
  //         signal: controller.signal,

  //         onmessage(event) {
  //           if (event.event === "price") {
  //             const quote = JSON.parse(event.data);

  //             //console.log("Nuova quotazione:", quote);

  //             // Qui aggiorneremo lo stato del portfolio
  //           }
  //         },

  //         onerror(error) {
  //           console.error("Errore stream:", error);
  //           throw error;
  //         },
  //       });
  //     } catch (error) {
  //       if (error.name !== "AbortError") {
  //         console.error("Stream interrotto:", error);
  //       }
  //     }
  //   };

  //   startStream();

  //   return () => {
  //     controller.abort();
  //     abortController.current = null;
  //   };
  // }, [isins]);

  return (
    <>
      {loading && <FullscreenLoader />}
      {!loading && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-6">
          <div className="md:col-span-12 lg:col-start-5 lg:col-end-9">
            <div
              data-testid="portfolio-card"
              className="bg-[#121212] border border-white/10 rounded-2xl p-6 sm:p-8 h-full flex flex-col text-center"
            >
              <div>
                <p className="text-[10px] uppercase tracking-[0.25em] font-bold text-neutral-500 mb-2">
                  Portfolio · Total
                </p>
                <div
                  className="font-mono-num text-3xl sm:text-4xl tracking-tight text-sky-400"
                  data-testid="portfolio-total"
                >
                  {formatEUR(total.evaluated)}{" "}
                  <span
                    className={`text-sm text-neutral-500 ${total.profit_perc < 0 ? "text-red-500" : "text-green-500"}`}
                  >
                    {total.profit_perc}%
                  </span>
                </div>
                {/* <p className="text-xs text-neutral-500 mt-1">
                Total allocation by sector / ETF
              </p> */}
              </div>
              {/* <div className="mt-4 flex-1 flex flex-col sm:flex-row items-center gap-4">
                <div className="w-full h-[200px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={total.items}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={50}
                        outerRadius={85}
                        paddingAngle={2}
                        stroke="#0A0A0A"
                        strokeWidth={2}
                        labelLine={false}
                        label={({ name, percent }) =>
                          `${name} (${(percent * 100).toFixed(2)}%)`
                        }
                      >
                        {total.items.map((_, i) => (
                          <Cell
                            key={i}
                            fill={INV_COLORS[i % INV_COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div> */}
            </div>
          </div>
          {stock?.assets && (
            <div className="md:col-span-12 lg:col-span-6">
              <div
                data-testid="portfolio-card"
                className="bg-[#121212] border border-white/10 rounded-2xl p-6 sm:p-8 h-full flex flex-col min-h-[340px]"
              >
                <div>
                  <p className="text-[10px] uppercase tracking-[0.25em] font-bold text-neutral-500 mb-2">
                    Portfolio · Stock
                  </p>
                  <div
                    className="font-mono-num text-3xl sm:text-4xl tracking-tight text-sky-400"
                    data-testid="portfolio-total"
                  >
                    {formatEUR(stock.evaluated)}{" "}
                    <span
                      className={`text-sm text-neutral-500 ${stock.profit_perc < 0 ? "text-red-500" : "text-green-500"}`}
                    >
                      {stock.profit_perc}%
                    </span>
                  </div>
                  {/* <p className="text-xs text-neutral-500 mt-1">
                Total allocation by sector / ETF
              </p> */}
                </div>
                <div className="mt-4 flex-1 flex flex-col sm:flex-row items-center gap-4">
                  <div className="w-full sm:w-[55%] h-[250px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={stock.assets}
                          dataKey="evaluated"
                          nameKey="name"
                          innerRadius={50}
                          outerRadius={85}
                          strokeWidth={0}
                          labelLine={false}
                          label={({percent, fill, x, y, textAnchor}) => 
                            (<text fill={fill} fontSize={12} x={x} y={y} textAnchor={textAnchor}>{(percent * 100).toFixed(2)}%</text>)
                          }
                        >
                          {stock.assets.map((_, i) => (
                            <Cell
                              key={i}
                              fill={INV_COLORS[i % INV_COLORS.length]}
                            />
                          ))}
                        </Pie>
                        <Tooltip content={<CustomTooltip />} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <ul
                    className="w-full sm:w-[45%] space-y-2 max-h-[250px] overflow-y-auto"
                    data-testid="portfolio-legend"
                  >
                    {stock.assets.map((c, i) => {
                      const pct =
                        stock.evaluated > 0
                          ? (c.evaluated / stock.evaluated) * 100
                          : 0;
                      return (
                        <li
                          key={c.name}
                          className="flex items-center justify-between gap-2 text-xs"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className="w-2 h-2 rounded-full flex-shrink-0"
                              style={{
                                background: INV_COLORS[i % INV_COLORS.length],
                              }}
                            />
                            <span className="truncate">{c.name}</span>
                          </div>
                          <span className="font-mono-num text-neutral-400 flex-shrink-0">
                            {pct.toFixed(2)}%
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            </div>
          )}
          {cash?.assets && (
            <div className="md:col-span-12 lg:col-span-6">
              <div
                data-testid="portfolio-card"
                className="bg-[#121212] border border-white/10 rounded-2xl p-6 sm:p-8 h-full flex flex-col min-h-[340px]"
              >
                <div>
                  <p className="text-[10px] uppercase tracking-[0.25em] font-bold text-neutral-500 mb-2">
                    Portfolio · Cash
                  </p>
                  <div
                    className="font-mono-num text-3xl sm:text-4xl tracking-tight text-sky-400"
                    data-testid="portfolio-total"
                  >
                    {formatEUR(cash.evaluated)}{" "}
                    <span
                      className={`text-sm text-neutral-500 ${cash.profit_perc < 0 ? "text-red-500" : "text-green-500"}`}
                    >
                      {cash.profit_perc}%
                    </span>
                  </div>
                  {/* <p className="text-xs text-neutral-500 mt-1">
                Total allocation by sector / ETF
              </p> */}
                </div>
                <div className="mt-4 flex-1 flex flex-col sm:flex-row items-center gap-4">
                  <div className="w-full sm:w-[55%] h-[250px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={cash.assets}
                          dataKey="evaluated"
                          nameKey="name"
                          innerRadius={50}
                          outerRadius={85}
                          strokeWidth={0}
                          labelLine={false}
                          label={({percent, fill, x, y, textAnchor}) => 
                            (<text fill={fill} fontSize={12} x={x} y={y} textAnchor={textAnchor}>{(percent * 100).toFixed(2)}%</text>)
                          }
                        >
                          {cash.assets.map((_, i) => (
                            <Cell
                              key={i}
                              fill={INV_COLORS[i % INV_COLORS.length]}
                            />
                          ))}
                        </Pie>
                        <Tooltip content={<CustomTooltip />} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <ul
                    className="w-full sm:w-[45%] space-y-2 max-h-[250px] overflow-y-auto"
                    data-testid="portfolio-legend"
                  >
                    {cash.assets.map((c, i) => {
                      const pct =
                        cash.evaluated > 0
                          ? (c.evaluated / cash.evaluated) * 100
                          : 0;
                      return (
                        <li
                          key={c.name}
                          className="flex items-center justify-between gap-2 text-xs"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className="w-2 h-2 rounded-full flex-shrink-0"
                              style={{
                                background: INV_COLORS[i % INV_COLORS.length],
                              }}
                            />
                            <span className="truncate">{c.name}</span>
                          </div>
                          <span className="font-mono-num text-neutral-400 flex-shrink-0">
                            {pct.toFixed(2)}%
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            </div>
          )}
          <div className="col-span-12">
            <FileDropZone onChange={onUpload}></FileDropZone>
            {uploadedInvestments.length > 0 && (
              <div className="bg-[#121212] border border-white/10 rounded-2xl p-6 sm:p-8 h-full flex flex-col min-h-[340px] gap-4 mt-4">
                <h2 className="font-display text-3xl tracking-tighter font-light text-center">
                  Uploaded Investments
                </h2>
                <div className="overflow-auto">
                  <table className="min-w-full text-left text-sm">
                    <thead className="bg-gray-100 text-xs uppercase text-gray-700 sticky top-0">
                      <tr>
                        <th className="px-6 py-3 font-semibold">Add</th>
                        <th className="px-6 py-3 font-semibold">Date</th>
                        <th className="px-6 py-3 font-semibold">ISIN</th>
                        <th className="px-6 py-3 font-semibold">Name</th>
                        <th className="px-6 py-3 font-semibold">Operation Type</th>
                        <th className="px-6 py-3 font-semibold">Shares</th>
                        <th className="px-6 py-3 font-semibold">Price</th>
                        <th className="px-6 py-3 font-semibold">Fee</th>
                        <th className="px-6 py-3 font-semibold">Total</th>
                        <th className="px-6 py-3 font-semibold">
                          Portfolio Selection
                        </th>
                        <th className="px-6 py-3 font-semibold">
                          Investment Type
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {uploadedInvestments.map((investment, index) => (
                        <tr
                          key={index}
                          className="odd:bg-white even:bg-gray-50 hover:bg-blue-50 transition-colors cursor-pointer"
                          onClick={() => handleSelect(index)}
                        >
                          <td className="px-6 py-4 text-gray-900">
                            <input
                              type="checkbox"
                              className="form-checkbox"
                              checked={investment.selected || false}
                            />
                          </td>
                          <td className="px-6 py-4 text-gray-900">
                            {investment.date}
                          </td>
                          <td className="px-6 py-4 text-gray-900">
                            {investment.isin}
                          </td>
                          <td className="px-6 py-4 text-gray-900">
                            {investment.name}
                          </td>
                          <td className="px-6 py-4 text-gray-900">
                            {investment.op_type}
                          </td>
                          <td className="px-6 py-4 text-gray-900">
                            {investment.shares}
                          </td>
                          <td className="px-6 py-4 text-gray-900">
                            {formatEUR(investment.price)}
                          </td>
                          <td className="px-6 py-4 text-gray-900">
                            {formatEUR(investment.fee)}
                          </td>
                          <td className="px-6 py-4 text-gray-900">
                            {formatEUR(investment.amount)}
                          </td>
                          <td className="px-6 py-4 text-gray-900">
                            <div className="inline-flex rounded-lg border border-gray-300 overflow-hidden">
                              <label className="cursor-pointer">
                                <input
                                  type="radio"
                                  name={`portfolio-${index}`}
                                  value="stock-bond"
                                  className="peer sr-only"
                                  checked={
                                    investment.portfolio_type === "stock-bond"
                                  }
                                  onChange={() =>
                                    handlePortfolioChange(index, "stock-bond")
                                  }
                                />
                                <span className="block px-3 py-2 text-sm text-gray-600 bg-white hover:bg-gray-100 peer-checked:bg-blue-600 peer-checked:text-white transition-colors">
                                  Stock/Bond
                                </span>
                              </label>

                              <label className="cursor-pointer border-l border-gray-300">
                                <input
                                  type="radio"
                                  name={`portfolio-${index}`}
                                  value="cash"
                                  className="peer sr-only"
                                  checked={investment.portfolio_type === "cash"}
                                  onChange={() =>
                                    handlePortfolioChange(index, "cash")
                                  }
                                />
                                <span className="block px-3 py-2 text-sm text-gray-600 bg-white hover:bg-gray-100 peer-checked:bg-blue-600 peer-checked:text-white transition-colors">
                                  Cash
                                </span>
                              </label>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-gray-900">
                            <div className="inline-flex rounded-lg border border-gray-300 overflow-hidden">
                              <label className="cursor-pointer">
                                <input
                                  type="radio"
                                  name={`type-${index}`}
                                  value="monthly"
                                  className="peer sr-only"
                                  checked={
                                    investment.type === "monthly"
                                  }
                                  onChange={() =>
                                    handleTypeChange(index, "monthly")
                                  }
                                />
                                <span className="block px-3 py-2 text-sm text-gray-600 bg-white hover:bg-gray-100 peer-checked:bg-blue-600 peer-checked:text-white transition-colors">
                                  Monthly
                                </span>
                              </label>

                              <label className="cursor-pointer border-l border-gray-300">
                                <input
                                  type="radio"
                                  name={`type-${index}`}
                                  value="extra"
                                  className="peer sr-only"
                                  checked={investment.type === "extra"}
                                  onChange={() =>
                                    handleTypeChange(index, "extra")
                                  }
                                />
                                <span className="block px-3 py-2 text-sm text-gray-600 bg-white hover:bg-gray-100 peer-checked:bg-blue-600 peer-checked:text-white transition-colors">
                                  Extra
                                </span>
                              </label>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="flex gap-4">
                  <button
                    className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    onClick={handleSelectAll}
                  >
                    {selectAll ? "Deselect All" : "Select All"}
                  </button>
                  <button
                    className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:cursor-not-allowed disabled:bg-gray-400"
                    onClick={handleAddSelected}
                    disabled={!uploadedInvestments.some((inv) => inv.selected)}
                  >
                    Add{" "}
                    {uploadedInvestments.filter((inv) => inv.selected)
                      .length === 1
                      ? ` ${uploadedInvestments.filter((inv) => inv.selected).length} Investment`
                      : `${uploadedInvestments.filter((inv) => inv.selected).length} Investments`}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
