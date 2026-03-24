"use client";

import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export function StepDialog({ 
  flavorId, 
  step, 
  isOpen, 
  setIsOpen,
  nextOrder
}: { 
  flavorId: any; 
  step?: any; 
  isOpen: boolean; 
  setIsOpen: (open: boolean) => void;
  nextOrder?: number;
}) {
  const [isLoading, setIsLoading] = useState(false);
  const [isFetchingMetadata, setIsFetchingMetadata] = useState(true);
  const [models, setModels] = useState<any[]>([]);
  const [stepTypes, setStepTypes] = useState<any[]>([]);
  
  const [description, setDescription] = useState("");
  const [systemPrompt, setSystemPrompt] = useState("");
  const [userPrompt, setUserPrompt] = useState("");
  const [modelId, setModelId] = useState("19");
  const [temperature, setTemperature] = useState("0.7");
  const [stepTypeId, setStepTypeId] = useState("3");
  
  const supabase = createClient();
  const router = useRouter();

  useEffect(() => {
    async function fetchMetadata() {
      setIsFetchingMetadata(true);
      try {
        const [modelsRes, stepTypesRes] = await Promise.all([
          supabase.from("llm_models").select("id, name").order("name"),
          supabase.from("humor_flavor_step_types").select("id, slug").order("slug")
        ]);

        if (modelsRes.data) setModels(modelsRes.data);
        if (stepTypesRes.data) setStepTypes(stepTypesRes.data);
      } catch (err) {
        console.error("Error fetching metadata:", err);
      } finally {
        setIsFetchingMetadata(false);
      }
    }

    fetchMetadata();
  }, []);

  useEffect(() => {
    if (step) {
      setDescription(step.description || "");
      setSystemPrompt(step.llm_system_prompt || "");
      setUserPrompt(step.llm_user_prompt || "");
      setModelId(step.llm_model_id?.toString() || "19");
      setTemperature(step.llm_temperature?.toString() || "0.7");
      setStepTypeId(step.humor_flavor_step_type_id?.toString() || "3");
    } else {
      // Reset for new step
      setDescription("");
      setSystemPrompt("");
      setUserPrompt("");
      setModelId("19");
      setTemperature("0.7");
      setStepTypeId("3");
    }
  }, [step, isOpen]);

  const handleSave = async () => {
    setIsLoading(true);
    try {
      const stepData = {
        humor_flavor_id: flavorId,
        description,
        llm_system_prompt: systemPrompt,
        llm_user_prompt: userPrompt,
        llm_model_id: parseInt(modelId),
        llm_temperature: parseFloat(temperature),
        humor_flavor_step_type_id: parseInt(stepTypeId),
        order_by: step ? step.order_by : nextOrder,
        llm_input_type_id: 1, // Default to string
        llm_output_type_id: 1, // Default to string
      };

      let error;
      if (step) {
        ({ error } = await supabase
          .from("humor_flavor_steps")
          .update(stepData)
          .eq("id", step.id));
      } else {
        ({ error } = await supabase
          .from("humor_flavor_steps")
          .insert([stepData]));
      }

      if (error) throw error;

      toast.success(step ? "Step updated!" : "Step added!");
      setIsOpen(false);
      router.refresh();
    } catch (error: any) {
      console.error(error);
      toast.error(`Failed to save step: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const selectClassName = "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50";

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{step ? "Edit Step" : "Add New Step"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="step-description">Step Name / Description</Label>
            <Input
              id="step-description"
              placeholder="e.g. Initial Image Analysis"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="model">Model</Label>
              <select
                id="model"
                className={selectClassName}
                value={modelId}
                onChange={(e) => setModelId(e.target.value)}
                disabled={isFetchingMetadata}
              >
                {models.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="temperature">Temperature</Label>
              <Input
                id="temperature"
                type="number"
                step="0.1"
                min="0"
                max="2"
                value={temperature}
                onChange={(e) => setTemperature(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="step-type">Step Type</Label>
            <select
              id="step-type"
              className={selectClassName}
              value={stepTypeId}
              onChange={(e) => setStepTypeId(e.target.value)}
              disabled={isFetchingMetadata}
            >
              {stepTypes.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.slug}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="system-prompt">System Prompt</Label>
            <Textarea
              id="system-prompt"
              placeholder="System instructions for the LLM..."
              className="min-h-[100px] font-mono text-xs"
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="user-prompt">User Prompt</Label>
            <Textarea
              id="user-prompt"
              placeholder="User message... Use ${step1Output} for previous steps."
              className="min-h-[100px] font-mono text-xs"
              value={userPrompt}
              onChange={(e) => setUserPrompt(e.target.value)}
            />
          </div>
        </div>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" disabled={isLoading} />}>
            Cancel
          </DialogClose>
          <Button onClick={handleSave} disabled={isLoading}>
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Step"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
