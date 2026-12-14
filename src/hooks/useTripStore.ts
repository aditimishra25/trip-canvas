"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { DEMO_TRIP, createEmptyTrip } from "@/data/demoTrip";
import { createId } from "@/lib/id";
import type {
  ExpenseItem,
  NewStopInput,
  PackingCategory,
  PackingItem,
  Trip,
} from "@/types/trip";

const STORAGE_KEY = "trip-canvas:v1";

function readStoredTrip(): Trip | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Trip;
  } catch {
    return null;
  }
}

export function useTripStore() {
  const [hydrated, setHydrated] = useState(false);
  const [trip, setTrip] = useState<Trip>(DEMO_TRIP);

  useEffect(() => {
    const stored = readStoredTrip();
    if (stored) setTrip(stored);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trip));
  }, [trip, hydrated]);

  const resetToDemo = useCallback(() => {
    setTrip(structuredClone(DEMO_TRIP));
  }, []);

  const createNewTrip = useCallback(() => {
    setTrip(createEmptyTrip());
  }, []);

  const updateTripMeta = useCallback((patch: Partial<Trip>) => {
    setTrip((t) => ({ ...t, ...patch }));
  }, []);

  const setExchangeRate = useCallback((exchangeRate: number) => {
    setTrip((t) => ({ ...t, exchangeRate: Math.max(0, exchangeRate) }));
  }, []);

  const addDay = useCallback(() => {
    setTrip((t) => {
      const n = t.days.length + 1;
      const lastDate = t.days.at(-1)?.date ?? t.startDate;
      return {
        ...t,
        days: [
          ...t.days,
          {
            dayNumber: n,
            title: `Day ${n}`,
            date: lastDate,
            stops: [],
          },
        ],
      };
    });
  }, []);

  const addStop = useCallback((dayNumber: number, stop: NewStopInput) => {
    setTrip((t) => ({
      ...t,
      days: t.days.map((d) =>
        d.dayNumber === dayNumber
          ? { ...d, stops: [...d.stops, { ...stop, id: createId() }] }
          : d,
      ),
    }));
  }, []);

  const deleteStop = useCallback((dayNumber: number, stopId: string) => {
    setTrip((t) => ({
      ...t,
      days: t.days.map((d) =>
        d.dayNumber === dayNumber
          ? { ...d, stops: d.stops.filter((s) => s.id !== stopId) }
          : d,
      ),
    }));
  }, []);

  const moveStop = useCallback(
    (dayNumber: number, stopId: string, direction: "up" | "down") => {
      setTrip((t) => ({
        ...t,
        days: t.days.map((d) => {
          if (d.dayNumber !== dayNumber) return d;
          const idx = d.stops.findIndex((s) => s.id === stopId);
          if (idx < 0) return d;
          const target = direction === "up" ? idx - 1 : idx + 1;
          if (target < 0 || target >= d.stops.length) return d;
          const stops = [...d.stops];
          [stops[idx], stops[target]] = [stops[target], stops[idx]];
          return { ...d, stops };
        }),
      }));
    },
    [],
  );

  const moveStopToDay = useCallback(
    (fromDay: number, stopId: string, toDay: number) => {
      if (fromDay === toDay) return;
      setTrip((t) => {
        let moved: (typeof t.days)[0]["stops"][0] | null = null;
        const days = t.days.map((d) => {
          if (d.dayNumber !== fromDay) return d;
          const stop = d.stops.find((s) => s.id === stopId);
          if (!stop) return d;
          moved = stop;
          return { ...d, stops: d.stops.filter((s) => s.id !== stopId) };
        });
        if (!moved) return t;
        return {
          ...t,
          days: days.map((d) =>
            d.dayNumber === toDay
              ? { ...d, stops: [...d.stops, moved!] }
              : d,
          ),
        };
      });
    },
    [],
  );

  const togglePacking = useCallback((id: string) => {
    setTrip((t) => ({
      ...t,
      packing: t.packing.map((p) =>
        p.id === id ? { ...p, packed: !p.packed } : p,
      ),
    }));
  }, []);

  const addPackingItem = useCallback(
    (label: string, category: PackingCategory) => {
      const trimmed = label.trim();
      if (!trimmed) return;
      setTrip((t) => ({
        ...t,
        packing: [
          ...t.packing,
          { id: createId(), label: trimmed, category, packed: false },
        ],
      }));
    },
    [],
  );

  const addExpense = useCallback(
    (expense: Omit<ExpenseItem, "id">) => {
      setTrip((t) => ({
        ...t,
        expenses: [...t.expenses, { ...expense, id: createId() }],
      }));
    },
    [],
  );

  const deleteExpense = useCallback((id: string) => {
    setTrip((t) => ({
      ...t,
      expenses: t.expenses.filter((e) => e.id !== id),
    }));
  }, []);

  const totals = useMemo(() => {
    const spentLocal = trip.expenses.reduce((s, e) => s + e.amountLocal, 0);
    const estimatedFromStops = trip.days.reduce(
      (sum, d) => sum + d.stops.reduce((s, st) => s + st.estimatedCost, 0),
      0,
    );
    const packedCount = trip.packing.filter((p) => p.packed).length;
    return {
      spentLocal,
      spentHome: spentLocal * trip.exchangeRate,
      plannedLocal: trip.plannedBudgetLocal,
      plannedHome: trip.plannedBudgetLocal * trip.exchangeRate,
      estimatedFromStops,
      packedCount,
      packingTotal: trip.packing.length,
    };
  }, [trip]);

  return {
    trip,
    hydrated,
    totals,
    resetToDemo,
    createNewTrip,
    updateTripMeta,
    setExchangeRate,
    addDay,
    addStop,
    deleteStop,
    moveStop,
    moveStopToDay,
    togglePacking,
    addPackingItem,
    addExpense,
    deleteExpense,
  };
}

export type TripStore = ReturnType<typeof useTripStore>;