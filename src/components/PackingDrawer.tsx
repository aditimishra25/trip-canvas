"use client";

import { useMemo, useState } from "react";
import { Check, Luggage } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { TripStore } from "@/hooks/useTripStore";
import type { PackingCategory } from "@/types/trip";

type Props = Pick<
  TripStore,
  "trip" | "totals" | "togglePacking" | "addPackingItem"
>;

const PACKING_CATEGORIES: PackingCategory[] = [
  "Documents",
  "Outfits",
  "Tech",
  "Essentials",
];

export function PackingDrawer({
  trip,
  totals,
  togglePacking,
  addPackingItem,
}: Props) {
  const [filter, setFilter] = useState<"all" | "unpacked">("all");
  const [label, setLabel] = useState("");
  const [category, setCategory] = useState<PackingCategory>("Essentials");

  const progress =
    totals.packingTotal > 0
      ? (totals.packedCount / totals.packingTotal) * 100
      : 0;

  const grouped = useMemo(() => {
    const map = new Map<PackingCategory, typeof trip.packing>();
    for (const cat of PACKING_CATEGORIES) map.set(cat, []);
    for (const item of trip.packing) {
      const list = map.get(item.category) ?? [];
      list.push(item);
      map.set(item.category, list);
    }
    return map;
  }, [trip.packing]);

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    addPackingItem(label, category);
    setLabel("");
  }

  return (
    <section className="flex h-full flex-col gap-5">
      <div className="flex items-center gap-3">
        <motion.div
          className="relative flex size-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-900"
          whileTap={{ scale: 0.95 }}
        >
          <Luggage className="size-6" />
          <svg className="absolute inset-0 -rotate-90" viewBox="0 0 48 48">
            <circle
              cx="24"
              cy="24"
              r="20"
              fill="none"
              stroke="currentColor"
              strokeOpacity={0.15}
              strokeWidth="4"
            />
            <motion.circle
              cx="24"
              cy="24"
              r="20"
              fill="none"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={125.6}
              initial={false}
              animate={{ strokeDashoffset: 125.6 - (progress / 100) * 125.6 }}
            />
          </svg>
        </motion.div>
        <div className="flex-1">
          <h2 className="font-serif text-xl text-stone-900">Packing list</h2>
          <p className="text-sm text-stone-500">
            {totals.packedCount} of {totals.packingTotal} packed
          </p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-stone-200">
            <motion.div
              className="h-full rounded-full bg-amber-500"
              animate={{ width: `${progress}%` }}
              transition={{ type: "spring", stiffness: 100, damping: 18 }}
            />
          </div>
        </div>
      </div>

      <div className="flex gap-2">
        {(["all", "unpacked"] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold uppercase tracking-wide ${
              filter === f
                ? "bg-stone-900 text-white"
                : "bg-stone-100 text-stone-600"
            }`}
          >
            {f === "all" ? "All items" : "Unpacked"}
          </button>
        ))}
      </div>

      <motion.div layout className="flex-1 space-y-6 overflow-y-auto pr-1">
        {PACKING_CATEGORIES.map((cat) => {
          const items = (grouped.get(cat) ?? []).filter(
            (i) => filter === "all" || !i.packed,
          );
          if (items.length === 0) return null;
          return (
            <div key={cat}>
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-stone-400">
                {cat}
              </h3>
              <ul className="space-y-2">
                <AnimatePresence mode="popLayout">
                  {items.map((item) => (
                    <motion.li
                      key={item.id}
                      layout
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, x: -8 }}
                    >
                      <button
                        type="button"
                        onClick={() => togglePacking(item.id)}
                        className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition ${
                          item.packed
                            ? "border-emerald-200 bg-emerald-50/80"
                            : "border-stone-200 bg-white hover:border-stone-300"
                        }`}
                      >
                        <motion.span
                          layout
                          className={`flex size-6 shrink-0 items-center justify-center rounded-md border-2 ${
                            item.packed
                              ? "border-emerald-600 bg-emerald-600 text-white"
                              : "border-stone-300 bg-white"
                          }`}
                          whileTap={{ scale: 0.85 }}
                        >
                          <AnimatePresence>
                            {item.packed && (
                              <motion.span
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                exit={{ scale: 0 }}
                              >
                                <Check className="size-4" strokeWidth={3} />
                              </motion.span>
                            )}
                          </AnimatePresence>
                        </motion.span>
                        <span
                          className={`text-sm ${
                            item.packed
                              ? "text-stone-500 line-through"
                              : "text-stone-800"
                          }`}
                        >
                          {item.label}
                        </span>
                      </button>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            </div>
          );
        })}
      </motion.div>

      <form
        onSubmit={handleAdd}
        className="flex flex-col gap-2 border-t border-stone-200 pt-4 sm:flex-row"
      >
        <input
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="Quick add item…"
          className="flex-1 rounded-xl border border-stone-200 px-3 py-2 text-sm"
        />
        <select
          value={category}
          onChange={(e) =>
            setCategory(e.target.value as PackingCategory)
          }
          className="rounded-xl border border-stone-200 px-3 py-2 text-sm"
        >
          {PACKING_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="rounded-xl bg-stone-900 px-4 py-2 text-sm font-semibold text-white"
        >
          Add
        </button>
      </form>
    </section>
  );
}