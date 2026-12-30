export type AdventGiftKind =
  | 'snowfall'
  | 'tangyuan'
  | 'hot-cocoa'
  | 'xmas-tree'
  | 'treasure-chest'
  | 'note-block'
  | 'campfire'
  | 'year-review'
  | 'lucky-block'
  | 'newyear-checklist'
  | 'bell';

export interface AdventGift {
  key: string; // '1221'..'1231'
  month: number; // 12
  day: number; // 21..31
  dateLabel: string; // '12/21'
  fullDateLabel: string; // '12 月 21 日'
  title: string;
  subtitle: string;
  kind: AdventGiftKind;
  boxColor: string;
  lidColor: string;
  ribbonColor: string;
}

export const ADVENT_STORAGE_KEY = 'gdgoc_advent_opened_v1';

export const ADVENT_GIFTS: AdventGift[] = [
  {
    key: '1221',
    month: 12,
    day: 21,
    dateLabel: '12/21',
    fullDateLabel: '12 月 21 日',
    title: '夜空飄雪',
    subtitle: '替首頁與整個畫面降下一場溫柔的小雪，隨時都能開啟或關閉。',
    kind: 'snowfall',
    boxColor: '#487eb0',
    lidColor: '#5fa0db',
    ribbonColor: '#ffe07d',
  },
  {
    key: '1222',
    month: 12,
    day: 22,
    dateLabel: '12/22',
    fullDateLabel: '12 月 22 日',
    title: '煮湯圓',
    subtitle: '冬至吃湯圓暖暖心！等湯圓浮起來時快點把它撈進碗裡。',
    kind: 'tangyuan',
    boxColor: '#d96b78',
    lidColor: '#ed8592',
    ribbonColor: '#fff5d6',
  },
  {
    key: '1223',
    month: 12,
    day: 23,
    dateLabel: '12/23',
    fullDateLabel: '12 月 23 日',
    title: '暖心熱可可',
    subtitle: '冷冷的天氣先來杯熱可可，加滿棉花糖、灑點肉桂粉再攪拌一下吧！',
    kind: 'hot-cocoa',
    boxColor: '#7a5438',
    lidColor: '#996d4d',
    ribbonColor: '#ffe599',
  },
  {
    key: '1224',
    month: 12,
    day: 24,
    dateLabel: '12/24',
    fullDateLabel: '12 月 24 日',
    title: '點亮聖誕樹',
    subtitle: '平安夜快樂！點一下樹上的方塊燈飾與頂端星星，把聖誕樹全點亮。',
    kind: 'xmas-tree',
    boxColor: '#4e9a35',
    lidColor: '#6dc447',
    ribbonColor: '#ffe57f',
  },
  {
    key: '1225',
    month: 12,
    day: 25,
    dateLabel: '12/25',
    fullDateLabel: '12 月 25 日',
    title: '聖誕尋寶箱',
    subtitle: '打開麥塊木頭寶箱，看看今天會抽到哪一樣聖誕限定小寶物！',
    kind: 'treasure-chest',
    boxColor: '#c94038',
    lidColor: '#e0584f',
    ribbonColor: '#ffd966',
  },
  {
    key: '1226',
    month: 12,
    day: 26,
    dateLabel: '12/26',
    fullDateLabel: '12 月 26 日',
    title: '方塊音樂盒',
    subtitle: '點按彩色音符盒自己彈一段小曲子，或是直接播放新年旋律。',
    kind: 'note-block',
    boxColor: '#7a5aa6',
    lidColor: '#9975cc',
    ribbonColor: '#ffe599',
  },
  {
    key: '1227',
    month: 12,
    day: 27,
    dateLabel: '12/27',
    fullDateLabel: '12 月 27 日',
    title: '暖手營火',
    subtitle: '靠近營火添柴火、烤顆棉花糖，幫年底忙碌的自己把溫度回滿。',
    kind: 'campfire',
    boxColor: '#c97a2b',
    lidColor: '#e39644',
    ribbonColor: '#fff3cc',
  },
  {
    key: '1228',
    month: 12,
    day: 28,
    dateLabel: '12/28',
    fullDateLabel: '12 月 28 日',
    title: '年末小回顧',
    subtitle: '翻翻四張回顧小卡，挑出今年最值得記住的溫柔片刻。',
    kind: 'year-review',
    boxColor: '#3b8c9e',
    lidColor: '#52adc2',
    ribbonColor: '#ffe07d',
  },
  {
    key: '1229',
    month: 12,
    day: 29,
    dateLabel: '12/29',
    fullDateLabel: '12 月 29 日',
    title: '幸運方塊抽抽樂',
    subtitle: '敲開金色問號幸運方塊，領取一個專屬於你的跨年好運加成 Buff！',
    kind: 'lucky-block',
    boxColor: '#a65072',
    lidColor: '#c46c8e',
    ribbonColor: '#ffefc2',
  },
  {
    key: '1230',
    month: 12,
    day: 30,
    dateLabel: '12/30',
    fullDateLabel: '12 月 30 日',
    title: '跨年裝備檢查',
    subtitle: '明天就是跨年夜！勾選五格隨身物品欄，確認冒險裝備都帶齊了。',
    kind: 'newyear-checklist',
    boxColor: '#5c6bc0',
    lidColor: '#7988d6',
    ribbonColor: '#ffe07d',
  },
  {
    key: '1231',
    month: 12,
    day: 31,
    dateLabel: '12/31',
    fullDateLabel: '12 月 31 日',
    title: '除夜之鐘',
    subtitle: '敲響 9 下鐘聲，送走今年的煩惱，一起迎接 2027！',
    kind: 'bell',
    boxColor: '#c88c1e',
    lidColor: '#e5a93c',
    ribbonColor: '#c9382e',
  },
];

