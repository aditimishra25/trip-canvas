"use client";

import { useState } from "react";
import { CalendarDays, Luggage, Wallet } from "lucide-react";
import { motion } from "motion/react";
import { useTripStore } from "@/hooks/useTripStore";
import { TripHeader } from "@/components/TripHeader";
import { ItineraryBoard } from "@/components/ItineraryBoard";
import { PackingDrawer } from "@/components/PackingDrawer";
import { BudgetLedger } from "@/components/BudgetLedger";

type Panel = "itinerary" | "packing" | "budget";

const TABS: { id: Panel; label: string; icon: typeof CalendarDays }[] = [
  { id: "itinerary", label: "Itinerary", icon: CalendarDays },
  { id: "packing", label: "Packing", icon: Luggage },
  { id: "budget", label: "Budget", icon: Wallet },
];

function LoadingShell() {
  return (
    <div className="mx-auto max-w-7xl animate-pulse space-y-6 px-4 py-8">
      <div className="h-48 rounded-2xl bg-stone-200" />
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="h-96 rounded-2xl bg-stone-200 lg:col-span-2" />
        <div className="h-96 rounded-2xl bg-stone-200" />
      </div>
    </div>
  );
}

export function TripCanvasApp() {
  const store = useTripStore();
  const [panel, setPanel] = useState<Panel>("itinerary");

  if (!store.hydrated) {
    return <LoadingShell />;
  }

  const { trip } = store;

  return (
    <div className="min-h-full bg-[#f6f3ee] pb-24 lg:pb-10">
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        <TripHeader
          trip={trip}
          totals={store.totals}
          resetToDemo={store.resetToDemo}
          createNewTrip={store.createNewTrip}
        />

        {/* Mobile tab bar */}
        <nav className="flex gap-1 rounded-xl border border-stone-200/80 bg-white p-1 shadow-sm lg:hidden">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setPanel(id)}
              className={`flex flex-1 flex-col items-center gap-0.5 rounded-lg py-2 text-xs font-semibold transition ${
                panel === id
                  ? "bg-teal-900 text-white"
                  : "text-stone-600 hover:bg-stone-50"
              }`}
            >
              <Icon className="size-5" />
              {label}
            </button>
          ))}
        </nav>

        {/* Desktop: itinerary + side stack */}
        <div className="hidden gap-6 lg:grid lg:grid-cols-12">
          <motion.div
            layout
            className="rounded-2xl border border-stone-200/80 bg-white p-6 shadow-sm lg:col-span-7"
          >
            <ItineraryBoard
              trip={trip}
              addDay={store.addDay}
              addStop={store.addStop}
              deleteStop={store.deleteStop}
              moveStop={store.moveStop}
              moveStopToDay={store.moveStopToDay}
            />
          </motion.div>
          <div className="flex flex-col gap-6 lg:col-span-5">
            <div className="min-h-[320px] flex-1 rounded-2xl border border-stone-200/80 bg-white p-6 shadow-sm">
              <PackingDrawer
                trip={trip}
                totals={store.totals}
                togglePacking={store.togglePacking}
                addPackingItem={store.addPackingItem}
              />
            </div>
            <div className="min-h-[320px] flex-1 rounded-2xl border border-stone-200/80 bg-white p-6 shadow-sm">
              <BudgetLedger
                trip={trip}
                totals={store.totals}
                setExchangeRate={store.setExchangeRate}
                addExpense={store.addExpense}
                deleteExpense={store.deleteExpense}
                updateTripMeta={store.updateTripMeta}
              />
            </div>
          </div>
        </div>

        {/* Mobile panels */}
        <motion.div
          layout
          className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-sm lg:hidden"
        >
          {panel === "itinerary" && (
            <ItineraryBoard
              trip={trip}
              addDay={store.addDay}
              addStop={store.addStop}
              deleteStop={store.deleteStop}
              moveStop={store.moveStop}
              moveStopToDay={store.moveStopToDay}
            />
          )}
          {panel === "packing" && (
            <PackingDrawer
              trip={trip}
              totals={store.totals}
              togglePacking={store.togglePacking}
              addPackingItem={store.addPackingItem}
            />
          )}
          {panel === "budget" && (
            <BudgetLedger
              trip={trip}
              totals={store.totals}
              setExchangeRate={store.setExchangeRate}
              addExpense={store.addExpense}
              deleteExpense={store.deleteExpense}
              updateTripMeta={store.updateTripMeta}
            />
          )}
        </motion.div>
      </div>
    </div>
  );
}