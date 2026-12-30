export interface LabelOffset {
  dx: number;
  dy: number;
  anchor: 'start' | 'middle' | 'end';
}

export interface WorldCity {
  id: string;
  name: string;
  timeZone: string;
  lat: number;
  lon: number;
  labelOffset: LabelOffset;
}

export const TARGET_YEAR = 2027;
export const DEFAULT_CITY_ID = 'taipei';

// 簡單易改的城市清單：新增或更換城市時，只要編輯這裡即可
export const WORLD_CITIES: WorldCity[] = [
  {
    id: 'auckland',
    name: '奧克蘭',
    timeZone: 'Pacific/Auckland',
    lat: -36.85,
    lon: 174.76,
    labelOffset: {dx: -4, dy: 20, anchor: 'end'},
  },
  {
    id: 'sydney',
    name: '雪梨',
    timeZone: 'Australia/Sydney',
    lat: -33.87,
    lon: 151.21,
    labelOffset: {dx: -10, dy: -8, anchor: 'end'},
  },
  {
    id: 'tokyo',
    name: '東京',
    timeZone: 'Asia/Tokyo',
    lat: 35.68,
    lon: 139.69,
    labelOffset: {dx: 10, dy: -6, anchor: 'start'},
  },
  {
    id: 'taipei',
    name: '台北',
    timeZone: 'Asia/Taipei',
    lat: 25.03,
    lon: 121.56,
    labelOffset: {dx: 12, dy: 6, anchor: 'start'},
  },
  {
    id: 'bangkok',
    name: '曼谷',
    timeZone: 'Asia/Bangkok',
    lat: 13.76,
    lon: 100.5,
    labelOffset: {dx: -10, dy: 14, anchor: 'end'},
  },
  {
    id: 'dubai',
    name: '杜拜',
    timeZone: 'Asia/Dubai',
    lat: 25.2,
    lon: 55.27,
    labelOffset: {dx: -10, dy: 14, anchor: 'end'},
  },
  {
    id: 'paris',
    name: '巴黎',
    timeZone: 'Europe/Paris',
    lat: 48.86,
    lon: 2.35,
    labelOffset: {dx: 12, dy: 16, anchor: 'start'},
  },
  {
    id: 'london',
    name: '倫敦',
    timeZone: 'Europe/London',
    lat: 51.51,
    lon: -0.13,
    labelOffset: {dx: -12, dy: -8, anchor: 'end'},
  },
  {
    id: 'new-york',
    name: '紐約',
    timeZone: 'America/New_York',
    lat: 40.71,
    lon: -74.01,
    labelOffset: {dx: 10, dy: -7, anchor: 'start'},
  },
  {
    id: 'los-angeles',
    name: '洛杉磯',
    timeZone: 'America/Los_Angeles',
    lat: 34.05,
    lon: -118.24,
    labelOffset: {dx: -10, dy: 12, anchor: 'end'},
  },
];

// 透過 IANA 時區名稱精準計算當地「year-month-day 00:00:00」對應的 UTC 毫秒數（自動處理夏令時間）
export function getLocalMidnightUtcMs(
  year: number,
  month: number,
  day: number,
  timeZone: string,
): number {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });

  const targetAsUtc = Date.UTC(year, month - 1, day, 0, 0, 0);
  let guess = targetAsUtc;

  for (let i = 0; i < 3; i++) {
    const parts = formatter.formatToParts(new Date(guess));
    const getPart = (type: string) =>
      Number(parts.find((p) => p.type === type)?.value ?? 0);

    const localAsUtc = Date.UTC(
      getPart('year'),
      getPart('month') - 1,
      getPart('day'),
      getPart('hour'),
      getPart('minute'),
      getPart('second'),
    );
    const diff = localAsUtc - targetAsUtc;
    if (diff === 0) break;
    guess -= diff;
  }

  return guess;
}

export interface EnrichedCity extends WorldCity {
  targetUtcMs: number;
}

export const CITIES_BY_ORDER: EnrichedCity[] = WORLD_CITIES.map((city) => ({
  ...city,
  targetUtcMs: getLocalMidnightUtcMs(TARGET_YEAR, 1, 1, city.timeZone),
})).sort((a, b) => a.targetUtcMs - b.targetUtcMs);

// 預覽時間軸：從最早跨年城市前 30 分鐘到最晚跨年城市後 30 分鐘
export const PREVIEW_START_MS =
  CITIES_BY_ORDER[0].targetUtcMs - 30 * 60 * 1000;
export const PREVIEW_END_MS =
  CITIES_BY_ORDER[CITIES_BY_ORDER.length - 1].targetUtcMs + 30 * 60 * 1000;

export function formatLocalDateTime(ms: number, timeZone: string): string {
  return new Intl.DateTimeFormat('zh-Hant', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).format(new Date(ms));
}

export function formatCountdown(remainingMs: number): {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
} {
  const totalSeconds = Math.max(0, Math.floor(remainingMs / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    days: String(days).padStart(2, '0'),
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
  };
}
