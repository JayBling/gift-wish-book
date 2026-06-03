import { useState, useMemo } from 'react';
import type { ReminderEvent } from '../../types';
import { solarToLunar } from '../../data/lunar';

interface Props {
  events: ReminderEvent[];
  year: number;
  onYearChange: (y: number) => void;
}

const LUNAR_MONTH_NAMES = ['正','二','三','四','五','六','七','八','九','十','冬','腊'];
const LUNAR_DAY_NAMES = ['','初一','初二','初三','初四','初五','初六','初七','初八','初九','初十','十一','十二','十三','十四','十五','十六','十七','十八','十九','二十','廿一','廿二','廿三','廿四','廿五','廿六','廿七','廿八','廿九','三十'];
const WEEKDAYS = ['一','二','三','四','五','六','日'];

function daysInMonth(year: number, month: number) {
  return new Date(year, month, 0).getDate();
}

function firstDayOfWeek(year: number, month: number) {
  const d = new Date(year, month - 1, 1).getDay();
  return d === 0 ? 6 : d - 1;
}

function getLunarDay(year: number, month: number, day: number): string {
  const result = solarToLunar(new Date(year, month - 1, day));
  if (!result) return '';
  if (result.day === 1) return `${LUNAR_MONTH_NAMES[result.month - 1]}月`;
  return LUNAR_DAY_NAMES[result.day] || `${result.day}`;
}

type CellEvent = { name: string; color: string; type: string; description?: string };

function getCellEvents(dateStr: string, events: ReminderEvent[]): CellEvent[] {
  const result: CellEvent[] = [];
  const [y, m, d] = dateStr.split('-').map(Number);

  for (const event of events) {
    if (!event.enabled) continue;
    const rule = event.dateRule;
    let match = false;

    switch (rule.kind) {
      case 'solar':
        match = rule.month === m && rule.day === d;
        break;
      case 'lunar': {
        const lunar = solarToLunar(new Date(y, m - 1, d));
        match = !!(lunar && lunar.month === rule.month && lunar.day === rule.day);
        break;
      }
      case 'yearly': {
        const [, em, ed] = rule.date.split('-').map(Number);
        match = em === m && ed === d;
        break;
      }
      case 'once':
        match = rule.date === dateStr;
        break;
    }

    if (match) {
      const color = event.color || (
        event.type === 'legal' ? '#dc2626' :
        event.type === 'holiday' ? '#f54e3e' :
        event.type === 'birthday' ? '#ec4899' : '#3b82f6'
      );
      result.push({ name: event.name, color, type: event.type, description: event.description });
    }
  }
  return result;
}

export default function YearCalendar({ events, year, onYearChange }: Props) {
  const [hoveredCell, setHoveredCell] = useState<{ dateStr: string; events: CellEvent[] } | null>(null);

  const months = useMemo(() => {
    const result = [];
    for (let m = 1; m <= 12; m++) {
      const days = daysInMonth(year, m);
      const first = firstDayOfWeek(year, m);
      const cells: { day: number; dateStr: string; lunar: string; events: CellEvent[] }[] = [];

      for (let i = 0; i < first; i++) {
        cells.push({ day: 0, dateStr: '', lunar: '', events: [] });
      }
      for (let d = 1; d <= days; d++) {
        const dateStr = `${year}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        cells.push({
          day: d,
          dateStr,
          lunar: getLunarDay(year, m, d),
          events: getCellEvents(dateStr, events),
        });
      }
      result.push({ month: m, cells });
    }
    return result;
  }, [year, events]);

  const typeLabel = (t: string) => t === 'legal' ? '法定假日' : t === 'holiday' ? '节日' : t === 'birthday' ? '生日' : '自定义';

  return (
    <div className="space-y-4 relative">
      <div className="flex items-center justify-center gap-4">
        <button onClick={() => onYearChange(year - 1)} className="btn-ghost text-sm px-3 py-1">◀</button>
        <span className="text-lg font-bold text-gray-800">{year} 年</span>
        <button onClick={() => onYearChange(year + 1)} className="btn-ghost text-sm px-3 py-1">▶</button>
      </div>

      <div className="flex justify-center gap-4 text-xs flex-wrap">
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-[#dc2626] inline-block" /> 法定假日</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-[#f54e3e] inline-block" /> 节日</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-[#ec4899] inline-block" /> 生日</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-[#3b82f6] inline-block" /> 自定义</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {months.map(({ month, cells }) => (
          <div key={month} className="card py-3 px-3">
            <h4 className="text-sm font-bold text-gray-700 text-center mb-2">{month} 月</h4>
            <div className="grid grid-cols-7 gap-0.5 mb-1">
              {WEEKDAYS.map((w) => (
                <div key={w} className="text-center text-[10px] text-gray-400 py-0.5">{w}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-0.5">
              {cells.map((cell, idx) => {
                const isToday = new Date().toDateString() === new Date(cell.dateStr).toDateString();
                return (
                  <div
                    key={idx}
                    className={`text-center py-0.5 rounded relative min-h-[32px] ${
                      cell.day === 0 ? '' : 'hover:bg-gray-100 cursor-default'
                    }`}
                    onMouseEnter={() => cell.events.length > 0 && setHoveredCell({ dateStr: cell.dateStr, events: cell.events })}
                    onMouseLeave={() => setHoveredCell(null)}
                  >
                    {cell.day > 0 && (
                      <>
                        {cell.events.length > 0 && (
                          <div className="flex justify-center gap-0.5 absolute top-0.5 left-0 right-0">
                            {cell.events.slice(0, 4).map((ev, i) => (
                              <span key={i} className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: ev.color }} />
                            ))}
                          </div>
                        )}
                        <span className={`text-xs ${isToday ? 'bg-primary-500 text-white rounded-full w-5 h-5 inline-flex items-center justify-center font-bold' : 'text-gray-700'}`}>
                          {cell.day}
                        </span>
                        {cell.lunar && (
                          <span className="block text-[9px] leading-tight text-gray-400">{cell.lunar}</span>
                        )}
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* 悬浮提示 */}
      {hoveredCell && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 bg-gray-900 text-white rounded-xl px-4 py-3 shadow-lg max-w-xs w-full text-sm animate-slide-up">
          <p className="font-bold mb-1">{hoveredCell.dateStr}</p>
          {hoveredCell.events.map((ev, i) => (
            <div key={i} className="flex items-center gap-2 py-0.5">
              <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: ev.color }} />
              <span className="font-medium">{ev.name}</span>
              <span className="text-[10px] text-gray-400">({typeLabel(ev.type)})</span>
              {ev.description && <span className="text-[10px] text-gray-400">— {ev.description}</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
