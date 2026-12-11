import React, { useCallback, useEffect, useState } from 'react';
import { Clock3, LogOut, MapPin, PackageCheck, RefreshCw, Truck } from 'lucide-react';
import { useSupabaseAuth } from '../context/SupabaseAuthContext';
import { CITIES } from '../data/geography';
import { OrganizationChatPage } from './OrganizationChatPage';
import type { OrderStatus } from '../types/tms';

interface DriverShipment {
  id: string;
  reference: string;
  cargoDescription: string;
  originCityId: string;
  destCityId: string;
  status: OrderStatus;
  progress: number;
  eta: string | null;
  updatedAt: string;
  truckCode: string;
  truckPlate: string;
  hasProofOfDelivery: boolean;
}

interface DriverPortalProps {
  demoMode?: boolean;
  onDemoSignOut?: () => void;
}

const DEMO_DRIVER_SHIPMENTS: DriverShipment[] = [
  {
    id: 'local-driver-shipment-1',
    reference: 'CL-2026-0042',
    cargoDescription: 'Maishiy texnika',
    originCityId: 'tashkent',
    destCityId: 'samarkand',
    status: 'in_transit',
    progress: 35,
    eta: '2026-12-12T10:00:00.000Z',
    updatedAt: '2026-12-11T12:00:00.000Z',
    truckCode: 'CL-TR-042',
    truckPlate: '01 A 042 AA',
    hasProofOfDelivery: false,
  },
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseDriverShipment(value: unknown): DriverShipment {
  if (!isRecord(value)) throw new Error('Reys ma’lumoti noto‘g‘ri formatda.');
  const status = value.status;
  if (
    typeof value.id !== 'string' ||
    typeof value.reference !== 'string' ||
    typeof value.cargo_description !== 'string' ||
    typeof value.origin_city_id !== 'string' ||
    typeof value.destination_city_id !== 'string' ||
    (status !== 'pending' && status !== 'in_transit' && status !== 'delivered' && status !== 'delayed') ||
    typeof value.progress !== 'number' ||
    !Number.isFinite(value.progress) ||
    (value.eta !== null && typeof value.eta !== 'string') ||
    typeof value.updated_at !== 'string' ||
    typeof value.truck_code !== 'string' ||
    typeof value.truck_plate !== 'string' ||
    typeof value.has_proof_of_delivery !== 'boolean'
  ) {
    throw new Error('Reys ma’lumotlari to‘liq emas.');
  }
  return {
    id: value.id,
    reference: value.reference,
    cargoDescription: value.cargo_description,
    originCityId: value.origin_city_id,
    destCityId: value.destination_city_id,
    status,
    progress: Math.max(0, Math.min(100, value.progress)),
    eta: value.eta,
    updatedAt: value.updated_at,
    truckCode: value.truck_code,
    truckPlate: value.truck_plate,
    hasProofOfDelivery: value.has_proof_of_delivery,
  };
}

const statusLabels: Record<OrderStatus, string> = {
  pending: 'Kutilmoqda',
  in_transit: 'Yo‘lda',
  delivered: 'Yetkazildi',
  delayed: 'Kechikmoqda',
};

function cityName(cityId: string): string {
  return CITIES.find((city) => city.id === cityId)?.name.uz ?? cityId;
}

function formatEta(value: string | null): string {
  if (!value) return 'Aniq emas';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Aniq emas';
  return new Intl.DateTimeFormat('uz-UZ', { dateStyle: 'medium', timeStyle: 'short' }).format(date);
}

export const DriverPortal: React.FC<DriverPortalProps> = ({ demoMode = false, onDemoSignOut }) => {
  const auth = useSupabaseAuth();
  const [shipments, setShipments] = useState<DriverShipment[]>(
    demoMode ? DEMO_DRIVER_SHIPMENTS : []
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [notice, setNotice] = useState('');
  const driverName = demoMode
    ? 'Haydovchi'
    : typeof auth.user?.user_metadata?.full_name === 'string'
      ? auth.user.user_metadata.full_name
      : auth.user?.email ?? 'Haydovchi';

  const loadShipments = useCallback(async () => {
    if (demoMode) {
      setLoading(false);
      return;
    }
    if (!auth.client || !auth.organization) {
      setError('Tashkilot seansi topilmadi. Qaytadan tizimga kiring.');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const { data, error: loadError } = await auth.client.rpc('get_driver_shipments', {
        target_organization_id: auth.organization.id,
      });
      if (loadError) throw loadError;
      if (!Array.isArray(data)) throw new Error('Reyslar ro‘yxatini o‘qib bo‘lmadi.');
      setShipments(data.map(parseDriverShipment));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Reyslarni yuklab bo‘lmadi.');
    } finally {
      setLoading(false);
    }
  }, [auth.client, auth.organization, demoMode]);

  useEffect(() => {
    void loadShipments();
  }, [loadShipments]);

  const updateStatus = async (shipment: DriverShipment, nextStatus: OrderStatus) => {
    setBusyAction(shipment.id);
    setError('');
    setNotice('');
    try {
      if (demoMode) {
        setShipments((current) =>
          current.map((item) =>
            item.id === shipment.id
              ? {
                  ...item,
                  status: nextStatus,
                  progress:
                    nextStatus === 'delivered'
                      ? 100
                      : nextStatus === 'in_transit'
                        ? Math.max(item.progress, 50)
                        : item.progress,
                  updatedAt: new Date().toISOString(),
                }
              : item
          )
        );
        setNotice(`${shipment.reference}: ${statusLabels[nextStatus]}`);
        return;
      }
      if (!auth.client) throw new Error('Tashkilot seansi topilmadi. Qaytadan tizimga kiring.');
      const { error: updateError } = await auth.client.rpc('update_driver_shipment_status', {
        target_shipment_id: shipment.id,
        next_status: nextStatus,
      });
      if (updateError) throw updateError;
      setNotice(`${shipment.reference}: ${statusLabels[nextStatus]}`);
      await loadShipments();
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : 'Reys holatini yangilab bo‘lmadi.');
    } finally {
      setBusyAction(null);
    }
  };

  const uploadProof = async (shipment: DriverShipment, file: File) => {
    if (!demoMode && (!auth.client || !auth.organization)) {
      setError('Tashkilot seansi topilmadi. Qaytadan tizimga kiring.');
      return;
    }
    if (!['application/pdf', 'image/jpeg', 'image/png'].includes(file.type)) {
      setError('POD uchun PDF, JPG yoki PNG fayl tanlang.');
      return;
    }
    if (file.size < 1 || file.size > 20 * 1024 * 1024) {
      setError('Fayl hajmi 20 MB dan oshmasligi kerak.');
      return;
    }
    setBusyAction(shipment.id);
    setError('');
    setNotice('');
    if (demoMode) {
      setShipments((current) =>
        current.map((item) =>
          item.id === shipment.id ? { ...item, hasProofOfDelivery: true } : item
        )
      );
      setNotice('Hujjat oynada qayd etildi, serverga yuklanmadi.');
      setBusyAction(null);
      return;
    }
    if (!auth.client || !auth.organization) return;
    const safeName = file.name.replace(/[^A-Za-z0-9._-]/g, '_').slice(-120) || 'proof.pdf';
    const objectPath =
      `${auth.organization.id}/${shipment.id}/pod/${crypto.randomUUID()}-${safeName}`;
    try {
      const { error: uploadError } = await auth.client.storage
        .from('shipment-documents')
        .upload(objectPath, file, { contentType: file.type, upsert: false });
      if (uploadError) throw uploadError;

      const { error: recordError } = await auth.client.from('shipment_documents').insert({
        organization_id: auth.organization.id,
        shipment_id: shipment.id,
        document_type: 'pod',
        file_name: file.name,
        object_path: objectPath,
        content_type: file.type,
        file_size_bytes: file.size,
      });
      if (recordError) {
        const { error: cleanupError } = await auth.client.storage
          .from('shipment-documents')
          .remove([objectPath]);
        if (cleanupError) {
          throw new Error(`${recordError.message} Cleanup failed: ${cleanupError.message}`);
        }
        throw recordError;
      }

      setNotice('Yetkazilganlik hujjati yuklandi.');
      await loadShipments();
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'POD faylini yuklab bo‘lmadi.');
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-5 text-slate-100 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-3xl">
        <header className="mb-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-400 text-slate-950">
              <Truck className="h-6 w-6" />
            </div>
            <div>
              <p className="font-display text-lg font-extrabold">CargoLine Driver</p>
              <p className="max-w-[200px] truncate text-xs text-slate-400">{driverName}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void loadShipments()}
              disabled={loading}
              aria-label="Reyslarni yangilash"
              className="rounded-xl border border-white/10 p-2.5 text-slate-300 hover:bg-white/5 disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => {
                if (demoMode) {
                  onDemoSignOut?.();
                  return;
                }
                void auth.signOut().catch((signOutError: unknown) =>
                  setError(signOutError instanceof Error ? signOutError.message : 'Chiqib bo‘lmadi.')
                );
              }}
              aria-label="Tizimdan chiqish"
              className="rounded-xl border border-white/10 p-2.5 text-slate-300 hover:bg-white/5"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </header>

        <section className="mb-5">
          <h1 className="font-display text-2xl font-extrabold">Mening reyslarim</h1>
          <p className="mt-1 text-sm text-slate-400">
            Sizga biriktirilgan yuklar va bajarilishi kerak bo‘lgan ishlar.
          </p>
        </section>

        {error && (
          <p role="alert" className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">
            {error}
          </p>
        )}
        {notice && (
          <p role="status" className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-200">
            {notice}
          </p>
        )}

        {loading ? (
          <p role="status" className="py-12 text-center text-sm text-slate-400">Reyslar yuklanmoqda…</p>
        ) : shipments.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-slate-900 p-8 text-center">
            <Truck className="mx-auto h-8 w-8 text-slate-500" />
            <p className="mt-3 font-semibold">Hozircha reys biriktirilmagan</p>
            <p className="mt-1 text-sm text-slate-400">Dispetcher sizga reys biriktirganda shu yerda ko‘rinadi.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {shipments.map((shipment) => (
              <article key={shipment.id} className="rounded-2xl border border-white/10 bg-slate-900 p-4 shadow-xl sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-sm font-bold text-amber-300">{shipment.reference}</p>
                    <p className="mt-1 text-sm font-semibold">{shipment.cargoDescription}</p>
                  </div>
                  <span className="rounded-full border border-sky-500/30 bg-sky-500/10 px-3 py-1 text-xs font-semibold text-sky-200">
                    {statusLabels[shipment.status]}
                  </span>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-white/10 p-3">
                    <p className="flex items-center gap-2 text-xs text-slate-400">
                      <MapPin className="h-4 w-4 text-sky-400" /> Yo‘nalish
                    </p>
                    <p className="mt-1 text-sm font-semibold">
                      {cityName(shipment.originCityId)} → {cityName(shipment.destCityId)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/10 p-3">
                    <p className="flex items-center gap-2 text-xs text-slate-400">
                      <Truck className="h-4 w-4 text-amber-400" /> Transport
                    </p>
                    <p className="mt-1 text-sm font-semibold">{shipment.truckCode} · {shipment.truckPlate}</p>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="mb-2 flex justify-between text-xs text-slate-400">
                    <span>Yetkazib berish jarayoni</span>
                    <span>{Math.round(shipment.progress)}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                    <div className="h-full rounded-full bg-gradient-to-r from-sky-400 to-emerald-400" style={{ width: `${shipment.progress}%` }} />
                  </div>
                </div>

                <p className="mt-3 flex items-center gap-2 text-xs text-slate-400">
                  <Clock3 className="h-4 w-4" /> Yetib borish vaqti: {formatEta(shipment.eta)}
                </p>

                <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-4">
                  {shipment.status === 'pending' && (
                    <button
                      type="button"
                      onClick={() => void updateStatus(shipment, 'in_transit')}
                      disabled={busyAction === shipment.id}
                      className="rounded-xl bg-sky-400 px-4 py-2.5 text-xs font-bold text-slate-950 disabled:opacity-50"
                    >
                      Yo‘lga chiqdim
                    </button>
                  )}
                  {(shipment.status === 'in_transit' || shipment.status === 'delayed') && (
                    <>
                      {shipment.status === 'in_transit' ? (
                        <button
                          type="button"
                          onClick={() => void updateStatus(shipment, 'delayed')}
                          disabled={busyAction === shipment.id}
                          className="rounded-xl border border-amber-500/30 px-4 py-2.5 text-xs font-semibold text-amber-200 disabled:opacity-50"
                        >
                          Kechikish haqida xabar
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => void updateStatus(shipment, 'in_transit')}
                          disabled={busyAction === shipment.id}
                          className="rounded-xl border border-sky-500/30 px-4 py-2.5 text-xs font-semibold text-sky-200 disabled:opacity-50"
                        >
                          Yo‘l davom etmoqda
                        </button>
                      )}
                      {!shipment.hasProofOfDelivery && (
                        <label className="cursor-pointer rounded-xl border border-white/15 px-4 py-2.5 text-center text-xs font-semibold hover:bg-white/5">
                          POD hujjatini yuklash
                          <input
                            type="file"
                            accept="application/pdf,image/jpeg,image/png"
                            className="sr-only"
                            disabled={busyAction === shipment.id}
                            onChange={(event) => {
                              const file = event.target.files?.[0];
                              if (file) void uploadProof(shipment, file);
                              event.currentTarget.value = '';
                            }}
                          />
                        </label>
                      )}
                      {shipment.hasProofOfDelivery && (
                        <button
                          type="button"
                          onClick={() => void updateStatus(shipment, 'delivered')}
                          disabled={busyAction === shipment.id}
                          className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-4 py-2.5 text-xs font-bold text-slate-950 disabled:opacity-50"
                        >
                          <PackageCheck className="h-4 w-4" /> Yetkazildi
                        </button>
                      )}
                    </>
                  )}
                  {shipment.status === 'delivered' && (
                    <span className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-300">
                      <PackageCheck className="h-4 w-4" /> Yetkazib berildi
                    </span>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
        <OrganizationChatPage authorName={driverName} language="uz" />
      </div>
    </main>
  );
};
