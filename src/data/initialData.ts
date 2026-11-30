import { ClientHistoryEntry, ClientStop, DayConfig, DayId, ScheduleByDay } from '../types/expeditor';

export const WORK_DAYS: DayConfig[] = [
  { id: 'tuesday', name: 'Вторник', shortName: 'Вт', jsDayIndex: 2 },
  { id: 'wednesday', name: 'Среда', shortName: 'Ср', jsDayIndex: 3 },
  { id: 'thursday', name: 'Четверг', shortName: 'Чт', jsDayIndex: 4 },
  { id: 'friday', name: 'Пятница', shortName: 'Пт', jsDayIndex: 5 },
  { id: 'saturday', name: 'Суббота', shortName: 'Сб', jsDayIndex: 6 },
];

export const DAY_MAP: Record<DayId, DayConfig> = WORK_DAYS.reduce(
  (acc, day) => {
    acc[day.id] = day;
    return acc;
  },
  {} as Record<DayId, DayConfig>,
);

export const INITIAL_SCHEDULE: ScheduleByDay = {
  tuesday: [
    {
      id: 'tue-voronezh',
      city: 'Воронеж',
      clients: [
        { id: 'c-101', name: 'ООО «Свежесть»' },
        { id: 'c-102', name: 'ООО «Меркурий»' },
        { id: 'c-103', name: 'ИП Смирнов А.В.' },
        { id: 'c-104', name: 'ООО «Южный Двор»' },
      ],
    },
    {
      id: 'tue-semiluki',
      city: 'Семилуки',
      clients: [
        { id: 'c-105', name: 'ИП Соколов А.В.' },
        { id: 'c-106', name: 'ООО «Центральный»' },
      ],
    },
  ],
  wednesday: [
    {
      id: 'wed-lipetsk',
      city: 'Липецк',
      clients: [
        { id: 'c-201', name: 'ООО «Атлант»' },
        { id: 'c-202', name: 'ИП Волкова Е.Н.' },
        { id: 'c-203', name: 'ООО «Оптторг»' },
      ],
    },
    {
      id: 'wed-yelets',
      city: 'Елец',
      clients: [
        { id: 'c-204', name: 'ООО «Солнечный»' },
        { id: 'c-205', name: 'ИП Крылова Н.П.' },
      ],
    },
  ],
  thursday: [
    {
      id: 'thu-tambov',
      city: 'Тамбов',
      clients: [
        { id: 'c-301', name: 'ООО «Тамбов-Опт»' },
        { id: 'c-302', name: 'ООО «Колосок»' },
        { id: 'c-303', name: 'ИП Белов С.М.' },
      ],
    },
    {
      id: 'thu-michurinsk',
      city: 'Мичуринск',
      clients: [
        { id: 'c-304', name: 'ООО «Садовый»' },
        { id: 'c-305', name: 'ИП Фёдоров О.И.' },
      ],
    },
  ],
  friday: [
    {
      id: 'fri-oskol',
      city: 'Старый Оскол',
      clients: [
        { id: 'c-401', name: 'ООО «Оскол-Снаб»' },
        { id: 'c-402', name: 'ИП Никитин В.П.' },
        { id: 'c-403', name: 'ООО «Каскад»' },
      ],
    },
    {
      id: 'fri-gubkin',
      city: 'Губкин',
      clients: [
        { id: 'c-404', name: 'ООО «Руда»' },
        { id: 'c-405', name: 'ИП Морозов И.С.' },
      ],
    },
  ],
  saturday: [
    {
      id: 'sat-liski',
      city: 'Лиски',
      clients: [
        { id: 'c-501', name: 'ООО «Донская»' },
        { id: 'c-502', name: 'ИП Зайцева Т.Г.' },
      ],
    },
    {
      id: 'sat-ostrogozhsk',
      city: 'Острогожск',
      clients: [
        { id: 'c-503', name: 'ООО «Тихая Сосна»' },
      ],
    },
  ],
};

const STORAGE_KEY = 'expeditor_helper_schedule_v2';
const PIN_STORAGE_KEY = 'expeditor_helper_admin_pin_v1';
export const DEFAULT_ADMIN_PIN = '1234';

function normalizeHistory(rawHistory: unknown): ClientHistoryEntry[] | undefined {
  if (!Array.isArray(rawHistory)) return undefined;
  const entries: ClientHistoryEntry[] = [];
  for (const item of rawHistory) {
    if (typeof item === 'string') {
      const trimmed = item.trim();
      if (trimmed) entries.push({ name: trimmed });
    } else if (item && typeof item === 'object') {
      const obj = item as Record<string, unknown>;
      if (typeof obj.name === 'string' && obj.name.trim()) {
        entries.push({
          name: obj.name.trim(),
          changedAt:
            typeof obj.changedAt === 'string' && obj.changedAt.trim()
              ? obj.changedAt.trim()
              : undefined,
        });
      }
    }
  }
  return entries.length > 0 ? entries : undefined;
}

