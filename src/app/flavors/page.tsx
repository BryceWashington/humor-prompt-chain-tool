import { createClient } from "@/utils/supabase/server";
import Link from "next/link";
import { Plus, ChevronRight, Settings2, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

export default async function FlavorsPage() {
  const supabase = await createClient();

  const { data: flavors, error } = await supabase
    .from("humor_flavors")
    .select("*, humor_flavor_steps(count)")
    .order("created_datetime_utc", { ascending: false });

  return (
    <div className="p-8">
      <header className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Humor Flavors</h1>
          <p className="text-muted-foreground mt-2">Manage prompt chains and their steps.</p>
        </div>
        <Link
          href="/flavors/new"
          className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-md hover:opacity-90 transition-opacity font-medium"
        >
          <Plus className="h-5 w-5" />
          Create Flavor
        </Link>
      </header>

      {error ? (
        <div className="p-4 bg-destructive/10 text-destructive rounded-md border border-destructive/20">
          Error loading flavors: {error.message}
        </div>
      ) : flavors?.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-card rounded-lg border border-dashed border-muted-foreground/25">
          <p className="text-muted-foreground">No humor flavors found.</p>
          <Link
            href="/flavors/new"
            className="text-primary hover:underline mt-2 font-medium"
          >
            Create your first one
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {flavors?.map((flavor) => (
            <div
              key={flavor.id}
              className="group bg-card p-6 rounded-lg border shadow-sm hover:border-primary/50 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between mb-4">
                  <div className="h-10 w-10 bg-primary/10 rounded-lg flex items-center justify-center text-primary">
                    <Flame className="h-6 w-6" />
                  </div>
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Link
                      href={`/flavors/${flavor.id}/edit`}
                      className="p-2 hover:bg-secondary rounded-md text-muted-foreground hover:text-foreground"
                    >
                      <Settings2 className="h-4 w-4" />
                    </Link>
                    <button className="p-2 hover:bg-destructive/10 rounded-md text-muted-foreground hover:text-destructive">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <h3 className="text-xl font-bold group-hover:text-primary transition-colors">
                  {flavor.slug}
                </h3>
                <p className="text-sm text-muted-foreground mt-2 line-clamp-2 min-h-[2.5rem]">
                  {flavor.description || "No description provided."}
                </p>
              </div>
              
              <div className="mt-6 pt-6 border-t flex items-center justify-between">
                <span className="text-sm font-medium text-muted-foreground">
                  {flavor.humor_flavor_steps[0]?.count || 0} Steps
                </span>
                <Link
                  href={`/flavors/${flavor.id}`}
                  className="flex items-center gap-1 text-sm font-semibold text-primary hover:gap-2 transition-all"
                >
                  Manage Steps
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Simple icon for the card
function Flame({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
    </svg>
  );
}
