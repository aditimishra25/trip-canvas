"use client";

import {
  CalendarRange,
  MapPin,
  RefreshCw,
  Share2,
  Sparkles,
  Users,
} from "lucide-react";
import { motion } from "motion/react";
import { formatMoney, formatShareSummary } from "@/lib/format";
import type { TripStore } from "@/hooks/useTripStore";

type Props = Pick<
  TripStore,
  "trip" | "totals" | "resetToDemo" | "createNewTrip"
>;

export function TripHeader({
  trip,
  totals,
  resetToDemo,
  createNewTrip,
}: Props) {
  const progress = Math.min(
    100,
    totals.plannedLocal > 0
      ? (totals.spentLocal / totals.plannedLocal) * 100
      : 0,
  );

  async function handleShare() {
    const text = formatShareSummary(trip);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      /* clipboard may be blocked */
    }
    const wa = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(wa, "_blank", "noopener,noreferrer");
  }

  function handleReset() {
    const isDemo = trip.id === "demo-singapore-family";
    if (
      window.confirm(
        isDemo
          ? "Reset all changes and reload the Singapore demo trip?"
          : "Replace this trip with the Singapore demo?",
      )
    ) {
      resetToDemo();
    }
  }

  function handleNewTrip() {
    if (
      window.confirm(
        "Start a blank trip? Your current plan stays in the browser until you overwrite it.",
      )
    ) {
      createNewTrip();
    }
  }

  return (
    <header className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-teal-950 via-teal-900 to-cyan-900 px-6 py-8 text-white shadow-xl shadow-teal-950/30">
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        aria-hidden
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 20%, rgba(255,255,255,0.12), transparent 45%), radial-gradient(circle at 80% 0%, rgba(45,212,191,0.25), transparent 40%)",
        }}
      />
      <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-teal-200/90 text-sm font-medium tracking-wide uppercase">
            <Sparkles className="size-4" />
            Trip Canvas
          </div>
          <h1 className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
            {trip.name}
          </h1>
          <motion.div
            layout
            className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-teal-100/95"
          >
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-4 text-teal-300" />
              {trip.destination || "Set destination"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarRange className="size-4 text-teal-300" />
              {trip.startDate} → {trip.endDate}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Users className="size-4 text-teal-300" />
              {trip.travelerCount} travelers
            </span>
          </motion.div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-medium backdrop-blur transition hover:bg-white/20"
          >
            <Share2 className="size-4" />
            Share / Export
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 rounded-full border border-white/25 px-4 py-2 text-sm font-medium transition hover:bg-white/10"
          >
            <RefreshCw className="size-4" />
            Reset Demo
          </button>
          <button
            type="button"
            onClick={handleNewTrip}
            className="inline-flex items-center gap-2 rounded-full bg-teal-400 px-4 py-2 text-sm font-semibold text-teal-950 transition hover:bg-teal-300"
          >
            Create New Trip
          </button>
        </div>
      </div>

      <div className="relative mt-8 space-y-2">
        <div className="flex flex-wrap items-end justify-between gap-2 text-sm">
          <span className="text-teal-100/90">Budget track</span>
          <span className="font-medium tabular-nums">
            {formatMoney(totals.spentLocal, trip.currencyCode)}
            <span className="text-teal-200/80 font-normal">
              {" "}
              / {formatMoney(totals.plannedLocal, trip.currencyCode)}
            </span>
            <span className="mx-2 text-teal-300/60">·</span>
            {formatMoney(totals.spentHome, trip.homeCurrency)}
            <span className="text-teal-200/80 font-normal">
              {" "}
              / {formatMoney(totals.plannedHome, trip.homeCurrency)}
            </span>
          </span>
        </div>
        <div className="h-2.5 overflow-hidden rounded-full bg-black/25">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-teal-300 to-cyan-200"
            initial={false}
            animate={{ width: `${progress}%` }}
            transition={{ type: "spring", stiffness: 120, damping: 20 }}
          />
        </div>
      </div>
    </header>
  );
}