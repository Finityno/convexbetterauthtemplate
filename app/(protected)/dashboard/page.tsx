"use client";

import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { LogOut } from "lucide-react";

export default function DashboardPage() {
  const user = useQuery(api.auth.getCurrentUser);
  const router = useRouter();

  const handleSignOut = async () => {
    await authClient.signOut();
    // Small delay to ensure auth state clears
    await new Promise(resolve => setTimeout(resolve, 100));
    router.push("/signin");
    router.refresh();
  };

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <button
            onClick={handleSignOut}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>

        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Welcome!</h2>
          <p className="text-gray-600 mb-2">
            You are signed in as: <span className="font-medium">{user?.email}</span>
          </p>
          <p className="text-gray-500 text-sm">
            User ID: <code className="bg-gray-100 px-2 py-1 rounded">{user?.userId}</code>
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-3">Placeholder Section 1</h3>
            <p className="text-gray-600">
              This is a placeholder section for future features.
            </p>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-3">Placeholder Section 2</h3>
            <p className="text-gray-600">
              Another placeholder for your application content.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}