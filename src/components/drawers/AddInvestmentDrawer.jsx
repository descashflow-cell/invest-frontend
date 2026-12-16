import { formatEUR } from "@/lib/format";
import { Trash2 } from "lucide-react";
import { addInvestmentNew } from "@/lib/api";
import { useState } from "react";
import ETFAutocomplete from "@/components/ETFAutocomplete";

export default function AddInvestmentDrawer({ onClose, etfs }) {
  const [type, setType] = useState("");
  const [value, setValue] = useState("");
  const [etfName, setEtfName] = useState("");
  const [shares, setShares] = useState("");
  const [isin, setIsin] = useState("");
  const [price, setPrice] = useState("");
  const [transactionId, setTransactionId] = useState("");
  const [fees, setFees] = useState("");
  const [portfolioType, setPortfolioType] = useState("");
  const [etfError, setEtfError] = useState("");

  const resetForm = () => {
    setType("");
    setValue("");
    setEtfName("");
    setShares("");
    setIsin("");
    setPrice("");
    setTransactionId("");
    setFees("");
    setPortfolioType("");
    setEtfError("");
  };

  const isValidEtfPair = (isin, name, items) => {
    const normalize = (value) => (value ?? "").trim().toLowerCase();

    const normalizedIsin = normalize(isin);
    const normalizedName = normalize(name);

    if (!normalizedIsin || !normalizedName) {
      return false;
    }

    const isinExists = items.some(
      (item) => normalize(item.isin) === normalizedIsin,
    );

    const nameExists = items.some(
      (item) => normalize(item.name) === normalizedName,
    );

    // Nessuno dei due valori esiste: è una nuova coppia.
    if (!isinExists && !nameExists) {
      return true;
    }

    // Almeno uno esiste: devono appartenere alla stessa coppia.
    return items.some(
      (item) =>
        normalize(item.isin) === normalizedIsin &&
        normalize(item.name) === normalizedName,
    );
  };

  const addHandler = async (e) => {
    e.preventDefault();

    if (!isValidEtfPair(isin, etfName, etfs)) {
      setEtfError(
        "The ISIN and ETF name do not match an existing ETF. Please select a valid pair or enter a completely new one.",
      );
      return;
    }

    setEtfError("");

    const inv = {
      date: new Date().toISOString().substring(0, 10),
      isin,
      name: etfName,
      shares,
      price,
      fee: fees || null,
      amount: value,
      portfolio_type: portfolioType,
      transaction_id: transactionId,
      type,
    };
    await addInvestmentNew(inv);
    resetForm();
    onClose?.();
  };

  return (
    <>
      {/* Header */}
      <div className="flex items-start justify-between gap-4 p-6 border-b border-white/10">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold text-white">New investment</h2>
          <p className="text-xs text-neutral-500 mt-1">Add a new investment</p>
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

      <div className="flex-1 overflow-y-auto p-6 space-y-8">
        <section>
          <form
            className="grid-cols-1 sm:grid-cols-2 grid gap-4"
            onSubmit={addHandler}
          >
            <div className="flex flex-col gap-2">
              <label htmlFor="value" className="block text-sm/6 font-medium">
                Value
              </label>
              <input
                type="number"
                id="value"
                className="bg-transparent border border-white/10 rounded-lg px-3 py-2 text-sm font-mono-num focus:border-white outline-none placeholder:text-white/20"
                onChange={(e) => setValue(e.target.value)}
                required
                tabIndex="1"
                value={value}
              />
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="etf-name" className="block text-sm/6 font-medium">
                Transaction ID
              </label>
              <input
                type="text"
                id="transaction-id"
                className="bg-transparent border border-white/10 rounded-lg px-3 py-2 text-sm focus:border-white outline-none placeholder:text-white/20"
                onChange={(e) => setTransactionId(e.target.value)}
                required
                tabIndex="1"
                value={transactionId}
              />
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="type" className="block text-sm/6 font-medium">
                Type
              </label>
              <div className="relative">
                <select
                  id="type"
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full appearance-none bg-transparent border border-white/10 rounded-lg px-3 py-2 text-sm focus:border-white outline-none"
                >
                  <option value="" className="text-black">
                    Select type
                  </option>
                  {["Monthly", "Extra"].map((type) => (
                    <option
                      key={type}
                      value={type.toLowerCase()}
                      className="text-black"
                    >
                      {type}
                    </option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                  <svg
                    className="fill-current h-4 w-4"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                  </svg>
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <label
                htmlFor="portfolioType"
                className="block text-sm/6 font-medium"
              >
                Portfolio Type
              </label>
              <div className="relative">
                <select
                  id="portfolioType"
                  value={portfolioType}
                  onChange={(e) => setPortfolioType(e.target.value)}
                  className="w-full appearance-none bg-transparent border border-white/10 rounded-lg px-3 py-2 text-sm focus:border-white outline-none placeholder:text-white/20"
                >
                  <option value="" className="text-black">
                    Select portfolio type
                  </option>
                  {["Portfolio", "Cash"].map((type) => (
                    <option
                      key={type}
                      value={type.toLowerCase()}
                      className="text-black"
                    >
                      {type}
                    </option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                  <svg
                    className="fill-current h-4 w-4"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                  </svg>
                </div>
              </div>
            </div>
            <ETFAutocomplete
              items={etfs}
              name={etfName}
              isin={isin}
              onNameChange={(name) => {
                setEtfName(name);
                setEtfError("");
              }}
              onIsinChange={(isin) => {
                setIsin(isin);
                setEtfError("");
              }}
              errorMessage={etfError}
            />
            {/* <div className="flex flex-col gap-2">
              <label htmlFor="etf-name" className="block text-sm/6 font-medium">
                ETF Name
              </label>
              <input
                type="text"
                id="etf-name"
                className="bg-transparent border border-white/10 rounded-lg px-3 py-2 text-sm focus:border-white outline-none placeholder:text-white/20"
                onChange={(e) => setEtfName(e.target.value)}
                required=""
                tabIndex="1"
                value={etfName}
              />
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="isin" className="block text-sm/6 font-medium">
                ISIN
              </label>
              <input
                type="text"
                id="isin"
                className="bg-transparent border border-white/10 rounded-lg px-3 py-2 text-sm focus:border-white outline-none placeholder:text-white/20"
                onChange={(e) => setIsin(e.target.value)}
                required=""
                tabIndex="1"
                value={isin}
              />
            </div> */}
            <div className="flex flex-col gap-2">
              <label htmlFor="price" className="block text-sm/6 font-medium">
                Price
              </label>
              <input
                type="number"
                id="price"
                className="bg-transparent border border-white/10 rounded-lg px-3 py-2 text-sm font-mono-num focus:border-white outline-none placeholder:text-white/20"
                onChange={(e) => setPrice(e.target.value)}
                required
                tabIndex="1"
                value={price}
              />
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="shares" className="block text-sm/6 font-medium">
                Shares
              </label>
              <input
                type="number"
                id="shares"
                className="bg-transparent border border-white/10 rounded-lg px-3 py-2 text-sm font-mono-num focus:border-white outline-none placeholder:text-white/20"
                onChange={(e) => setShares(e.target.value)}
                required
                tabIndex="1"
                value={shares}
              />
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="fees" className="block text-sm/6 font-medium">
                Fees
              </label>
              <input
                type="number"
                id="fees"
                className="bg-transparent border border-white/10 rounded-lg px-3 py-2 text-sm font-mono-num focus:border-white outline-none placeholder:text-white/20"
                onChange={(e) => setFees(e.target.value)}
                tabIndex="1"
                value={fees}
              />
            </div>
            <div></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="button"
                className="text-sm text-neutral-400 hover:text-white px-3 py-1.5"
                onClick={resetForm}
              >
                Reset
              </button>
              <button className="bg-white text-black font-medium text-sm px-4 py-1.5 rounded-full hover:bg-neutral-200 transition-colors active:scale-95 disabled:opacity-50">
                Add Investment
              </button>
            </div>
          </form>
        </section>
      </div>
    </>
  );
}
