import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  CheckCheck,
  ChevronDown,
  ImagePlus,
  MapPin,
  Maximize2,
  Menu,
  Minimize2,
  Package,
  Radio,
  Search,
  Shield,
  Truck as TruckIcon,
} from 'lucide-react';
import { CITIES } from '../../data/geography';
import { useTMS } from '../../context/TMSContext';
import { useSupabaseAuth } from '../../context/SupabaseAuthContext';
import type { Language, NavTab, UserRole } from '../../types/tms';

const PROFILE_NAME_KEY = 'cargoline_profile_name';
const PROFILE_AVATAR_KEY = 'cargoline_profile_avatar';
const MAX_AVATAR_SIZE = 1024 * 1024;
const AVATAR_EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

interface TopbarProps {
  onOpenMobileMenu: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({ onOpenMobileMenu }) => {
  const {
    language,
    setLanguage,
    t,
    role,
    setRole,
    orders,
    trucks,
    incidents,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    setActiveTab,
    setSelectedTruckId,
    settings,
    updateSettings,
    getCityName,
    showToast,
  } = useTMS();
  const auth = useSupabaseAuth();

  const [query, setQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [profileName, setProfileName] = useState(() => {
    if (auth.mode !== 'demo') return '';
    try {
      return localStorage.getItem(PROFILE_NAME_KEY) || 'Hamidulloh';
    } catch {
      return 'Hamidulloh';
    }
  });
  const [avatarUrl, setAvatarUrl] = useState(() => {
    if (auth.mode !== 'demo') return '';
    try {
      return localStorage.getItem(PROFILE_AVATAR_KEY) || '';
    } catch {
      return '';
    }
  });
  const searchInputRef = useRef<HTMLInputElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const metadataName =
    typeof auth.user?.user_metadata?.full_name === 'string'
      ? auth.user.user_metadata.full_name
      : '';
  const metadataAvatar =
    typeof auth.user?.user_metadata?.avatar_url === 'string'
      ? auth.user.user_metadata.avatar_url
      : '';

  useEffect(() => {
    if (auth.mode === 'demo') {
      try {
        setProfileName(localStorage.getItem(PROFILE_NAME_KEY) || 'Hamidulloh');
        setAvatarUrl(localStorage.getItem(PROFILE_AVATAR_KEY) || '');
      } catch {
        setProfileName('Hamidulloh');
        setAvatarUrl('');
      }
      return;
    }
    setProfileName(metadataName || auth.user?.email || '');
    setAvatarUrl(metadataAvatar);
  }, [auth.mode, auth.user?.email, auth.user?.id, metadataAvatar, metadataName]);

  const saveProfileName = async () => {
    const cleanName = profileName.trim();
    if (!cleanName) {
      showToast(t.topbar.profileNameRequired, 'warning');
      return;
    }
    try {
      if (auth.mode === 'demo') {
        localStorage.setItem(PROFILE_NAME_KEY, cleanName);
      } else {
        if (!auth.client) throw new Error('Supabase ulanmagan.');
        const { error } = await auth.client.auth.updateUser({
          data: { full_name: cleanName },
        });
        if (error) throw error;
      }
      setProfileName(cleanName);
      showToast(t.topbar.profileSaved, 'success');
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : t.topbar.profileSaveFailed,
        'warning'
      );
    }
  };

  const uploadAvatar = async (file: File) => {
    const extension = AVATAR_EXTENSIONS[file.type];
    if (!extension) {
      showToast(t.topbar.avatarFormatError, 'warning');
      return;
    }
    if (file.size > MAX_AVATAR_SIZE) {
      showToast(t.topbar.avatarSizeError, 'warning');
      return;
    }

    try {
      if (auth.mode === 'demo') {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result !== 'string') {
            showToast(t.topbar.avatarReadFailed, 'warning');
            return;
          }
          try {
            localStorage.setItem(PROFILE_AVATAR_KEY, reader.result);
            setAvatarUrl(reader.result);
            showToast(t.topbar.avatarUpdated, 'success');
          } catch (error) {
            showToast(
              error instanceof Error ? error.message : t.topbar.avatarUploadFailed,
              'warning'
            );
          }
        };
        reader.onerror = () => showToast(t.topbar.avatarReadFailed, 'warning');
        reader.readAsDataURL(file);
        return;
      }

      if (!auth.client || !auth.user) throw new Error('Foydalanuvchi seansi topilmadi.');
      const objectPath = `${auth.user.id}/avatar.${extension}`;
      const { error: uploadError } = await auth.client.storage
        .from('profile-avatars')
        .upload(objectPath, file, { upsert: true, contentType: file.type });
      if (uploadError) throw uploadError;
      const { data } = auth.client.storage.from('profile-avatars').getPublicUrl(objectPath);
      const publicUrl = `${data.publicUrl}?updated=${Date.now()}`;
      const { error: updateError } = await auth.client.auth.updateUser({
        data: { avatar_url: publicUrl },
      });
      if (updateError) throw updateError;
      setAvatarUrl(publicUrl);
      showToast(t.topbar.avatarUpdated, 'success');
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : t.topbar.avatarUploadFailed,
        'warning'
      );
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      if (e.key === 'Escape') {
        setSearchFocused(false);
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    const onFullscreenChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('fullscreenchange', onFullscreenChange);
    };
  }, []);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const results: {
      id: string;
      type: 'order' | 'truck' | 'incident' | 'city';
      title: string;
      subtitle: string;
      tab: NavTab;
      truckId?: string;
    }[] = [];

    orders.forEach((o) => {
      if (
        o.id.toLowerCase().includes(q) ||
        o.client.toLowerCase().includes(q) ||
        o.cargo.toLowerCase().includes(q)
      ) {
        results.push({
          id: `ord-${o.id}`,
          type: 'order',
          title: `${o.id} — ${o.client}`,
          subtitle: `${getCityName(o.originCityId)} → ${getCityName(o.destCityId)} • ${o.cargo}`,
          tab: 'orders',
        });
      }
    });

    trucks.forEach((tr) => {
      if (
        tr.code.toLowerCase().includes(q) ||
        tr.plate.toLowerCase().includes(q) ||
        tr.driverName.toLowerCase().includes(q) ||
        tr.model.toLowerCase().includes(q)
      ) {
        results.push({
          id: `trk-${tr.id}`,
          type: 'truck',
          title: `Truck ${tr.code} (${tr.plate})`,
          subtitle: `${tr.driverName} • ${tr.model}`,
          tab: 'tracking',
          truckId: tr.id,
        });
      }
    });

    incidents.forEach((inc) => {
      if (
        inc.highway.toLowerCase().includes(q) ||
        inc.title[language].toLowerCase().includes(q)
      ) {
        results.push({
          id: `inc-${inc.id}`,
          type: 'incident',
          title: inc.title[language],
          subtitle: `${inc.highway} • ${inc.reportedAgo}`,
          tab: 'emergency',
        });
      }
    });

    CITIES.forEach((city) => {
      if (city.name[language].toLowerCase().includes(q) || city.id.includes(q)) {
        results.push({
          id: `cty-${city.id}`,
          type: 'city',
          title: city.name[language],
          subtitle: `${city.regionCode} Hub • Route Optimization`,
          tab: 'routes',
        });
      }
    });

    return results.slice(0, 7);
  }, [query, orders, trucks, incidents, language, getCityName]);

  const roles: UserRole[] = ['Admin', 'Dispatcher', 'Fleet Manager'];
  const langs: Language[] = ['uz', 'en', 'ru'];

  return (
    <header className="no-print sticky top-0 z-30 flex shrink-0 items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-sidebar)] px-2.5 py-2.5 backdrop-blur-xl sm:gap-3 sm:px-4 sm:py-3 lg:px-6">
      <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
        <button
          onClick={onOpenMobileMenu}
          className="shrink-0 rounded-xl border border-[var(--border-subtle)] p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Global Search */}
        <div className="relative min-w-0 w-full max-w-md">
          <div className="flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 transition focus-within:border-[var(--border-glow)] sm:gap-2.5 sm:px-4 sm:py-2">
            <Search className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
            <input
              ref={searchInputRef}
              value={query}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.topbar.searchPlaceholder}
              className="min-w-0 w-full bg-transparent text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none sm:text-sm"
            />
            <kbd className="hidden shrink-0 whitespace-nowrap rounded border border-[var(--border-subtle)] px-1.5 py-0.5 font-mono-num text-[10px] text-[var(--text-muted)] md:inline-block">
              Ctrl K
            </kbd>
          </div>

          {searchFocused && query.trim().length > 0 && (
            <div className="tms-card-strong absolute left-0 right-0 top-12 z-50 overflow-hidden rounded-2xl border border-[var(--border-subtle)] shadow-2xl">
              {searchResults.length === 0 ? (
                <div className="px-4 py-5 text-center text-sm text-[var(--text-muted)]">
                  {t.topbar.noResults}
                </div>
              ) : (
                <div className="divide-y divide-[var(--border-subtle)]">
                  {searchResults.map((res) => (
                    <button
                      key={res.id}
                      onMouseDown={() => {
                        if (res.truckId) setSelectedTruckId(res.truckId);
                        setActiveTab(res.tab);
                        setQuery('');
                      }}
                      className="flex w-full items-center gap-3 px-4 py-2.5 text-left transition hover:bg-[var(--bg-surface-hover)]"
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent-bright)]">
                        {res.type === 'order' && <Package className="h-4 w-4" />}
                        {res.type === 'truck' && <TruckIcon className="h-4 w-4" />}
                        {res.type === 'incident' && <AlertTriangle className="h-4 w-4 text-red-400" />}
                        {res.type === 'city' && <MapPin className="h-4 w-4 text-sky-400" />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-semibold">{res.title}</div>
                        <div className="truncate text-xs text-[var(--text-secondary)]">{res.subtitle}</div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
        {/* Live Telemetry Simulation Pill */}
        {auth.mode === 'demo' && (
          <button
            onClick={() => updateSettings({ autoRefreshTelemetry: !settings.autoRefreshTelemetry })}
            className={`hidden items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition md:flex ${
              settings.autoRefreshTelemetry
                ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-400'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)]'
            }`}
          >
            <Radio className={`h-3.5 w-3.5 ${settings.autoRefreshTelemetry ? 'animate-pulse' : ''}`} />
            <span>{settings.autoRefreshTelemetry ? t.topbar.liveSimOn : t.topbar.liveSimOff}</span>
          </button>
        )}

        {/* Language Switcher (UZ / EN / RU) */}
        <div className="flex items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5">
          {langs.map((lang) => (
            <button
              key={lang}
              onClick={() => setLanguage(lang)}
              className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold uppercase transition sm:px-2.5 sm:py-1 sm:text-xs ${
                language === lang
                  ? 'bg-[var(--accent)] text-slate-950 shadow-sm'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {lang}
            </button>
          ))}
        </div>

        {/* Fullscreen Command Mode Toggle */}
        <button
          onClick={toggleFullscreen}
          title="Fullscreen Command Mode"
          className="hidden h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition hover:border-[var(--border-glow)] hover:text-[var(--text-primary)] sm:flex"
          aria-label="Toggle fullscreen"
        >
          {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition hover:border-[var(--border-glow)] hover:text-[var(--text-primary)] sm:h-10 sm:w-10"
            aria-label={t.topbar.notifications}
          >
            <Bell className="h-[18px] w-[18px]" />
            {unreadCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-500 px-1 font-mono-num text-[10px] font-bold text-white shadow-[0_0_10px_rgba(239,68,68,0.8)]">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="tms-card-strong absolute right-0 top-12 z-50 w-80 overflow-hidden rounded-2xl border border-[var(--border-subtle)] shadow-2xl sm:w-96">
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3">
                <span className="font-display text-sm font-bold">{t.topbar.notifications}</span>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllNotificationsRead}
                    className="flex items-center gap-1 text-xs font-medium text-[var(--accent-bright)] hover:underline"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    {t.topbar.markAllRead}
                  </button>
                )}
              </div>
              <div className="max-h-80 divide-y divide-[var(--border-subtle)] overflow-y-auto">
                {notifications.map((n) => (
                  <button
                    key={n.id}
                    onClick={() => {
                      markNotificationRead(n.id);
                      setActiveTab(n.targetTab);
                      setNotifOpen(false);
                    }}
                    className={`flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-[var(--bg-surface-hover)] ${
                      !n.read ? 'bg-[var(--accent-soft)]/30' : ''
                    }`}
                  >
                    <span
                      className={`mt-1 h-2 w-2 shrink-0 rounded-full ${
                        n.type === 'alert'
                          ? 'bg-red-500'
                          : n.type === 'success'
                          ? 'bg-emerald-400'
                          : 'bg-sky-400'
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-bold">{n.title[language]}</span>
                        <span className="text-[10px] text-[var(--text-muted)]">{n.timeAgo}</span>
                      </div>
                      <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                        {n.message[language]}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Profile & Role Switcher */}
        <div className="relative">
          <button
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            className="flex items-center gap-2.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-1 pl-1.5 pr-3 transition hover:border-[var(--border-glow)]"
          >
            {avatarUrl ? (
              <img src={avatarUrl} alt="" className="h-8 w-8 rounded-full object-cover" />
            ) : (
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-orange-600 text-xs font-extrabold text-slate-950">
                {(profileName || auth.user?.email || 'U').slice(0, 2).toUpperCase()}
              </div>
            )}
            <div className="hidden text-left sm:block">
              <div className="max-w-36 truncate text-xs font-bold leading-tight">
                {profileName || auth.user?.email}
              </div>
              <div className="text-[10px] font-medium text-[var(--text-secondary)]">
                {auth.mode === 'demo' ? role : auth.organizationRole}
              </div>
            </div>
            <ChevronDown className="hidden h-3.5 w-3.5 text-[var(--text-muted)] sm:block" />
          </button>

          {profileOpen && (
            <div className="tms-card-strong absolute right-0 top-12 z-50 w-64 overflow-hidden rounded-2xl border border-[var(--border-subtle)] p-2 shadow-2xl">
              <div className="border-b border-[var(--border-subtle)] px-2 pb-3">
                <label className="mb-1 block px-1 text-[11px] font-semibold text-[var(--text-secondary)]">
                  {t.topbar.profileName}
                </label>
                <input
                  value={profileName}
                  onChange={(event) => setProfileName(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') void saveProfileName();
                  }}
                  maxLength={80}
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1.5 text-xs text-[var(--text-primary)] focus:outline-none"
                  aria-label={t.topbar.profileName}
                />
                <div className="mt-2 flex gap-2">
                  <button
                    onClick={() => avatarInputRef.current?.click()}
                    className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2 py-1.5 text-[11px] font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)]"
                  >
                    <ImagePlus className="h-3.5 w-3.5" />
                    {t.topbar.uploadAvatar}
                  </button>
                  <button
                    onClick={() => void saveProfileName()}
                    className="rounded-lg bg-[var(--accent)] px-2.5 py-1.5 text-[11px] font-semibold text-slate-950"
                  >
                    {t.topbar.saveProfile}
                  </button>
                </div>
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) void uploadAvatar(file);
                    event.currentTarget.value = '';
                  }}
                />
              </div>
              {auth.mode === 'demo' ? (
                <>
                  <div className="px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    {t.topbar.switchRole}
                  </div>
                  {roles.map((r) => (
                    <button
                      key={r}
                      onClick={() => {
                        setRole(r);
                        setProfileOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold transition ${
                        role === r
                          ? 'bg-[var(--accent-soft)] text-[var(--accent-bright)]'
                          : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Shield className="h-3.5 w-3.5" />
                        {r}
                      </span>
                      {role === r && <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-bright)]" />}
                    </button>
                  ))}
                </>
              ) : (
                <>
                  <div className="px-3 py-2 text-xs font-semibold text-[var(--text-secondary)]">
                    {auth.organization?.name}
                  </div>
                  <button
                    onClick={() => {
                      void auth.signOut().catch((error: unknown) => {
                        showToast(
                          error instanceof Error ? error.message : 'Sign out failed.',
                          'warning'
                        );
                      });
                      setProfileOpen(false);
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
                  >
                    {t.topbar.signOut}
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
