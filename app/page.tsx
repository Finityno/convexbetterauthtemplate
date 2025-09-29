"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { authClient } from "@/lib/auth-client";
import {
  Shield,
  Lock,
  Zap,
  Code,
  ArrowRight,
  CheckCircle,
  Plus,
  Trash2,
  LogOut,
  User,
  CheckSquare,
  Square
} from "lucide-react";

export default function Home() {
  const router = useRouter();
  const user = useQuery(api.auth.getCurrentUser);
  const tasks = useQuery(api.tasks.get);
  const addTask = useMutation(api.tasks.add);
  const toggleTask = useMutation(api.tasks.toggle);
  const removeTask = useMutation(api.tasks.remove);

  const [newTaskText, setNewTaskText] = useState("");
  const [isAddingTask, setIsAddingTask] = useState(false);

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;

    setIsAddingTask(true);
    try {
      await addTask({ text: newTaskText.trim() });
      setNewTaskText("");
    } finally {
      setIsAddingTask(false);
    }
  };

  const handleSignOut = async () => {
    await authClient.signOut();
    router.refresh();
  };

  const features = [
    {
      icon: Shield,
      title: "Secure Authentication",
      description: "Better Auth + Convex integration"
    },
    {
      icon: Zap,
      title: "Real-time Updates",
      description: "Powered by Convex reactive backend"
    },
    {
      icon: Lock,
      title: "Type-Safe",
      description: "End-to-end TypeScript support"
    },
    {
      icon: Code,
      title: "Production Ready",
      description: "Clean, scalable architecture"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
      {/* Navigation */}
      <nav className="border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <Shield className="h-6 w-6 text-violet-600" />
              <span className="font-bold text-xl">Convex + Better Auth</span>
            </div>

            <div className="flex items-center gap-4">
              {user ? (
                <>
                  <span className="text-sm text-muted-foreground hidden sm:block">
                    {user.email}
                  </span>
                  <button
                    onClick={() => router.push('/dashboard')}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-secondary transition-colors"
                  >
                    <User className="h-4 w-4" />
                    <span className="hidden sm:block">Dashboard</span>
                  </button>
                  <button
                    onClick={handleSignOut}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-red-600 hover:bg-red-500/10 transition-colors"
                  >
                    <LogOut className="h-4 w-4" />
                    <span className="hidden sm:block">Sign Out</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => router.push('/signin')}
                    className="px-4 py-2 rounded-lg hover:bg-secondary transition-colors"
                  >
                    Sign In
                  </button>
                  <button
                    onClick={() => router.push('/signup')}
                    className="px-4 py-2 rounded-lg bg-violet-600 text-white hover:bg-violet-700 transition-colors"
                  >
                    Get Started
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-4">
            Full-Stack Authentication
            <span className="block text-violet-600 mt-2">Template with Tasks</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            A production-ready template with Convex backend, Better Auth, and a demo todo app.
            Everything you need to start building your authenticated application.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {features.map((feature, index) => (
            <div key={index} className="bg-card rounded-xl border border-border p-6 hover:shadow-lg transition-shadow">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-violet-600/10 text-violet-600 mb-4">
                <feature.icon className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
              <p className="text-muted-foreground text-sm">{feature.description}</p>
            </div>
          ))}
        </div>

        {/* Tasks Demo Section */}
        <div className="bg-card rounded-xl border border-border p-8">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <CheckSquare className="h-6 w-6 text-violet-600" />
            Live Demo: Task Manager
          </h2>

          {/* Add Task Form */}
          <form onSubmit={handleAddTask} className="flex gap-2 mb-6">
            <input
              type="text"
              value={newTaskText}
              onChange={(e) => setNewTaskText(e.target.value)}
              placeholder={user ? "Add a new task..." : "Sign in to add tasks"}
              disabled={!user || isAddingTask}
              className="flex-1 px-4 py-2 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-violet-600 disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={!user || !newTaskText.trim() || isAddingTask}
              className="px-4 py-2 rounded-lg bg-violet-600 text-white hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
            >
              <Plus className="h-5 w-5" />
              Add
            </button>
          </form>

          {/* Tasks List */}
          <div className="space-y-2">
            {tasks?.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                No tasks yet. {user ? "Add your first task above!" : "Sign in to create tasks."}
              </p>
            ) : (
              tasks?.map((task) => (
                <div
                  key={task._id}
                  className="flex items-center gap-3 p-3 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors group"
                >
                  <button
                    onClick={() => toggleTask({ id: task._id })}
                    disabled={!user}
                    className="flex-shrink-0 disabled:cursor-not-allowed"
                  >
                    {task.isCompleted ? (
                      <CheckSquare className="h-5 w-5 text-green-600" />
                    ) : (
                      <Square className="h-5 w-5 text-muted-foreground hover:text-violet-600 transition-colors" />
                    )}
                  </button>
                  <span className={`flex-1 ${task.isCompleted ? 'line-through text-muted-foreground' : ''}`}>
                    {task.text}
                  </span>
                  <button
                    onClick={() => removeTask({ id: task._id })}
                    disabled={!user}
                    className="opacity-0 group-hover:opacity-100 transition-opacity disabled:cursor-not-allowed"
                  >
                    <Trash2 className="h-4 w-4 text-red-600 hover:text-red-700" />
                  </button>
                </div>
              ))
            )}
          </div>

          {!user && (
            <div className="mt-6 p-4 rounded-lg bg-violet-600/10 border border-violet-600/20">
              <p className="text-center text-sm">
                <button
                  onClick={() => router.push('/signin')}
                  className="text-violet-600 hover:underline font-medium"
                >
                  Sign in
                </button>
                {" or "}
                <button
                  onClick={() => router.push('/signup')}
                  className="text-violet-600 hover:underline font-medium"
                >
                  create an account
                </button>
                {" to manage your tasks"}
              </p>
            </div>
          )}
        </div>

        {/* CTA Section */}
        <div className="text-center mt-12 py-12 border-t border-border">
          <h2 className="text-3xl font-bold mb-4">
            Ready to Build Your App?
          </h2>
          <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
            This template includes everything you need: authentication, real-time database,
            TypeScript, and a beautiful UI. Start building in minutes, not days.
          </p>
          {!user && (
            <button
              onClick={() => router.push('/signup')}
              className="inline-flex items-center gap-2 px-8 py-4 rounded-lg bg-violet-600 text-white hover:bg-violet-700 transition-colors font-medium text-lg"
            >
              Get Started Free
              <ArrowRight className="h-5 w-5" />
            </button>
          )}
        </div>
      </main>
    </div>
  );
}