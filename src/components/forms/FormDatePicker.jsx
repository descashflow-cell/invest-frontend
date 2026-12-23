import React from "react";
import { DayPicker } from "@daypicker/react";
import { it } from "date-fns/locale";
import { format, parseISO, isValid } from "date-fns";
import { CalendarDays } from "lucide-react";
import { cn } from "@/lib/utils";

const FormDatePicker = React.forwardRef(
  (
    {
      label,
      error,
      description,
      value,
      onChange,
      className,
      id,
      disabled,
      min,
      max,
      placeholder = "Seleziona una data",
      ...props
    },
    ref,
  ) => {
    const generatedId = React.useId();
    const inputId = id || props.name || `date-${generatedId}`;

    const [open, setOpen] = React.useState(false);
    const popoverRef = React.useRef(null);

    const selectedDate = value ? parseISO(value) : undefined;

    const validSelectedDate =
      selectedDate && isValid(selectedDate) ? selectedDate : undefined;

    const handleSelect = (date) => {
      if (!date) return;

      onChange?.(format(date, "yyyy-MM-dd"));

      setOpen(false);
    };

    React.useEffect(() => {
      if (!open) return;

      const handleClickOutside = (event) => {
        if (popoverRef.current && !popoverRef.current.contains(event.target)) {
          setOpen(false);
        }
      };

      const handleEscape = (event) => {
        if (event.key === "Escape") {
          setOpen(false);
        }
      };

      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleEscape);

      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
        document.removeEventListener("keydown", handleEscape);
      };
    }, [open]);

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

        <div ref={popoverRef} className="relative">
          <button
            ref={ref}
            id={inputId}
            type="button"
            disabled={disabled}
            onClick={() => setOpen(!open)}
            className={cn(
              "flex w-full items-center justify-between",
              "rounded-md border border-input",
              "bg-background px-3 py-2 text-sm",
              "text-foreground shadow-sm",
              "focus:outline-none focus:ring-2 focus:ring-ring/20",
              "disabled:cursor-not-allowed disabled:opacity-50",
              error && "border-destructive",
              className,
            )}
          >
            <span className={cn(!validSelectedDate && "text-muted-foreground")}>
              {validSelectedDate
                ? format(validSelectedDate, "dd/MM/yyyy")
                : placeholder}
            </span>

            <CalendarDays className="h-4 w-4 text-muted-foreground" />
          </button>

          {open && (
            <div className="absolute left-0 top-full z-50 mt-2 rounded-lg border border-border bg-popover p-3 text-popover-foreground shadow-lg">
              <DayPicker
                mode="single"
                locale={it}
                selected={validSelectedDate}
                onSelect={handleSelect}
                disabled={[
                  ...(min ? [{ before: parseISO(min) }] : []),
                  ...(max ? [{ after: parseISO(max) }] : []),
                ]}
                showOutsideDays
                classNames={{
                  months: "flex flex-col",
                  month: "relative space-y-4",
                  month_caption:
                    "relative flex h-8 items-center justify-center",
                  caption_label: "text-sm font-semibold",
                  nav: "absolute inset-x-0 top-0 z-10 flex h-8 items-center justify-between px-1",
                  button_previous:
                    "static grid h-8 w-8 place-items-center rounded-md hover:bg-accent fill-white",
                  button_next:
                    "static grid h-8 w-8 place-items-center rounded-md hover:bg-accent fill-white",
                  month_grid: "w-full border-collapse",
                  weekdays: "flex",
                  weekday:
                    "w-9 text-center text-xs font-medium text-muted-foreground",
                  week: "flex mt-2",
                  day: "h-9 w-9 text-center text-sm p-0",
                  day_button:
                    "h-9 w-9 rounded-md hover:bg-accent hover:text-accent-foreground",
                  selected:
                    "[&>button]:bg-primary [&>button]:text-primary-foreground",
                  today: "[&>button]:border [&>button]:border-primary",
                  outside: "text-muted-foreground opacity-40",
                  disabled: "text-muted-foreground opacity-30",
                  hidden: "invisible",
                }}
              />
            </div>
          )}
        </div>

        {error && <p className="text-xs text-destructive">{error}</p>}

        {!error && description && (
          <p className="text-xs text-muted-foreground">{description}</p>
        )}
      </div>
    );
  },
);

FormDatePicker.displayName = "FormDatePicker";

export default FormDatePicker;
