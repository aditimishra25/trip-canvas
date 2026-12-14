"use client";

import { useEffect, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  MapPin,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { STOP_CATEGORY_META } from "@/lib/categories";
import { formatMoney } from "@/lib/format";
import type { TripStore } from "@/hooks/useTripStore";
import type { NewStopInput, StopCategory } from "@/types/trip";

type Props = Pick<
  TripStore,
  | "trip"
  | "addDay"
  | "addStop"
  | "deleteStop"
  | "moveStop"
  | "moveStopToDay"
>;

const CATEGORIES: StopCategory[] = [
  "sightseeing",
  "food",
  "transit",
  "stay",
  "activity",
];

const emptyStop = (): NewStopInput => ({
  time: "10:00",
  title: "",
  category: "sightseeing",
  location: "",
  notes: "",
  estimatedCost: 0,
  mapQuery: "",
});

export function ItineraryBoard({
  trip,
  addDay,
  addStop,
  deleteStop,
  moveStop,
  moveStopToDay,
}: Props) {
  const [activeDay, setActiveDay] = useState(trip.days[0]?.dayNumber ?? 1);
  const [addOpen, setAddOpen] = useState(false);
  const [draft, setDraft] = useState<NewStopInput>(emptyStop);

  useEffect(() => {
    if (!trip.days.some((d) => d.dayNumber === activeDay)) {
      setActiveDay(trip.days[0]?.dayNumber ?? 1);
    }
  }, [trip.days, activeDay]);

  const day = trip.days.find((d) => d.dayNumber === activeDay) ?? trip.days[0];

  function submitStop(e: React.FormEvent) {
    e.preventDefault();
    if (!day || !draft.title.trim()) return;
    addStop(day.dayNumber, {
      ...draft,
      title: draft.title.trim(),
      mapQuery: draft.mapQuery.trim() || draft.location.trim() || draft.title,
    });
    setDraft(emptyStop());
    setAddOpen(false);
  }

  return (
    <section className="flex h-full flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <LayoutGroup id="day-tabs">
          {trip.days.map((d) => (
            <motion.button
              layout
              key={d.dayNumber}
              type="button"
              onClick={() => setActiveDay(d.dayNumber)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                activeDay === d.dayNumber
                  ? "bg-teal-900 text-white shadow-md"
                  : "bg-stone-100 text-stone-700 hover:bg-stone-200"
              }`}
            >
              Day {d.dayNumber}
            </motion.button>
          ))}
        </LayoutGroup>
        <button
          type="button"
          onClick={addDay}
          className="inline-flex items-center gap-1 rounded-full border border-dashed border-stone-300 px-3 py-2 text-sm text-stone-600 transition hover:border-teal-500 hover:text-teal-800"
        >
          <Plus className="size-4" />
          Add Day
        </button>
      </div>

      {day && (
        <motion.div
          key={day.dayNumber}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-1"
        >
          <h2 className="font-serif text-xl text-stone-900">{day.title}</h2>
          <p className="text-sm text-stone-500">{day.date}</p>
        </motion.div>
      )}

      <div className="relative flex-1">
        <ul className="space-y-0 border-l-2 border-stone-200 pl-6">
          <AnimatePresence mode="popLayout">
            {day?.stops.map((stop, index) => {
              const meta = STOP_CATEGORY_META[stop.category];
              const Icon = meta.icon;
              const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(stop.mapQuery)}`;
              return (
                <motion.li
                  key={stop.id}
                  layout
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  className="relative pb-6"
                >
                  <span
                    className={`absolute -left-[1.6rem] top-3 flex size-8 items-center justify-center rounded-full ring-4 ring-white ${meta.bar} text-white shadow`}
                  >
                    <Icon className="size-4" />
                  </span>
                  <article className="rounded-xl border border-stone-200/80 bg-white p-4 shadow-sm">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-stone-400">
                          {stop.time}
                        </p>
                        <h3 className="font-medium text-stone-900">
                          {stop.title}
                        </h3>
                        <span
                          className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${meta.chip}`}
                        >
                          {meta.label}
                        </span>
                      </div>
                      <motion.div
                        layout
                        className="flex items-center gap-1"
                      >
                        <button
                          type="button"
                          title="Move up"
                          disabled={index === 0}
                          onClick={() =>
                            moveStop(day.dayNumber, stop.id, "up")
                          }
                          className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 disabled:opacity-30"
                        >
                          <ChevronUp className="size-4" />
                        </button>
                        <button
                          type="button"
                          title="Move down"
                          disabled={index === day.stops.length - 1}
                          onClick={() =>
                            moveStop(day.dayNumber, stop.id, "down")
                          }
                          className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 disabled:opacity-30"
                        >
                          <ChevronDown className="size-4" />
                        </button>
                        <button
                          type="button"
                          title="Delete"
                          onClick={() =>
                            deleteStop(day.dayNumber, stop.id)
                          }
                          className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </motion.div>
                    </div>
                    {stop.location && (
                      <p className="mt-2 flex items-center gap-1 text-sm text-stone-600">
                        <MapPin className="size-3.5 shrink-0" />
                        {stop.location}
                      </p>
                    )}
                    {stop.notes && (
                      <p className="mt-2 text-sm leading-relaxed text-stone-500">
                        {stop.notes}
                      </p>
                    )}
                    <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
                      {stop.estimatedCost > 0 && (
                        <span className="tabular-nums text-stone-700">
                          Est.{" "}
                          {formatMoney(stop.estimatedCost, trip.currencyCode)}
                        </span>
                      )}
                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-teal-700 hover:text-teal-900"
                      >
                        Open in Maps
                        <ExternalLink className="size-3.5" />
                      </a>
                      {trip.days.length > 1 && (
                        <label className="ml-auto flex items-center gap-2 text-stone-500">
                          Move to
                          <select
                            className="rounded-lg border border-stone-200 bg-stone-50 px-2 py-1 text-stone-800"
                            value={day.dayNumber}
                            onChange={(e) =>
                              moveStopToDay(
                                day.dayNumber,
                                stop.id,
                                Number(e.target.value),
                              )
                            }
                          >
                            {trip.days.map((d) => (
                              <option key={d.dayNumber} value={d.dayNumber}>
                                Day {d.dayNumber}
                              </option>
                            ))}
                          </select>
                        </label>
                      )}
                    </div>
                  </article>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
        {day && day.stops.length === 0 && (
          <p className="py-8 text-center text-sm text-stone-500">
            No stops yet — add your first highlight below.
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={() => setAddOpen(true)}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-teal-200 bg-teal-50 py-3 text-sm font-semibold text-teal-900 transition hover:bg-teal-100"
      >
        <Plus className="size-4" />
        Add Stop
      </button>

      <AnimatePresence>
        {addOpen && day && (
          <>
            <motion.button
              type="button"
              aria-label="Close"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-stone-900/40 backdrop-blur-sm"
              onClick={() => setAddOpen(false)}
            />
            <motion.div
              role="dialog"
              aria-modal
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 24 }}
              className="fixed inset-x-4 bottom-4 z-50 max-h-[85vh] overflow-y-auto rounded-2xl border border-stone-200 bg-white p-5 shadow-2xl sm:inset-x-auto sm:left-1/2 sm:w-full sm:max-w-lg sm:-translate-x-1/2"
            >
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-serif text-lg">Add stop · Day {day.dayNumber}</h3>
                <button
                  type="button"
                  onClick={() => setAddOpen(false)}
                  className="rounded-lg p-2 hover:bg-stone-100"
                >
                  <X className="size-5" />
                </button>
              </div>
              <form onSubmit={submitStop} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <label className="text-xs font-medium text-stone-500">
                    Time
                    <input
                      type="time"
                      value={draft.time}
                      onChange={(e) =>
                        setDraft((d) => ({ ...d, time: e.target.value }))
                      }
                      className="mt-1 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm"
                    />
                  </label>
                  <label className="text-xs font-medium text-stone-500">
                    Category
                    <select
                      value={draft.category}
                      onChange={(e) =>
                        setDraft((d) => ({
                          ...d,
                          category: e.target.value as StopCategory,
                        }))
                      }
                      className="mt-1 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {STOP_CATEGORY_META[c].label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <label className="block text-xs font-medium text-stone-500">
                  Title
                  <input
                    required
                    value={draft.title}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, title: e.target.value }))
                    }
                    className="mt-1 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm"
                    placeholder="e.g. Gardens by the Bay"
                  />
                </label>
                <label className="block text-xs font-medium text-stone-500">
                  Location
                  <input
                    value={draft.location}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, location: e.target.value }))
                    }
                    className="mt-1 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm"
                  />
                </label>
                <label className="block text-xs font-medium text-stone-500">
                  Map search query
                  <input
                    value={draft.mapQuery}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, mapQuery: e.target.value }))
                    }
                    className="mt-1 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm"
                    placeholder="Defaults to location or title"
                  />
                </label>
                <label className="block text-xs font-medium text-stone-500">
                  Notes
                  <textarea
                    rows={2}
                    value={draft.notes}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, notes: e.target.value }))
                    }
                    className="mt-1 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm"
                  />
                </label>
                <label className="block text-xs font-medium text-stone-500">
                  Est. cost ({trip.currencyCode})
                  <input
                    type="number"
                    min={0}
                    step={0.01}
                    value={draft.estimatedCost || ""}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        estimatedCost: Number(e.target.value) || 0,
                      }))
                    }
                    className="mt-1 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm"
                  />
                </label>
                <button
                  type="submit"
                  className="w-full rounded-xl bg-teal-900 py-3 text-sm font-semibold text-white hover:bg-teal-800"
                >
                  Save stop
                </button>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </section>
  );
}