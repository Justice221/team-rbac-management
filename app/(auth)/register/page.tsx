"use client";

import React, { useState } from "react";
import { apiClient } from "@/app/lib/apiClient";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setIsPending(true);

    const formData = new FormData(e.currentTarget);
    const name = formData.get("name")?.toString();
    const email = formData.get("email")?.toString();
    const password = formData.get("password")?.toString();
    const teamCode = formData.get("teamCode")?.toString() || undefined;

    if (!name || !email || !password) {
      setError("Name, email, and password are required.");
      setIsPending(false);
      return;
    }

    try {
      const res = await apiClient.register({ name, email, password, teamCode });
      if (res) {
        // Registration set the HTTP-only cookie, redirect to dashboard
        window.location.href = "/dashboard";
      } else {
        setError("Registration failed.");
      }
    } catch (err: unknown) {
      console.error("Registration error:", err);
      setError(err instanceof Error ? err.message : "An error occurred during registration.");
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-2xl p-8 shadow-2xl animate-fade-in">
      <div className="text-center mb-6">
        <Link href="/" className="inline-block text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-400 mb-2">
          Team Access Management
        </Link>
        <h2 className="text-xl font-medium text-slate-200">Create Account</h2>
        <p className="text-slate-400 text-sm mt-1">Get started and join a team</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="bg-red-950/50 border border-red-500/30 text-red-300 text-sm p-3 rounded-lg flex items-center gap-2">
            <svg className="w-5 h-5 flex-shrink-0 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <span>{error}</span>
          </div>
        )}

        <div>
          <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-1.5" htmlFor="name">
            Full Name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            className="w-full bg-slate-950/80 border border-slate-800 rounded-lg px-4 py-2 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all"
            placeholder="John Doe"
          />
        </div>

        <div>
          <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-1.5" htmlFor="email">
            Email Address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            className="w-full bg-slate-950/80 border border-slate-800 rounded-lg px-4 py-2 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all"
            placeholder="name@company.com"
          />
        </div>

        <div>
          <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-1.5" htmlFor="password">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            className="w-full bg-slate-950/80 border border-slate-800 rounded-lg px-4 py-2 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all"
            placeholder="••••••••"
          />
        </div>

        <div>
          <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-1.5" htmlFor="teamCode">
            Team Code <span className="text-slate-500 font-normal">(Optional)</span>
          </label>
          <input
            id="teamCode"
            name="teamCode"
            type="text"
            className="w-full bg-slate-950/80 border border-slate-800 rounded-lg px-4 py-2 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all uppercase"
            placeholder="e.g. ALPHA, ENG"
          />
          <p className="text-[10px] text-slate-500 mt-1">If provided, you will join this team immediately upon signup.</p>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="relative w-full overflow-hidden rounded-lg p-px focus:outline-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed group mt-2"
        >
          <span className="absolute inset-0 bg-gradient-to-r from-purple-500 to-blue-500 rounded-lg" />
          <span className="relative block px-6 py-2 bg-slate-900 rounded-[7px] text-white text-sm font-semibold transition-all group-hover:bg-transparent text-center">
            {isPending ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Creating Account...
              </span>
            ) : (
              "Register"
            )}
          </span>
        </button>
      </form>

      <div className="mt-6 text-center text-sm">
        <span className="text-slate-400">Already have an account? </span>
        <Link href="/login" className="text-purple-400 hover:text-purple-300 transition-colors font-medium">
          Sign In
        </Link>
      </div>
    </div>
  );
}
