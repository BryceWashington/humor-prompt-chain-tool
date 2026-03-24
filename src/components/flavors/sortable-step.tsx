"use client";

import { useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Settings2, Trash2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StepDialog } from "./step-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export function SortableStep({ step }: { step: any }) {
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const supabase = createClient();
  const router = useRouter();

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

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const { error } = await supabase
        .from("humor_flavor_steps")
        .delete()
        .eq("id", step.id);

      if (error) throw error;

      toast.success("Step deleted!");
      setIsDeleteDialogOpen(false);
      router.refresh();
    } catch (error: any) {
      console.error(error);
      toast.error(`Failed to delete step: ${error.message}`);
    } finally {
      setIsDeleting(false);
    }
  };

  const getStepTypeName = (id: number) => {
    switch (id) {
      case 1: return "Celebrity Recognition";
      case 2: return "Image Description";
      case 3: return "General LLM Step";
      default: return `Type ${id}`;
    }
  };

  return (
    <>
      <div
        ref={setNodeRef}
        style={style}
        className="bg-card border-2 rounded-xl p-4 flex items-center gap-4 group hover:border-primary/50 transition-all duration-300 shadow-sm"
      >
        <Button
          variant="ghost"
          size="icon-sm"
          className="text-muted-foreground hover:text-foreground cursor-grab active:cursor-grabbing"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="h-5 w-5" />
        </Button>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3">
            <span className="bg-primary text-primary-foreground text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest">
              Step {step.order_by}
            </span>
            <h3 className="font-bold truncate text-lg">
              {step.description || getStepTypeName(step.humor_flavor_step_type_id)}
            </h3>
          </div>
          <div className="flex gap-4 mt-1.5 text-xs font-medium text-muted-foreground">
            <span className="flex items-center gap-1 bg-muted px-2 py-0.5 rounded">Model: {step.llm_model_id}</span>
            <span className="flex items-center gap-1 bg-muted px-2 py-0.5 rounded">Temp: {step.llm_temperature}</span>
          </div>
        </div>

        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button variant="ghost" size="icon-sm" onClick={() => setIsEditDialogOpen(true)}>
            <Settings2 className="h-4 w-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon-sm" 
            className="text-muted-foreground hover:text-destructive hover:bg-destructive/5"
            onClick={() => setIsDeleteDialogOpen(true)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <StepDialog 
        flavorId={step.humor_flavor_id} 
        step={step} 
        isOpen={isEditDialogOpen} 
        setIsOpen={setIsEditDialogOpen} 
      />

      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Step</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-sm text-muted-foreground">
              Are you sure you want to delete this step? This cannot be undone.
            </p>
          </div>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" disabled={isDeleting} />}>
              Cancel
            </DialogClose>
            <Button variant="destructive" onClick={handleDelete} disabled={isDeleting}>
              {isDeleting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Delete Step"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
