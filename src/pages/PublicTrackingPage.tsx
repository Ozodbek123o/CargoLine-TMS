import React, { useEffect, useState } from 'react';
import { Clock3, MapPin, PackageCheck, Search, Truck } from 'lucide-react';
import { CITIES } from '../data/geography';
import { backendConfiguration } from '../lib/supabase';
import type { Language, OrderStatus } from '../types/tms';

interface PublicShipment {
  reference: string;
  status: OrderStatus;
  origin_city_id: string;
  destination_city_id: string;
  progress: number;
  eta: string | null;
  updated_at: string;
}

const copy = {
  uz: {
    title: 'Yukni kuzatish',
    subtitle: 'Yuk holatini bilish uchun kuzatuv havolasidagi kodni kiriting.',
    code: 'Kuzatuv kodi',
    search: 'Kuzatish',
    loading: 'Yuk ma’lumotlari qidirilmoqda…',
    notFound: 'Bu kod bo‘yicha yuk topilmadi. Kodni tekshirib qayta urinib ko‘ring.',
    unavailable: 'Kuzatuv xizmati hozircha mavjud emas. Yuboruvchi bilan bog‘laning.',
    status: 'Holati',
    route: 'Yo‘nalish',
    eta: 'Yetib borish vaqti',
    progress: 'Yo‘l holati',
    updated: 'Oxirgi yangilanish',
    statuses: {
      pending: 'Kutilmoqda',
      in_transit: 'Yo‘lda',
      delivered: 'Yetkazildi',
      delayed: 'Kechikmoqda',
    },
  },
  en: {
    title: 'Track your shipment',
    subtitle: 'Enter the code from your tracking link to view shipment progress.',
    code: 'Tracking code',
    search: 'Track shipment',
    loading: 'Looking up shipment…',
    notFound: 'No shipment found for this code. Check it and try again.',
    unavailable: 'Tracking is currently unavailable. Please contact the sender.',
    status: 'Status',
    route: 'Route',
    eta: 'Estimated arrival',
    progress: 'Journey progress',
    updated: 'Last updated',
    statuses: {
      pending: 'Pending',
      in_transit: 'In transit',
      delivered: 'Delivered',
      delayed: 'Delayed',
    },
  },
  ru: {
    title: 'Отслеживание груза',
    subtitle: 'Введите код из ссылки для отслеживания груза.',
    code: 'Код отслеживания',
    search: 'Отследить',
    loading: 'Поиск информации о грузе…',
    notFound: 'Груз с таким кодом не найден. Проверьте код и попробуйте снова.',
    unavailable: 'Отслеживание временно недоступно. Свяжитесь с отправителем.',
    status: 'Статус',
    route: 'Маршрут',
    eta: 'Ожидаемое прибытие',
    progress: 'Прогресс доставки',
    updated: 'Обновлено',
    statuses: {
      pending: 'Ожидает',
      in_transit: 'В пути',
      delivered: 'Доставлен',
      delayed: 'Задерживается',
    },
  },
} satisfies Record<Language, {
  title: string;
  subtitle: string;
  code: string;
  search: string;
  loading: string;
  notFound: string;
  unavailable: string;
  status: string;
  route: string;
  eta: string;
  progress: string;
  updated: string;
  statuses: Record<OrderStatus, string>;
}>;

const trackingCodePattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseShipment(value: unknown): PublicShipment | null {
  if (!isRecord(value)) return null;
  const { reference, status, origin_city_id, destination_city_id, progress, eta, updated_at } = value;
  if (
    typeof reference !== 'string' ||
    (status !== 'pending' && status !== 'in_transit' && status !== 'delivered' && status !== 'delayed') ||
    typeof origin_city_id !== 'string' ||
    typeof destination_city_id !== 'string' ||
    typeof progress !== 'number' ||
    !Number.isFinite(progress) ||
    typeof updated_at !== 'string' ||
    (eta !== null && typeof eta !== 'string')
  ) {
    return null;
  }
  return {
    reference,
    status,
    origin_city_id,
    destination_city_id,
    progress: Math.max(0, Math.min(100, progress)),
    eta,
    updated_at,
  };
}

function formatDate(value: string | null, language: Language): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat(
    language === 'uz' ? 'uz-UZ' : language === 'ru' ? 'ru-RU' : 'en',
    { dateStyle: 'medium', timeStyle: 'short' }
  ).format(date);
}

