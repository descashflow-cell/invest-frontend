import { addInvestment } from "@/lib/api";
import { useState } from "react";
import FormField from "@/components/forms/FormField";
import { FormRadioGroup } from "@/components/forms";
import FileDropZone from "@/components/FileDropZone";

const FORM_FIELDS = {
  asset_type: {
    element_type: "radio",
    name: "asset_type",
    label: "Investment type",
    value: "etf",
    options: [
      { value: "etf", label: "ETF" },
      { value: "physical_gold", label: "Physical Gold" },
      { value: "liquidity", label: "Liquidity" },
    ],
    containerClass: "flex flex-col gap-2 col-start-1 col-end-3",
  },

  etf_amount: {
    element_type: "input",
    type: "number",
    name: "amount",
    label: "Amount",
    value: "",
    visible_when: {
      field: "asset_type",
      values: ["etf"],
    },
    containerClass: "flex flex-col gap-2",
    required: true,
  },
  etf_shares: {
    element_type: "input",
    type: "number",
    name: "shares",
    label: "Shares",
    value: "",
    visible_when: {
      field: "asset_type",
      values: ["etf"],
    },
    containerClass: "flex flex-col gap-2",
    required: true,
  },
  etf_price: {
    element_type: "input",
    type: "number",
    name: "price",
    label: "Price",
    value: "",
    visible_when: {
      field: "asset_type",
      values: ["etf"],
    },
    disabled: true,
    containerClass: "flex flex-col gap-2",
    required: true,
  },
  etf_type: {
    element_type: "select",
    name: "type",
    label: "Type",
    value: "",
    options: [
      { value: "monthly", label: "Monthly" },
      { value: "cash", label: "Cash" },
    ],
    placeholder: "Select type",
    visible_when: {
      field: "asset_type",
      values: ["etf"],
    },
    containerClass: "flex flex-col gap-2",
    required: true,
  },
  etf_isin_name: {
    element_type: "autocomplete",
    placeholder: "Select type",
    visible_when: {
      field: "asset_type",
      values: ["etf"],
    },
    removeContainer: true,
  },
  etf_fees: {
    element_type: "input",
    type: "number",
    name: "fees",
    label: "Fees",
    value: "",
    visible_when: {
      field: "asset_type",
      values: ["etf"],
    },
    containerClass: "flex flex-col gap-2",
  },
  etf_tid: {
    element_type: "input",
    type: "text",
    name: "transaction_id",
    label: "Transaction ID",
    value: "",
    visible_when: {
      field: "asset_type",
      values: ["etf"],
    },
    containerClass: "flex flex-col gap-2",
  },

  gold_amount: {
    element_type: "input",
    type: "number",
    name: "amount",
    label: "Amount",
    value: "",
    visible_when: {
      field: "asset_type",
      values: ["physical_gold"],
    },
    containerClass: "flex flex-col gap-2",
    required: true,
  },
  gold_grams: {
    element_type: "input",
    type: "number",
    name: "shares",
    label: "Grams",
    value: "",
    visible_when: {
      field: "asset_type",
      values: ["physical_gold"],
    },
    containerClass: "flex flex-col gap-2",
    required: true,
  },
  gold_price: {
    element_type: "input",
    type: "number",
    name: "price",
    label: "Price",
    value: "",
    visible_when: {
      field: "asset_type",
      values: ["physical_gold"],
    },
    containerClass: "flex flex-col gap-2",
    disabled: true,
    required: true,
  },
  gold_type: {
    element_type: "select",
    name: "type",
    label: "Type",
    value: "",
    options: [
      { value: "monthly", label: "Monthly" },
      { value: "cash", label: "Cash" },
    ],
    placeholder: "Select type",
    visible_when: {
      field: "asset_type",
      values: ["physical_gold"],
    },
    containerClass: "flex flex-col gap-2",
    required: true,
  },

  liquidity_amount: {
    element_type: "input",
    type: "number",
    name: "amount",
    label: "Amount",
    value: "",
    visible_when: {
      field: "asset_type",
      values: ["liquidity"],
    },
    containerClass: "flex flex-col gap-2",
    required: true,
  },

  date: {
    element_type: "date",
    name: "date",
    label: "Date",
    value: "",
    containerClass: "flex flex-col gap-2",
    required: true,
  },
};

const CASH_ISINS = ["IE00B4ND3602"];

