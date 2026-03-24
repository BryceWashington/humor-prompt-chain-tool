"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StepDialog } from "./step-dialog";

export function AddStepButton({ flavorId, nextOrder }: { flavorId: any; nextOrder: number }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button className="font-bold" onClick={() => setIsOpen(true)}>
        <Plus className="h-5 w-5 mr-2" />
        Add Step
      </Button>
      <StepDialog 
        flavorId={flavorId} 
        isOpen={isOpen} 
        setIsOpen={setIsOpen} 
        nextOrder={nextOrder} 
      />
    </>
  );
}
