import React, { useEffect, useState } from 'react';
import { Check, Copy, Download, ExternalLink, History, ImagePlus, KeyRound, Navigation, Plus, RotateCcw, Store, Trash2, Upload, X } from 'lucide-react';
import { createId, DEFAULT_ADMIN_PIN, formatUpdatedAt, parseCoordinates } from '../data/initialData';
import { getMarketMapImage, readFileAsDataUrl, saveMarketMapImage } from '../data/marketMapsDb';
import { ClientHistoryEntry, ClientStop, RouteItem, ScheduleByDay } from '../types/expeditor';

interface MarketMapUploadFieldProps {
  label: string;
  mapId?: string;
  pendingDataUrl: string | null;
  removed: boolean;
  onSelectFile: (dataUrl: string) => void;
  onRemove: () => void;
}

const MarketMapUploadField: React.FC<MarketMapUploadFieldProps> = ({
  label,
  mapId,
  pendingDataUrl,
  removed,
  onSelectFile,
  onRemove,
}) => {
  const [savedPreview, setSavedPreview] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (mapId && !removed && !pendingDataUrl) {
      getMarketMapImage(mapId).then((url) => {
        if (active) setSavedPreview(url);
      });
    } else {
      setSavedPreview(null);
    }
    return () => {
      active = false;
    };
  }, [mapId, removed, pendingDataUrl]);

  const previewUrl = pendingDataUrl ?? (removed ? null : savedPreview);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readFileAsDataUrl(file);
      onSelectFile(dataUrl);
    } catch {
      // Ignore read errors
    }
    e.target.value = '';
  };

  return (
    <div className="space-y-2">
      <div className="text-xs font-semibold text-slate-600">{label}</div>
      {previewUrl ? (
        <div className="border border-slate-200 rounded-xl p-2 bg-slate-50 space-y-2">
          <img
            src={previewUrl}
            alt="Предпросмотр карты рынка"
            className="w-full max-h-40 object-contain rounded-lg bg-white"
          />
          <div className="flex items-center justify-end gap-2">
            <label className="min-h-[36px] px-3 text-xs font-semibold text-blue-700 hover:bg-blue-50 rounded-lg cursor-pointer flex items-center gap-1.5 transition-colors">
              <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Заменить</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
            <button
              type="button"
              onClick={onRemove}
              className="min-h-[36px] px-3 text-xs font-semibold text-red-700 hover:bg-red-50 rounded-lg flex items-center gap-1.5 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Удалить</span>
            </button>
          </div>
        </div>
      ) : (
        <label className="min-h-[44px] px-3.5 py-2.5 bg-white border border-dashed border-slate-300 hover:border-blue-700 rounded-xl text-sm font-medium text-slate-700 flex items-center justify-center gap-2 cursor-pointer transition-colors">
          <ImagePlus className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />
          <span>Загрузить изображение карты рынка</span>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="sr-only"
          />
        </label>
      )}
    </div>
  );
};

interface PinModalProps {
  isOpen: boolean;
  currentPin: string;
  onClose: () => void;
  onSuccess: () => void;
}

