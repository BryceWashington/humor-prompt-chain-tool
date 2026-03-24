"use client";

import { useState, useEffect } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { SortableStep } from "./sortable-step";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";

export function StepList({ initialSteps, flavorId }: { initialSteps: any[]; flavorId: any }) {
  const [steps, setSteps] = useState(initialSteps);
  const [isMounted, setIsMounted] = useState(false);
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );
  const supabase = createClient();
  const router = useRouter();

  useEffect(() => {
    setIsMounted(true);
    setSteps(initialSteps);
  }, [initialSteps]);

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    if (active.id !== over?.id) {
      const oldIndex = steps.findIndex((step) => step.id === active.id);
      const newIndex = steps.findIndex((step) => step.id === over?.id);

      const newSteps = arrayMove(steps, oldIndex, newIndex);
      setSteps(newSteps);

      // Update order in database
      const updates = newSteps.map((step, index) => ({
        id: step.id,
        order_by: index + 1,
      }));

      for (const update of updates) {
        await supabase
          .from("humor_flavor_steps")
          .update({ order_by: update.order_by })
          .eq("id", update.id);
      }
      
      router.refresh();
    }
  }

  if (!isMounted) {
    return (
      <div className="flex flex-col gap-4">
        {initialSteps.map((step) => (
          <div key={step.id} className="h-20 bg-muted animate-pulse rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={steps} strategy={verticalListSortingStrategy}>
        <div className="flex flex-col gap-4">
          {steps.map((step) => (
            <SortableStep key={step.id} step={step} />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}