export const BELL_WORRIES: string[] = [
  '還沒做完的小待辦',
  '偶爾冒出的自我懷疑',
  '翻來覆去睡不好的夜晚',
  '總覺得來不及的焦慮',
  '練習時卡關的小挫折',
  '忍不住和別人比較的壓力',
  '今年沒說出口的小遺憾',
  '忙碌累積下來的疲憊',
  '所有讓你皺眉的小烏雲',
];

export interface ResolvedCalendarDate {
  month: number; // 1..12
  day: number; // 1..31
  isTestMode: boolean;
  label: string;
}

export function resolveAdventDate(
  searchStr: string = typeof window !== 'undefined' ? window.location.search : '',
  now: Date = new Date(),
): ResolvedCalendarDate {
  try {
    const params = new URLSearchParams(searchStr);
    const raw = params.get('day');
    if (raw && /^\d{4}$/.test(raw)) {
      const m = Number(raw.slice(0, 2));
      const d = Number(raw.slice(2, 4));
      if (m >= 1 && m <= 12 && d >= 1 && d <= 31) {
        return {
          month: m,
          day: d,
          isTestMode: true,
          label: `${m} 月 ${d} 日`,
        };
      }
    }
  } catch {
    // Fallback to device date safely
  }

  const m = now.getMonth() + 1;
  const d = now.getDate();
  return {
    month: m,
    day: d,
    isTestMode: false,
    label: `${m} 月 ${d} 日`,
  };
}

export type GiftUnlockStatus = 'locked' | 'today' | 'unlocked';

export function getGiftUnlockStatus(
  gift: AdventGift,
  dateInfo: ResolvedCalendarDate,
): GiftUnlockStatus {
  // 1 月 1 日以後（1～11 月）全部禮盒都能拆
  if (dateInfo.month < 12) {
    return 'unlocked';
  }
  if (dateInfo.day < gift.day) {
    return 'locked';
  }
  if (dateInfo.day === gift.day) {
    return 'today';
  }
  return 'unlocked';
}

export function loadOpenedGifts(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(ADVENT_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const validKeys = new Set(ADVENT_GIFTS.map((g) => g.key));
    return parsed.filter(
      (k): k is string => typeof k === 'string' && validKeys.has(k),
    );
  } catch {
    return [];
  }
}

export function saveOpenedGifts(keys: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    const unique = Array.from(new Set(keys));
    window.localStorage.setItem(ADVENT_STORAGE_KEY, JSON.stringify(unique));
  } catch {
    // Ignore storage quota or private-mode restrictions safely
  }
}
