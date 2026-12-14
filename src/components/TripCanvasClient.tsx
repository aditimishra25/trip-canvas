"use client";

import dynamic from "next/dynamic";

const TripCanvasApp = dynamic(
  () =>
    import("@/components/TripCanvasApp").then((m) => ({
      default: m.TripCanvasApp,
    })),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-[50vh] items-center justify-center bg-[#f6f3ee] text-sm text-stone-500">
        Loading your trip…
      </div>
    ),
  },
);

export function TripCanvasClient() {
  return <TripCanvasApp />;
}