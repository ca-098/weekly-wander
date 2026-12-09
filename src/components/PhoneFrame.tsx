import { Suspense } from "react";
import TabBar from "@/components/TabBar";
import Footer from "@/components/Footer";
import ScrollReset from "@/components/ScrollReset";

/**
 * Weekly Wander is shown on a laptop, styled as a phone app.
 * This frame centers a phone-sized screen on the page.
 */
export default function PhoneFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center gap-16 p-6">
      {/* Side caption, visible on wide laptop screens */}
      <aside className="hidden max-w-xs lg:block">
        <p className="font-display text-5xl font-semibold leading-tight text-forest-dark">
          Weekly
          <br />
          Wander
        </p>
        <p className="mt-4 text-lg text-bark">
          One new adventure every week. Pick a size that fits your schedule: Simple, Medium or Large.
        </p>
        <div className="mt-6 flex gap-2 text-sm font-semibold">
          <span className="rounded-full bg-size-simple px-3 py-1 text-white">Simple</span>
          <span className="rounded-full bg-size-medium px-3 py-1 text-white">Medium</span>
          <span className="rounded-full bg-size-large px-3 py-1 text-white">Large</span>
        </div>
      </aside>

      {/* The phone */}
      <div className="relative h-[812px] max-h-[calc(100vh-3rem)] w-[390px] shrink-0 overflow-clip rounded-[48px] border-[10px] border-forest-dark bg-cream shadow-2xl">
        {/* notch */}
        <div className="absolute left-1/2 top-0 z-20 h-6 w-32 -translate-x-1/2 rounded-b-2xl bg-forest-dark" />

        <div className="flex h-full flex-col">
          <div id="phone-scroll" className="phone-scroll flex flex-1 flex-col overflow-y-auto pt-8">
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
          <Suspense fallback={null}>
            <TabBar />
            <ScrollReset />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
