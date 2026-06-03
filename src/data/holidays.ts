import type { DateRule } from '../types';

export interface HolidayDef {
  name: string;
  dateRule: DateRule;
  type: 'holiday' | 'legal';
}

export const BUILT_IN_HOLIDAYS: HolidayDef[] = [
  { name: '除夕', dateRule: { kind: 'lunar', month: 12, day: 30 }, type: 'holiday' },
  { name: '春节', dateRule: { kind: 'lunar', month: 1, day: 1 }, type: 'holiday' },
  { name: '元宵节', dateRule: { kind: 'lunar', month: 1, day: 15 }, type: 'holiday' },
  { name: '端午节', dateRule: { kind: 'lunar', month: 5, day: 5 }, type: 'holiday' },
  { name: '七夕', dateRule: { kind: 'lunar', month: 7, day: 7 }, type: 'holiday' },
  { name: '中秋节', dateRule: { kind: 'lunar', month: 8, day: 15 }, type: 'holiday' },
  { name: '重阳节', dateRule: { kind: 'lunar', month: 9, day: 9 }, type: 'holiday' },
  { name: '圣诞节', dateRule: { kind: 'solar', month: 12, day: 25 }, type: 'holiday' },
  { name: '情人节', dateRule: { kind: 'solar', month: 2, day: 14 }, type: 'holiday' },
  { name: '妇女节', dateRule: { kind: 'solar', month: 3, day: 8 }, type: 'holiday' },
  { name: '母亲节', dateRule: { kind: 'solar', month: 5, day: 12 }, type: 'holiday' },
  { name: '父亲节', dateRule: { kind: 'solar', month: 6, day: 15 }, type: 'holiday' },
  { name: '双十一', dateRule: { kind: 'solar', month: 11, day: 11 }, type: 'holiday' },
  { name: '冬至', dateRule: { kind: 'solar', month: 12, day: 22 }, type: 'holiday' },
];

// 法定节假日
export const LEGAL_HOLIDAYS: HolidayDef[] = [
  { name: '元旦', dateRule: { kind: 'solar', month: 1, day: 1 }, type: 'legal' },
  { name: '清明节', dateRule: { kind: 'solar', month: 4, day: 5 }, type: 'legal' },
  { name: '劳动节', dateRule: { kind: 'solar', month: 5, day: 1 }, type: 'legal' },
  { name: '国庆节', dateRule: { kind: 'solar', month: 10, day: 1 }, type: 'legal' },
  { name: '国庆节', dateRule: { kind: 'solar', month: 10, day: 2 }, type: 'legal' },
  { name: '国庆节', dateRule: { kind: 'solar', month: 10, day: 3 }, type: 'legal' },
];
