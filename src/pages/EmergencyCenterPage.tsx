import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Plus,
  Route,
  ShieldCheck,
  X,
} from 'lucide-react';
import { WorldMap } from '../components/map/WorldMap';
import { CITIES } from '../data/geography';
import { useTMS } from '../context/TMSContext';

export const EmergencyCenterPage: React.FC = () => {
  const {
    t,
    language,
    incidents,
    liveHazards,
    liveHazardStatus,
    liveHazardsUpdatedAt,
    liveHazardError,
    trucks,
    applyIncidentReroute,
    resolveIncident,
    reportIncident,
    setActiveTab,
  } = useTMS();

  const activeIncidents = incidents.filter((i) => !i.resolved);
  const [selectedHazardId, setSelectedHazardId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string>(
    activeIncidents[0]?.id ?? incidents[0]?.id ?? ''
  );
  const [reportOpen, setReportOpen] = useState(false);
  const [newHighway, setNewHighway] = useState('Panama Canal Sector');
  const [newTitle, setNewTitle] = useState('Draft Restriction & Lock Delay');
  const [newCityId, setNewCityId] = useState('new_york');

  const selectedIncident =
    incidents.find((i) => i.id === selectedId) ?? activeIncidents[0] ?? null;
  const selectedHazard = liveHazards.find((hazard) => hazard.id === selectedHazardId) ?? null;

  const affectedTruckObjects = selectedIncident
    ? trucks.filter((tr) => selectedIncident.affectedTruckIds.includes(tr.id))
    : [];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-500/20 text-red-400">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <h1 className="font-display text-2xl font-extrabold">{t.emergency.title}</h1>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-500/35 bg-orange-500/15 px-3 py-1 text-xs font-bold text-orange-400">
            <span className="h-2 w-2 rounded-full bg-orange-400 animate-pulse" />
            {t.emergency.live} ({activeIncidents.length})
          </span>
        </div>

        <button
          onClick={() => setReportOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl border border-red-500/35 bg-red-500/15 px-4 py-2 text-xs font-bold text-red-300 transition hover:bg-red-500/25"
        >
          <Plus className="h-4 w-4" />
          <span>{t.emergency.reportIncident}</span>
        </button>
      </div>

      {/* Top Red Alert Banner (Mockup 3) */}
      {selectedIncident && !selectedIncident.resolved ? (
        <div className="animate-alert-breathe relative overflow-hidden rounded-2xl border border-red-500/45 bg-gradient-to-r from-red-950/90 via-red-900/50 to-slate-950/90 p-5">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-red-400/50 bg-red-500/25 text-red-300">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <div>
                <h2 className="font-display text-lg font-extrabold text-white sm:text-xl">
                  {selectedIncident.title[language]}
                </h2>
                <p className="mt-0.5 text-sm text-red-100/90">
                  {selectedIncident.description[language]}
                </p>
              </div>
            </div>
            <span className="shrink-0 font-mono-num text-xs font-semibold text-red-200/80">
              {selectedIncident.reportedAgo}
            </span>
          </div>
        </div>
      ) : (
        <div className="tms-card flex items-center gap-4 rounded-2xl border border-emerald-500/35 bg-emerald-500/10 p-5">
          <ShieldCheck className="h-8 w-8 text-emerald-400" />
          <div>
            <h2 className="font-display text-lg font-bold text-emerald-300">
              {t.emergency.allClearTitle}
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">{t.emergency.allClearDesc}</p>
          </div>
        </div>
      )}

      {/* Incident Selector Pills */}
      {incidents.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {incidents.map((inc) => (
            <button
              key={inc.id}
              onClick={() => setSelectedId(inc.id)}
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                selectedIncident?.id === inc.id
                  ? 'border-[var(--border-glow)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  inc.resolved
                    ? 'bg-emerald-400'
                    : inc.severity === 'critical'
                    ? 'bg-red-500'
                    : 'bg-amber-400'
                }`}
              />
              <span>{inc.highway}</span>
            </button>
          ))}
        </div>
      )}

      {/* Middle Map + Affected Area Card (Mockup 3) */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <WorldMap
            mode="emergency"
            trucks={trucks}
            incidents={incidents}
            liveHazards={liveHazards}
            selectedHazard={selectedHazard}
            onSelectHazard={setSelectedHazardId}
            activeIncident={selectedIncident}
            onSelectIncident={(inc) => {
              setSelectedHazardId(null);
              setSelectedId(inc.id);
            }}
            className="h-[390px] sm:h-[430px]"
          />
        </div>

        {/* Affected Area Card */}
        <div className="tms-card flex flex-col justify-between rounded-2xl p-5 xl:col-span-4">
          {selectedIncident ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold">{t.emergency.affectedArea}</span>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-red-400">
                  <span className="h-2 w-2 rounded-full bg-red-500" />
                  {selectedIncident.highway}
                </span>
              </div>

              <div className="overflow-hidden rounded-xl border border-[var(--border-subtle)]">
                <img
                  src={selectedIncident.imageUrl ?? '/images/flood-highway.jpg'}
                  alt={selectedIncident.highway}
                  className="h-36 w-full object-cover"
                />
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-secondary)]">{t.emergency.affectedTrucks}</span>
                  <span className="font-mono-num font-bold">
                    {affectedTruckObjects.length > 0
                      ? affectedTruckObjects.map((tr) => tr.code).join(', ')
                      : '0'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-secondary)]">{t.emergency.detourImpact}</span>
                  <span className="font-mono-num font-semibold text-amber-400">
                    +{selectedIncident.detourExtraKm} {t.common.km} / +{selectedIncident.detourExtraMin} min
                  </span>
                </div>
              </div>

              {!selectedIncident.resolved && (
                <div className="space-y-2 pt-2">
                  <button
                    onClick={() => applyIncidentReroute(selectedIncident.id)}
                    disabled={selectedIncident.rerouteApplied}
                    className={`flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition ${
                      selectedIncident.rerouteApplied
                        ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                        : 'border border-red-500/45 bg-red-500/20 text-red-200 hover:bg-red-500/30'
                    }`}
                  >
                    <Route className="h-4 w-4" />
                    <span>
                      {selectedIncident.rerouteApplied
                        ? t.emergency.alternativeApplied
                        : t.emergency.applyReroute}
                    </span>
                  </button>

                  <button
                    onClick={() => resolveIncident(selectedIncident.id)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] py-2 text-xs font-semibold text-[var(--text-secondary)] transition hover:border-emerald-500/40 hover:text-emerald-400"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>{t.emergency.resolveIncident}</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="py-12 text-center text-sm text-[var(--text-muted)]">
              {t.emergency.allClearTitle}
            </div>
          )}
        </div>
      </div>

      <section className="tms-card space-y-4 rounded-2xl p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold">{t.emergency.nasaFeedTitle}</h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              {liveHazardStatus === 'live'
                ? t.emergency.nasaFeedLive
                : liveHazardStatus === 'refreshing'
                ? t.emergency.nasaFeedUpdating
                : liveHazardStatus === 'error'
                ? t.emergency.nasaFeedError
                : t.emergency.nasaFeedLoading}
              {liveHazardsUpdatedAt && (
                <span>
                  {' · '}{t.emergency.nasaUpdated}:{' '}
                  {new Date(liveHazardsUpdatedAt).toLocaleTimeString(language)}
                </span>
              )}
            </p>
          </div>
          <a
            href="https://eonet.gsfc.nasa.gov/"
            target="_blank"
            rel="noreferrer"
            className="text-xs font-semibold text-sky-400 hover:underline"
          >
            NASA EONET ↗
          </a>
        </div>

        {liveHazardError && (
          <p role="status" className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-300">
            {liveHazardError}
          </p>
        )}

        {liveHazards.length === 0 && liveHazardStatus === 'live' ? (
          <p className="text-sm text-[var(--text-secondary)]">{t.emergency.nasaFeedEmpty}</p>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {liveHazards.slice(0, 6).map((hazard) => (
              <article
                key={hazard.id}
                className={`overflow-hidden rounded-xl border bg-[var(--bg-surface)] ${
                  selectedHazard?.id === hazard.id
                    ? 'border-[var(--border-glow)]'
                    : 'border-[var(--border-subtle)]'
                }`}
              >
                <button
                  type="button"
                  aria-expanded={selectedHazard?.id === hazard.id}
                  onClick={() => setSelectedHazardId(hazard.id)}
                  className="w-full p-3 text-left transition hover:bg-[var(--bg-surface-hover)]"
                >
                  <p className="text-sm font-bold">{hazard.title}</p>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    {hazard.category}
                    {hazard.occurredAt && ` · ${new Date(hazard.occurredAt).toLocaleString(language)}`}
                  </p>
                </button>
                {selectedHazard?.id === hazard.id && (
                  <div className="border-t border-[var(--border-subtle)] px-3 py-2">
                    <span className="text-[11px] text-[var(--text-secondary)]">
                      {t.emergency.coordinates}: {hazard.latitude.toFixed(2)}, {hazard.longitude.toFixed(2)}
                    </span>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Bottom Recommended Route Bar (Mockup 3) */}
      {selectedIncident && !selectedIncident.resolved && (
        <div className="tms-card flex flex-col justify-between gap-4 rounded-2xl p-4 sm:flex-row sm:items-center sm:px-6">
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <div className="font-display text-sm font-bold">
                {t.emergency.recommendedRoute}: {selectedIncident.recommendedRouteLabel[language]}
              </div>
              <div className="text-xs text-[var(--text-secondary)]">
                {selectedIncident.rerouteApplied
                  ? t.emergency.alternativeApplied
                  : t.emergency.alternativeAvailable}
              </div>
            </div>
          </div>

          <button
            onClick={() => setActiveTab('routes')}
            className="tms-glow-btn inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold text-white"
          >
            <span>{t.emergency.showRoute}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Report Incident Modal */}
      {reportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="tms-card-strong w-full max-w-md rounded-2xl border border-[var(--border-subtle)] p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">{t.emergency.reportIncident}</h3>
              <button
                onClick={() => setReportOpen(false)}
                className="rounded-lg p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-3">
              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)]">Highway</label>
                <input
                  value={newHighway}
                  onChange={(e) => setNewHighway(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm focus:border-[var(--border-glow)] focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)]">Alert Title</label>
                <input
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm focus:border-[var(--border-glow)] focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)]">Nearest Hub</label>
                <select
                  value={newCityId}
                  onChange={(e) => setNewCityId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm focus:outline-none"
                >
                  {CITIES.map((c) => (
                    <option key={c.id} value={c.id} className="bg-slate-900 text-white">
                      {c.name[language]}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => setReportOpen(false)}
                  className="rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-xs font-semibold"
                >
                  {t.orders.cancel}
                </button>
                <button
                  onClick={() => {
                    reportIncident(newHighway, newTitle, newCityId);
                    setReportOpen(false);
                  }}
                  className="rounded-xl bg-red-500 px-4 py-2 text-xs font-bold text-white hover:bg-red-600"
                >
                  {t.emergency.reportIncident}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
