"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/", label: "Home", icon: "🏕️" },
  { href: "/explore", label: "Explore", icon: "🧭" },
  { href: "/log", label: "Log", icon: "📓" },
  { href: "/social", label: "Social", icon: "👋" },
  { href: "/profile", label: "Profile", icon: "🌟" },
];

// Screens that show no tab bar (signed-out and setup screens)
const HIDDEN_ON = ["/login", "/signup", "/onboarding"];

export default function TabBar() {
  const pathname = usePathname();
  if (HIDDEN_ON.some((p) => pathname.startsWith(p))) return null;

  return (
    <nav className="grid grid-cols-5 border-t border-line bg-paper px-2 pb-5 pt-2">
      {TABS.map((tab) => {
        const active = tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.href);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`flex flex-col items-center gap-0.5 rounded-xl py-1 text-[11px] font-bold transition-colors ${
              active ? "text-forest" : "text-stone hover:text-bark"
            }`}
          >
            <span className={`text-xl ${active ? "" : "opacity-60 grayscale"}`}>{tab.icon}</span>
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
