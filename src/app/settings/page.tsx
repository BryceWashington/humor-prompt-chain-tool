import { createClient } from "@/utils/supabase/server";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { ThemeSettings } from "@/components/settings/theme-settings";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  return (
    <div className="p-8 max-w-4xl mx-auto w-full">
      <header className="mb-10">
        <h1 className="text-4xl font-extrabold tracking-tight text-foreground">Settings</h1>
        <p className="text-lg text-muted-foreground mt-2 font-medium">Manage your account and preferences.</p>
      </header>

      <div className="grid gap-8">
        <Card className="border-2">
          <CardHeader>
            <CardTitle className="text-2xl font-bold">Appearance</CardTitle>
            <CardDescription className="text-base">Customize the look and feel of the dashboard.</CardDescription>
          </CardHeader>
          <CardContent>
            <ThemeSettings />
          </CardContent>
        </Card>

        <Card className="border-2">
          <CardHeader>
            <CardTitle className="text-2xl font-bold">Account Information</CardTitle>
            <CardDescription className="text-base">Details about your current session.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-1.5">
              <Label className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Email</Label>
              <p className="text-lg font-medium text-foreground">{user?.email || "Not signed in"}</p>
            </div>
            <div className="grid gap-1.5">
              <Label className="text-sm font-bold uppercase tracking-wider text-muted-foreground">User ID</Label>
              <p className="font-mono text-sm bg-muted p-2 rounded-md break-all">{user?.id || "N/A"}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
