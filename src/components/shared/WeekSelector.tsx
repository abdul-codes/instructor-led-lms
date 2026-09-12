import { Button } from "@/components/ui/button";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { Lock } from "lucide-react";

type WeekSelectorProps = {
  totalWeeks: number;
  currentWeek: number;
  selectedWeek: number;
  onSelect: (week: number) => void;
  disabled?: boolean;
};

export function WeekSelector({ totalWeeks, currentWeek, selectedWeek, onSelect, disabled }: WeekSelectorProps) {
  return (
    <ScrollArea className="w-full">
      <div className="flex items-center gap-2 pb-2">
        {Array.from({ length: totalWeeks }, (_, i) => i + 1).map((week) => {
          const isLocked = week > currentWeek;
          const isSelected = week === selectedWeek;
          const isCurrent = week === currentWeek;

          return (
            <Button
              key={week}
              variant={isSelected ? "default" : isCurrent ? "secondary" : "outline"}
              size="sm"
              className={cn(
                "min-w-8 shrink-0 relative",
                isLocked && "opacity-40",
              )}
              onClick={() => onSelect(week)}
              disabled={disabled || isLocked}
              title={isLocked ? `Locked until week ${currentWeek}` : `Week ${week}`}
            >
              {isLocked && <Lock className="size-3 mr-1" />}
              {week}
            </Button>
          );
        })}
      </div>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  );
}
