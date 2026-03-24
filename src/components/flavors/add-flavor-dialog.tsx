"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Loader2 } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export function AddFlavorDialog() {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const supabase = createClient();
  const router = useRouter();

  const handleCreate = async () => {
    if (!slug) {
      toast.error("Please enter a slug.");
      return;
    }

    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from("humor_flavors")
        .insert([{ slug, description }])
        .select()
        .single();

      if (error) throw error;

      toast.success("Flavor created successfully!");
      setIsOpen(false);
      router.push(`/flavors/${data.id}`);
      router.refresh();
    } catch (error: any) {
      console.error(error);
      toast.error(`Failed to create flavor: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger
        render={
          <Button size="lg" className="h-12 px-6">
            <Plus className="h-5 w-5 mr-2" />
            Create Flavor
          </Button>
        }
      />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create New Humor Flavor</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="slug">Slug (Name)</Label>
            <Input
              id="slug"
              placeholder="e.g. sarcastic-british"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              placeholder="Brief description of this humor flavor"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
        </div>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" disabled={isLoading} />}>
            Cancel
          </DialogClose>
          <Button onClick={handleCreate} disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating...
              </>
            ) : (
              "Create"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
