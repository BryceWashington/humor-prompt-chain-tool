import { createClient } from "@/utils/supabase/server";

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
    { name: "Humor Flavors", value: flavorCount || 0 },
    { name: "Total Steps", value: stepCount || 0 },
    { name: "Prompt Chains", value: chainCount || 0 },
  ];

  return (
    <div className="p-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-2">Welcome to the Crackd Humor Admin Tool.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat) => (
          <div key={stat.name} className="bg-card p-6 rounded-lg border shadow-sm">
            <h3 className="text-sm font-medium text-muted-foreground">{stat.name}</h3>
            <p className="text-3xl font-bold mt-2">{stat.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
