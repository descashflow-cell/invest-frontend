import { useState, useEffect, useRef } from "react";
import FileDropZone from "./FileDropZone";
import {
  getPortfolio,
  retrieveInvestment
} from "@/lib/api";
import { formatEUR } from "@/lib/format";
import FullscreenLoader from "@/components/FullscreenLoader";
import AssetDetailDrawer from "@/components/AssetDetailDrawer";
import { INV_COLORS } from "@/lib/utils";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { toast } from "sonner";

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
  const [portfolio, setPortfolio] = useState(null);
  const [cash, setCash] = useState(null);
  const [uploadedInvestments, setUploadedInvestments] = useState([]);
  const [selectAll, setSelectAll] = useState(false);
  const [loading, setLoading] = useState(true);
  const [uploadRefresh, setUploadRefresh] = useState(0);
  const [isins, setIsins] = useState(null);
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const openDrawer = (asset) => {
    setSelectedAsset(asset);
    requestAnimationFrame(() => setDrawerOpen(true));
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
  };

  const onUpload = async (source, file) => {
    const newInvestments = await retrieveInvestment(source, file);
    if (newInvestments?.investments?.length) {
      setUploadRefresh((prev) => prev + 1);
      onChanged?.();
    }
    return newInvestments;
  };

  const onTransactionDeleted = (deleted, message) => {
    if(deleted) {
      toast.success(message);
    } else {
      toast.error(message);
    }
    setUploadRefresh((prev) => prev + 1);
    onChanged?.();
  };

  useEffect(() => {
    setLoading(true);
    getPortfolio()
      .then((res) => {
        const portfolioItem =
          res.categories.find((c) => c.type === "portfolio") || {};
        const cashItem = res.categories.find((c) => c.type === "cash") || {};
        setTotal({
          ...res.total,
          items: [
            { name: "Portfolio", value: portfolioItem.evaluated || 0 },
            { name: "Cash", value: cashItem.evaluated || 0 },
          ],
        });
        setPortfolio(portfolioItem);
        setCash(cashItem);
        setIsins(
          [
            portfolioItem.assets.map((a) => a.isin),
            cashItem.assets.map((a) => a.isin),
          ]
            .flat()
            .filter(Boolean),
        );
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
          <div className="col-span-12 lg:col-start-5 lg:col-end-9">
            <div
              data-testid="portfolio-card"
              className="bg-[#121212] border border-white/10 rounded-2xl p-6 sm:p-8 h-full flex flex-col text-center"
            >
              <div>
                <p className="text-[10px] uppercase tracking-[0.25em] font-bold text-neutral-500 mb-2">
                  Total
                </p>
                <div
                  className="font-mono-num text-3xl sm:text-4xl tracking-tight text-sky-400"
                  data-testid="portfolio-total"
                >
                  {formatEUR(total.evaluated)}{" "}
                  <span
                    className={`text-sm ${total.profit_perc < 0 ? "text-red-500" : "text-green-500"}`}
                  >
                    {total.profit_perc}%
                  </span>
                </div>
                <div className="flex justify-center gap-4 mt-2">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.25em] font-bold text-neutral-500">
                      Invested
                    </p>
                    <p>{total.invested.toFixed(2)}€</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.25em] font-bold text-neutral-500">
                      Fees
                    </p>
                    <p>{total.fees.toFixed(2)}€</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          {portfolio?.assets && (
            <div className="col-span-12 lg:col-span-6">
              <div
                data-testid="portfolio-card"
                className="bg-[#121212] border border-white/10 rounded-2xl p-6 sm:p-8 h-full flex flex-col min-h-[340px]"
              >
                <div>
                  <p className="text-[10px] uppercase tracking-[0.25em] font-bold text-neutral-500 mb-2">
                    Portfolio
                  </p>
                  <div
                    className="font-mono-num text-3xl sm:text-4xl tracking-tight text-sky-400"
                    data-testid="portfolio-total"
                  >
                    {formatEUR(portfolio.evaluated)}{" "}
                    <span
                      className={`text-sm ${portfolio.profit_perc < 0 ? "text-red-500" : "text-green-500"}`}
                    >
                      {portfolio.profit_perc}%
                    </span>
                  </div>
                </div>
                <div className="mt-4 flex-1 flex flex-col items-center gap-4">
                  <div className="w-full h-[250px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={portfolio.assets}
                          dataKey="evaluated"
                          nameKey="name"
                          innerRadius={50}
                          outerRadius={85}
                          strokeWidth={0}
                          labelLine={false}
                          label={({ percent, fill, x, y, textAnchor }) => (
                            <text
                              fill={fill}
                              fontSize={12}
                              x={x}
                              y={y}
                              textAnchor={textAnchor}
                            >
                              {(percent * 100).toFixed(2)}%
                            </text>
                          )}
                        >
                          {portfolio.assets.map((_, i) => (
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
                  <div className="w-full overflow-x-auto">
                    <div className="hidden sm:grid grid-cols-[minmax(0,1fr)_100px_120px] gap-4 px-2 pb-3 text-xs font-semibold text-neutral-400">
                      <div></div>
                      <div className="text-right">Profit</div>
                      <div className="text-right">Percentage profit</div>
                    </div>
                    <div className="space-y-1">
                      {portfolio.assets.map((c, i) => {
                        const profit = c.evaluated - c.invested - c.fees;

                        return (
                          <button
                            key={c.isin}
                            type="button"
                            onClick={() => openDrawer(c)}
                            className="w-full grid grid-cols-2 sm:grid-cols-[minmax(0,1fr)_100px_120px]
                                    gap-4 items-center px-2 py-3 rounded-lg
                                    text-sm text-left cursor-pointer
                                    hover:bg-white/5 transition-colors"
                          >
                            {/* Asset */}
                            <div className="flex items-center gap-2 min-w-0 col-span-full sm:col-auto">
                              <span
                                className="w-2 h-2 rounded-full flex-shrink-0"
                                style={{
                                  background: INV_COLORS[i % INV_COLORS.length],
                                }}
                              />

                              <div className="min-w-0">
                                <p className="truncate text-white">{c.name}</p>
                                <p className="font-mono-num text-xs font-bold text-neutral-500">
                                  {c.evaluated.toFixed(2)}€
                                </p>
                              </div>
                            </div>

                            {/* Profit */}
                            <div
                              className={`text-xs sm:text-sm sm:text-right font-mono-num whitespace-nowrap ${
                                profit < 0 ? "text-red-500" : "text-green-500"
                              }`}
                            >
                              <span className="text-xs text-neutral-500 sm:hidden">Profit:</span>
                              {profit.toFixed(2)}€
                            </div>

                            {/* Percentage */}
                            <div
                              className={`text-xs sm:text-sm sm:text-right font-mono-num whitespace-nowrap ${
                                c.profit_perc < 0
                                  ? "text-red-500"
                                  : "text-green-500"
                              }`}
                            >
                              <span className="text-xs text-neutral-500 sm:hidden">Percentage:</span>
                              {c.profit_perc.toFixed(2)}%
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
          {cash?.assets && (
            <div className="col-span-12 lg:col-span-6">
              <div
                data-testid="portfolio-card"
                className="bg-[#121212] border border-white/10 rounded-2xl p-6 sm:p-8 h-full flex flex-col min-h-[340px]"
              >
                <div>
                  <p className="text-[10px] uppercase tracking-[0.25em] font-bold text-neutral-500 mb-2">
                    Cash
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
                </div>
                <div className="mt-4 flex-1 flex flex-col items-center gap-4">
                  <div className="w-full h-[250px]">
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
                          label={({ percent, fill, x, y, textAnchor }) => (
                            <text
                              fill={fill}
                              fontSize={12}
                              x={x}
                              y={y}
                              textAnchor={textAnchor}
                            >
                              {(percent * 100).toFixed(2)}%
                            </text>
                          )}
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
                  <div className="w-full overflow-x-auto">
                    <div className="grid grid-cols-[minmax(0,1fr)_100px_120px] gap-4 px-2 pb-3 text-xs font-semibold text-neutral-400">
                      <div></div>
                      <div className="text-right">Profit</div>
                      <div className="text-right">Percentage profit</div>
                    </div>
                    <div className="space-y-1">
                      {cash.assets.map((c, i) => {
                        const profit = c.evaluated - c.invested - c.fees;

                        return (
                          <button
                            key={c.isin}
                            type="button"
                            onClick={() => openDrawer(c)}
                            className="w-full grid grid-cols-2 sm:grid-cols-[minmax(0,1fr)_100px_120px]
                                    gap-4 items-center px-2 py-3 rounded-lg
                                    text-sm text-left cursor-pointer
                                    hover:bg-white/5 transition-colors"
                          >
                            {/* Asset */}
                            <div className="flex items-center gap-2 min-w-0 col-span-full sm:col-auto">
                              <span
                                className="w-2 h-2 rounded-full flex-shrink-0"
                                style={{
                                  background: INV_COLORS[i % INV_COLORS.length],
                                }}
                              />

                              <div className="min-w-0">
                                <p className="truncate text-white">{c.name}</p>
                                <p className="font-mono-num text-xs font-bold text-neutral-500">
                                  {c.evaluated.toFixed(2)}€
                                </p>
                              </div>
                            </div>

                            {/* Profit */}
                            <div
                              className={`text-xs sm:text-sm sm:text-right font-mono-num whitespace-nowrap ${
                                profit < 0 ? "text-red-500" : "text-green-500"
                              }`}
                            >
                              <span className="text-xs text-neutral-500 sm:hidden">Profit:</span>
                              {profit.toFixed(2)}€
                            </div>

                            {/* Percentage */}
                            <div
                              className={`text-xs sm:text-sm sm:text-right font-mono-num whitespace-nowrap ${
                                c.profit_perc < 0
                                  ? "text-red-500"
                                  : "text-green-500"
                              }`}
                            >
                              <span className="text-xs text-neutral-500 sm:hidden">Percentage:</span>
                              {c.profit_perc.toFixed(2)}%
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  {/* <ul
                    className="w-full space-y-2 overflow-y-auto"
                    data-testid="cash-legend"
                  >
                    <li className="flex items-center justify-between gap-2 text-sm">
                      <div className="flex items-center gap-2 min-w-0">

                      </div>
                      <div className="flex-shrink-0 flex gap-4">
                        <p className="flex-shrink-0">
                          Profit
                        </p>
                        <p className="flex-shrink-0">
                          Percentage profit
                        </p>
                      </div>
                    </li>
                    {cash.assets.map((c, i) => {
                      const profit = c.evaluated - c.invested - c.fees;
                      return (
                        <li
                          key={c.name}
                          onClick={() => openDrawer(c)}
                          className="flex items-center justify-between gap-2 text-sm cursor-pointer hover:bg-white/5 rounded-lg px-2 py-2 transition-colors"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className="w-2 h-2 rounded-full flex-shrink-0"
                              style={{
                                background: INV_COLORS[i % INV_COLORS.length],
                              }}
                            />
                            <div>
                              <p className="truncate">{c.name}</p>
                              <p className="font-mono-num text-xs font-bold text-neutral-500">
                                {c.evaluated.toFixed(2)}€
                              </p>
                            </div>
                          </div>
                          <div className="flex-shrink-0 flex gap-4">
                            <p className={`font-mono-num flex-shrink-0 ${profit < 0 ? "text-red-500" : "text-green-500"}`}>
                              {profit.toFixed(2)}€
                            </p>
                            <p className={`font-mono-num flex-shrink-0 ${c.profit_perc < 0 ? "text-red-500" : "text-green-500"}`}>
                              {c.profit_perc.toFixed(2)}%
                            </p>
                          </div>
                        </li>
                      );
                    })}
                  </ul> */}
                </div>
              </div>
            </div>
          )}
          <div className="col-span-12">
            <FileDropZone onChange={onUpload}></FileDropZone>
          </div>
        </div>
      )}
      {selectedAsset && (
        <AssetDetailDrawer
          asset={selectedAsset}
          isOpen={drawerOpen}
          onClose={closeDrawer}
          onExited={() => setSelectedAsset(null)}
          onDeleted={onTransactionDeleted}
        />
      )}
    </>
  );
}
