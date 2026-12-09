"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/** Scrolls the phone screen back to the top whenever you go to a new page. */
export default function ScrollReset() {
  const pathname = usePathname();
  useEffect(() => {
    document.getElementById("phone-scroll")?.scrollTo({ top: 0 });
  }, [pathname]);
  return null;
}
