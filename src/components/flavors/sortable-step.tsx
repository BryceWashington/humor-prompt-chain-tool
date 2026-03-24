"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Settings2, Trash2 } from "lucide-react";

export function SortableStep({ step }: { step: any }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: step.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : "auto",
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="bg-card border rounded-lg p-4 flex items-center gap-4 group hover:border-primary/50 transition-colors shadow-sm"
    >
      <button
        {...attributes}
        {...listeners}
        className="text-muted-foreground hover:text-foreground cursor-grab active:cursor-grabbing p-1"
      >
        <GripVertical className="h-5 w-5" />
      </button>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="bg-primary/10 text-primary text-xs font-bold px-2 py-0.5 rounded uppercase">
            Step {step.order_by}
          </span>
          <h3 className="font-semibold truncate">{step.description || "Untitled Step"}</h3>
        </div>
        <div className="flex gap-4 mt-1 text-xs text-muted-foreground">
          <span>Model ID: {step.llm_model_id}</span>
          <span>Temp: {step.llm_temperature}</span>
        </div>
      </div>

      <div className="flex gap-1">
        <button className="p-2 hover:bg-secondary rounded-md text-muted-foreground hover:text-foreground">
          <Settings2 className="h-4 w-4" />
        </button>
        <button className="p-2 hover:bg-destructive/10 rounded-md text-muted-foreground hover:text-destructive">
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