export const PublicTrackingPage: React.FC = () => {
  const searchParams = new URLSearchParams(window.location.search);
  const initialCode = searchParams.get('code') ?? '';
  const languageParam = searchParams.get('lang');
  const language: Language =
    languageParam === 'en' || languageParam === 'ru' ? languageParam : 'uz';
  const text = copy[language];
  const [code, setCode] = useState(initialCode);
  const [submittedCode, setSubmittedCode] = useState(initialCode);
  const [shipment, setShipment] = useState<PublicShipment | null>(null);
  const [state, setState] = useState<'idle' | 'loading' | 'found' | 'not_found' | 'unavailable'>(
    'idle'
  );

  useEffect(() => {
    if (!submittedCode) {
      setState('idle');
      setShipment(null);
      return;
    }
    let active = true;
    setState('loading');
    setShipment(null);
    const client =
      backendConfiguration.mode === 'supabase' ? backendConfiguration.client : null;

    if (!client) {
      setState('unavailable');
      return () => {
        active = false;
      };
    }
    if (!trackingCodePattern.test(submittedCode)) {
      setState('not_found');
      return () => {
        active = false;
      };
    }

    void client
      .rpc('get_public_shipment_tracking', { tracking_code: submittedCode })
      .then(
        ({ data, error }) => {
          if (!active) return;
          if (error) {
            console.error('Public shipment lookup failed:', error.message);
            setState('unavailable');
            return;
          }
          const row = Array.isArray(data) ? parseShipment(data[0]) : null;
          if (!row) {
            setState('not_found');
            return;
          }
          setShipment(row);
          setState('found');
        },
        (error: unknown) => {
          if (!active) return;
          console.error('Public shipment lookup failed:', error);
          setState('unavailable');
        }
      );

    return () => {
      active = false;
    };
  }, [submittedCode]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const cleanCode = code.trim();
    setCode(cleanCode);
    setSubmittedCode(cleanCode);
    const nextUrl = new URL(window.location.href);
    if (cleanCode) nextUrl.searchParams.set('code', cleanCode);
    else nextUrl.searchParams.delete('code');
    window.history.replaceState(null, '', nextUrl);
  };

  const origin = shipment
    ? CITIES.find((city) => city.id === shipment.origin_city_id)?.name[language] ??
      shipment.origin_city_id
    : '';
  const destination = shipment
    ? CITIES.find((city) => city.id === shipment.destination_city_id)?.name[language] ??
      shipment.destination_city_id
    : '';

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10 text-slate-100">
      <section className="w-full max-w-xl rounded-3xl border border-white/10 bg-slate-900/90 p-6 shadow-2xl sm:p-9">
        <div className="mb-7 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-400 text-slate-950">
            <Truck className="h-6 w-6" />
          </div>
          <div>
            <div className="font-display text-lg font-extrabold">CargoLine TMS</div>
            <p className="text-xs text-slate-400">{text.title}</p>
          </div>
          <div className="ml-auto flex gap-1">
            {(['uz', 'en', 'ru'] as const).map((value) => {
              const nextUrl = new URL(window.location.href);
              nextUrl.searchParams.set('lang', value);
              return (
                <a
                  key={value}
                  href={nextUrl.toString()}
                  className={`rounded-full px-2 py-1 text-[10px] font-bold uppercase ${
                    language === value ? 'bg-amber-400 text-slate-950' : 'text-slate-400'
                  }`}
                >
                  {value}
                </a>
              );
            })}
          </div>
        </div>

        <h1 className="font-display text-2xl font-extrabold">{text.title}</h1>
        <p className="mt-2 text-sm text-slate-400">{text.subtitle}</p>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-3 sm:flex-row">
          <label className="sr-only" htmlFor="tracking-code">{text.code}</label>
          <input
            id="tracking-code"
            value={code}
            onChange={(event) => setCode(event.target.value)}
            placeholder={text.code}
            autoComplete="off"
            className="min-w-0 flex-1 rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-amber-400"
          />
          <button
            type="submit"
            disabled={state === 'loading'}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-amber-300 disabled:opacity-60"
          >
            <Search className="h-4 w-4" />
            {text.search}
          </button>
        </form>

        {state === 'loading' && (
          <p role="status" className="mt-6 text-sm text-slate-300">{text.loading}</p>
        )}
        {state === 'not_found' && (
          <p role="alert" className="mt-6 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200">
            {text.notFound}
          </p>
        )}
        {state === 'unavailable' && (
          <p role="alert" className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
            {text.unavailable}
          </p>
        )}
        {state === 'found' && shipment && (
          <section aria-live="polite" className="mt-6 rounded-2xl border border-white/10 bg-slate-950/70 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-sm font-bold text-amber-300">{shipment.reference}</span>
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                {text.statuses[shipment.status]}
              </span>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-white/10 p-4">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <MapPin className="h-4 w-4 text-sky-400" /> {text.route}
                </div>
                <p className="mt-2 text-sm font-semibold">{origin} → {destination}</p>
              </div>
              <div className="rounded-xl border border-white/10 p-4">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <Clock3 className="h-4 w-4 text-amber-400" /> {text.eta}
                </div>
                <p className="mt-2 text-sm font-semibold">{formatDate(shipment.eta, language)}</p>
              </div>
            </div>
            <div className="mt-5">
              <div className="mb-2 flex items-center justify-between text-xs text-slate-400">
                <span className="flex items-center gap-2">
                  <PackageCheck className="h-4 w-4 text-emerald-400" /> {text.progress}
                </span>
                <span>{Math.round(shipment.progress)}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sky-400 to-emerald-400 transition-all"
                  style={{ width: `${shipment.progress}%` }}
                />
              </div>
            </div>
            <p className="mt-4 text-right text-[11px] text-slate-500">
              {text.updated}: {formatDate(shipment.updated_at, language)}
            </p>
          </section>
        )}
      </section>
    </main>
  );
};

export default PublicTrackingPage;
