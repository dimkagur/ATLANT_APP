import { useEffect, useMemo, useState } from 'react';
import { Store, X } from 'lucide-react';
import { ClientsScreen } from './components/ClientsScreen';
import { ClientHistoryModal, ClientModal, DataModal, MarketMapModal, NavigatorModal, PinModal, RouteModal } from './components/Modals';
import { OfflineIndicator } from './components/PWAInstallButton';
import { RoutesScreen } from './components/RoutesScreen';
import {
  DAY_MAP,
  INITIAL_SCHEDULE,
  WORK_DAYS,
  createId,
  loadAdminPin,
  loadSchedule,
  saveAdminPin,
  saveSchedule,
} from './data/initialData';
import {
  ActiveScreen,
  ClientHistoryEntry,
  ClientStop,
  DayId,
  RouteItem,
  ScheduleByDay,
} from './types/expeditor';

interface UndoState {
  label: string;
  previousSchedule: ScheduleByDay;
}

function getDefaultDayId(): DayId {
  const jsDay = new Date().getDay();
  const match = WORK_DAYS.find((d) => d.jsDayIndex === jsDay);
  return match ? match.id : 'tuesday';
}

export default function App() {
  const [schedule, setSchedule] = useState<ScheduleByDay>(() => loadSchedule());
  const [screen, setScreen] = useState<ActiveScreen>(() => ({
    type: 'routes',
    dayId: getDefaultDayId(),
  }));

  // Admin mode & PIN
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminPin, setAdminPin] = useState<string>(() => loadAdminPin());
  const [pinModalOpen, setPinModalOpen] = useState(false);

  // Modal states
  const [routeModalOpen, setRouteModalOpen] = useState(false);
  const [editingRoute, setEditingRoute] = useState<RouteItem | null>(null);

  const [clientModalOpen, setClientModalOpen] = useState(false);
  const [editingClientState, setEditingClientState] = useState<{
    client: ClientStop;
    index: number;
  } | null>(null);

  const [dataModalOpen, setDataModalOpen] = useState(false);
  const [navigatorClient, setNavigatorClient] = useState<ClientStop | null>(null);
  const [historyClient, setHistoryClient] = useState<ClientStop | null>(null);
  const [marketMapTarget, setMarketMapTarget] = useState<{
    title: string;
    subtitle?: string;
    mapId: string;
  } | null>(null);
  const [noticeMessage, setNoticeMessage] = useState<string | null>(null);
  const [undoState, setUndoState] = useState<UndoState | null>(null);

  // Persist schedule changes to localStorage
  useEffect(() => {
    saveSchedule(schedule);
  }, [schedule]);

  // Auto-hide undo banner after 6 seconds
  useEffect(() => {
    if (!undoState) return;
    const timer = window.setTimeout(() => setUndoState(null), 6000);
    return () => window.clearTimeout(timer);
  }, [undoState]);

  // Auto-hide notice banner after 3.5 seconds
  useEffect(() => {
    if (!noticeMessage) return;
    const timer = window.setTimeout(() => setNoticeMessage(null), 3500);
    return () => window.clearTimeout(timer);
  }, [noticeMessage]);

  const showMarketNotice = () => {
    setNoticeMessage('На маршруте есть рынок');
  };

  const handleOpenRouteMarketMap = () => {
    if (currentRoute?.marketMapId) {
      setMarketMapTarget({
        title: 'Карта рынка',
        subtitle: currentRoute.city,
        mapId: currentRoute.marketMapId,
      });
    } else {
      setNoticeMessage('Карта рынка не загружена. Загрузите её в редактировании маршрута.');
    }
  };

  const handleOpenClientMarketMap = (client: ClientStop) => {
    const mapId = client.marketMapId || currentRoute?.marketMapId;
    if (mapId) {
      setMarketMapTarget({
        title: client.marketName || 'Карта рынка',
        subtitle: client.name,
        mapId,
      });
    } else {
      setNoticeMessage('Карта рынка не загружена. Загрузите её в редактировании точки или маршрута.');
    }
  };

  const todayDayId = useMemo<DayId | null>(() => {
    const jsDay = new Date().getDay();
    const match = WORK_DAYS.find((d) => d.jsDayIndex === jsDay);
    return match ? match.id : null;
  }, []);

  const navigateTo = (nextScreen: ActiveScreen) => {
    setScreen(nextScreen);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const currentDayId: DayId = screen.dayId;
  const currentRoutes = schedule[currentDayId];
  const currentRoute =
    screen.type === 'clients'
      ? schedule[screen.dayId].find((r) => r.id === screen.routeId) ?? null
      : null;

  // Fallback if route was deleted
  useEffect(() => {
    if (screen.type === 'clients' && !currentRoute) {
      setScreen({ type: 'routes', dayId: screen.dayId });
    }
  }, [screen, currentRoute]);

  const handleLogoutAdmin = () => {
    setIsAdmin(false);
    setRouteModalOpen(false);
    setClientModalOpen(false);
    setDataModalOpen(false);
  };

  // Route CRUD (Admin only)
  const handleSaveRoute = (data: {
    city: string;
    hasMarket: boolean;
    marketMapId?: string;
  }) => {
    if (!isAdmin) return;
    const now = new Date().toISOString();
    const resolvedMapId = data.hasMarket ? data.marketMapId : undefined;
    setSchedule((prev) => {
      const dayRoutes = prev[currentDayId];
      if (editingRoute) {
        return {
          ...prev,
          [currentDayId]: dayRoutes.map((r) =>
            r.id === editingRoute.id
              ? {
                  ...r,
                  city: data.city,
                  hasMarket: data.hasMarket,
                  marketMapId: resolvedMapId,
                  updatedAt: now,
                }
              : r,
          ),
        };
      }
      const newRoute: RouteItem = {
        id: createId('route'),
        city: data.city,
        hasMarket: data.hasMarket,
        marketMapId: resolvedMapId,
        updatedAt: now,
        clients: [],
      };
      return {
        ...prev,
        [currentDayId]: [...dayRoutes, newRoute],
      };
    });
    setRouteModalOpen(false);
    setEditingRoute(null);
  };

  const handleDeleteRoute = (routeId: string) => {
    if (!isAdmin) return;
    const target = schedule[currentDayId].find((r) => r.id === routeId);
    if (!target) return;
    setUndoState({
      label: `Маршрут «${target.city}» удалён`,
      previousSchedule: schedule,
    });
    setSchedule((prev) => ({
      ...prev,
      [currentDayId]: prev[currentDayId].filter((r) => r.id !== routeId),
    }));
  };

  // Client CRUD & Reordering (Admin only)
  const handleMoveClient = (clientId: string, direction: 'up' | 'down') => {
    if (!isAdmin || screen.type !== 'clients') return;
    const { dayId, routeId } = screen;
    const now = new Date().toISOString();
    setSchedule((prev) => ({
      ...prev,
      [dayId]: prev[dayId].map((route) => {
        if (route.id !== routeId) return route;
        const idx = route.clients.findIndex((c) => c.id === clientId);
        if (idx < 0) return route;
        const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
        if (swapIdx < 0 || swapIdx >= route.clients.length) return route;
        const updated = [...route.clients];
        [updated[idx], updated[swapIdx]] = [updated[swapIdx], updated[idx]];
        return { ...route, updatedAt: now, clients: updated };
      }),
    }));
  };

  const handleSaveClient = (data: {
    name: string;
    address: string;
    isMarket: boolean;
    marketName: string;
    marketMapId?: string;
    coordinates: string;
    note: string;
    previousNames: ClientHistoryEntry[];
    position: number;
  }) => {
    if (!isAdmin || screen.type !== 'clients') return;
    const { dayId, routeId } = screen;
    const now = new Date().toISOString();
    const resolvedMapId = data.isMarket ? data.marketMapId : undefined;
    const resolvedHistory =
      data.previousNames.length > 0 ? data.previousNames : undefined;

    setSchedule((prev) => ({
      ...prev,
      [dayId]: prev[dayId].map((route) => {
        if (route.id !== routeId) return route;
        const list = [...route.clients];

        if (editingClientState) {
          const existingIdx = list.findIndex(
            (c) => c.id === editingClientState.client.id,
          );
          if (existingIdx >= 0) {
            const updatedClient: ClientStop = {
              ...list[existingIdx],
              name: data.name,
              address: data.isMarket ? undefined : data.address || undefined,
              isMarket: data.isMarket || undefined,
              marketName: data.isMarket ? data.marketName || undefined : undefined,
              marketMapId: resolvedMapId,
              coordinates: data.coordinates || undefined,
              note: data.note || undefined,
              previousNames: resolvedHistory,
            };
            list.splice(existingIdx, 1);
            const targetIdx = Math.min(Math.max(0, data.position), list.length);
            list.splice(targetIdx, 0, updatedClient);
          }
        } else {
          const newClient: ClientStop = {
            id: createId('client'),
            name: data.name,
            address: data.isMarket ? undefined : data.address || undefined,
            isMarket: data.isMarket || undefined,
            marketName: data.isMarket ? data.marketName || undefined : undefined,
            marketMapId: resolvedMapId,
            coordinates: data.coordinates || undefined,
            note: data.note || undefined,
            previousNames: resolvedHistory,
          };
          const targetIdx = Math.min(Math.max(0, data.position), list.length);
          list.splice(targetIdx, 0, newClient);
        }

        return { ...route, updatedAt: now, clients: list };
      }),
    }));

    setClientModalOpen(false);
    setEditingClientState(null);
  };

  const handleDeleteClient = (clientId: string) => {
    if (!isAdmin || screen.type !== 'clients') return;
    const { dayId, routeId } = screen;
    const targetRoute = schedule[dayId].find((r) => r.id === routeId);
    const targetClient = targetRoute?.clients.find((c) => c.id === clientId);
    if (!targetClient) return;

    const now = new Date().toISOString();
    setUndoState({
      label: `Клиент «${targetClient.name}» удалён`,
      previousSchedule: schedule,
    });

    setSchedule((prev) => ({
      ...prev,
      [dayId]: prev[dayId].map((route) =>
        route.id !== routeId
          ? route
          : {
              ...route,
              updatedAt: now,
              clients: route.clients.filter((c) => c.id !== clientId),
            },
      ),
    }));
  };

  const handleTouchRouteDate = () => {
    if (!isAdmin || screen.type !== 'clients') return;
    const { dayId, routeId } = screen;
    const now = new Date().toISOString();
    setSchedule((prev) => ({
      ...prev,
      [dayId]: prev[dayId].map((route) =>
        route.id !== routeId ? route : { ...route, updatedAt: now },
      ),
    }));
  };

  const handleRestoreDemo = () => {
    if (!isAdmin) return;
    setUndoState({
      label: 'Восстановлен пример расписания',
      previousSchedule: schedule,
    });
    setSchedule(INITIAL_SCHEDULE);
    navigateTo({ type: 'routes', dayId: currentDayId });
  };

  const handleClearAll = () => {
    if (!isAdmin) return;
    setUndoState({
      label: 'Все маршруты очищены',
      previousSchedule: schedule,
    });
    setSchedule({
      tuesday: [],
      wednesday: [],
      thursday: [],
      friday: [],
      saturday: [],
    });
    navigateTo({ type: 'routes', dayId: currentDayId });
  };

  const handleChangePin = (newPin: string) => {
    setAdminPin(newPin);
    saveAdminPin(newPin);
  };

  return (
    <div className="min-h-screen bg-[#F6F7F9] text-slate-900">
      {screen.type === 'routes' && (
        <RoutesScreen
          dayId={screen.dayId}
          todayDayId={todayDayId}
          routes={currentRoutes}
          isAdmin={isAdmin}
          onSwitchDay={(dayId) => navigateTo({ type: 'routes', dayId })}
          onSelectRoute={(routeId) =>
            navigateTo({ type: 'clients', dayId: screen.dayId, routeId })
          }
          onAddRoute={() => {
            if (!isAdmin) return;
            setEditingRoute(null);
            setRouteModalOpen(true);
          }}
          onEditRoute={(route) => {
            if (!isAdmin) return;
            setEditingRoute(route);
            setRouteModalOpen(true);
          }}
          onDeleteRoute={handleDeleteRoute}
          onOpenDataModal={() => {
            if (!isAdmin) return;
            setDataModalOpen(true);
          }}
          onOpenPinModal={() => setPinModalOpen(true)}
          onLogoutAdmin={handleLogoutAdmin}
          onShowMarketNotice={showMarketNotice}
        />
      )}

      {screen.type === 'clients' && currentRoute && (
        <ClientsScreen
          dayId={screen.dayId}
          route={currentRoute}
          isAdmin={isAdmin}
          onBackToRoutes={() =>
            navigateTo({ type: 'routes', dayId: screen.dayId })
          }
          onMoveClient={handleMoveClient}
          onAddClient={() => {
            if (!isAdmin) return;
            setEditingClientState(null);
            setClientModalOpen(true);
          }}
          onEditClient={(client, index) => {
            if (!isAdmin) return;
            setEditingClientState({ client, index });
            setClientModalOpen(true);
          }}
          onDeleteClient={handleDeleteClient}
          onTouchRouteDate={handleTouchRouteDate}
          onOpenNavigator={(client) => setNavigatorClient(client)}
          onOpenRouteMarketMap={handleOpenRouteMarketMap}
          onOpenClientMarketMap={handleOpenClientMarketMap}
          onOpenClientHistory={(client) => setHistoryClient(client)}
          onOpenPinModal={() => setPinModalOpen(true)}
          onLogoutAdmin={handleLogoutAdmin}
        />
      )}

      {/* Navigator Picker Modal */}
      <NavigatorModal
        client={navigatorClient}
        onClose={() => setNavigatorClient(null)}
      />

      {/* Client Previous Names History Modal */}
      <ClientHistoryModal
        client={historyClient}
        isAdmin={isAdmin}
        onClose={() => setHistoryClient(null)}
        onEditClient={(client) => {
          if (!currentRoute) return;
          const idx = currentRoute.clients.findIndex((c) => c.id === client.id);
          if (idx >= 0) {
            setEditingClientState({ client, index: idx });
            setClientModalOpen(true);
          }
        }}
      />

      {/* Market Map Viewer Modal */}
      <MarketMapModal
        target={marketMapTarget}
        onClose={() => setMarketMapTarget(null)}
      />

      {/* Admin PIN Modal */}
      <PinModal
        isOpen={pinModalOpen}
        currentPin={adminPin}
        onClose={() => setPinModalOpen(false)}
        onSuccess={() => setIsAdmin(true)}
      />

      {/* Admin-only Modals */}
      {isAdmin && (
        <>
          <RouteModal
            isOpen={routeModalOpen}
            initialRoute={editingRoute}
            dayName={DAY_MAP[currentDayId].name}
            onClose={() => {
              setRouteModalOpen(false);
              setEditingRoute(null);
            }}
            onSave={handleSaveRoute}
          />

          {currentRoute && (
            <ClientModal
              isOpen={clientModalOpen}
              initialClient={editingClientState?.client ?? null}
              initialPosition={editingClientState?.index ?? 0}
              totalClients={currentRoute.clients.length}
              routeCity={currentRoute.city}
              onClose={() => {
                setClientModalOpen(false);
                setEditingClientState(null);
              }}
              onSave={handleSaveClient}
            />
          )}

          <DataModal
            isOpen={dataModalOpen}
            schedule={schedule}
            onClose={() => setDataModalOpen(false)}
            onChangePin={handleChangePin}
            onImportSchedule={(imported) => {
              setUndoState({
                label: 'Маршруты импортированы из файла',
                previousSchedule: schedule,
              });
              setSchedule(imported);
            }}
            onRestoreDemo={handleRestoreDemo}
            onClearAll={handleClearAll}
          />
        </>
      )}

      {/* Market Notification Toast */}
      {noticeMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 z-40 flex justify-center sm:justify-end pointer-events-none"
        >
          <div className="pointer-events-auto bg-slate-900 text-white rounded-xl pl-4 pr-2 py-2 shadow-lg flex items-center gap-3 max-w-sm w-full sm:w-auto justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <Store className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
              <span className="text-sm font-medium truncate">{noticeMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => setNoticeMessage(null)}
              aria-label="Закрыть уведомление"
              className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-400 hover:text-white shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Offline Status Indicator */}
      <OfflineIndicator />

      {/* Non-blocking Undo Toast */}
      {undoState && isAdmin && (
        <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 z-40 flex justify-center sm:justify-end pointer-events-none">
          <div className="pointer-events-auto bg-slate-900 text-white rounded-xl px-4 py-2.5 shadow-lg flex items-center gap-4 max-w-md w-full sm:w-auto justify-between">
            <span className="text-sm font-medium truncate">{undoState.label}</span>
            <button
              type="button"
              onClick={() => {
                setSchedule(undoState.previousSchedule);
                setUndoState(null);
              }}
              className="min-h-[36px] px-2.5 text-sm font-bold text-blue-300 hover:text-blue-200 whitespace-nowrap shrink-0"
            >
              Отменить
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
