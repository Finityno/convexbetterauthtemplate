"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = useQuery(api.auth.getCurrentUser);
  const router = useRouter();
  const isLoading = user === undefined;

  useEffect(() => {
    if (!isLoading && user === null) {
      router.push("/signin");
      router.refresh();
    }
  }, [user, isLoading, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-violet-600" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return <>{children}</>;
}
