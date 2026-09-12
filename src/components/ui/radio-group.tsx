import * as React from "react"
import { cn } from "@/lib/utils"

type RadioGroupProps = {
  value?: string;
  onValueChange?: (value: string) => void;
  className?: string;
  children: React.ReactNode;
};

function RadioGroup({ value, onValueChange, className, children }: RadioGroupProps) {
  return (
    <div role="radiogroup" className={cn("space-y-2", className)}>
      {React.Children.map(children, (child) => {
        if (React.isValidElement(child)) {
          return React.cloneElement(child as React.ReactElement<any>, {
            name: Math.random().toString(36).slice(2),
            checked: (child.props as any).value === value,
            onChange: () => onValueChange?.((child.props as any).value),
          });
        }
        return child;
      })}
    </div>
  );
}

type RadioGroupItemProps = React.ComponentProps<"input"> & {
  id?: string;
};

function RadioGroupItem({ className, ...props }: RadioGroupItemProps) {
  return (
    <input
      type="radio"
      className={cn(
        "aspect-square size-4 rounded-full border border-primary text-primary shrink-0 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
}

export { RadioGroup, RadioGroupItem }
