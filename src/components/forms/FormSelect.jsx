
import React from "react";
import { cn } from "@/lib/utils";

const FormSelect = React.forwardRef(
  (
    {
      label,
      error,
      description,
      options = [],
      placeholder,
      className,
      id,
      children,
      onChange,
      ...props
    },
    ref
  ) => {
    const generatedId = React.useId();
    const selectId = id || props.name || `select-${generatedId}`;

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={selectId}
            className="text-sm font-medium text-foreground"
          >
            {label}
          </label>
        )}

        <select
          ref={ref}
          id={selectId}
          className={cn(
            "form-select w-full rounded-md border border-input",
            "bg-background px-3 py-2 text-sm text-foreground",
            "focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20",
            "disabled:cursor-not-allowed disabled:opacity-50",
            error && "border-destructive focus:border-destructive",
            className
          )}
          {...props}
          onChange={(e) => onChange?.(e.target.value)}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}

          {children ||
            options.map((option) => (
              <option
                key={option.value}
                value={option.value}
              >
                {option.label}
              </option>
            ))}
        </select>

        {error && (
          <p className="text-xs text-destructive">{error}</p>
        )}

        {!error && description && (
          <p className="text-xs text-muted-foreground">
            {description}
          </p>
        )}
      </div>
    );
  }
);

FormSelect.displayName = "FormSelect";

export default FormSelect;
