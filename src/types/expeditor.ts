export type DayId = 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday';

export interface ClientHistoryEntry {
  name: string;
  changedAt?: string;
}

export interface ClientStop {
  id: string;
  name: string;
  address?: string;
  isMarket?: boolean;
  marketName?: string;
  marketMapId?: string;
  coordinates?: string;
  note?: string;
  previousNames?: ClientHistoryEntry[];
}

export interface RouteItem {
  id: string;
  city: string;
  hasMarket?: boolean;
  marketMapId?: string;
  updatedAt?: string;
  clients: ClientStop[];
}

export interface DayConfig {
  id: DayId;
  name: string;
  shortName: string;
  jsDayIndex: number; // 0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat
}

export type ScheduleByDay = Record<DayId, RouteItem[]>;

export type ActiveScreen =
  | { type: 'routes'; dayId: DayId }
  | { type: 'clients'; dayId: DayId; routeId: string };
