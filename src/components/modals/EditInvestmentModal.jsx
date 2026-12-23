import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

export default function EditInvestmentModal({
  transaction,
  assetType,
  onClose,
  onSave,
}) {
  const [formValues, setFormValues] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!transaction) return;

    setFormValues({
      date: transaction.date || "",
      type: transaction.type || "cash",
      amount: transaction.total ?? "",
      shares: transaction.shares ?? "",
      price: transaction.price ?? "",
      fee: transaction.fee ?? "",
      transaction_id: transaction.transaction_id || "",
    });
  }, [transaction]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !saving) {
        onClose?.();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [onClose, saving]);

  const updateField = (name, value) => {
    setFormValues((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (saving) return;

    try {
      setSaving(true);

      const payload = {
        date: formValues.date,
        type: formValues.type,
        amount: Number(formValues.amount),
        shares: formValues.shares === "" ? null : Number(formValues.shares),
        price: formValues.price === "" ? null : Number(formValues.price),
        fee: formValues.fee === "" ? null : Number(formValues.fee),
        transaction_id: formValues.transaction_id,
      };

      await onSave?.(transaction, payload);
      onClose?.();
    } catch (error) {
      console.error("Error updating investment:", error);
    } finally {
      setSaving(false);
    }
  };

  if (!transaction) return null;

  const showSharesAndPrice =
    assetType === "etf" || assetType === "physical_gold";

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) {
          onClose?.();
        }
      }}
    >
      <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-white/10 bg-[#121212] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-white/10">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Edit transaction
            </h2>
            <p className="text-xs text-neutral-500 mt-1">{transaction.name}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="text-neutral-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Date */}
            <div>
              <label className="block text-xs text-neutral-400 mb-2">
                Date
              </label>
              <input
                type="date"
                value={formValues.date}
                onChange={(e) => updateField("date", e.target.value)}
                required
                className="w-full rounded-lg bg-white/5 border border-white/10 text-white p-3"
              />
            </div>

            {/* Type */}
            <div>
              <label className="block text-xs text-neutral-400 mb-2">
                Type
              </label>
              <select
                value={formValues.type}
                onChange={(e) => updateField("type", e.target.value)}
                className="w-full rounded-lg bg-[#1a1a1a] border border-white/10 text-white p-3"
              >
                <option value="monthly">Monthly</option>
                <option value="cash">Cash</option>
              </select>
            </div>

            {/* Amount */}
            <div>
              <label className="block text-xs text-neutral-400 mb-2">
                Amount
              </label>
              <input
                type="number"
                step="any"
                value={formValues.amount}
                onChange={(e) => updateField("amount", e.target.value)}
                required
                className="w-full rounded-lg bg-white/5 border border-white/10 text-white p-3"
              />
            </div>

            {showSharesAndPrice && (
              <>
                <div>
                  <label className="block text-xs text-neutral-400 mb-2">
                    Shares / Grams
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={formValues.shares}
                    onChange={(e) => updateField("shares", e.target.value)}
                    className="w-full rounded-lg bg-white/5 border border-white/10 text-white p-3"
                  />
                </div>

                <div>
                  <label className="block text-xs text-neutral-400 mb-2">
                    Price
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={formValues.price}
                    onChange={(e) => updateField("price", e.target.value)}
                    className="w-full rounded-lg bg-white/5 border border-white/10 text-white p-3"
                  />
                </div>
              </>
            )}

            {/* Fees */}
            <div>
              <label className="block text-xs text-neutral-400 mb-2">
                Fees
              </label>
              <input
                type="number"
                step="any"
                value={formValues.fee}
                onChange={(e) => updateField("fee", e.target.value)}
                className="w-full rounded-lg bg-white/5 border border-white/10 text-white p-3"
              />
            </div>

            {/* Transaction ID */}
            <div className="sm:col-span-2">
              <label className="block text-xs text-neutral-400 mb-2">
                Transaction ID
              </label>
              <input
                type="text"
                value={formValues.transaction_id}
                onChange={(e) => updateField("transaction_id", e.target.value)}
                className="w-full rounded-lg bg-white/5 border border-white/10 text-white p-3"
              />
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-3 p-5 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="px-4 py-2 rounded-full text-sm text-neutral-300 hover:bg-white/5"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-full text-sm font-medium bg-sky-400 text-black hover:bg-sky-300 disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}
