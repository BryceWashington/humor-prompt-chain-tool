import { createClient } from "@/utils/supabase/server";
import Link from "next/link";
import { ChevronRight, Flame, Search } from "lucide-react";
import { Card, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/button-variants";
import { AddFlavorDialog } from "@/components/flavors/add-flavor-dialog";
import { FlavorCardActions } from "@/components/flavors/flavor-card-actions";
import { FlavorSearch } from "@/components/flavors/flavor-search";
import { cn } from "@/lib/utils";

export default async function FlavorsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const supabase = await createClient();

  let query = supabase
    .from("humor_flavors")
    .select("*, humor_flavor_steps(count)");

  if (q) {
    query = query.or(`slug.ilike.%${q}%,description.ilike.%${q}%`);
  }

  const { data: flavors, error } = await query.order("created_datetime_utc", { ascending: false });

  return (
    <div className="p-8 max-w-7xl mx-auto w-full">
      <header className="flex flex-col gap-8 mb-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight text-foreground">Humor Flavors</h1>
            <p className="text-lg text-muted-foreground mt-2 font-medium">Architect and refine your prompt chains.</p>
          </div>
          <AddFlavorDialog />
        </div>
        <FlavorSearch />
      </header>

      {error ? (
        <Card className="border-destructive/20 bg-destructive/5">
          <div className="p-6 text-destructive font-medium text-center">
            Error loading flavors: {error.message}
          </div>
        </Card>
      ) : flavors?.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center border-2 border-dashed rounded-3xl bg-muted/5 px-4">
          <div className="h-16 w-16 bg-muted rounded-2xl flex items-center justify-center mb-6">
            <Search className="h-8 w-8 text-muted-foreground/40" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight mb-2">
            {q ? `No results for "${q}"` : "No humor flavors found"}
          </h2>
          <p className="text-muted-foreground max-w-sm mb-8 leading-relaxed">
            {q 
              ? "Try adjusting your search terms or create a new flavor to get started." 
              : "Start by creating a new humor flavor to begin building your prompt chains."}
          </p>
          <AddFlavorDialog />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {flavors?.map((flavor) => (
            <Card
              key={flavor.id}
              className="group hover:ring-2 hover:ring-primary/20 transition-all duration-300 flex flex-col h-full border-2"
            >
              <CardHeader className="pb-4">
                <div className="flex items-start justify-between">
                  <div className="h-12 w-12 bg-primary/5 rounded-xl flex items-center justify-center text-primary group-hover:scale-110 transition-transform duration-300">
                    <Flame className="h-6 w-6 fill-primary/10" />
                  </div>
                  <FlavorCardActions flavor={flavor} />
                </div>
                <CardTitle className="text-2xl font-bold mt-4 leading-tight">
                  {flavor.slug}
                </CardTitle>
                <CardDescription className="mt-2 line-clamp-2 text-sm leading-relaxed min-h-[2.5rem]">
                  {flavor.description || "No description provided."}
                </CardDescription>
              </CardHeader>
              
              <div className="flex-1" />

              <CardFooter className="pt-6 border-t bg-muted/5 flex items-center justify-between">
                <div className="flex flex-col">
                   <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Steps</span>
                   <span className="text-xl font-black text-foreground">
                    {flavor.humor_flavor_steps[0]?.count || 0}
                  </span>
                </div>
                <Link 
                  href={`/flavors/${flavor.id}`} 
                  className={cn(buttonVariants({ variant: "ghost" }), "group/btn h-10 px-4 flex items-center gap-2 font-bold text-primary")}
                >
                  Manage Steps
                  <ChevronRight className="h-4 w-4 group-hover/btn:translate-x-1 transition-transform" />
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
