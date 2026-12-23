import { useState, useEffect, useCallback } from "react";
import { getPortfolio, retrieveInvestment, updateInvestment, addInvestment } from "@/lib/api";
import { formatEUR } from "@/lib/format";
import FullscreenLoader from "@/components/FullscreenLoader";
import Drawer from "@/components/drawers/Drawer";
import AssetDetailDrawer from "@/components/drawers/AssetDetailDrawer";
import AddInvestmentDrawer from "@/components/drawers/AddInvestmentDrawer";
import { INV_COLORS } from "@/lib/utils";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { toast } from "sonner";
import { Plus } from "lucide-react";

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

export default function PortfolioNewCard({ onChanged, etfs }) {
  const [total, setTotal] = useState(null);
  const [portfolio, setPortfolio] = useState(null);
  const [cash, setCash] = useState(null);
  const [loading, setLoading] = useState(true);

  // Drawer
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerType, setDrawerType] = useState(null);

  // Memorizziamo solo l'identificativo dell'asset,
  // non l'intero oggetto passato al drawer.
  const [selectedAssetInfo, setSelectedAssetInfo] = useState(null);

  // Recupera l'asset direttamente dai dati aggiornati.
  const selectedAsset = selectedAssetInfo
    ? (selectedAssetInfo.category === "portfolio"
        ? portfolio
        : cash
      )?.assets?.find((asset) => asset.isin === selectedAssetInfo.isin)
    : null;

  // --------------------------------------------------
  // PORTFOLIO REFRESH
  // --------------------------------------------------

  const refreshPortfolio = useCallback(async () => {
    const res = await getPortfolio();

    const portfolioItem =
      res.categories.find((c) => c.type === "portfolio") || {};

    const cashItem = res.categories.find((c) => c.type === "cash") || {};

    setTotal({
      ...res.total,
      items: [
        {
          name: "Portfolio",
          value: portfolioItem.evaluated || 0,
        },
        {
          name: "Cash",
          value: cashItem.evaluated || 0,
        },
      ],
    });

    setPortfolio(portfolioItem);
    setCash(cashItem);
  }, []);

  // Caricamento iniziale
  useEffect(() => {
    const loadPortfolio = async () => {
      try {
        setLoading(true);
        await refreshPortfolio();
      } catch (err) {
        console.error("Error loading portfolio:", err);
        toast.error("Failed to load portfolio.");
      } finally {
        setLoading(false);
      }
    };

    loadPortfolio();
  }, [refreshPortfolio]);

  // --------------------------------------------------
  // DRAWER
  // --------------------------------------------------

  const openAddDrawer = () => {
    setDrawerType("add");
    requestAnimationFrame(() => setDrawerOpen(true));
  };

  const openAssetDrawer = (asset, category) => {
    setSelectedAssetInfo({
      isin: asset.isin,
      category,
    });

    setDrawerType("asset");
    requestAnimationFrame(() => setDrawerOpen(true));
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
  };

  // --------------------------------------------------
  // CALLBACKS
  // --------------------------------------------------

  const onUpload = async (source, file) => {
    try {
      const newInvestments = await retrieveInvestment(source, file);
      if (newInvestments?.investments?.length) {
        toast.success(
          `${newInvestments.investments.length} investment${
            newInvestments.investments.length > 1 ? "s" : ""
          } uploaded successfully.`,
        );

        await refreshPortfolio();
        onChanged?.();
      } else {
        toast.success("No investments were uploaded.");
      }
      return newInvestments;
    } catch (err) {
      console.error("Error uploading investments:", err);
      toast.error("Failed to upload investments. Please try again.");
    }
  };

  const onTransactionDeleted = async (deleted, message) => {
    if (!deleted) {
      toast.error(message);
      return;
    }

    toast.success(message);

    try {
      await refreshPortfolio();
      onChanged?.();
    } catch (err) {
      console.error("Error refreshing portfolio:", err);
      toast.error("Failed to refresh portfolio.");
    }
  };

  const onTransactionUpdated = async (transaction, payload) => {
    await updateInvestment(transaction.id, payload);
    if (transaction.type !== payload.type) {
      const extraInv = {
        date: payload.date,
        asset_id: "EUR00000CASH",
        isin: "",
        name: "Liquidity",
        shares: null,
        price: null,
        fee: null,
        amount: payload.type === "cash" ? -payload.amount : payload.amount,
        portfolio_type: "cash",
        transaction_id: "",
        type: "cash",
      };
      await addInvestment(extraInv);
    }
    await refreshPortfolio();
    onChanged?.();
  };

  const onAddedInvestment = async () => {
    try {
      await refreshPortfolio();
      onChanged?.();
    } catch (err) {
      console.error("Error refreshing portfolio:", err);
      toast.error("Failed to refresh portfolio.");
    }
  };

  // --------------------------------------------------
  // ASSET LIST
  // --------------------------------------------------

  const renderAssets = (assets, category) => {
    if (!assets) return null;

    return (
      <div className="space-y-1">
        {assets.map((c, i) => {
          const profit = c.evaluated - c.invested - c.fees;

          return (
            <button
              key={c.isin}
              type="button"
              onClick={() => openAssetDrawer(c, category)}
              className="
                w-full grid grid-cols-2
                sm:grid-cols-[minmax(0,1fr)_100px_120px]
                gap-4 items-center px-2 py-3 rounded-lg
                text-sm text-left cursor-pointer
                hover:bg-white/5 transition-colors
              "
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
                <span className="text-xs text-neutral-500 sm:hidden">P/L:</span>
                {profit.toFixed(2)}€
              </div>

              {/* Percentage */}
              <div
                className={`text-xs sm:text-sm sm:text-right font-mono-num whitespace-nowrap ${
                  c.profit_perc < 0 ? "text-red-500" : "text-green-500"
                }`}
              >
                <span className="text-xs text-neutral-500 sm:hidden">
                  P/L %:
                </span>
                {c.profit_perc.toFixed(2)}%
              </div>
            </button>
          );
        })}
      </div>
    );
  };

  // --------------------------------------------------
  // CHART
  // --------------------------------------------------

  const renderChart = (assets) => (
    <div className="w-full h-[250px]">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={assets}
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
            {assets.map((_, i) => (
              <Cell key={i} fill={INV_COLORS[i % INV_COLORS.length]} />
            ))}
          </Pie>

          <Tooltip content={<CustomTooltip />} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

  return (
    <>
      {loading && <FullscreenLoader />}

      {!loading && total && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-6">
          {/* TOTAL */}
          <div className="col-span-12 lg:col-start-1 lg:col-end-5">
            <div
              data-testid="portfolio-card"
              className="bg-[#121212] border border-white/10 rounded-2xl p-6 sm:p-8 h-full flex justify-between items-center"
            >
              <div>
                <p className="text-l uppercase tracking-[0.25em] font-bold text-neutral-500 mb-2">
                  Total
                </p>
                <div
                  className="font-mono-num text-xl sm:text-2xl tracking-tight text-sky-400"
                  data-testid="portfolio-total"
                >
                  {formatEUR(total.evaluated)}{" "}
                  <span
                    className={`text-sm ${total.profit_perc < 0 ? "text-red-500" : "text-green-500"}`}
                  >
                    {total.profit_perc}%
                  </span>
                </div>
                <div className="flex gap-4 mt-2">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.25em] font-bold text-neutral-500">
                      Invested
                    </p>
                    <p>{formatEUR(total.invested)}€</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.25em] font-bold text-neutral-500">
                      Fees
                    </p>
                    <p>{formatEUR(total.fees)}€</p>
                  </div>
                </div>
              </div>
              <div>
                <button
                  type="button"
                  onClick={openAddDrawer}
                  className="
                    bg-sky-400 text-black font-medium px-5 py-2.5
                    rounded-full hover:bg-sky-300 transition-colors
                    active:scale-95 inline-flex items-center gap-1.5
                    text-sm flex-shrink-0
                  "
                  data-testid="add-investment-button"
                >
                  <Plus className="w-4 h-4" /> Add
                </button>
              </div>
            </div>
          </div>

          {/* PORTFOLIO */}
          {portfolio?.assets && (
            <div className="col-span-12">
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
                <div className="mt-4 flex-1 flex flex-col sm:flex-row items-center gap-4">
                  {renderChart(portfolio.assets)}

                  <div className="w-full overflow-x-auto">
                    <div className="hidden sm:grid grid-cols-[minmax(0,1fr)_100px_120px] gap-4 px-2 pb-3 text-xs font-semibold text-neutral-400">
                      <div></div>
                      <div className="text-right">P/L</div>
                      <div className="text-right">P/L %</div>
                    </div>

                    {renderAssets(portfolio.assets, "portfolio")}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* CASH */}
          {cash?.assets && (
            <div className="col-span-12">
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
                      className={`text-sm ${
                        cash.profit_perc < 0 ? "text-red-500" : "text-green-500"
                      }`}
                    >
                      {cash.profit_perc}%
                    </span>
                  </div>
                </div>
                <div className="mt-4 flex-1 flex flex-row items-center gap-4">
                  {renderChart(cash.assets)}

                  <div className="w-full overflow-x-auto">
                    <div className="grid grid-cols-[minmax(0,1fr)_100px_120px] gap-4 px-2 pb-3 text-xs font-semibold text-neutral-400">
                      <div></div>
                      <div className="text-right">P/L</div>
                      <div className="text-right">P/L %</div>
                    </div>

                    {renderAssets(cash.assets, "cash")}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* DRAWER */}
      <Drawer id="portfolio-drawer" isOpen={drawerOpen} onClose={closeDrawer}>
        {drawerType === "add" && (
          <AddInvestmentDrawer
            onClose={closeDrawer}
            etfs={etfs}
            onUpload={onUpload}
            onAdded={onAddedInvestment}
          />
        )}

        {drawerType === "asset" && selectedAsset && (
          <AssetDetailDrawer
            asset={selectedAsset}
            onClose={closeDrawer}
            onDeleted={onTransactionDeleted}
            onUpdated={onTransactionUpdated}
          />
        )}
      </Drawer>
    </>
  );
}
