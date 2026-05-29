"use client";

import Link from "next/link";
import React from "react";
import { useAuth } from "@/app/provider/AuthProvider";

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="max-w-4xl mx-auto space-y-12 py-6">
      {/* Hero Section */}
      <div className="text-center space-y-4 animate-fade-in">
        <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-semibold tracking-wider uppercase mb-2">
          <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse" />
          Next.js 16 Active RBAC
        </div>
        <h1 className="text-4xl md:text-5xl font-black tracking-tight text-white leading-tight">
          Team Access Control <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400">
            Management System
          </span>
        </h1>
        <p className="text-slate-400 max-w-xl mx-auto text-sm md:text-base">
          A secure, high-performance portal managing granular roles, multi-manager rosters, and invite referral systems in real time.
        </p>
      </div>

      {/* Feature Grids */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl shadow-xl hover:border-purple-500/20 transition-all duration-300 space-y-4 group">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-500/10 border border-purple-500/20 text-purple-400 rounded-xl group-hover:bg-purple-500/20 transition-all">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <h3 className="font-bold text-white text-base">Security Features</h3>
          </div>
          <ul className="space-y-2.5 text-xs text-slate-400">
            <li className="flex items-start gap-2">
              <span className="text-purple-400 mt-0.5">•</span>
              <span>Role-Based Access Control (RBAC) with hierarchy checking.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-purple-400 mt-0.5">•</span>
              <span>Asynchronous Route Guarding using Next.js Middleware.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-purple-400 mt-0.5">•</span>
              <span>Granular client hooks (`useAuth`) and server-side utilities.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-purple-400 mt-0.5">•</span>
              <span>Secure HTTP-Only cookies for seamless session management.</span>
            </li>
          </ul>
        </div>

        <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl shadow-xl hover:border-blue-500/20 transition-all duration-300 space-y-4 group">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-500/10 border border-blue-500/20 text-blue-400 rounded-xl group-hover:bg-blue-500/20 transition-all">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            </div>
            <h3 className="font-bold text-white text-base">Hierarchy Architecture</h3>
          </div>
          <ul className="space-y-2 text-xs text-slate-400">
            <li className="flex items-center gap-2">
              <strong className="text-purple-400 font-semibold w-24">Super Admin:</strong>
              <span>Full System & User Directory Access</span>
            </li>
            <li className="flex items-center gap-2">
              <strong className="text-blue-400 font-semibold w-24">Manager:</strong>
              <span>Team-specific dashboard & roster scope</span>
            </li>
            <li className="flex items-center gap-2">
              <strong className="text-emerald-400 font-semibold w-24">User:</strong>
              <span>Basic team overview and collaboration tools</span>
            </li>
            <li className="flex items-center gap-2">
              <strong className="text-amber-400 font-semibold w-24">Guest:</strong>
              <span>Default registration with requested assignments</span>
            </li>
          </ul>
        </div>
      </div>

      {/* CTA Box based on Auth State */}
      {user ? (
        <div className="bg-purple-950/20 border border-purple-500/25 rounded-2xl p-6 shadow-xl text-center space-y-4 max-w-xl mx-auto">
          <p className="text-slate-300 text-sm">
            Welcome back, <strong className="text-purple-400 font-bold">{user.name}</strong>! You are signed in as <strong className="text-purple-400 uppercase tracking-widest text-xs font-semibold bg-purple-950/60 px-2 py-0.5 border border-purple-500/20 rounded-full">{user.role}</strong>.
          </p>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-sm font-semibold transition-all shadow-md cursor-pointer hover:shadow-purple-500/10"
          >
            Go to Dashboard
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </Link>
        </div>
      ) : (
        <div className="bg-slate-900/60 backdrop-blur-md border border-slate-800 rounded-2xl p-8 shadow-xl max-w-xl mx-auto text-center space-y-6">
          <p className="text-slate-300 text-sm">
            Ready to explore role access management? Log in to your existing account or register a new user profile immediately.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link
              href="/login"
              className="px-6 py-2.5 bg-purple-600 hover:bg-purple-500 text-white text-sm font-semibold rounded-lg shadow-md cursor-pointer transition-all hover:shadow-purple-500/15"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="px-6 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold rounded-lg border border-slate-700 cursor-pointer transition-all duration-200"
            >
              Register Account
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
