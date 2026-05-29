"use client";

import { useAuth } from "@/app/provider/AuthProvider";
import Link from "next/link";
import { usePathname } from "next/navigation";

const Header = () => {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  
  const navigation = [
    {
      name: "Home",
      href: "/",
      show: true,
    },
    {
      name: "Dashboard",
      href: "/dashboard",
      show: !!user,
    },
  ].filter((item) => item.show);

  const getNavItemClass = (href: string) => {
    let isActive = false;
    if (href === "/") {
      isActive = pathname === "/";
    } else if (href === "/dashboard") {
      isActive = pathname.startsWith(href);
    }
    return `px-3 py-2 rounded text-sm font-semibold transition-all duration-200 ${isActive ? "bg-purple-600/20 text-purple-400 border border-purple-500/20" : "text-slate-300 hover:bg-slate-800 hover:text-white"}`;
  };

  return (
    <header className="bg-slate-900/60 backdrop-blur-md border-b border-slate-800 sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="font-bold text-lg text-white hover:text-purple-400 transition-colors flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse" />
            Team Access Management
          </Link>

          <nav className="flex items-center space-x-2">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className={getNavItemClass(item.href)}
              >
                {item.name}
              </Link>
            ))}
          </nav>

          <div className="flex items-center space-x-4">
            {user ? (
              <div className="flex items-center gap-3">
                <div className="flex flex-col text-right hidden sm:flex">
                  <span className="text-xs font-semibold text-slate-200">{user.name}</span>
                  <span className="text-[9px] font-bold text-purple-400 uppercase tracking-widest">{user.role}</span>
                </div>
                <button
                  onClick={logout}
                  className="px-3.5 py-1.5 bg-red-950/40 hover:bg-red-900/30 text-red-400 text-xs font-bold rounded-lg border border-red-500/20 cursor-pointer transition-all hover:border-red-500/40"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="px-3.5 py-1.5 bg-purple-600/10 hover:bg-purple-600 text-purple-400 hover:text-white text-xs font-bold rounded-lg border border-purple-500/20 cursor-pointer transition-all duration-200"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-lg border border-slate-700 cursor-pointer transition-all duration-200"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
