import { createClient } from "@/utils/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, Play, Plus, GripVertical, Settings2, Trash2 } from "lucide-react";
import { StepList } from "@/components/flavors/step-list";
import { TestFlavorDialog } from "@/components/flavors/test-flavor-dialog";

export default async function FlavorDetailsPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = await createClient();

  const { data: flavor } = await supabase
    .from("humor_flavors")
    .select("*, humor_flavor_steps(*)")
    .eq("id", params.id)
    .single();

  if (!flavor) {
    notFound();
  }

  // Sort steps by order_by
  const sortedSteps = flavor.humor_flavor_steps?.sort((a: any, b: any) => a.order_by - b.order_by) || [];

  return (
    <div className="p-8">
      <header className="flex flex-col gap-4 mb-8">
        <Link
          href="/flavors"
          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors w-fit"
        >
          <ChevronLeft className="h-4 w-4" />
          Back to Flavors
        </Link>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{flavor.slug}</h1>
            <p className="text-muted-foreground mt-2">{flavor.description || "No description."}</p>
          </div>
          <div className="flex gap-3">
            <TestFlavorDialog flavorId={flavor.id} />
            <button className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-md hover:opacity-90 transition-opacity font-medium">
              <Plus className="h-5 w-5" />
              Add Step
            </button>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-8">
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Prompt Chain Steps</h2>
            <span className="text-sm text-muted-foreground">
              {sortedSteps.length} {sortedSteps.length === 1 ? "Step" : "Steps"}
            </span>
          </div>
          
          <StepList initialSteps={sortedSteps} flavorId={flavor.id} />
        </section>
      </div>
    </div>
  );
}
