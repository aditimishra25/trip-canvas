export function formatMoney(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency,
      maximumFractionDigits: currency === "INR" ? 0 : 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}

export function formatShareSummary(trip: import("@/types/trip").Trip): string {
  const lines: string[] = [
    `✈️ ${trip.name}`,
    `📍 ${trip.destination}`,
    `📅 ${trip.startDate} → ${trip.endDate} · ${trip.travelerCount} travelers`,
    "",
  ];

  for (const day of trip.days) {
    lines.push(`— Day ${day.dayNumber}: ${day.title} (${day.date}) —`);
    for (const stop of day.stops) {
      lines.push(
        `  ${stop.time} · ${stop.title} [${stop.category}]${stop.location ? ` @ ${stop.location}` : ""}`,
      );
      if (stop.notes) lines.push(`     ${stop.notes}`);
    }
    lines.push("");
  }

  const packed = trip.packing.filter((p) => p.packed).length;
  lines.push(`🎒 Packing: ${packed}/${trip.packing.length} items packed`);

  const spent = trip.expenses.reduce((s, e) => s + e.amountLocal, 0);
  lines.push(
    `💰 Spent: ${formatMoney(spent, trip.currencyCode)} (~${formatMoney(spent * trip.exchangeRate, trip.homeCurrency)})`,
  );
  lines.push("");
  lines.push("Planned with Trip Canvas");

  return lines.join("\n");
}