import type { Metadata } from "next";
import { FloatingNav } from "@/components/floating-nav";
import { BackgroundLayer } from "@/components/background-layer";
import { DashboardProvider } from "@/context/dashboard-context";
import { AuthProvider } from "@/context/auth-context";
import { ErrorBoundary } from "@/components/error-boundary";
import "./globals.css";

export const metadata: Metadata = {
  title: "StadiumOS | Smart Stadium & Tournament Operations",
  description: "Real-time stadium operations dashboard with crowd monitoring, security alerts, and staff management.",
};

export default function RootLayout({
  children,
}: {
  readonly children: React.ReactNode;
}): JSX.Element {
  return (
    <html lang="en">
      <body>
        <ErrorBoundary>
          <a href="#main-content" className="skip-link">
            Skip to main content
          </a>
          <BackgroundLayer />
          <AuthProvider>
            <DashboardProvider>
              <FloatingNav />
              <main className="relative z-10 min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto" id="main-content">
                {children}
              </main>
            </DashboardProvider>
          </AuthProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}
