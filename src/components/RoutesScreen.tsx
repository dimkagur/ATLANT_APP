import React, { useMemo, useState } from 'react';
import {
  ChevronRight,
  Lock,
  LockOpen,
  MapPin,
  Pencil,
  Plus,
  Search,
  SlidersHorizontal,
  Store,
  Trash2,
  X,
} from 'lucide-react';
import { DAY_MAP, WORK_DAYS } from '../data/initialData';
import { DayId, RouteItem } from '../types/expeditor';
import { PWAInstallButton } from './PWAInstallButton';

interface RoutesScreenProps {
  dayId: DayId;
  todayDayId: DayId | null;
  routes: RouteItem[];
  isAdmin: boolean;
  onSwitchDay: (dayId: DayId) => void;
  onSelectRoute: (routeId: string) => void;
  onAddRoute: () => void;
  onEditRoute: (route: RouteItem) => void;
  onDeleteRoute: (routeId: string) => void;
  onOpenDataModal: () => void;
  onOpenPinModal: () => void;
  onLogoutAdmin: () => void;
  onShowMarketNotice: (city: string) => void;
}

export const RoutesScreen: React.FC<RoutesScreenProps> = ({
  dayId,
  todayDayId,
  routes,
  isAdmin,
  onSwitchDay,
  onSelectRoute,
  onAddRoute,
  onEditRoute,
  onDeleteRoute,
  onOpenDataModal,
  onOpenPinModal,
  onLogoutAdmin,
  onShowMarketNotice,
}) => {
  const [query, setQuery] = useState('');
  const dayConfig = DAY_MAP[dayId];

  const filteredRoutes = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return routes;
    return routes.filter(
      (r) =>
        r.city.toLowerCase().includes(q) ||
        r.clients.some(
          (c) =>
            c.name.toLowerCase().includes(q) ||
            (c.marketName || '').toLowerCase().includes(q) ||
            (c.previousNames || []).some((h) => h.name.toLowerCase().includes(q)),
        ),
    );
  }, [routes, query]);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Compact Sticky Top Bar */}
      <header className="sticky top-0 z-30 h-14 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-5xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src="/pwa-192x192.png"
              alt="Логотип Атлант.Маршруты"
              className="w-7 h-7 object-contain shrink-0"
            />
            <span className="text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
              Атлант.Маршруты
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton />
            {isAdmin ? (
              <>
                <button
                  type="button"
                  onClick={onOpenDataModal}
                  aria-label="Управление данными и ПИН-кодом"
                  className="min-h-[40px] px-3 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <SlidersHorizontal className="w-4 h-4 text-slate-500" aria-hidden="true" />
                  <span className="hidden sm:inline">Данные</span>
                </button>
                <button
                  type="button"
                  onClick={onLogoutAdmin}
                  aria-label="Выйти из режима администратора"
                  className="min-h-[40px] px-3 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <LockOpen className="w-4 h-4 text-slate-500" aria-hidden="true" />
                  <span className="hidden sm:inline">Выйти</span>
                </button>
                <button
                  type="button"
                  onClick={onAddRoute}
                  className="min-h-[40px] px-3.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>Маршрут</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={onOpenPinModal}
                className="min-h-[40px] px-3.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <Lock className="w-4 h-4 text-slate-500" aria-hidden="true" />
                <span>Администратор</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Heading + Day Tabs */}
        <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Маршруты {dayConfig.name}
          </h1>

          {/* Interactive Day Tabs (Tue - Sat) */}
          <div
            role="tablist"
            aria-label="Дни недели"
            className="inline-flex items-center gap-1 p-1 bg-slate-200/75 rounded-xl self-start overflow-x-auto max-w-full"
          >
            {WORK_DAYS.map((day) => {
              const active = day.id === dayId;
              const isToday = day.id === todayDayId;
              return (
                <button
                  key={day.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onSwitchDay(day.id)}
                  className={`min-h-[40px] px-3 sm:px-3.5 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span className="sm:hidden">{day.shortName}</span>
                  <span className="hidden sm:inline">{day.name}</span>
                  {isToday && !active && (
                    <span className="ml-1 text-blue-700 font-bold" aria-label="Сегодня">
                      ·
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Search Filter */}
        {routes.length > 0 && (
          <div className="mb-5 relative max-w-md">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Фильтр по городу или клиенту..."
              aria-label="Фильтр по городу или клиенту"
              className="w-full min-h-[44px] pl-10 pr-10 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Очистить фильтр"
                className="absolute right-1 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] flex items-center justify-center text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

        {/* Simple City / Route List */}
        {routes.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
            <MapPin className="w-8 h-8 text-slate-300 mx-auto mb-3" aria-hidden="true" />
            <h2 className="text-base font-semibold text-slate-900">
              На {dayConfig.name.toLowerCase()} маршруты не добавлены
            </h2>
            <p className="mt-1 text-sm text-slate-500 max-w-md mx-auto">
              {isAdmin
                ? 'Добавьте город, чтобы указать в нём порядок выгрузки клиентов.'
                : 'Администратор ещё не добавил маршруты на этот день.'}
            </p>
            {isAdmin && (
              <button
                type="button"
                onClick={onAddRoute}
                className="mt-5 min-h-[44px] px-5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-xl transition-colors inline-flex items-center gap-2"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Добавить маршрут</span>
              </button>
            )}
          </div>
        ) : filteredRoutes.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
            <p className="text-sm font-medium text-slate-700">
              По запросу «{query}» ничего не найдено
            </p>
          </div>
        ) : (
          <ul className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100 overflow-hidden">
            {filteredRoutes.map((route) => (
              <li
                key={route.id}
                className="flex items-center justify-between gap-2 hover:bg-slate-50/70 transition-colors"
              >
                <div className="flex-1 min-w-0 flex items-center">
                  <button
                    type="button"
                    onClick={() => onSelectRoute(route.id)}
                    className="min-w-0 min-h-[64px] pl-5 pr-2 py-3.5 text-left flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-700"
                  >
                    <span className="text-base sm:text-lg font-semibold text-slate-900 truncate">
                      {route.city}
                    </span>
                  </button>

                  {route.hasMarket && (
                    <button
                      type="button"
                      onClick={() => onShowMarketNotice(route.city)}
                      title="На маршруте есть рынок"
                      aria-label={`Информация о маршруте ${route.city}: есть рынок`}
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-amber-600 hover:bg-amber-50 active:bg-amber-100 transition-colors shrink-0"
                    >
                      <Store className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onSelectRoute(route.id)}
                    aria-label={`Открыть маршрут ${route.city}`}
                    className="flex-1 min-h-[64px] pr-4 pl-2 flex items-center justify-end focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-700"
                  >
                    <ChevronRight
                      className="w-5 h-5 text-slate-400 shrink-0"
                      aria-hidden="true"
                    />
                  </button>
                </div>

                {isAdmin && (
                  <div className="pr-2 flex items-center gap-0.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onEditRoute(route)}
                      aria-label={`Изменить маршрут ${route.city}`}
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors"
                    >
                      <Pencil className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteRoute(route.id)}
                      aria-label={`Удалить маршрут ${route.city}`}
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-red-700 hover:bg-red-50 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
};