export const PinModal: React.FC<PinModalProps> = ({
  isOpen,
  currentPin,
  onClose,
  onSuccess,
}) => {
  const [pinInput, setPinInput] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setPinInput('');
      setError(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const isDefaultPin = currentPin === DEFAULT_ADMIN_PIN;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === currentPin) {
      onSuccess();
      onClose();
    } else {
      setError('Неверный ПИН-код');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pin-modal-title"
    >
      <div className="w-full sm:max-w-sm bg-white rounded-t-3xl sm:rounded-2xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-blue-700" aria-hidden="true" />
            <h2 id="pin-modal-title" className="text-lg font-bold text-slate-900">
              Вход администратора
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть окно"
            className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label htmlFor="admin-pin-input" className="block text-sm font-semibold text-slate-700 mb-1.5">
              Введите ПИН-код
            </label>
            <input
              id="admin-pin-input"
              type="password"
              inputMode="numeric"
              autoFocus
              required
              value={pinInput}
              onChange={(e) => {
                setPinInput(e.target.value);
                if (error) setError(null);
              }}
              placeholder="••••"
              className="w-full min-h-[48px] px-4 bg-white border border-slate-300 rounded-xl text-lg tracking-widest font-mono-tabular text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
            />
            {error && (
              <p className="mt-1.5 text-xs font-semibold text-red-700">{error}</p>
            )}
            {isDefaultPin && (
              <p className="mt-2 text-xs text-slate-500">
                По умолчанию: <span className="font-mono-tabular font-semibold text-slate-700">1234</span> (можно изменить в разделе «Данные»)
              </p>
            )}
          </div>

          <div className="pt-1 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 text-sm font-semibold text-slate-700 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Отмена
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-xl transition-colors"
            >
              Войти
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface RouteModalProps {
  isOpen: boolean;
  initialRoute: RouteItem | null;
  dayName: string;
  onClose: () => void;
  onSave: (data: { city: string; hasMarket: boolean; marketMapId?: string }) => void;
}

export const RouteModal: React.FC<RouteModalProps> = ({
  isOpen,
  initialRoute,
  dayName,
  onClose,
  onSave,
}) => {
  const [city, setCity] = useState('');
  const [hasMarket, setHasMarket] = useState(false);
  const [pendingMapUrl, setPendingMapUrl] = useState<string | null>(null);
  const [mapRemoved, setMapRemoved] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setCity(initialRoute?.city ?? '');
      setHasMarket(Boolean(initialRoute?.hasMarket));
      setPendingMapUrl(null);
      setMapRemoved(false);
      setSaving(false);
    }
  }, [isOpen, initialRoute]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!city.trim() || saving) return;

    setSaving(true);
    let nextMapId = mapRemoved ? undefined : initialRoute?.marketMapId;

    if (!hasMarket) {
      nextMapId = undefined;
    } else if (pendingMapUrl) {
      const id = createId('map');
      await saveMarketMapImage(id, pendingMapUrl);
      nextMapId = id;
    }

    onSave({ city: city.trim(), hasMarket, marketMapId: nextMapId });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="route-modal-title"
    >
      <div className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl border border-slate-200 max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-4 shrink-0">
          <div>
            <h2 id="route-modal-title" className="text-lg font-bold text-slate-900">
              {initialRoute ? 'Редактировать маршрут' : 'Новый маршрут'}
            </h2>
            <p className="text-xs text-slate-500">{dayName}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть окно"
            className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto">
          <div>
            <label htmlFor="route-city" className="block text-sm font-semibold text-slate-700 mb-1.5">
              Город / маршрут
            </label>
            <input
              id="route-city"
              type="text"
              required
              autoFocus
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Например: Воронеж"
              className="w-full min-h-[44px] px-3.5 bg-white border border-slate-300 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
            />
          </div>

          <div className="space-y-2.5">
            <label className="min-h-[44px] flex items-center gap-3 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer select-none hover:bg-slate-100/70 transition-colors">
              <input
                type="checkbox"
                checked={hasMarket}
                onChange={(e) => setHasMarket(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-blue-700 focus:ring-blue-700"
              />
              <Store className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
              <span className="text-sm font-medium text-slate-800">
                На маршруте есть рынок
              </span>
            </label>

            {hasMarket && (
              <MarketMapUploadField
                label="Карта рынка для маршрута (изображение)"
                mapId={initialRoute?.marketMapId}
                pendingDataUrl={pendingMapUrl}
                removed={mapRemoved}
                onSelectFile={(url) => {
                  setPendingMapUrl(url);
                  setMapRemoved(false);
                }}
                onRemove={() => {
                  setPendingMapUrl(null);
                  setMapRemoved(true);
                }}
              />
            )}
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 text-sm font-semibold text-slate-700 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Отмена
            </button>
            <button
              type="submit"
              disabled={saving}
              className="min-h-[44px] px-5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-xl transition-colors"
            >
              {saving ? 'Сохранение...' : initialRoute ? 'Сохранить' : 'Добавить'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface ClientModalProps {
  isOpen: boolean;
  initialClient: ClientStop | null;
  initialPosition: number;
  totalClients: number;
  routeCity: string;
  onClose: () => void;
  onSave: (data: {
    name: string;
    address: string;
    isMarket: boolean;
    marketName: string;
    marketMapId?: string;
    coordinates: string;
    note: string;
    previousNames: ClientHistoryEntry[];
    position: number;
  }) => void;
}

export const ClientModal: React.FC<ClientModalProps> = ({
  isOpen,
  initialClient,
  initialPosition,
  totalClients,
  routeCity,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [isMarket, setIsMarket] = useState(false);
  const [marketName, setMarketName] = useState('');
  const [pendingMapUrl, setPendingMapUrl] = useState<string | null>(null);
  const [mapRemoved, setMapRemoved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [coordinates, setCoordinates] = useState('');
  const [coordError, setCoordError] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [previousNames, setPreviousNames] = useState<ClientHistoryEntry[]>([]);
  const [archiveOldName, setArchiveOldName] = useState(true);
  const [newHistoryName, setNewHistoryName] = useState('');
  const [position, setPosition] = useState(1);

  useEffect(() => {
    if (isOpen) {
      setName(initialClient?.name ?? '');
      setAddress(initialClient?.address ?? '');
      setIsMarket(Boolean(initialClient?.isMarket));
      setMarketName(initialClient?.marketName ?? '');
      setPendingMapUrl(null);
      setMapRemoved(false);
      setSaving(false);
      setCoordinates(initialClient?.coordinates ?? '');
      setCoordError(null);
      setNote(initialClient?.note ?? '');
      setPreviousNames(initialClient?.previousNames ?? []);
      setArchiveOldName(true);
      setNewHistoryName('');
      setPosition(initialClient ? initialPosition + 1 : totalClients + 1);
    }
  }, [isOpen, initialClient, initialPosition, totalClients]);

  if (!isOpen) return null;

  const maxPosition = initialClient ? Math.max(1, totalClients) : totalClients + 1;

  const handleToggleMarket = (checked: boolean) => {
    setIsMarket(checked);
    if (checked && !marketName.trim() && address.trim()) {
      setMarketName(address.trim());
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || saving) return;

    const trimmedCoords = coordinates.trim();
    let formattedCoords = '';
    if (trimmedCoords) {
      const parsed = parseCoordinates(trimmedCoords);
      if (!parsed) {
        setCoordError('Введите координаты в формате: 51.67204, 39.18430');
        return;
      }
      formattedCoords = `${parsed.lat}, ${parsed.lon}`;
    }

    setSaving(true);
    let nextMapId = mapRemoved ? undefined : initialClient?.marketMapId;
    if (!isMarket) {
      nextMapId = undefined;
    } else if (pendingMapUrl) {
      const id = createId('map');
      await saveMarketMapImage(id, pendingMapUrl);
      nextMapId = id;
    }

    const nextHistory = [...previousNames];
    const pendingManualHistory = newHistoryName.trim();
    if (
      pendingManualHistory &&
      !nextHistory.some((h) => h.name.toLowerCase() === pendingManualHistory.toLowerCase())
    ) {
      nextHistory.unshift({ name: pendingManualHistory });
    }
    const trimmedOldName = initialClient?.name.trim();
    if (
      trimmedOldName &&
      archiveOldName &&
      name.trim() !== trimmedOldName &&
      !nextHistory.some((h) => h.name.toLowerCase() === trimmedOldName.toLowerCase())
    ) {
      nextHistory.unshift({
        name: trimmedOldName,
        changedAt: new Date().toISOString(),
      });
    }

    onSave({
      name: name.trim(),
      address: isMarket ? '' : address.trim(),
      isMarket,
      marketName: isMarket ? marketName.trim() : '',
      marketMapId: nextMapId,
      coordinates: formattedCoords,
      note: note.trim(),
      previousNames: nextHistory,
      position: Math.min(Math.max(1, position), maxPosition) - 1,
    });
  };

  const nameChangedFromInitial = Boolean(
    initialClient && name.trim() && name.trim() !== initialClient.name.trim(),
  );

  const handleAddHistoryEntry = () => {
    const trimmed = newHistoryName.trim();
    if (!trimmed) return;
    if (!previousNames.some((h) => h.name.toLowerCase() === trimmed.toLowerCase())) {
      setPreviousNames((prev) => [{ name: trimmed }, ...prev]);
    }
    setNewHistoryName('');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="client-modal-title"
    >
      <div className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl border border-slate-200 max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-4 shrink-0">
          <div>
            <h2 id="client-modal-title" className="text-lg font-bold text-slate-900">
              {initialClient ? 'Редактировать клиента' : 'Добавить клиента'}
            </h2>
            <p className="text-xs text-slate-500">{routeCity}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть окно"
            className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto">
          <div>
            <label htmlFor="client-name" className="block text-sm font-semibold text-slate-700 mb-1.5">
              Клиент (ИП или ООО)
            </label>
            <input
              id="client-name"
              type="text"
              required
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Например: ООО «Вектор» или ИП Иванов"
              className="w-full min-h-[44px] px-3.5 bg-white border border-slate-300 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
            />
            {nameChangedFromInitial && initialClient && (
              <label className="mt-2 flex items-start gap-2.5 px-3 py-2 bg-amber-50/70 border border-amber-200/80 rounded-xl cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={archiveOldName}
                  onChange={(e) => setArchiveOldName(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded border-slate-300 text-blue-700 focus:ring-blue-700 shrink-0"
                />
                <span className="text-xs font-medium text-slate-700 leading-snug">
                  Сохранить «<span className="font-semibold text-slate-900">{initialClient.name}</span>» в историю («Ранее известно как»)
                </span>
              </label>
            )}
          </div>

          <div>
            <label htmlFor="client-order" className="block text-sm font-semibold text-slate-700 mb-1.5">
              Позиция в порядке выгрузки
            </label>
            <select
              id="client-order"
              value={position}
              onChange={(e) => setPosition(Number(e.target.value))}
              className="w-full min-h-[44px] px-3.5 bg-white border border-slate-300 rounded-xl text-sm text-slate-900 font-mono-tabular focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
            >
              {Array.from({ length: maxPosition }, (_, i) => i + 1).map((pos) => (
                <option key={pos} value={pos}>
                  {pos} — {pos === 1 ? 'выгрузить первым' : pos === maxPosition ? 'в конце' : `${pos}-й по счёту`}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2.5">
            <label className="min-h-[44px] flex items-center gap-3 px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer select-none hover:bg-slate-100/70 transition-colors">
              <input
                type="checkbox"
                checked={isMarket}
                onChange={(e) => handleToggleMarket(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-blue-700 focus:ring-blue-700"
              />
              <Store className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
              <span className="text-sm font-medium text-slate-800">
                Клиент на рынке (вместо адреса)
              </span>
            </label>

            {isMarket ? (
              <div className="space-y-3">
                <div>
                  <label htmlFor="client-market-name" className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Название рынка
                  </label>
                  <input
                    id="client-market-name"
                    type="text"
                    value={marketName}
                    onChange={(e) => setMarketName(e.target.value)}
                    placeholder="Например: Рынок Лютикова"
                    className="w-full min-h-[44px] px-3.5 bg-white border border-slate-300 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
                  />
                </div>
                <MarketMapUploadField
                  label="Карта рынка для точки (необязательно — если пусто, откроется карта маршрута)"
                  mapId={initialClient?.marketMapId}
                  pendingDataUrl={pendingMapUrl}
                  removed={mapRemoved}
                  onSelectFile={(url) => {
                    setPendingMapUrl(url);
                    setMapRemoved(false);
                  }}
                  onRemove={() => {
                    setPendingMapUrl(null);
                    setMapRemoved(true);
                  }}
                />
              </div>
            ) : (
              <div>
                <label htmlFor="client-address" className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Адрес (необязательно)
                </label>
                <input
                  id="client-address"
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Улица, склад"
                  className="w-full min-h-[44px] px-3.5 bg-white border border-slate-300 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
                />
              </div>
            )}
          </div>

          <div>
            <label htmlFor="client-coordinates" className="block text-sm font-semibold text-slate-700 mb-1.5">
              Координаты для навигатора (необязательно)
            </label>
            <input
              id="client-coordinates"
              type="text"
              value={coordinates}
              onChange={(e) => {
                setCoordinates(e.target.value);
                if (coordError) setCoordError(null);
              }}
              placeholder="Например: 51.67204, 39.18430"
              className="w-full min-h-[44px] px-3.5 bg-white border border-slate-300 rounded-xl text-sm font-mono-tabular text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
            />
            {coordError ? (
              <p className="mt-1 text-xs font-medium text-red-700">{coordError}</p>
            ) : (
              <p className="mt-1 text-xs text-slate-500">
                Широта и долгота через запятую (из Яндекс Карт, 2ГИС или Google Карт)
              </p>
            )}
          </div>

          <div>
            <label htmlFor="client-note" className="block text-sm font-semibold text-slate-700 mb-1.5">
              Примечание (необязательно)
            </label>
            <input
              id="client-note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Подсказка для экспедитора"
              className="w-full min-h-[44px] px-3.5 bg-white border border-slate-300 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
            />
          </div>

          <div className="pt-1 space-y-2.5">
            <label htmlFor="client-history-input" className="block text-sm font-semibold text-slate-700">
              Ранее известно как (история ИП / ООО)
            </label>
            <div className="flex items-center gap-2">
              <input
                id="client-history-input"
                type="text"
                value={newHistoryName}
                onChange={(e) => setNewHistoryName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddHistoryEntry();
                  }
                }}
                placeholder="Прежнее ИП или название магазина"
                className="flex-1 min-h-[44px] px-3.5 bg-white border border-slate-300 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
              />
              <button
                type="button"
                onClick={handleAddHistoryEntry}
                disabled={!newHistoryName.trim()}
                className="min-h-[44px] px-3.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 rounded-xl transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Добавить</span>
              </button>
            </div>
            {previousNames.length > 0 && (
              <ul className="border border-slate-200 rounded-xl divide-y divide-slate-100 bg-slate-50/60 overflow-hidden">
                {previousNames.map((entry, idx) => (
                  <li
                    key={`${entry.name}-${idx}`}
                    className="px-3 py-2 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-800 truncate">
                        {entry.name}
                      </div>
                      {entry.changedAt && (
                        <div className="text-xs text-slate-400 tabular-nums">
                          Переименовано: {formatUpdatedAt(entry.changedAt)}
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setPreviousNames((prev) => prev.filter((_, i) => i !== idx))
                      }
                      aria-label={`Удалить «${entry.name}» из истории`}
                      className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-400 hover:text-red-700 hover:bg-red-50 transition-colors shrink-0"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 text-sm font-semibold text-slate-700 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Отмена
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-xl transition-colors"
            >
              {initialClient ? 'Сохранить' : 'Добавить'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface DataModalProps {
  isOpen: boolean;
  schedule: ScheduleByDay;
  onClose: () => void;
  onChangePin: (newPin: string) => void;
  onImportSchedule: (schedule: ScheduleByDay) => void;
  onRestoreDemo: () => void;
  onClearAll: () => void;
}

export const DataModal: React.FC<DataModalProps> = ({
  isOpen,
  schedule,
  onClose,
  onChangePin,
  onImportSchedule,
  onRestoreDemo,
  onClearAll,
}) => {
  const [error, setError] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<'demo' | 'clear' | null>(null);
  const [newPin, setNewPin] = useState('');
  const [pinSaved, setPinSaved] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setError(null);
      setConfirmAction(null);
      setNewPin('');
      setPinSaved(false);
      setCopiedJson(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSaveNewPin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newPin.trim();
    if (cleaned.length < 4) {
      setError('ПИН-код должен содержать минимум 4 символа.');
      return;
    }
    onChangePin(cleaned);
    setNewPin('');
    setError(null);
    setPinSaved(true);
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(schedule, null, 2));
      setCopiedJson(true);
      setError(null);
    } catch {
      setError('Не удалось скопировать в буфер — воспользуйтесь скачиванием файла.');
    }
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(schedule, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `expeditor-routes-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Partial<ScheduleByDay>;
        if (
          !parsed ||
          !Array.isArray(parsed.tuesday) ||
          !Array.isArray(parsed.wednesday) ||
          !Array.isArray(parsed.thursday) ||
          !Array.isArray(parsed.friday) ||
          !Array.isArray(parsed.saturday)
        ) {
          setError('Файл не соответствует формату расписания Вт–Сб.');
          return;
        }
        onImportSchedule(parsed as ScheduleByDay);
        onClose();
      } catch {
        setError('Не удалось прочитать JSON-файл.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="data-modal-title"
    >
      <div className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl border border-slate-200 max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-4 shrink-0">
          <div>
            <h2 id="data-modal-title" className="text-lg font-bold text-slate-900">
              Настройки администратора
            </h2>
            <p className="text-xs text-slate-500">
              ПИН-код и управление списком маршрутов
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть окно"
            className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          {/* Change Admin PIN */}
          <form onSubmit={handleSaveNewPin} className="space-y-2">
            <label htmlFor="change-pin-input" className="block text-sm font-semibold text-slate-700">
              Сменить ПИН-код администратора
            </label>
            <div className="flex items-center gap-2">
              <input
                id="change-pin-input"
                type="password"
                inputMode="numeric"
                value={newPin}
                onChange={(e) => {
                  setNewPin(e.target.value);
                  setPinSaved(false);
                  if (error) setError(null);
                }}
                placeholder="Новый ПИН (от 4 цифр)"
                className="flex-1 min-h-[44px] px-3.5 bg-white border border-slate-300 rounded-xl text-sm font-mono-tabular text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
              />
              <button
                type="submit"
                className="min-h-[44px] px-4 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-xl transition-colors whitespace-nowrap shrink-0"
              >
                Сохранить
              </button>
            </div>
            {pinSaved && (
              <p className="text-xs font-medium text-green-700">Новый ПИН-код сохранён.</p>
            )}
          </form>

          <div className="pt-3 border-t border-slate-100 space-y-2.5">
            <button
              type="button"
              onClick={handleCopyJson}
              className="w-full min-h-[48px] px-4 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl text-sm font-semibold text-slate-800 flex items-center justify-between transition-colors"
            >
              <span>{copiedJson ? 'Данные скопированы в буфер' : 'Скопировать данные (JSON)'}</span>
              {copiedJson ? (
                <Check className="w-4 h-4 text-green-700" aria-hidden="true" />
              ) : (
                <Copy className="w-4 h-4 text-slate-500" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={handleExport}
              className="w-full min-h-[48px] px-4 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl text-sm font-semibold text-slate-800 flex items-center justify-between transition-colors"
            >
              <span>Скачать резервную копию (JSON)</span>
              <Download className="w-4 h-4 text-slate-500" aria-hidden="true" />
            </button>

            <label className="w-full min-h-[48px] px-4 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl text-sm font-semibold text-slate-800 flex items-center justify-between transition-colors cursor-pointer">
              <span>Загрузить маршруты из файла</span>
              <Upload className="w-4 h-4 text-slate-500" aria-hidden="true" />
              <input
                type="file"
                accept="application/json,.json"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
          </div>

          {error && (
            <p className="text-xs font-medium text-red-700 px-1">{error}</p>
          )}

          <div className="pt-3 border-t border-slate-100 space-y-2">
            {confirmAction === 'demo' ? (
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-3">
                <span className="text-xs font-medium text-slate-700">
                  Заменить текущие данные примером?
                </span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setConfirmAction(null)}
                    className="min-h-[36px] px-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-200 rounded-lg"
                  >
                    Нет
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onRestoreDemo();
                      onClose();
                    }}
                    className="min-h-[36px] px-3 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
                  >
                    Да
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmAction('demo')}
                className="w-full min-h-[44px] px-4 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-xl flex items-center justify-between transition-colors"
              >
                <span>Восстановить пример расписания</span>
                <RotateCcw className="w-4 h-4 text-slate-400" aria-hidden="true" />
              </button>
            )}

            {confirmAction === 'clear' ? (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-center justify-between gap-3">
                <span className="text-xs font-medium text-red-800">
                  Удалить все маршруты и клиентов?
                </span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setConfirmAction(null)}
                    className="min-h-[36px] px-2.5 text-xs font-semibold text-slate-600 hover:bg-white rounded-lg"
                  >
                    Нет
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClearAll();
                      onClose();
                    }}
                    className="min-h-[36px] px-3 text-xs font-semibold text-white bg-red-700 hover:bg-red-800 rounded-lg"
                  >
                    Очистить
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmAction('clear')}
                className="w-full min-h-[44px] px-4 text-sm font-medium text-red-700 hover:bg-red-50 rounded-xl flex items-center justify-between transition-colors"
              >
                <span>Очистить все дни для своего списка</span>
                <Trash2 className="w-4 h-4 text-red-500" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

interface NavigatorModalProps {
  client: ClientStop | null;
  onClose: () => void;
}

export const NavigatorModal: React.FC<NavigatorModalProps> = ({
  client,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
  }, [client]);

  if (!client) return null;
  const coords = parseCoordinates(client.coordinates);
  if (!coords) return null;

  const { lat, lon } = coords;
  const coordsText = `${lat}, ${lon}`;

  const handleCopyCoords = async () => {
    try {
      await navigator.clipboard.writeText(coordsText);
      setCopied(true);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="navigator-modal-title"
    >
      <div className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 id="navigator-modal-title" className="text-lg font-bold text-slate-900 truncate">
              Открыть в навигаторе
            </h2>
            <p className="text-xs text-slate-500 truncate">{client.name}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть окно"
            className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-2.5">
          {client.isMarket ? (
            <p className="text-sm font-medium text-slate-800 flex items-center gap-1.5">
              <Store className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
              <span>{client.marketName || 'На рынке'}</span>
            </p>
          ) : client.address ? (
            <p className="text-sm text-slate-700">{client.address}</p>
          ) : null}
          <div className="flex items-center justify-between gap-2 pb-2">
            <span className="text-xs font-mono-tabular font-semibold text-slate-600">
              {coordsText}
            </span>
            <button
              type="button"
              onClick={handleCopyCoords}
              className="min-h-[36px] px-2.5 text-xs font-semibold text-blue-700 hover:bg-blue-50 rounded-lg transition-colors flex items-center gap-1.5"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-green-700" aria-hidden="true" />
                  <span className="text-green-700">Скопировано</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Копировать</span>
                </>
              )}
            </button>
          </div>

          <a
            href={`geo:${lat},${lon}?q=${lat},${lon}`}
            className="w-full min-h-[48px] px-4 bg-blue-700 hover:bg-blue-800 text-white rounded-xl text-sm font-semibold flex items-center justify-between transition-colors"
          >
            <span className="flex items-center gap-2.5">
              <Navigation className="w-4 h-4" aria-hidden="true" />
              <span>Любой навигатор (на устройстве)</span>
            </span>
            <ExternalLink className="w-4 h-4 opacity-80" aria-hidden="true" />
          </a>

          <a
            href={`https://yandex.ru/maps/?ll=${lon}%2C${lat}&pt=${lon}%2C${lat}&z=16`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-h-[48px] px-4 bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 rounded-xl text-sm font-semibold flex items-center justify-between transition-colors"
          >
            <span>Яндекс Карты (показать точку)</span>
            <ExternalLink className="w-4 h-4 text-slate-400" aria-hidden="true" />
          </a>

          <a
            href={`https://2gis.ru/geo/${lon}%2C${lat}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-h-[48px] px-4 bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 rounded-xl text-sm font-semibold flex items-center justify-between transition-colors"
          >
            <span>2ГИС</span>
            <ExternalLink className="w-4 h-4 text-slate-400" aria-hidden="true" />
          </a>

          <a
            href={`https://www.google.com/maps/search/?api=1&query=${lat},${lon}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-h-[48px] px-4 bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 rounded-xl text-sm font-semibold flex items-center justify-between transition-colors"
          >
            <span>Google Карты</span>
            <ExternalLink className="w-4 h-4 text-slate-400" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
};

interface MarketMapModalProps {
  target: { title: string; subtitle?: string; mapId: string } | null;
  onClose: () => void;
}

export const MarketMapModal: React.FC<MarketMapModalProps> = ({
  target,
  onClose,
}) => {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    if (!target) {
      setImageUrl(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    getMarketMapImage(target.mapId).then((url) => {
      if (active) {
        setImageUrl(url);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [target]);

  if (!target) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="market-map-title"
    >
      <div className="w-full max-w-4xl bg-white rounded-2xl border border-slate-200 max-h-[92vh] flex flex-col overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 border-b border-slate-100 flex items-center justify-between gap-4 shrink-0">
          <div className="min-w-0 flex items-center gap-2.5">
            <Store className="w-5 h-5 text-amber-600 shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <h2 id="market-map-title" className="text-base sm:text-lg font-bold text-slate-900 truncate">
                {target.title}
              </h2>
              {target.subtitle && (
                <p className="text-xs text-slate-500 truncate">{target.subtitle}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {imageUrl && (
              <a
                href={imageUrl}
                download={`market-map-${Date.now()}.png`}
                aria-label="Скачать карту рынка"
                className="min-h-[44px] px-3 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-100 rounded-xl flex items-center gap-1.5 transition-colors"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span className="hidden sm:inline">Скачать</span>
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Закрыть карту рынка"
              className="min-h-[44px] min-w-[44px] -mr-1 flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto bg-slate-100 p-2 sm:p-4 flex items-center justify-center min-h-[260px]">
          {loading ? (
            <p className="text-sm text-slate-500">Загрузка карты...</p>
          ) : imageUrl ? (
            <img
              src={imageUrl}
              alt={target.title}
              className="max-w-full max-h-[75vh] object-contain rounded-lg shadow-xs bg-white"
            />
          ) : (
            <p className="text-sm text-slate-600 text-center px-4">
              Изображение карты рынка не найдено на этом устройстве.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

interface ClientHistoryModalProps {
  client: ClientStop | null;
  isAdmin: boolean;
  onClose: () => void;
  onEditClient: (client: ClientStop) => void;
}

export const ClientHistoryModal: React.FC<ClientHistoryModalProps> = ({
  client,
  isAdmin,
  onClose,
  onEditClient,
}) => {
  if (!client) return null;

  const history = client.previousNames ?? [];
  const locationLabel = client.isMarket
    ? client.marketName || 'На рынке'
    : client.address;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="client-history-title"
    >
      <div className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl border border-slate-200 max-h-[85vh] flex flex-col overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-4 shrink-0">
          <div className="min-w-0 flex items-center gap-2.5">
            <History className="w-5 h-5 text-slate-600 shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <h2 id="client-history-title" className="text-lg font-bold text-slate-900 truncate">
                Ранее известно как
              </h2>
              {locationLabel && (
                <p className="text-xs text-slate-500 truncate">{locationLabel}</p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть историю ИП"
            className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          <div className="p-3.5 bg-blue-50/70 border border-blue-200/70 rounded-xl">
            <div className="text-xs font-semibold text-blue-700">Сейчас на точке</div>
            <div className="mt-0.5 text-base font-bold text-slate-900 break-words">
              {client.name}
            </div>
            {locationLabel && (
              <div className="mt-1 text-xs text-slate-600 break-words">{locationLabel}</div>
            )}
          </div>

          <div>
            <div className="text-xs font-semibold text-slate-500 mb-2">
              История смены ИП / ООО
            </div>
            {history.length === 0 ? (
              <p className="text-sm text-slate-500">
                Прежние названия для этой точки не добавлены.
              </p>
            ) : (
              <ol className="border border-slate-200 rounded-xl divide-y divide-slate-100 bg-white overflow-hidden">
                {history.map((entry, idx) => (
                  <li key={`${entry.name}-${idx}`} className="px-4 py-3">
                    <div className="text-sm font-semibold text-slate-900 break-words">
                      {entry.name}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500 tabular-nums">
                      {entry.changedAt
                        ? `Заменено: ${formatUpdatedAt(entry.changedAt)}`
                        : 'Прежний владелец / название'}
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </div>

          <div className="pt-1 flex items-center justify-end gap-2">
            {isAdmin && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEditClient(client);
                }}
                className="min-h-[44px] px-4 text-sm font-semibold text-blue-700 hover:bg-blue-50 rounded-xl transition-colors"
              >
                Редактировать
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-colors"
            >
              Закрыть
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
