
import React from "react";
import { cn } from "@/lib/utils";

const FormInput = React.forwardRef(
  (
    {
      label,
      error,
      description,
      className,
      type = "text",
      id,
      onChange,
      ...props
    },
    ref
  ) => {
    const generatedId = React.useId();
    const inputId =
      id || props.name || `input-${generatedId}`;

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="text-sm font-medium text-foreground"
          >
            {label}
          </label>
        )}

        <input
          ref={ref}
          id={inputId}
          type={type}
          className={cn(
            "form-input w-full rounded-md border border-input",
            "bg-background px-3 py-2 text-sm text-foreground",
            "placeholder:text-muted-foreground",
            "focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20",
            "disabled:cursor-not-allowed disabled:opacity-50",
            error && "border-destructive focus:border-destructive",
            className
          )}
          {...props}
          onChange={(e) => onChange?.(e.target.value)}
        />

        {error && (
          <p className="text-xs text-destructive">
            {error}
          </p>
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

FormInput.displayName = "FormInput";

export default FormInput;
