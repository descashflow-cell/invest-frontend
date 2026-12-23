import { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export default function ETFAutocomplete({
  items = [],
  etfName,
  isin,
  onNameChange,
  onIsinChange,
  placeholder,
  errorMessage,
}) {
  const wrapperRefName = useRef(null);
  const wrapperRefIsin = useRef(null);

  const [openName, setOpenName] = useState(false);
  const [openIsin, setOpenIsin] = useState(false);

  const normalize = (value) => (value ?? "").trim().toLowerCase();

  // Selezione esplicita di un ETF: aggiorna sempre entrambi i campi.
  const handleItemSelect = (item) => {
    onIsinChange?.(item.isin);
    onNameChange?.(item.name);

    setOpenIsin(false);
    setOpenName(false);
  };

  const filteredNameItems = items.filter((item) => {
    const value = normalize(etfName);
    const itemName = normalize(item.name);

    return value && itemName.includes(value) && itemName !== value;
  });

  const filteredIsinItems = items.filter((item) => {
    const value = normalize(isin);
    const itemIsin = normalize(item.isin);

    return value && itemIsin.includes(value) && itemIsin !== value;
  });

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        wrapperRefName.current &&
        !wrapperRefName.current.contains(event.target)
      ) {
        setOpenName(false);
      }

      if (
        wrapperRefIsin.current &&
        !wrapperRefIsin.current.contains(event.target)
      ) {
        setOpenIsin(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <>
      {/* ISIN */}
      <div ref={wrapperRefIsin} className="relative">
        <label htmlFor="isin" className="block text-sm/6 font-medium pb-2">
          ISIN
        </label>

        <input
          type="text"
          id="isin"
          placeholder={placeholder}
          className={cn(
            "form-input w-full rounded-md border border-input",
            "bg-background px-3 py-2 text-sm text-foreground",
            "placeholder:text-muted-foreground",
            "focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20",
            "disabled:cursor-not-allowed disabled:opacity-50",
            errorMessage && "border-destructive focus:border-destructive",
          )}
          required
          tabIndex="1"
          value={isin ?? ""}
          onFocus={() => setOpenIsin(filteredIsinItems.length > 0)}
          onChange={(e) => {
            onIsinChange?.(e.target.value);
            setOpenIsin(true);
          }}
        />
        {errorMessage && (
          <span className="flex items-center font-medium tracking-wide text-red-500 text-xs mt-1 ml-1">
            {errorMessage}
          </span>
        )}

        {openIsin && filteredIsinItems.length > 0 && (
          <div className="absolute z-50 w-full bg-[#121212] border border-select-line rounded-lg shadow-xl p-2">
            <div className="max-h-64 rounded-b-lg overflow-hidden overflow-y-auto [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-thumb]:rounded-none [&::-webkit-scrollbar-track]:bg-scrollbar-track [&::-webkit-scrollbar-thumb]:bg-scrollbar-thumb">
              {filteredIsinItems.map((item) => (
                <button
                  key={item.isin}
                  type="button"
                  className="flex items-center cursor-pointer py-2 px-4 w-full text-sm text-select-item-foreground rounded-lg hover:bg-white/5"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleItemSelect(item);
                  }}
                >
                  {item.isin}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ETF NAME */}
      <div ref={wrapperRefName} className="relative">
        <label htmlFor="etf-name" className="block text-sm/6 font-medium pb-2">
          ETF Name
        </label>

        <input
          type="text"
          id="etf-name"
          placeholder={placeholder}
          className={cn(
            "form-input w-full rounded-md border border-input",
            "bg-background px-3 py-2 text-sm text-foreground",
            "placeholder:text-muted-foreground",
            "focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20",
            "disabled:cursor-not-allowed disabled:opacity-50",
            errorMessage && "border-destructive focus:border-destructive",
          )}
          required
          tabIndex="1"
          value={etfName ?? ""}
          onFocus={() => setOpenName(filteredNameItems.length > 0)}
          onChange={(e) => {
            onNameChange?.(e.target.value);
            setOpenName(true);
          }}
        />
        {errorMessage && (
          <span className="flex items-center font-medium tracking-wide text-red-500 text-xs mt-1 ml-1">
            {errorMessage}
          </span>
        )}

        {openName && filteredNameItems.length > 0 && (
          <div className="absolute z-50 w-full bg-[#121212] border border-select-line rounded-lg shadow-xl p-2">
            <div className="max-h-64 rounded-b-lg overflow-hidden overflow-y-auto [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-thumb]:rounded-none [&::-webkit-scrollbar-track]:bg-scrollbar-track [&::-webkit-scrollbar-thumb]:bg-scrollbar-thumb">
              {filteredNameItems.map((item) => (
                <button
                  key={item.isin}
                  type="button"
                  className="flex items-center cursor-pointer py-2 px-4 w-full text-sm text-select-item-foreground rounded-lg hover:bg-white/5"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleItemSelect(item);
                  }}
                >
                  {item.name}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
