import Link from "next/link";

export default function UnauthorizedPage() {
  return (
    <div className="flex-1 flex flex-col w-full px-8 justify-center items-center gap-4">
      <h1 className="text-4xl font-bold">Unauthorized</h1>
      <p className="text-xl text-muted-foreground text-center max-w-md">
        You do not have the required permissions (Superadmin or Matrix Admin) to access this tool.
      </p>
      <Link
        href="/login"
        className="bg-primary text-primary-foreground rounded-md px-4 py-2 hover:opacity-90 transition-opacity"
      >
        Sign in with a different account
      </Link>
    </div>
  );
}
