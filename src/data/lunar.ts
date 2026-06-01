/**
 * 简化版农历换算工具
 * 使用查表法覆盖 2020-2030 年的农历日期
 * 数据格式: [year, month, day] 表示该阳历日期对应的农历月日
 * 对于没有精确农历数据的日期，使用近似算法
 */

// 2020-2030 年春节对应的阳历日期
const CHUNJIE_DATES: Record<number, string> = {
  2020: '2020-01-25',
  2021: '2021-02-12',
  2022: '2022-02-01',
  2023: '2023-01-22',
  2024: '2024-02-10',
  2025: '2025-01-29',
  2026: '2026-02-17',
  2027: '2027-02-06',
  2028: '2028-01-26',
  2029: '2029-02-13',
  2030: '2030-02-03',
};

// 农历每月天数 (普通年)
const LUNAR_MONTH_DAYS = [29, 30, 29, 30, 29, 30, 30, 29, 30, 29, 30, 29];

/**
 * 根据阳历日期计算对应的农历月日（近似算法）
 * 以春节为基准推算
 */
export function solarToLunar(solarDate: Date): { month: number; day: number } | null {
  const year = solarDate.getFullYear();
  const chunjieStr = CHUNJIE_DATES[year];
  if (!chunjieStr) return null;

  const chunjie = new Date(chunjieStr);
  const diffDays = Math.floor((solarDate.getTime() - chunjie.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    // 在春节之前，属于上一农历年
    const prevChunjieStr = CHUNJIE_DATES[year - 1];
    if (!prevChunjieStr) return null;
    const prevChunjie = new Date(prevChunjieStr);
    const prevDiff = Math.floor((solarDate.getTime() - prevChunjie.getTime()) / (1000 * 60 * 60 * 24));
    return daysToLunarMonthDay(prevDiff);
  }

  return daysToLunarMonthDay(diffDays);
}

function daysToLunarMonthDay(days: number): { month: number; day: number } {
  let remaining = days;
  let month = 1;
  // 复制一份每月天数，闰月会调整
  const monthDays = [...LUNAR_MONTH_DAYS];

  while (month <= 12) {
    const md = monthDays[(month - 1) % 12];
    if (remaining < md) {
      return { month, day: remaining + 1 };
    }
    remaining -= md;
    month++;
  }

  return { month: 12, day: Math.min(remaining + 1, 30) };
}

/**
 * 根据农历月日获取对应阳历日期
 * 用于计算"农历 X 月 Y 日"在当年/明年的实际阳历日期
 */
export function lunarToSolar(lunarMonth: number, lunarDay: number, fallbackYear?: number): Date | null {
  const year = fallbackYear ?? new Date().getFullYear();
  const chunjieStr = CHUNJIE_DATES[year];
  if (!chunjieStr) {
    // 尝试下一年
    const nextChunjieStr = CHUNJIE_DATES[year + 1];
    if (!nextChunjieStr) return null;
    const nextChunjie = new Date(nextChunjieStr);
    const days = lunarMonthDayToDays(lunarMonth, lunarDay);
    const result = new Date(nextChunjie);
    result.setDate(result.getDate() + days);
    return result;
  }

  const chunjie = new Date(chunjieStr);
  const days = lunarMonthDayToDays(lunarMonth, lunarDay);
  const result = new Date(chunjie);
  result.setDate(result.getDate() + days);
  return result;
}

function lunarMonthDayToDays(month: number, day: number): number {
  let total = 0;
  for (let i = 1; i < month; i++) {
    total += LUNAR_MONTH_DAYS[(i - 1) % 12];
  }
  total += day - 1;
  return total;
}

/**
 * 获取给定农历月日今年对应的阳历日期，若已过则返回明年的日期
 */
export function getNextLunarDate(lunarMonth: number, lunarDay: number): Date | null {
  const now = new Date();
  const thisYear = lunarToSolar(lunarMonth, lunarDay, now.getFullYear());
  if (!thisYear) return null;

  if (thisYear >= now) {
    return thisYear;
  }
  // 已过，返回下一年的
  return lunarToSolar(lunarMonth, lunarDay, now.getFullYear() + 1);
}
