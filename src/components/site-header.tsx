import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";

import { Brand } from "@/components/brand";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";

export function SiteHeader() {
  const { user, loading } = useAuth();
  const signedIn = !loading && !!user;
  return (
    <header className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-5 py-5 sm:px-10">
      <Link to="/" aria-label="StudyPilot home"><Brand /></Link>
      <nav aria-label="Site" className="flex items-center gap-1 sm:gap-3">
        <Button asChild variant="ghost" className="px-2 sm:px-3">
          <Link to="/pricing" activeProps={{ className: "text-primary" }}>Pricing</Link>
        </Button>
        <ThemeToggle />
        <Button asChild variant="ghost" className="px-2 sm:px-3">
          {signedIn ? <Link to="/dashboard">Open workspace<ArrowUpRight /></Link> : <Link to="/auth">Sign in<ArrowUpRight /></Link>}
        </Button>
      </nav>
    </header>
  );
}