export default function AddInvestmentDrawer({
  onClose,
  etfs,
  onUpload,
  onAdded,
}) {
  const [etfError, setEtfError] = useState("");
  const [uploadType, setUploadType] = useState("auto");
  const [formValues, setFormValues] = useState({
    asset_type: "etf",
    amount: "",
    shares: "",
    price: "",
    type: "",
    isin: "",
    name: "",
    fees: "",
    transaction_id: "",
    date: "",
  });

  const [formErrors, setFormErrors] = useState({});

  const updateField = (name, value) => {
    if (name === "asset_type") {
      getInitialFormValues(value);
      return;
    }

    setFormValues((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const calculatePrice = (amount, shares) => {
    const total = Number(amount);
    const quantity = Number(shares);

    if (!total || !quantity || quantity <= 0) return "";

    return (total / quantity).toFixed(4);
  };

  const getInitialFormValues = (assetType = "etf") => {
    setFormValues({
      asset_type: assetType,
      amount: "",
      shares: "",
      price: "",
      type: "",
      isin: "",
      name: "",
      fees: "",
      transaction_id: "",
      date: "",
    });
    setFormErrors({});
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

    if (
      formValues.asset_type === "etf" &&
      !isValidEtfPair(formValues["isin"], formValues["name"], etfs)
    ) {
      setEtfError(
        "The ISIN and ETF name do not match an existing ETF. Please select a valid pair or enter a completely new one.",
      );
      return;
    }

    setEtfError("");

    const inv = {
      date: formValues["date"],
      isin: formValues["isin"],
      asset_id: formValues["isin"],
      name: formValues["name"],
      shares: formValues["shares"] || null,
      price: calculatePrice(formValues.amount, formValues.shares) || null,
      fee: formValues["fees"] || null,
      amount: formValues["amount"],
      portfolio_type:
        !formValues["isin"] || CASH_ISINS.includes(formValues["isin"])
          ? "cash"
          : "portfolio",
      transaction_id: formValues["transaction_id"],
      type: formValues["type"],
    };
    if (formValues.asset_type === "physical_gold") {
      inv.isin = "AU000000CASH";
      inv.asset_id = "AU000000CASH";
      inv.name = "Physical Gold";
    } else if (formValues.asset_type === "liquidity") {
      inv.asset_id = "EUR00000CASH";
      inv.name = "Liquidity";
      inv.type = "cash";
    }
    await addInvestment(inv);
    if (formValues.asset_type !== "liquidity" && inv.type === "cash") {
      const extraInv = {
        date: inv.date,
        asset_id: "EUR00000CASH",
        isin: "",
        name: "Liquidity",
        shares: null,
        price: null,
        fee: null,
        amount: -inv.amount,
        portfolio_type: "cash",
        transaction_id: "",
        type: "cash",
      };
      await addInvestment(extraInv);
    }
    getInitialFormValues();
    onAdded?.(inv);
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
          <div className="mb-2">
            <FormRadioGroup
              name="upload_type"
              label="Upload Type"
              value={uploadType}
              options={[
                { value: "auto", label: "Auto" },
                { value: "manual", label: "Manual" },
              ]}
              onChange={(value) => setUploadType(value)}
            />
          </div>
          {uploadType === "auto" && (
            <div className="col-span-12">
              <FileDropZone onChange={onUpload}></FileDropZone>
            </div>
          )}
          {uploadType === "manual" && (
            <form
              className="grid-cols-1 sm:grid-cols-2 grid gap-4"
              onSubmit={addHandler}
            >
              {Object.entries(FORM_FIELDS).map(([key, field]) => {
                const isVisible =
                  !field.visible_when ||
                  field.visible_when.values.includes(
                    formValues[field.visible_when.field],
                  );

                if (!isVisible) return null;

                if (key === "etf_isin_name")
                  return (
                    <FormField
                      key={key}
                      field={field}
                      items={etfs}
                      etfName={formValues["name"]}
                      isin={formValues["isin"]}
                      onNameChange={(name) => {
                        updateField("name", name);
                        setEtfError("");
                      }}
                      onIsinChange={(isin) => {
                        updateField("isin", isin);
                        setEtfError("");
                      }}
                      errorMessage={etfError}
                    />
                  );
                return (
                  <FormField
                    key={key}
                    field={field}
                    value={
                      field.name === "price"
                        ? calculatePrice(formValues.amount, formValues.shares)
                        : formValues[field.name]
                    }
                    onChange={(value) => updateField(field.name, value)}
                    error={formErrors[field.name]}
                  />
                );
              })}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 col-start-1 col-end-2">
                <button
                  type="button"
                  className="text-sm text-neutral-400 hover:text-white px-3 py-1.5"
                  onClick={getInitialFormValues}
                >
                  Reset
                </button>
                <button className="bg-white text-black font-medium text-sm px-4 py-1.5 rounded-full hover:bg-neutral-200 transition-colors active:scale-95 disabled:opacity-50">
                  Add
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
    </>
  );
}
