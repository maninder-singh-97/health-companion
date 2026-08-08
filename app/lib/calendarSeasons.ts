// Indian seasons, by month (1-12) — month/day only, year-independent
export const INDIA_SEASONS: Record<number, { label: string; color: string }> = {
  12: { label: "Winter", color: "#60a5fa" },
  1: { label: "Winter", color: "#60a5fa" },
  2: { label: "Winter", color: "#60a5fa" },
  3: { label: "Summer", color: "#fb923c" },
  4: { label: "Summer", color: "#fb923c" },
  5: { label: "Summer", color: "#fb923c" },
  6: { label: "Monsoon", color: "#22d3ee" },
  7: { label: "Monsoon", color: "#22d3ee" },
  8: { label: "Monsoon", color: "#22d3ee" },
  9: { label: "Monsoon", color: "#22d3ee" },
  10: { label: "Autumn", color: "#a78bfa" },
  11: { label: "Autumn", color: "#a78bfa" },
};

export const getSeason = (dateStr: string) => {
  const month = parseInt(dateStr.split('-')[1], 10);
  return INDIA_SEASONS[month] || null;
};

// Fixed-date holidays (month/day, year-independent).
// Festival holidays (Diwali, Holi, Eid, etc.) are lunar/lunisolar and shift
// every year, so they're intentionally left out rather than hardcoded wrong.
export const INDIA_NATIONAL_HOLIDAYS: { month: number; day: number; label: string }[] = [
  { month: 1, day: 1, label: "New Year's Day" },
  { month: 1, day: 26, label: "Republic Day" },
  { month: 8, day: 15, label: "Independence Day" },
  { month: 10, day: 2, label: "Gandhi Jayanti" },
  { month: 12, day: 25, label: "Christmas" },
];

export const getHoliday = (dateStr: string) => {
  const [, m, d] = dateStr.split('-').map(Number);
  return INDIA_NATIONAL_HOLIDAYS.find((h) => h.month === m && h.day === d) || null;
};
