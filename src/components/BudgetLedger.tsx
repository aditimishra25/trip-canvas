"use client";

import { useMemo, useState } from "react";
import { Trash2, Wallet } from "lucide-react";
import { motion } from "motion/react";
import { EXPENSE_COLORS } from "@/lib/categories";
import { formatMoney } from "@/lib/format";
import type { TripStore } from "@/hooks/useTripStore";

type Props = Pick<
  TripStore,
  | "trip"
  | "totals"
  | "setExchangeRate"
  | "addExpense"
  | "deleteExpense"
  | "updateTripMeta"
>;

export function BudgetLedger({
  trip,
  totals,
  setExchangeRate,
  addExpense,
  deleteExpense,
  updateTripMeta,
}: Props) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Food");
  const [amount, setAmount] = useState("");
  const [dayNumber, setDayNumber] = useState(trip.days[0]?.dayNumber ?? 1);

  const byCategory = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of trip.expenses) {
      map.set(e.category, (map.get(e.category) ?? 0) + e.amountLocal);
    }
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }, [trip.expenses]);

  const maxCat = byCategory[0]?.[1] ?? 1;

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const n = Number(amount);
    if (!title.trim() || !n) return;
    addExpense({
      title: title.trim(),
      category,
      amountLocal: n,
      dayNumber,
    });
    setTitle("");
    setAmount("");
  }

  return (
    <section className="flex h-full flex-col gap-5">
      <div className="flex items-start gap-3">
        <div className="flex size-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-900">
          <Wallet className="size-6" />
        </div>
        <div className="flex-1">
          <h2 className="font-serif text-xl text-stone-900">Budget ledger</h2>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-stone-900">
            {formatMoney(totals.spentLocal, trip.currencyCode)}
            <span className="ml-2 text-base font-normal text-stone-500">
              ≈ {formatMoney(totals.spentHome, trip.homeCurrency)}
            </span>
          </p>
        </div>
      </div>

      <div className="grid gap-3 rounded-xl border border-stone-200 bg-stone-50/80 p-4 sm:grid-cols-2">
        <label className="text-xs font-medium text-stone-500">
          Planned budget ({trip.currencyCode})
          <input
            type="number"
            min={0}
            value={trip.plannedBudgetLocal}
            onChange={(e) =>
              updateTripMeta({
                plannedBudgetLocal: Number(e.target.value) || 0,
              })
            }
            className="mt-1 w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm tabular-nums"
          />
        </label>
        <label className="text-xs font-medium text-stone-500">
          1 {trip.currencyCode} → {trip.homeCurrency}
          <input
            type="number"
            min={0}
            step={0.01}
            value={trip.exchangeRate}
            onChange={(e) => setExchangeRate(Number(e.target.value) || 0)}
            className="mt-1 w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm tabular-nums"
          />
        </label>
      </div>

      <div className="space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400">
          By category
        </h3>
        {byCategory.length === 0 && (
          <p className="text-sm text-stone-500">No expenses logged yet.</p>
        )}
        {byCategory.map(([cat, sum], i) => (
          <div key={cat}>
            <div className="mb-1 flex justify-between text-sm">
              <span>{cat}</span>
              <span className="tabular-nums text-stone-600">
                {formatMoney(sum, trip.currencyCode)}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-stone-200">
              <motion.div
                className={`h-full rounded-full ${EXPENSE_COLORS[i % EXPENSE_COLORS.length]}`}
                initial={false}
                animate={{ width: `${(sum / maxCat) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      <form
        onSubmit={handleAdd}
        className="space-y-2 rounded-xl border border-stone-200 p-4"
      >
        <h3 className="text-sm font-semibold text-stone-800">Log expense</h3>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Description"
          className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm"
        />
        <div className="grid grid-cols-2 gap-2">
          <input
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Category"
            className="rounded-lg border border-stone-200 px-3 py-2 text-sm"
          />
          <select
            value={dayNumber}
            onChange={(e) => setDayNumber(Number(e.target.value))}
            className="rounded-lg border border-stone-200 px-3 py-2 text-sm"
          >
            {trip.days.map((d) => (
              <option key={d.dayNumber} value={d.dayNumber}>
                Day {d.dayNumber}
              </option>
            ))}
          </select>
        </div>
        <div className="flex gap-2">
          <input
            type="number"
            min={0}
            step={0.01}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder={`Amount (${trip.currencyCode})`}
            className="flex-1 rounded-lg border border-stone-200 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
          >
            Add
          </button>
        </div>
      </form>

      <ul className="flex-1 space-y-2 overflow-y-auto">
        {trip.expenses.map((exp) => (
          <li
            key={exp.id}
            className="flex items-center gap-3 rounded-xl border border-stone-100 bg-white px-3 py-2 shadow-sm"
          >
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-stone-800">
                {exp.title}
              </p>
              <p className="text-xs text-stone-500">
                {exp.category} · Day {exp.dayNumber}
              </p>
            </div>
            <div className="text-right text-sm tabular-nums">
              <p className="font-medium">
                {formatMoney(exp.amountLocal, trip.currencyCode)}
              </p>
              <p className="text-xs text-stone-500">
                {formatMoney(
                  exp.amountLocal * trip.exchangeRate,
                  trip.homeCurrency,
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={() => deleteExpense(exp.id)}
              className="rounded-lg p-2 text-stone-400 hover:bg-rose-50 hover:text-rose-600"
              aria-label="Delete expense"
            >
              <Trash2 className="size-4" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}