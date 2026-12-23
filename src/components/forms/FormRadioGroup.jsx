
import React from "react";
import { cn } from "@/lib/utils";

const FormRadioGroup = ({
  label,
  description,
  error,
  options = [],
  value,
  onChange,
  name,
  direction = "row",
  disabled = false,
  className,
}) => {
  const generatedId = React.useId();
  const groupName = name || `radio-${generatedId}`;

  return (
    <fieldset className="w-full space-y-2">
      {label && (
        <legend className="text-sm font-medium text-foreground">
          {label}
        </legend>
      )}

      <div
        className={cn(
          "flex gap-2",
          direction === "column" && "flex-col",
          className
        )}
      >
        {options.map((option, index) => {
          const selected = value === option.value;
          const optionId = `${groupName}-${index}`;

          return (
            <label
              key={option.value}
              htmlFor={optionId}
              className={cn(
                "flex flex-1 cursor-pointer items-center gap-2",
                "rounded-md border px-3 py-2.5",
                "text-sm transition-colors",
                selected
                  ? "border-primary bg-primary/10 text-foreground"
                  : "border-input bg-background text-foreground hover:bg-accent",
                disabled && "cursor-not-allowed opacity-50",
                error && "border-destructive"
              )}
            >
              <input
                id={optionId}
                type="radio"
                name={groupName}
                value={option.value}
                checked={selected}
                disabled={disabled || option.disabled}
                onChange={() => onChange?.(option.value)}
                className="h-4 w-4 accent-primary focus:ring-primary"
              />

              <span>{option.label}</span>
            </label>
          );
        })}
      </div>

      {error && (
        <p className="text-xs text-destructive">{error}</p>
      )}

      {!error && description && (
        <p className="text-xs text-muted-foreground">
          {description}
        </p>
      )}
    </fieldset>
  );
};

export default FormRadioGroup;
