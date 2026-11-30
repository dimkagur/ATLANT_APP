import React from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  History,
  Lock,
  LockOpen,
  Navigation,
  Pencil,
  Plus,
  RefreshCw,
  Store,
  Trash2,
} from 'lucide-react';
import { DAY_MAP, formatUpdatedAt, parseCoordinates } from '../data/initialData';
import { ClientStop, DayId, RouteItem } from '../types/expeditor';

interface ClientsScreenProps {
  dayId: DayId;
  route: RouteItem;
  isAdmin: boolean;
  onBackToRoutes: () => void;
  onMoveClient: (clientId: string, direction: 'up' | 'down') => void;
  onAddClient: () => void;
  onEditClient: (client: ClientStop, index: number) => void;
  onDeleteClient: (clientId: string) => void;
  onTouchRouteDate: () => void;
  onOpenNavigator: (client: ClientStop) => void;
  onOpenRouteMarketMap: () => void;
  onOpenClientMarketMap: (client: ClientStop) => void;
  onOpenClientHistory: (client: ClientStop) => void;
  onOpenPinModal: () => void;
  onLogoutAdmin: () => void;
}

export const ClientsScreen: React.FC<ClientsScreenProps> = ({
  dayId,
  route,
  isAdmin,
  onBackToRoutes,
  onMoveClient,
  onAddClient,
  onEditClient,
  onDeleteClient,
  onTouchRouteDate,
  onOpenNavigator,
  onOpenRouteMarketMap,
  onOpenClientMarketMap,
  onOpenClientHistory,
  onOpenPinModal,
  onLogoutAdmin,
}) => {
  const dayConfig = DAY_MAP[dayId];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Compact Sticky Top Bar */}
      <header className="sticky top-0 z-30 h-14 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-5xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackToRoutes}
            className="min-h-[44px] -ml-2 px-2.5 text-sm font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>{dayConfig.name}</span>
          </button>

          <div className="text-sm sm:text-base font-bold text-slate-900 truncate">
            {route.city}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isAdmin ? (
              <>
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
                  onClick={onAddClient}
                  className="min-h-[40px] px-3.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>Клиент</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={onOpenPinModal}
                aria-label="Вход администратора"
                className="min-h-[40px] px-3 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <Lock className="w-4 h-4 text-slate-500" aria-hidden="true" />
                <span className="hidden sm:inline">Администратор</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Heading + Actualization Date */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div>
            <div className="text-xs font-medium text-slate-500">
              {dayConfig.name} · Порядок выгрузки
            </div>
            <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              {route.city}
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-600 tabular-nums">
              Дата актуализации: <span className="font-semibold text-slate-800">{formatUpdatedAt(route.updatedAt)}</span>
            </p>
            {route.hasMarket && (
              <button
                type="button"
                onClick={onOpenRouteMarketMap}
                className="mt-1 -ml-2 min-h-[40px] px-2 py-1.5 rounded-xl text-left text-xs sm:text-sm font-medium text-amber-800 hover:bg-amber-50 active:bg-amber-100 transition-colors inline-flex items-center gap-2"
              >
                <Store className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
                <span>На маршруте есть рынок (открыть карту рынка)</span>
              </button>
            )}
          </div>

          {isAdmin && (
            <button
              type="button"
              onClick={onTouchRouteDate}
              className="self-start sm:self-auto min-h-[40px] px-3.5 text-xs sm:text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
              <span>Обновить дату</span>
            </button>
          )}
        </div>

        {/* Simple Numbered Client List (ИП / ООО) */}
        {route.clients.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
            <h2 className="text-base font-semibold text-slate-900">
              Список клиентов пуст
            </h2>
            <p className="mt-1 text-sm text-slate-500 max-w-md mx-auto">
              {isAdmin
                ? 'Добавьте клиентов (ИП или ООО) в том порядке, в котором их нужно выгружать.'
                : 'Администратор ещё не добавил клиентов для этого маршрута.'}
            </p>
            {isAdmin && (
              <button
                type="button"
                onClick={onAddClient}
                className="mt-5 min-h-[44px] px-5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-xl transition-colors inline-flex items-center gap-2"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Добавить клиента</span>
              </button>
            )}
          </div>
        ) : (
          <ol className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100 overflow-hidden">
            {route.clients.map((client, idx) => {
              const orderNumber = idx + 1;
              const isFirst = idx === 0;
              const isLast = idx === route.clients.length - 1;
              const hasValidCoords = Boolean(parseCoordinates(client.coordinates));

              return (
                <li
                  key={client.id}
                  className="px-4 sm:px-5 py-4 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex-1 min-w-0 flex items-center gap-3.5">
                    <span className="w-10 h-10 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 flex items-center justify-center shrink-0 font-mono-tabular text-sm font-bold">
                      {orderNumber}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="text-base sm:text-lg font-semibold leading-snug text-slate-900 break-words">
                        {client.name}
                      </div>
                      {client.isMarket ? (
                        <div className="mt-0.5 text-xs sm:text-sm text-slate-600 flex items-center gap-1.5 flex-wrap">
                          <Store className="w-3.5 h-3.5 text-amber-600 shrink-0" aria-hidden="true" />
                          <span className="font-medium text-slate-700">
                            {client.marketName || 'На рынке'}
                          </span>
                          {client.note && (
                            <>
                              <span aria-hidden="true" className="text-slate-300">·</span>
                              <span className="text-slate-500">{client.note}</span>
                            </>
                          )}
                        </div>
                      ) : (client.address || client.note) ? (
                        <div className="mt-0.5 text-xs sm:text-sm text-slate-500 break-words">
                          {[client.address, client.note].filter(Boolean).join(' · ')}
                        </div>
                      ) : null}
                      {hasValidCoords && (
                        <div className="mt-0.5 text-xs font-mono-tabular text-slate-400">
                          {client.coordinates}
                        </div>
                      )}
                      {client.previousNames && client.previousNames.length > 0 && (
                        <div className="mt-0.5 text-xs text-slate-400 truncate">
                          Ранее: {client.previousNames[0].name}
                          {client.previousNames.length > 1
                            ? ` (и ещё ${client.previousNames.length - 1})`
                            : ''}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* History, Market Map, Navigator & Admin Controls */}
                  <div className="flex flex-wrap items-center justify-end gap-1.5 shrink-0">
                    {client.previousNames && client.previousNames.length > 0 && (
                      <button
                        type="button"
                        onClick={() => onOpenClientHistory(client)}
                        aria-label={`Ранее известно как (история ИП) для ${client.name}`}
                        className="min-h-[44px] px-3.5 text-xs sm:text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200/80 rounded-xl transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
                      >
                        <History className="w-4 h-4 text-slate-600 shrink-0" aria-hidden="true" />
                        <span>История ИП</span>
                      </button>
                    )}

                    {client.isMarket && (
                      <button
                        type="button"
                        onClick={() => onOpenClientMarketMap(client)}
                        aria-label={`Открыть карту рынка для ${client.name}`}
                        className="min-h-[44px] px-3.5 text-xs sm:text-sm font-semibold text-amber-700 bg-amber-50/90 hover:bg-amber-100/90 rounded-xl transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
                      >
                        <Store className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Карта рынка</span>
                      </button>
                    )}

                    {hasValidCoords && (
                      <button
                        type="button"
                        onClick={() => onOpenNavigator(client)}
                        aria-label={`Открыть ${client.name} в навигаторе`}
                        className="min-h-[44px] px-3.5 text-xs sm:text-sm font-semibold text-blue-700 bg-blue-50/80 hover:bg-blue-100/80 rounded-xl transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
                      >
                        <Navigation className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Навигатор</span>
                      </button>
                    )}

                    {isAdmin && (
                      <div className="flex items-center gap-0.5 shrink-0">
                        {route.clients.length > 1 && (
                          <>
                            <button
                              type="button"
                              disabled={isFirst}
                              onClick={() => onMoveClient(client.id, 'up')}
                              aria-label={`Поднять ${client.name} выше`}
                              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-25 disabled:pointer-events-none transition-colors"
                            >
                              <ArrowUp className="w-4 h-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              disabled={isLast}
                              onClick={() => onMoveClient(client.id, 'down')}
                              aria-label={`Опустить ${client.name} ниже`}
                              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-25 disabled:pointer-events-none transition-colors"
                            >
                              <ArrowDown className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => onEditClient(client, idx)}
                          aria-label={`Редактировать ${client.name}`}
                          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                        >
                          <Pencil className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteClient(client.id)}
                          aria-label={`Удалить ${client.name}`}
                          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-red-700 hover:bg-red-50 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </main>
    </div>
  );
};
