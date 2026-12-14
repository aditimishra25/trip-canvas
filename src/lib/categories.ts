import {
  BedDouble,
  Bus,
  Camera,
  Compass,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";
import type { StopCategory } from "@/types/trip";

export const STOP_CATEGORY_META: Record<
  StopCategory,
  { label: string; icon: LucideIcon; bar: string; chip: string }
> = {
  sightseeing: {
    label: "Sightseeing",
    icon: Camera,
    bar: "bg-sky-500",
    chip: "bg-sky-500/15 text-sky-800 ring-sky-500/30",
  },
  food: {
    label: "Food",
    icon: UtensilsCrossed,
    bar: "bg-amber-500",
    chip: "bg-amber-500/15 text-amber-900 ring-amber-500/30",
  },
  transit: {
    label: "Transit",
    icon: Bus,
    bar: "bg-slate-400",
    chip: "bg-slate-500/15 text-slate-800 ring-slate-500/30",
  },
  stay: {
    label: "Stay",
    icon: BedDouble,
    bar: "bg-violet-500",
    chip: "bg-violet-500/15 text-violet-900 ring-violet-500/30",
  },
  activity: {
    label: "Activity",
    icon: Compass,
    bar: "bg-emerald-500",
    chip: "bg-emerald-500/15 text-emerald-900 ring-emerald-500/30",
  },
};

export const EXPENSE_COLORS = [
  "bg-rose-500",
  "bg-amber-500",
  "bg-sky-500",
  "bg-emerald-500",
  "bg-violet-500",
  "bg-orange-500",
];