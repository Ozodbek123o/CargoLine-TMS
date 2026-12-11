import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  Bell,
  Blocks,
  Film,
  Info,
  Palette,
  RotateCcw,
  Settings,
  Shield,
  UserPlus,
  Upload,
  X,
} from 'lucide-react';
import { useTMS } from '../context/TMSContext';
import type { AccentColor, Language, TeamInvite, ThemeMode } from '../types/tms';

type SettingsSection =
  | 'general'
  | 'team'
  | 'notifications'
  | 'security'
  | 'integrations'
  | 'appearance'
  | 'about';

export const SettingsPage: React.FC = () => {
  const {
    t,
    canManageTeam,
    language,
    setLanguage,
    settings,
    updateSettings,
    uploadBackgroundVideo,
    setCustomVideoUrl,
    resetBackgroundVideo,
    resetDemoData,
    showToast,
    teamMembers,
    teamInvites,
    inviteMember,
    updateMemberRole,
    revokeInvite,
  } = useTMS();
  const [section, setSection] = useState<SettingsSection>('appearance');
  const [videoUrlInput, setVideoUrlInput] = useState(settings.backgroundVideoUrl);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<TeamInvite['role']>('dispatcher');
  const [teamError, setTeamError] = useState('');
  const [teamBusy, setTeamBusy] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const subNav: {
    id: SettingsSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'general', label: t.settings.general, icon: Settings },
    ...(canManageTeam ? [{ id: 'team' as const, label: t.settings.team, icon: UserPlus }] : []),
    { id: 'notifications', label: t.settings.notifications, icon: Bell },
    { id: 'security', label: t.settings.security, icon: Shield },
    { id: 'integrations', label: t.settings.integrations, icon: Blocks },
    { id: 'appearance', label: t.settings.appearance, icon: Palette },
    { id: 'about', label: t.settings.about, icon: Info },
  ];

  const roleLabels: Record<TeamInvite['role'] | 'owner', string> = {
    owner: t.settings.owner,
    admin: t.settings.admin,
    dispatcher: t.settings.dispatcher,
    fleet_manager: t.settings.fleetManager,
    driver: t.settings.driver,
    viewer: t.settings.viewer,
  };
  const manageableRoles: TeamInvite['role'][] = [
    'admin',
    'dispatcher',
    'fleet_manager',
    'driver',
    'viewer',
  ];

  const handleInvite = async (event: React.FormEvent) => {
    event.preventDefault();
    setTeamError('');
    setTeamBusy('invite');
    try {
      await inviteMember(inviteEmail, inviteRole);
      setInviteEmail('');
    } catch (error) {
      setTeamError(error instanceof Error ? error.message : t.settings.inviteFailed);
    } finally {
      setTeamBusy(null);
    }
  };

  const handleMemberRoleChange = async (userId: string, role: TeamInvite['role']) => {
    setTeamError('');
    setTeamBusy(userId);
    try {
      await updateMemberRole(userId, role);
    } catch (error) {
      setTeamError(error instanceof Error ? error.message : t.settings.actionFailed);
    } finally {
      setTeamBusy(null);
    }
  };

  const handleRevokeInvite = async (inviteId: string) => {
    setTeamError('');
    setTeamBusy(inviteId);
    try {
      await revokeInvite(inviteId);
    } catch (error) {
      setTeamError(error instanceof Error ? error.message : t.settings.actionFailed);
    } finally {
      setTeamBusy(null);
    }
  };

  const accentSwatches: { id: AccentColor; color: string }[] = [
    { id: 'amber', color: '#f59e0b' },
    { id: 'blue', color: '#3b82f6' },
    { id: 'cyan', color: '#06b6d4' },
    { id: 'emerald', color: '#10b981' },
    { id: 'orange', color: '#f97316' },
    { id: 'violet', color: '#8b5cf6' },
  ];

  const themes: { id: ThemeMode; label: string }[] = [
    { id: 'light', label: t.settings.light },
    { id: 'dark', label: t.settings.dark },
    { id: 'system', label: t.settings.system },
  ];

  const integrations = [
    { name: 'Wialon / Teltonika GPS', status: 'Connected', desc: 'Real-time vehicle OBD & satellite telemetry' },
    { name: 'Telegram Dispatch Bot', status: 'Connected', desc: 'Instant driver waybills & flood alerts' },
    { name: '1C:Enterprise / SAP ERP', status: 'Ready', desc: 'Automated invoice & waybill sync' },
    { name: 'Uzhydromet Weather API', status: 'Connected', desc: 'Kamchik pass & steppe hazard radar' },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-extrabold">{t.settings.title}</h1>
        <button
          onClick={resetDemoData}
          className="tms-card inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:border-red-500/40 hover:text-red-400"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>{t.settings.resetData}</span>
        </button>
      </div>

      {/* Settings Split Card (Mockup 6) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Sub-Sidebar */}
        <div className="tms-card space-y-1.5 rounded-2xl p-3 lg:col-span-3">
          {subNav.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setSection(item.id)}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  active
                    ? 'tms-nav-active text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${
                    active ? 'text-[var(--accent-bright)]' : 'text-[var(--text-muted)]'
                  }`}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Settings Content Panel */}
        <div className="tms-card flex flex-col justify-between rounded-2xl p-6 lg:col-span-9">
          {section === 'appearance' && (
            <div className="space-y-7">
              <h2 className="font-display text-xl font-bold">{t.settings.appearance}</h2>

              {/* Theme Mode */}
              <div>
                <p className="mb-3 text-sm font-semibold text-[var(--text-secondary)]">
                  {t.settings.themeMode}
                </p>
                <div className="grid grid-cols-3 gap-3 max-w-md">
                  {themes.map((th) => {
                    const active = settings.theme === th.id;
                    return (
                      <button
                        key={th.id}
                        onClick={() => updateSettings({ theme: th.id })}
                        className={`rounded-xl border py-2.5 text-sm font-bold transition ${
                          active
                            ? 'tms-nav-active text-[var(--text-primary)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-glow)]'
                        }`}
                      >
                        {th.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Accent Color */}
              <div>
                <p className="mb-3 text-sm font-semibold text-[var(--text-secondary)]">
                  {t.settings.accentColor}
                </p>
                <div className="flex flex-wrap items-center gap-3.5">
                  {accentSwatches.map((sw) => {
                    const active = settings.accent === sw.id;
                    return (
                      <button
                        key={sw.id}
                        onClick={() => updateSettings({ accent: sw.id })}
                        aria-label={`Accent ${sw.id}`}
                        className={`flex h-11 w-11 items-center justify-center rounded-xl border transition ${
                          active
                            ? 'scale-110 border-white shadow-[0_0_20px_var(--accent-glow)]'
                            : 'border-[var(--border-subtle)] opacity-80 hover:opacity-100'
                        }`}
                      >
                        <span
                          className="h-7 w-7 rounded-full"
                          style={{ backgroundColor: sw.color }}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Animations & Compact Sidebar Toggles */}
              <div className="space-y-4 border-t border-[var(--border-subtle)] pt-5">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-bold">{t.settings.animations}</div>
                    <div className="text-xs text-[var(--text-secondary)]">
                      {t.settings.animationsDesc}
                    </div>
                  </div>
                  <button
                    onClick={() => updateSettings({ animations: !settings.animations })}
                    className={`relative h-7 w-13 rounded-full transition ${
                      settings.animations ? 'bg-[var(--accent)]' : 'bg-slate-600/50'
                    }`}
                  >
                    <span
                      className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-all ${
                        settings.animations ? 'left-7' : 'left-1'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-bold">{t.settings.compactSidebar}</div>
                    <div className="text-xs text-[var(--text-secondary)]">
                      {t.settings.compactSidebarDesc}
                    </div>
                  </div>
                  <button
                    onClick={() => updateSettings({ compactSidebar: !settings.compactSidebar })}
                    className={`relative h-7 w-13 rounded-full transition ${
                      settings.compactSidebar ? 'bg-[var(--accent)]' : 'bg-slate-600/50'
                    }`}
                  >
                    <span
                      className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-all ${
                        settings.compactSidebar ? 'left-7' : 'left-1'
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Background Video (Earth Globe / Custom MP4 / URL) */}
              <div className="space-y-3 border-t border-[var(--border-subtle)] pt-5">
                <div className="flex items-center gap-2">
                  <Film className="h-4 w-4 text-[var(--accent-bright)]" />
                  <div>
                    <div className="text-sm font-bold">{t.settings.backgroundVideo}</div>
                    <div className="text-xs text-[var(--text-secondary)]">
                      {t.settings.backgroundVideoDesc}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="video/mp4,video/webm,video/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) uploadBackgroundVideo(file);
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="tms-glow-btn inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold text-white"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>{t.settings.uploadVideo}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      resetBackgroundVideo();
                      setVideoUrlInput('/videos/earth-spin.mp4');
                    }}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:border-[var(--border-glow)] hover:text-[var(--text-primary)]"
                  >
                    {t.settings.resetVideo}
                  </button>
                </div>

                <div className="flex max-w-xl items-center gap-2 pt-1">
                  <input
                    value={videoUrlInput}
                    onChange={(e) => setVideoUrlInput(e.target.value)}
                    placeholder={t.settings.videoUrlLabel}
                    className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs focus:border-[var(--border-glow)] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setCustomVideoUrl(videoUrlInput)}
                    className="rounded-xl border border-[var(--border-glow)] bg-[var(--accent-soft)] px-4 py-2 text-xs font-bold text-[var(--accent-bright)] hover:opacity-90"
                  >
                    {t.settings.applyUrl}
                  </button>
                </div>
              </div>
            </div>
          )}

          {section === 'general' && (
            <div className="space-y-5">
              <h2 className="font-display text-xl font-bold">{t.settings.general}</h2>
              <div className="grid max-w-xl grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-[var(--text-secondary)]">
                    {t.settings.companyName}
                  </label>
                  <input
                    value={settings.companyName}
                    onChange={(e) => updateSettings({ companyName: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm focus:border-[var(--border-glow)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[var(--text-secondary)]">
                    {t.settings.language}
                  </label>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value as Language)}
                    className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm focus:outline-none"
                  >
                    <option value="uz" className="bg-slate-900 text-white">O‘zbekcha (UZ)</option>
                    <option value="en" className="bg-slate-900 text-white">English (EN)</option>
                    <option value="ru" className="bg-slate-900 text-white">Русский (RU)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-[var(--text-secondary)]">
                    {t.settings.currency}
                  </label>
                  <select
                    value={settings.currency}
                    onChange={(e) =>
                      updateSettings({ currency: e.target.value as 'USD' | 'UZS' })
                    }
                    className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm focus:outline-none"
                  >
                    <option value="USD" className="bg-slate-900 text-white">USD ($)</option>
                    <option value="UZS" className="bg-slate-900 text-white">UZS (So‘m)</option>
                  </select>
                </div>
              </div>

              <div className="flex max-w-xl items-center justify-between border-t border-[var(--border-subtle)] pt-4">
                <div>
                  <div className="text-sm font-bold">{t.settings.autoRefresh}</div>
                  <div className="text-xs text-[var(--text-secondary)]">
                    {t.settings.autoRefreshDesc}
                  </div>
                </div>
                <button
                  onClick={() =>
                    updateSettings({ autoRefreshTelemetry: !settings.autoRefreshTelemetry })
                  }
                  className={`relative h-7 w-13 rounded-full transition ${
                    settings.autoRefreshTelemetry ? 'bg-[var(--accent)]' : 'bg-slate-600/50'
                  }`}
                >
                  <span
                    className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-all ${
                      settings.autoRefreshTelemetry ? 'left-7' : 'left-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          )}

          {section === 'team' && canManageTeam && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-xl font-bold">{t.settings.team}</h2>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  {t.settings.teamDescription}
                </p>
              </div>

              {teamError && (
                <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">
                  {teamError}
                </p>
              )}

              <form onSubmit={handleInvite} className="grid gap-3 rounded-xl border border-[var(--border-subtle)] p-4 sm:grid-cols-[1fr_180px_auto]">
                <label className="text-xs font-semibold text-[var(--text-secondary)]">
                  {t.settings.inviteEmail}
                  <input
                    required
                    type="email"
                    maxLength={254}
                    value={inviteEmail}
                    onChange={(event) => setInviteEmail(event.target.value)}
                    className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)]"
                  />
                </label>
                <label className="text-xs font-semibold text-[var(--text-secondary)]">
                  {t.settings.role}
                  <select
                    value={inviteRole}
                    onChange={(event) => setInviteRole(event.target.value as TeamInvite['role'])}
                    className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)]"
                  >
                    {manageableRoles.map((role) => (
                      <option key={role} value={role}>{roleLabels[role]}</option>
                    ))}
                  </select>
                </label>
                <button
                  type="submit"
                  disabled={teamBusy !== null || !inviteEmail.trim()}
                  className="tms-glow-btn self-end rounded-xl px-4 py-2 text-xs font-bold text-white disabled:opacity-50"
                >
                  {teamBusy === 'invite' ? t.settings.pending : t.settings.inviteMember}
                </button>
              </form>

              <section className="space-y-3">
                <h3 className="text-sm font-bold">{t.settings.members} ({teamMembers.length})</h3>
                {teamMembers.length === 0 ? (
                  <p className="rounded-xl border border-[var(--border-subtle)] p-4 text-sm text-[var(--text-secondary)]">
                    {t.settings.noMembers}
                  </p>
                ) : (
                  <div className="divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)]">
                    {teamMembers.map((member) => (
                      <div key={member.userId} className="flex flex-wrap items-center justify-between gap-3 p-3">
                        <div>
                          <p className="text-sm font-semibold">
                            {member.isSelf
                              ? t.settings.currentUser
                              : `${t.settings.member} ${member.userId.slice(0, 8)}`}
                          </p>
                          <p className="text-xs text-[var(--text-muted)]">{member.createdAt}</p>
                        </div>
                        {member.role === 'owner' ? (
                          <span className="rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-xs font-semibold">
                            {roleLabels.owner}
                          </span>
                        ) : (
                          <select
                            aria-label={`${t.settings.role}: ${member.userId}`}
                            value={member.role}
                            disabled={member.isSelf || teamBusy !== null}
                            onChange={(event) => void handleMemberRoleChange(member.userId, event.target.value as TeamInvite['role'])}
                            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)] disabled:opacity-50"
                          >
                            {manageableRoles.map((role) => (
                              <option key={role} value={role}>{roleLabels[role]}</option>
                            ))}
                          </select>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className="space-y-3">
                <h3 className="text-sm font-bold">{t.settings.invitations} ({teamInvites.length})</h3>
                {teamInvites.length === 0 ? (
                  <p className="rounded-xl border border-[var(--border-subtle)] p-4 text-sm text-[var(--text-secondary)]">
                    {t.settings.noInvites}
                  </p>
                ) : (
                  <div className="divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)]">
                    {teamInvites.map((invite) => (
                      <div key={invite.id} className="flex flex-wrap items-center justify-between gap-3 p-3">
                        <div>
                          <p className="text-sm font-semibold">{invite.email}</p>
                          <p className="text-xs text-[var(--text-muted)]">
                            {roleLabels[invite.role]} · {invite.createdAt}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                            invite.status === 'accepted'
                              ? 'bg-emerald-500/15 text-emerald-400'
                              : invite.status === 'revoked'
                              ? 'bg-slate-500/20 text-[var(--text-secondary)]'
                              : 'bg-amber-500/15 text-amber-300'
                          }`}>
                            {invite.status === 'accepted'
                              ? t.settings.accepted
                              : invite.status === 'revoked'
                              ? t.settings.revoked
                              : t.settings.pending}
                          </span>
                          {invite.status === 'pending' && (
                            <button
                              type="button"
                              disabled={teamBusy !== null}
                              onClick={() => void handleRevokeInvite(invite.id)}
                              aria-label={`${t.settings.revokeInvite}: ${invite.email}`}
                              className="rounded-lg border border-[var(--border-subtle)] p-2 text-[var(--text-secondary)] hover:text-red-400 disabled:opacity-50"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}

          {section === 'notifications' && (
            <div className="max-w-xl space-y-5">
              <h2 className="font-display text-xl font-bold">{t.settings.notifications}</h2>
              <div className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] p-4">
                <span className="text-sm font-semibold">{t.settings.emailAlerts}</span>
                <button
                  onClick={() => updateSettings({ emailAlerts: !settings.emailAlerts })}
                  className={`relative h-7 w-13 rounded-full transition ${
                    settings.emailAlerts ? 'bg-[var(--accent)]' : 'bg-slate-600/50'
                  }`}
                >
                  <span
                    className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-all ${
                      settings.emailAlerts ? 'left-7' : 'left-1'
                    }`}
                  />
                </button>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] p-4">
                <span className="text-sm font-semibold">{t.settings.smsAlerts}</span>
                <button
                  onClick={() => updateSettings({ smsAlerts: !settings.smsAlerts })}
                  className={`relative h-7 w-13 rounded-full transition ${
                    settings.smsAlerts ? 'bg-[var(--accent)]' : 'bg-slate-600/50'
                  }`}
                >
                  <span
                    className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-all ${
                      settings.smsAlerts ? 'left-7' : 'left-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          )}

          {section === 'security' && (
            <div className="max-w-xl space-y-5">
              <h2 className="font-display text-xl font-bold">{t.settings.security}</h2>
              <div className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] p-4">
                <span className="text-sm font-semibold">{t.settings.twoFactor}</span>
                <button
                  onClick={() =>
                    updateSettings({ twoFactorEnabled: !settings.twoFactorEnabled })
                  }
                  className={`relative h-7 w-13 rounded-full transition ${
                    settings.twoFactorEnabled ? 'bg-[var(--accent)]' : 'bg-slate-600/50'
                  }`}
                >
                  <span
                    className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-all ${
                      settings.twoFactorEnabled ? 'left-7' : 'left-1'
                    }`}
                  />
                </button>
              </div>
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-300">
                TLS 1.3 + Hardware Token Session Active • Global Operations Network
              </div>
            </div>
          )}

          {section === 'integrations' && (
            <div className="space-y-4">
              <h2 className="font-display text-xl font-bold">{t.settings.integrations}</h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {integrations.map((intg) => (
                  <div
                    key={intg.name}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm">{intg.name}</span>
                      <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-400">
                        {intg.status}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-[var(--text-secondary)]">{intg.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {section === 'about' && (
            <div className="space-y-4">
              <h2 className="font-display text-xl font-bold">{t.settings.about}</h2>
              <div className="rounded-2xl border border-[var(--border-glow)] bg-[var(--accent-soft)]/30 p-5">
                <div className="font-display text-lg font-extrabold">{t.settings.version}</div>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  Enterprise Multimodal Transportation Management System engineered for global road, sea, and air freight corridors across 6 continents.
                </p>
                <div className="mt-4 flex flex-wrap gap-2 text-xs font-mono-num">
                  <span className="rounded-lg border border-[var(--border-subtle)] px-2.5 py-1">React 19</span>
                  <span className="rounded-lg border border-[var(--border-subtle)] px-2.5 py-1">TypeScript 5.7</span>
                  <span className="rounded-lg border border-[var(--border-subtle)] px-2.5 py-1">Tailwind CSS v4</span>
                </div>
              </div>
            </div>
          )}

          {/* Save Button Footer (Mockup 6) */}
          <div className="mt-8 flex justify-end border-t border-[var(--border-subtle)] pt-5">
            <button
              onClick={() => showToast(t.settings.savedToast, 'success')}
              className="tms-glow-btn inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-bold text-white"
            >
              <span>{t.settings.saveChanges}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
