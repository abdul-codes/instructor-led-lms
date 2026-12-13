import * as React from "react"
import { cn } from "@/lib/utils"

type RadioGroupProps = {
  value?: string;
  onValueChange?: (value: string) => void;
  className?: string;
  children: React.ReactNode;
};

type RadioGroupContextValue = {
  name: string;
  value?: string;
  onValueChange?: (value: string) => void;
};

const RadioGroupContext = React.createContext<RadioGroupContextValue | null>(null);

// A small controlled radio group. The group owns the selected value and the
// shared `name`, and each item reads both from context, so items work even when
// they are wrapped in layout elements (the previous implementation only cloned
// direct children, which silently dropped the handlers).
function RadioGroup({ value, onValueChange, className, children }: RadioGroupProps) {
  const name = React.useId();

  return (
    <RadioGroupContext.Provider value={{ name, value, onValueChange }}>
      <div role="radiogroup" className={cn("space-y-2", className)}>
        {children}
      </div>
    </RadioGroupContext.Provider>
  );
}

type RadioGroupItemProps = React.ComponentProps<"input"> & {
  id?: string;
};

function RadioGroupItem({ className, value, onChange, ...props }: RadioGroupItemProps) {
  const group = React.useContext(RadioGroupContext);
  const itemValue = value === undefined ? "" : String(value);

  return (
    <input
      type="radio"
      value={value}
      name={group?.name}
      checked={group ? group.value === itemValue : undefined}
      onChange={(event) => {
        onChange?.(event);
        group?.onValueChange?.(itemValue);
      }}
      className={cn(
        "aspect-square size-4 rounded-full border border-primary text-primary shrink-0 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
}

export { RadioGroup, RadioGroupItem }