function normalizeClients(rawClients: unknown): ClientStop[] {
  if (!Array.isArray(rawClients)) return [];
  return rawClients
    .filter((c): c is Record<string, unknown> => Boolean(c) && typeof c === 'object')
    .map((c) => ({
      id: typeof c.id === 'string' ? c.id : createId('client'),
      name: typeof c.name === 'string' ? c.name : '',
      address: typeof c.address === 'string' && c.address.trim() ? c.address : undefined,
      isMarket: typeof c.isMarket === 'boolean' ? c.isMarket : undefined,
      marketName:
        typeof c.marketName === 'string' && c.marketName.trim()
          ? c.marketName.trim()
          : undefined,
      marketMapId:
        typeof c.marketMapId === 'string' && c.marketMapId.trim()
          ? c.marketMapId.trim()
          : undefined,
      coordinates:
        typeof c.coordinates === 'string' && c.coordinates.trim()
          ? c.coordinates.trim()
          : undefined,
      note: typeof c.note === 'string' && c.note.trim() ? c.note : undefined,
      previousNames: normalizeHistory(c.previousNames),
    }))
    .filter((c) => c.name.length > 0);
}

export function parseCoordinates(raw?: string): { lat: number; lon: number } | null {
  if (!raw) return null;
  const normalized = raw.trim().replace(/;/g, ',');
  const match = normalized.match(/^(-?\d+(?:\.\d+)?)\s*[,\s]\s*(-?\d+(?:\.\d+)?)$/);
  if (!match) return null;
  const lat = Number(match[1]);
  const lon = Number(match[2]);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  if (lat < -90 || lat > 90 || lon < -180 || lon > 180) return null;
  return { lat, lon };
}

function normalizeRoutes(rawRoutes: unknown, fallback: ScheduleByDay['tuesday']) {
  if (!Array.isArray(rawRoutes)) return fallback;
  return rawRoutes
    .filter((r): r is Record<string, unknown> => Boolean(r) && typeof r === 'object')
    .map((r) => ({
      id: typeof r.id === 'string' ? r.id : createId('route'),
      city: typeof r.city === 'string' ? r.city : '',
      hasMarket: typeof r.hasMarket === 'boolean' ? r.hasMarket : undefined,
      marketMapId:
        typeof r.marketMapId === 'string' && r.marketMapId.trim()
          ? r.marketMapId.trim()
          : undefined,
      updatedAt: typeof r.updatedAt === 'string' && r.updatedAt.trim() ? r.updatedAt : undefined,
      clients: normalizeClients(r.clients),
    }))
    .filter((r) => r.city.length > 0);
}

export function formatUpdatedAt(isoDate?: string): string {
  if (!isoDate) return 'не указана';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return 'не указана';
  return new Intl.DateTimeFormat('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function loadSchedule(): ScheduleByDay {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_SCHEDULE;
    const parsed = JSON.parse(raw) as Partial<ScheduleByDay>;
    return {
      tuesday: normalizeRoutes(parsed.tuesday, INITIAL_SCHEDULE.tuesday),
      wednesday: normalizeRoutes(parsed.wednesday, INITIAL_SCHEDULE.wednesday),
      thursday: normalizeRoutes(parsed.thursday, INITIAL_SCHEDULE.thursday),
      friday: normalizeRoutes(parsed.friday, INITIAL_SCHEDULE.friday),
      saturday: normalizeRoutes(parsed.saturday, INITIAL_SCHEDULE.saturday),
    };
  } catch {
    return INITIAL_SCHEDULE;
  }
}

export function saveSchedule(schedule: ScheduleByDay): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(schedule));
  } catch {
    // Ignore storage quota errors silently
  }
}

export function loadAdminPin(): string {
  try {
    const pin = localStorage.getItem(PIN_STORAGE_KEY);
    return pin && pin.trim().length > 0 ? pin : DEFAULT_ADMIN_PIN;
  } catch {
    return DEFAULT_ADMIN_PIN;
  }
}

export function saveAdminPin(pin: string): void {
  try {
    localStorage.setItem(PIN_STORAGE_KEY, pin);
  } catch {
    // Ignore storage quota errors silently
  }
}

export function createId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}
