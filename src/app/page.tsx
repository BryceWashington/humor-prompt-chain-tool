import { createClient } from "@/utils/supabase/server";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Flame, Layers, Hash } from "lucide-react";

export default async function Dashboard() {
  const supabase = await createClient();

  const [
    { count: flavorCount },
    { count: stepCount },
    { count: chainCount },
  ] = await Promise.all([
    supabase.from("humor_flavors").select("*", { count: "exact", head: true }),
    supabase.from("humor_flavor_steps").select("*", { count: "exact", head: true }),
    supabase.from("llm_prompt_chains").select("*", { count: "exact", head: true }),
  ]);

  const stats = [
    { name: "Humor Flavors", value: flavorCount || 0, icon: Flame, color: "text-orange-500" },
    { name: "Total Steps", value: stepCount || 0, icon: Layers, color: "text-blue-500" },
    { name: "Prompt Chains", value: chainCount || 0, icon: Hash, color: "text-green-500" },
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto w-full">
      <header className="mb-10">
        <h1 className="text-4xl font-extrabold tracking-tight">Dashboard</h1>
        <p className="text-lg text-muted-foreground mt-2 font-medium">Welcome to the Crackd Humor Admin Tool.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {stats.map((stat) => (
          <Card key={stat.name} className="border-2 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
                {stat.name}
              </CardTitle>
              <stat.icon className={`h-5 w-5 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-black">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
