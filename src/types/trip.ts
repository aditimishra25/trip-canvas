export type StopCategory =
  | "sightseeing"
  | "food"
  | "transit"
  | "stay"
  | "activity";

export type PackingCategory = "Documents" | "Outfits" | "Tech" | "Essentials";

export interface ItineraryStop {
  id: string;
  time: string;
  title: string;
  category: StopCategory;
  location: string;
  notes: string;
  estimatedCost: number;
  mapQuery: string;
}

export interface TripDay {
  dayNumber: number;
  title: string;
  date: string;
  stops: ItineraryStop[];
}

export interface PackingItem {
  id: string;
  label: string;
  category: PackingCategory;
  packed: boolean;
}

export interface ExpenseItem {
  id: string;
  title: string;
  category: string;
  amountLocal: number;
  dayNumber: number;
}

export interface Trip {
  id: string;
  name: string;
  destination: string;
  startDate: string;
  endDate: string;
  travelerCount: number;
  plannedBudgetLocal: number;
  currencyCode: string;
  homeCurrency: string;
  exchangeRate: number;
  days: TripDay[];
  packing: PackingItem[];
  expenses: ExpenseItem[];
}

export type NewStopInput = Omit<ItineraryStop, "id">;