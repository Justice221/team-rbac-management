import type { Metadata } from "next";
import "./globals.css";
import AuthProvider from "./provider/AuthProvider";

export const metadata: Metadata = {
  title: "Team Access Management",
  description: "Role Based authentication and access control dashboard",
  keywords: ["team", "access control"]
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
    >
      <body className="min-h-screen bg-slate-950 text-slate">
        <AuthProvider>
        {children}
        </AuthProvider>
      </body>
    </html>
  );
}
