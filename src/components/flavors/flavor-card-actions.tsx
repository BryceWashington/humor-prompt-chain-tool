"use client";

import { useState } from "react";
import { Settings2, Trash2, Loader2, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export function FlavorCardActions({ flavor }: { flavor: any }) {
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDuplicateDialogOpen, setIsDuplicateDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // Edit state
  const [slug, setSlug] = useState(flavor.slug);
  const [description, setDescription] = useState(flavor.description || "");

  // Duplicate state
  const [newSlug, setNewSlug] = useState(`${flavor.slug}-copy`);
  const [newDescription, setNewDescription] = useState(flavor.description || "");

  const supabase = createClient();
  const router = useRouter();

  const handleUpdate = async () => {
    setIsLoading(true);
    try {
      const { error } = await supabase
        .from("humor_flavors")
        .update({ slug, description })
        .eq("id", flavor.id);

      if (error) throw error;

      toast.success("Flavor updated successfully!");
      setIsEditDialogOpen(false);
      router.refresh();
    } catch (error: any) {
      console.error(error);
      toast.error(`Failed to update flavor: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    setIsLoading(true);
    try {
      const { error } = await supabase
        .from("humor_flavors")
        .delete()
        .eq("id", flavor.id);

      if (error) throw error;

      toast.success("Flavor deleted successfully!");
      setIsDeleteDialogOpen(false);
      router.refresh();
    } catch (error: any) {
      console.error(error);
      toast.error(`Failed to delete flavor: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDuplicate = async () => {
    if (!newSlug) {
      toast.error("Please enter a slug.");
      return;
    }

    setIsLoading(true);
    try {
      // 1. Fetch source steps
      const { data: sourceSteps, error: fetchError } = await supabase
        .from("humor_flavor_steps")
        .select("*")
        .eq("humor_flavor_id", flavor.id);

      if (fetchError) throw fetchError;

      // 2. Create new flavor
      const { data: newFlavor, error: flavorError } = await supabase
        .from("humor_flavors")
        .insert([{ slug: newSlug, description: newDescription }])
        .select()
        .single();

      if (flavorError) throw flavorError;

      // 3. Insert duplicated steps if any
      if (sourceSteps && sourceSteps.length > 0) {
        const duplicatedSteps = sourceSteps.map((step: any) => {
          const { 
            id: _id, 
            created_datetime_utc: _created, 
            modified_datetime_utc: _modified, 
            created_by_user_id: _created_by, 
            modified_by_user_id: _modified_by, 
            humor_flavor_id: _flavor_id, 
            ...rest 
          } = step;
          return {
            ...rest,
            humor_flavor_id: newFlavor.id,
          };
        });

        const { error: stepsError } = await supabase
          .from("humor_flavor_steps")
          .insert(duplicatedSteps);

        if (stepsError) throw stepsError;
      }

      toast.success("Flavor duplicated successfully!");
      setIsDuplicateDialogOpen(false);
      router.refresh();
    } catch (error: any) {
      console.error(error);
      toast.error(`Failed to duplicate flavor: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all duration-300">
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setIsDuplicateDialogOpen(true);
          }}
        >
          <Copy className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setIsEditDialogOpen(true);
          }}
        >
          <Settings2 className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          className="text-muted-foreground hover:text-destructive hover:bg-destructive/5"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setIsDeleteDialogOpen(true);
          }}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>

      <Dialog open={isDuplicateDialogOpen} onOpenChange={setIsDuplicateDialogOpen}>
        <DialogContent onClick={(e) => e.stopPropagation()}>
          <DialogHeader>
            <DialogTitle>Duplicate Humor Flavor</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="duplicate-slug">New Slug (Name)</Label>
              <Input
                id="duplicate-slug"
                value={newSlug}
                onChange={(e) => setNewSlug(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="duplicate-description">Description</Label>
              <Input
                id="duplicate-description"
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" disabled={isLoading} />}>
              Cancel
            </DialogClose>
            <Button onClick={handleDuplicate} disabled={isLoading}>
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Duplicate"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent onClick={(e) => e.stopPropagation()}>
          <DialogHeader>
            <DialogTitle>Edit Humor Flavor</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-slug">Slug (Name)</Label>
              <Input
                id="edit-slug"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-description">Description</Label>
              <Input
                id="edit-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" disabled={isLoading} />}>
              Cancel
            </DialogClose>
            <Button onClick={handleUpdate} disabled={isLoading}>
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent onClick={(e) => e.stopPropagation()}>
          <DialogHeader>
            <DialogTitle>Delete Humor Flavor</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-sm text-muted-foreground">
              Are you sure you want to delete <span className="font-bold text-foreground">&quot;{flavor.slug}&quot;</span>? This action cannot be undone and will delete all associated prompt chain steps.
            </p>
          </div>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" disabled={isLoading} />}>
              Cancel
            </DialogClose>
            <Button variant="destructive" onClick={handleDelete} disabled={isLoading}>
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Delete Flavor"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
