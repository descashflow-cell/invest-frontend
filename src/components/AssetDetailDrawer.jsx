import { useEffect } from "react";
import { formatEUR } from "@/lib/format";
import { Trash2 } from "lucide-react";
import {
  deleteInvestment
} from "@/lib/api";

export default function AssetDetailDrawer({
  asset,
  isOpen,
  onClose,
  onExited,
  onDeleted,
}) {
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  useEffect(() => {
    if (isOpen) return;

    const timer = setTimeout(() => {
      onExited?.();
    }, 300);

    return () => clearTimeout(timer);
  }, [isOpen, onExited]);

  useEffect(() => {
    if (!isOpen) return;

    const originalOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen]);

  const profit = asset.evaluated - asset.invested - asset.fees;
  const profitPerc = asset.profit_perc || 0;

  const transactions = [...(asset.items || [])].sort(
    (a, b) => new Date(b.date) - new Date(a.date),
  );

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("it-IT");
  };

  const deleteTransaction = async (id) => {
      try {
        await deleteInvestment(id);
        onDeleted?.(true, "Investment removed");
      } catch (e) {
        onDeleted?.(false, "Error deleting investment");
      }
    };

  return (
    <div
      className={`fixed inset-0 z-50 transition-opacity duration-300 ${
        isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
      }`}
    >
      {/* Overlay */}
      <button
        type="button"
        aria-label="Close detail"
        onClick={onClose}
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
      />

      {/* Drawer */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`Detail ${asset.name}`}
        className={`absolute right-0 top-0 h-full w-full sm:max-w-[650px] bg-[#121212] 
          border-l border-white/10 shadow-2xl flex flex-col 
          transition-transform duration-300 ease-in-out ${isOpen ? "translate-x-0" : "translate-x-full"}`}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 p-6 border-b border-white/10">
          <div className="min-w-0">
            <h2 className="text-lg font-semibold text-white">{asset.name}</h2>
            <p className="text-xs text-neutral-500 mt-1">ISIN: {asset.isin}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="text-neutral-400 hover:text-white text-2xl leading-none"
          >
            &times;
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          {/* Asset summary */}
          <section>
            <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-neutral-500 mb-2">
              Current value
            </p>

            <div className="flex items-baseline gap-3 flex-wrap">
              <span className="text-3xl font-mono-num text-sky-400">
                {formatEUR(asset.evaluated)}
              </span>

              <span
                className={`text-sm font-semibold ${
                  profit < 0 ? "text-red-500" : "text-green-500"
                }`}
              >
                {profitPerc > 0 ? "+" : ""}
                {profitPerc.toFixed(2)}%
              </span>
            </div>

            <p className="text-xs text-neutral-500 mt-2">
              Current price: {formatEUR(asset.current_price)}
            </p>
          </section>

          {/* Details */}
          <section className="grid grid-cols-2 gap-4">
            <div className="bg-white/[0.03] rounded-xl p-4">
              <p className="text-xs text-neutral-500 mb-2">Invested capital</p>
              <p className="font-mono-num text-white">
                {formatEUR(asset.invested)}
              </p>
            </div>

            <div className="bg-white/[0.03] rounded-xl p-4">
              <p className="text-xs text-neutral-500 mb-2">Profit / Loss</p>
              <p
                className={`font-mono-num ${
                  profit < 0 ? "text-red-500" : "text-green-500"
                }`}
              >
                {formatEUR(profit)}
              </p>
            </div>

            <div className="bg-white/[0.03] rounded-xl p-4">
              <p className="text-xs text-neutral-500 mb-2">Owned shares</p>
              <p className="font-mono-num text-white">
                {Number(asset.total_shares || 0).toLocaleString("it-IT", {
                  maximumFractionDigits: 6,
                })}
              </p>
            </div>

            <div className="bg-white/[0.03] rounded-xl p-4">
              <p className="text-xs text-neutral-500 mb-2">Fees</p>
              <p className="font-mono-num text-white">
                {formatEUR(asset.fees)}
              </p>
            </div>
          </section>

          {/* Transactions */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-white">Transactions</h3>
              <span className="text-xs text-neutral-500">
                {transactions.length} operations
              </span>
            </div>

            <div className="space-y-0">
              {transactions.map((transaction, index) => (
                <div
                  key={transaction.transaction_id || index}
                  className="py-4 border-b border-white/10"
                >
                  <div className="flex justify-between items-start gap-3">
                    <div>
                      <p className="text-sm text-white">
                        {formatDate(transaction.date)}
                      </p>

                      <p className="text-xs text-neutral-500 mt-1">
                        {Number(transaction.shares).toLocaleString("it-IT", {
                          maximumFractionDigits: 6,
                        })}{" "}
                        quote
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <p className="font-mono-num text-sm text-white">
                        {formatEUR(transaction.total)}
                      </p>
                      <button
                          type="button"
                          onClick={() => deleteTransaction(transaction.id)}
                          className="text-red-400 hover:text-red-600 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                          data-testid={`investment-delete-${transaction.id}`}
                          aria-label="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="flex justify-between mt-2 text-xs text-neutral-500">
                    <span>Fees: {formatEUR(transaction.fee)}</span>
                    <div className="flex gap-2">
                      <span>
                        Price:{" "}
                        {formatEUR(
                          Number(transaction.shares) !== 0
                            ? transaction.total / Math.abs(transaction.shares)
                            : 0,
                        )}
                      </span>
                      <div className="w-3.5 h-3.5"></div>
                    </div>
                  </div>
                </div>
              ))}

              {transactions.length === 0 && (
                <p className="text-sm text-neutral-500 py-6 text-center">
                  No transactions available.
                </p>
              )}
            </div>
          </section>
        </div>
      </aside>
    </div>
  );
}
