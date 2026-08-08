"use client";

import { getSeason, getHoliday } from "../lib/calendarSeasons";

interface CalendarViewProps {
  selectedDate: string;
  setSelectedDate: (v: string) => void;
  datesWithEntries: Set<string>;
  year: number;
  month: number;
  calendarDays: (number | null)[];
}

export default function CalendarView({
  selectedDate,
  setSelectedDate,
  datesWithEntries,
  year,
  month,
  calendarDays,
}: CalendarViewProps) {
  const currentMonthSeason = getSeason(`${year}-${String(month).padStart(2, '0')}-01`);

  return (
    <div className="flex-1 bg-slate-800 rounded-2xl p-8">
      {/* Month/Year Header */}
      <div className="flex justify-between items-center mb-6">
        <button
          onClick={() => {
            const [y, m] = selectedDate.split('-');
            const prevMonth = parseInt(m) === 1 ? 12 : parseInt(m) - 1;
            const prevYear = parseInt(m) === 1 ? parseInt(y) - 1 : parseInt(y);
            setSelectedDate(`${prevYear}-${String(prevMonth).padStart(2, '0')}-01`);
          }}
          className="text-slate-400 hover:text-white text-2xl font-bold"
        >
          ←
        </button>
        <div className="flex items-center gap-3">
          <h2 className="text-white text-2xl font-bold">
            {new Date(year, month - 1).toLocaleDateString('en-US', {
              month: 'long',
              year: 'numeric',
            })}
          </h2>
          {currentMonthSeason && (
            <span
              className="px-2.5 py-1 rounded-full text-xs font-semibold"
              style={{ backgroundColor: `${currentMonthSeason.color}33`, color: currentMonthSeason.color }}
            >
              {currentMonthSeason.label}
            </span>
          )}
        </div>
        <button
          onClick={() => {
            const [y, m] = selectedDate.split('-');
            const nextMonth = parseInt(m) === 12 ? 1 : parseInt(m) + 1;
            const nextYear = parseInt(m) === 12 ? parseInt(y) + 1 : parseInt(y);
            setSelectedDate(`${nextYear}-${String(nextMonth).padStart(2, '0')}-01`);
          }}
          className="text-slate-400 hover:text-white text-2xl font-bold"
        >
          →
        </button>
      </div>

      {/* Day Headers */}
      <div className="grid grid-cols-7 gap-2 mb-2">
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
          <div key={day} className="text-center text-slate-400 font-bold text-sm p-2">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Days */}
      <div className="grid grid-cols-7 gap-2">
        {calendarDays.map((day, idx) => {
          if (day === null) {
            return <div key={`empty-${idx}`} className="p-2"></div>;
          }

          const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          const hasEntries = datesWithEntries.has(dateStr);
          const isSelected = selectedDate === dateStr;
          const isToday =
            new Date(dateStr).toDateString() === new Date().toDateString();
          const season = getSeason(dateStr);
          const holiday = getHoliday(dateStr);
          const dayOfWeek = new Date(dateStr + "T00:00:00").getDay();
          const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
          const isAvailable = isWeekend || !!holiday;
          const title = [
            isWeekend ? "Weekend — possible appointment day" : null,
            holiday ? `${holiday.label} — possible appointment day` : null,
            season?.label,
          ]
            .filter(Boolean)
            .join(" · ");

          return (
            <button
              key={day}
              onClick={() => setSelectedDate(dateStr)}
              title={title || undefined}
              className={`relative p-3 rounded-lg font-semibold transition-all ${
                isSelected
                  ? 'bg-blue-600 text-white shadow-lg'
                  : hasEntries
                  ? 'bg-green-600 text-white hover:bg-green-700'
                  : isToday
                  ? 'bg-slate-700 text-white border-2 border-blue-500'
                  : isAvailable
                  ? 'bg-sky-500 text-white hover:bg-sky-400'
                  : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
              }`}
            >
              {day}
              {holiday && (
                <span className="absolute top-0 left-1.5 right-1.5 h-1 rounded-full bg-amber-400"></span>
              )}
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-6 space-y-2 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-green-600 rounded"></div>
          <span className="text-slate-300">Has entries</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-blue-600 rounded"></div>
          <span className="text-slate-300">Selected date</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-slate-700 border-2 border-blue-500 rounded"></div>
          <span className="text-slate-300">Today</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-sky-500 rounded"></div>
          <span className="text-slate-300">Weekend / holiday — possible appointment day</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative w-4 h-4 bg-slate-700 rounded">
            <span className="absolute top-0 left-0.5 right-0.5 h-1 rounded-full bg-amber-400"></span>
          </div>
          <span className="text-slate-300">National holiday</span>
        </div>
      </div>
    </div>
  );
}
