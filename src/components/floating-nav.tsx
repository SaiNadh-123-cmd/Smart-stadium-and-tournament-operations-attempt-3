"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  Trophy,
  MapPin,
  Shield,
  Users,
  Settings,
  Menu,
  X,
  Zap,
} from "lucide-react";
import { cn, formatTime } from "@/utils";
import { useScrollPosition } from "@/hooks/use-scroll-position";
import { useCurrentTime } from "@/hooks/use-current-time";

interface NavItem {
  readonly label: string;
  readonly href: string;
  readonly icon: typeof LayoutDashboard;
}

const NAV_ITEMS: readonly NavItem[] = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "Tournament", href: "/events", icon: Trophy },
  { label: "Logistics", href: "/zones", icon: MapPin },
  { label: "Security", href: "/security", icon: Shield },
  { label: "Staff", href: "/staff", icon: Users },
] as const;

export function FloatingNav(): JSX.Element {
  const [isOpen, setIsOpen] = useState(false);
  const { isScrolled } = useScrollPosition();
  const currentTime = useCurrentTime();
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent): void => {
      if (e.key === "Escape") {
        setIsOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      mobileMenuRef.current?.querySelector<HTMLElement>("a")?.focus();
    }
  }, [isOpen]);

  return (
    <header
      className={cn(
        "fixed top-4 left-1/2 -translate-x-1/2 z-50 transition-all duration-500",
        isScrolled ? "w-[calc(100%-2rem)] max-w-5xl" : "w-[calc(100%-2rem)] max-w-6xl"
      )}
    >
      <nav
        aria-label="Main navigation"
        className={cn(
          "glass-nav flex items-center justify-between transition-all duration-300",
          isScrolled && "bg-white/10 shadow-float"
        )}
      >
        <Link
          href="/"
          className="flex items-center gap-2.5 focus:outline-none focus:ring-2 focus:ring-stadium-cyan/50 rounded-xl p-1 -m-1"
          aria-label="StadiumOS Home"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-stadium-blue to-stadium-cyan" aria-hidden="true">
            <Zap className="h-5 w-5 text-white" />
          </div>
          <span className="text-lg font-bold tracking-tight text-gradient hidden sm:block">
            StadiumOS
          </span>
        </Link>

        <ul className="hidden md:flex items-center gap-1" role="list">
          {NAV_ITEMS.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className={cn(
                  "sidebar-item text-sm focus:outline-none focus:ring-2 focus:ring-stadium-cyan/50 rounded-xl",
                  item.href === "/" && "sidebar-item-active"
                )}
                aria-current={item.href === "/" ? "page" : undefined}
              >
                <item.icon className="h-4 w-4" aria-hidden="true" />
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="hidden md:flex items-center gap-4">
          <time
            className="text-xs text-white/50 font-mono tabular-nums"
            dateTime={currentTime.toISOString()}
            aria-label={`Current time: ${formatTime(currentTime)}`}
          >
            {formatTime(currentTime)}
          </time>
          <Link
            href="/settings"
            className="sidebar-item !px-3 !py-2 focus:outline-none focus:ring-2 focus:ring-stadium-cyan/50 rounded-xl"
            aria-label="Settings"
          >
            <Settings className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <button
          ref={menuButtonRef}
          onClick={() => setIsOpen(!isOpen)}
          className="md:hidden sidebar-item !px-3 !py-2 focus:outline-none focus:ring-2 focus:ring-stadium-cyan/50 rounded-xl"
          aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={isOpen}
          aria-controls="mobile-nav-menu"
        >
          {isOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
        </button>
      </nav>

      <div
        ref={mobileMenuRef}
        id="mobile-nav-menu"
        role="menu"
        aria-label="Mobile navigation"
        className={cn(
          "md:hidden glass-strong mt-2 rounded-2xl p-3 animate-slide-up",
          !isOpen && "hidden"
        )}
      >
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setIsOpen(false)}
            className={cn(
              "sidebar-item focus:outline-none focus:ring-2 focus:ring-stadium-cyan/50 rounded-xl",
              item.href === "/" && "sidebar-item-active"
            )}
            role="menuitem"
            aria-current={item.href === "/" ? "page" : undefined}
          >
            <item.icon className="h-4 w-4" aria-hidden="true" />
            {item.label}
          </Link>
        ))}
        <Link
          href="/settings"
          onClick={() => setIsOpen(false)}
          className="sidebar-item focus:outline-none focus:ring-2 focus:ring-stadium-cyan/50 rounded-xl"
          role="menuitem"
        >
          <Settings className="h-4 w-4" aria-hidden="true" />
          Settings
        </Link>
      </div>
    </header>
  );
}
