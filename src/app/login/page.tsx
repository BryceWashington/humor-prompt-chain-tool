import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ThemeToggle } from "@/components/theme-toggle";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ message: string }>;
}) {
  const { message } = await searchParams;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    return redirect("/");
  }

  const signInWithGoogle = async () => {
    "use server";
    const supabase = await createClient();
    const headersList = await headers();
    const host = headersList.get("host");
    const proto = headersList.get("x-forwarded-proto") || (host?.includes("localhost") ? "http" : "https");
    const origin = headersList.get("origin") || `${proto}://${host}`;
    
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${origin}/auth/callback`,
        queryParams: {
            client_id: process.env.GOOGLE_CLIENT_ID || '',
            prompt: 'select_account'
        }
      },
    });

    if (error) {
        return redirect(`/login?message=${encodeURIComponent(error.message)}`);
    }

    if (data.url) {
      redirect(data.url);
    }
  };

  return (
    <div className="flex-1 flex flex-col w-full px-8 sm:max-w-md justify-center gap-2 mx-auto min-h-screen relative">
      <div className="absolute top-8 right-8">
        <ThemeToggle />
      </div>
      <Card className="border-2 shadow-lg">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold tracking-tight">Crackd Admin</CardTitle>
          <CardDescription className="text-base mt-2">
            Sign in with your corporate Google account to manage humor flavors.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-6 pb-8">
          <form action={signInWithGoogle}>
            <Button variant="outline" type="submit" className="w-full h-12 text-lg font-medium hover:bg-secondary/80 transition-all flex items-center justify-center gap-3">
              <svg className="h-5 w-5" viewBox="0 0 24 24">
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  fill="#EA4335"
                />
              </svg>
              Sign in with Google
            </Button>
          </form>

          {message && (
            <div className="mt-6 p-3 text-sm text-destructive text-center bg-destructive/10 rounded-md border border-destructive/20 animate-in fade-in slide-in-from-top-1">
              {message}
            </div>
          )}
        </CardContent>
      </Card>
      
      <p className="text-center text-xs text-muted-foreground mt-4 px-8">
        Access restricted to Superadmins and Matrix Admins only.
      </p>
    </div>
  );
}
