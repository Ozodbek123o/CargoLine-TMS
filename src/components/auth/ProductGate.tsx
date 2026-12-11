import React, { lazy, Suspense, useState } from 'react';
import { AlertCircle, Building2, LoaderCircle, LockKeyhole, Truck } from 'lucide-react';
import {
  SupabaseAuthProvider,
  useSupabaseAuth,
  type AuthStatus,
} from '../../context/SupabaseAuthContext';
import { TMSProvider } from '../../context/TMSContext';
import { useTMS } from '../../context/TMSContext';
import { backendConfiguration } from '../../lib/supabase';
import type { Language } from '../../types/tms';
import { Sidebar } from '../layout/Sidebar';
import { ToastContainer } from '../layout/ToastContainer';
import { Topbar } from '../layout/Topbar';
import { VideoEarthBackground } from '../layout/VideoEarthBackground';
import { AnalyticsPage } from '../../pages/AnalyticsPage';
import { EmergencyCenterPage } from '../../pages/EmergencyCenterPage';
import { FleetPage } from '../../pages/FleetPage';
import { FinancePage } from '../../pages/FinancePage';
import { WarehousePage } from '../../pages/WarehousePage';
import { DocumentsPage } from '../../pages/DocumentsPage';
import { HRPage } from '../../pages/HRPage';
import { CRMPage } from '../../pages/CRMPage';
import { LiveTrackingPage } from '../../pages/LiveTrackingPage';
import { ReportsPage } from '../../pages/ReportsPage';
import { RouteOptimizationPage } from '../../pages/RouteOptimizationPage';
import { SettingsPage } from '../../pages/SettingsPage';
import { RoleDashboardPage } from '../../pages/RoleDashboardPage';
import { OrganizationChatPage } from '../../pages/OrganizationChatPage';
import { canAccessStaffTab } from '../../utils/roleAccess';

const OrdersPage = lazy(() =>
  import('../../pages/OrdersPage').then(({ OrdersPage: component }) => ({
    default: component,
  }))
);
const DriverPortal = lazy(() =>
  import('../../pages/DriverPortal').then(({ DriverPortal: component }) => ({
    default: component,
  }))
);

const authCopy: Record<Language, {
  signIn: string;
  signUp: string;
  email: string;
  password: string;
  createAccount: string;
  companyName: string;
  createOrganization: string;
  signInButton: string;
  createAccountButton: string;
  createOrganizationButton: string;
  backToSignIn: string;
  emailConfirmation: string;
  roleLabel: string;
  driverRole: string;
  workspaceTitle: string;
  workspaceDescription: string;
  loading: string;
  retry: string;
  setupTitle: string;
  setupDescription: string;
  accessTitle: string;
  accessDescription: string;
  accessCodeLabel: string;
  entryCodeLabel: string;
  invalidAccessCode: string;
  accessButton: string;
}> = {
  uz: {
    signIn: 'Tizimga kirish',
    signUp: 'Hisob yaratish',
    email: 'Email',
    password: 'Parol',
    createAccount: 'Yangi hisob',
    companyName: 'Tashkilot nomi',
    createOrganization: 'Tashkilot yarating',
    signInButton: 'Kirish',
    createAccountButton: 'Hisob yaratish',
    createOrganizationButton: 'Tashkilotni yaratish',
    backToSignIn: 'Kirishga qaytish',
    emailConfirmation: 'Email manzilingizga tasdiqlash havolasi yuborildi.',
    roleLabel: 'Rol',
    driverRole: 'Haydovchi',
    workspaceTitle: 'CargoLine TMS ish maydoni',
    workspaceDescription: 'Hisobingizni tashkilotingizning Supabase ish maydoniga ulang.',
    loading: 'Ish maydoni yuklanmoqda…',
    retry: 'Qayta urinish',
    setupTitle: 'Supabase sozlamasi kerak',
    setupDescription: 'Loyihani ulash uchun .env fayliga Supabase URL va publishable key kiriting.',
    accessTitle: 'Tizimga kirish',
    accessDescription: 'Rolni tanlang va kirish kodini kiriting.',
    accessCodeLabel: 'Kirish kodi',
    entryCodeLabel: 'Kirish uchun kod',
    invalidAccessCode: 'Kod noto‘g‘ri. Qayta urinib ko‘ring.',
    accessButton: 'Kirish',
  },
  en: {
    signIn: 'Sign in',
    signUp: 'Create account',
    email: 'Email',
    password: 'Password',
    createAccount: 'New account',
    companyName: 'Organization name',
    createOrganization: 'Create your organization',
    signInButton: 'Sign in',
    createAccountButton: 'Create account',
    createOrganizationButton: 'Create organization',
    backToSignIn: 'Back to sign in',
    emailConfirmation: 'A confirmation link has been sent to your email address.',
    roleLabel: 'Role',
    driverRole: 'Driver',
    workspaceTitle: 'CargoLine TMS workspace',
    workspaceDescription: 'Connect your account to your organization’s Supabase workspace.',
    loading: 'Loading workspace…',
    retry: 'Retry',
    setupTitle: 'Supabase setup required',
    setupDescription: 'Add your Supabase URL and publishable key to a local .env file.',
    accessTitle: 'Sign in',
    accessDescription: 'Choose a role and enter the access code.',
    accessCodeLabel: 'Access code',
    entryCodeLabel: 'Entry code',
    invalidAccessCode: 'Incorrect code. Please try again.',
    accessButton: 'Sign in',
  },
  ru: {
    signIn: 'Войти',
    signUp: 'Создать аккаунт',
    email: 'Эл. почта',
    password: 'Пароль',
    createAccount: 'Новый аккаунт',
    companyName: 'Название организации',
    createOrganization: 'Создайте организацию',
    signInButton: 'Войти',
    createAccountButton: 'Создать аккаунт',
    createOrganizationButton: 'Создать организацию',
    backToSignIn: 'Вернуться ко входу',
    emailConfirmation: 'Ссылка для подтверждения отправлена на вашу почту.',
    roleLabel: 'Роль',
    driverRole: 'Водитель',
    workspaceTitle: 'Рабочее пространство CargoLine TMS',
    workspaceDescription: 'Подключите аккаунт к рабочему пространству Supabase вашей организации.',
    loading: 'Загрузка рабочего пространства…',
    retry: 'Повторить',
    setupTitle: 'Требуется настройка Supabase',
    setupDescription: 'Добавьте URL Supabase и publishable key в локальный файл .env.',
    accessTitle: 'Войти в систему',
    accessDescription: 'Выберите роль и введите код доступа.',
    accessCodeLabel: 'Код доступа',
    entryCodeLabel: 'Код для входа',
    invalidAccessCode: 'Неверный код. Попробуйте ещё раз.',
    accessButton: 'Войти',
  },
};

const LoadingScreen: React.FC<{ language: Language; status: AuthStatus }> = ({
  language,
  status,
}) => (
  <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-100">
    <div className="flex items-center gap-3 text-sm text-slate-300" role="status">
      <LoaderCircle className="h-5 w-5 animate-spin text-amber-400" />
      {status === 'loading' ? authCopy[language].loading : authCopy[language].loading}
    </div>
  </div>
);

const ProductAuthentication: React.FC = () => {
  const auth = useSupabaseAuth();
  const [language, setLanguage] = useState<Language>('uz');
  const [formMode, setFormMode] = useState<'sign_in' | 'sign_up' | 'organization'>(
    auth.status === 'needs_organization' ? 'organization' : 'sign_in'
  );
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [organizationName, setOrganizationName] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const copy = authCopy[language];

  if (auth.status === 'loading') return <LoadingScreen language={language} status={auth.status} />;

  if (auth.status === 'config_error' || backendConfiguration.mode === 'invalid') {
    const configError =
      backendConfiguration.mode === 'invalid'
        ? backendConfiguration.error
        : 'Supabase configuration is invalid.';
    return (
      <SetupError
        title={copy.setupTitle}
        description={copy.setupDescription}
        error={configError}
        language={language}
        onLanguageChange={setLanguage}
      />
    );
  }

  if (auth.status === 'error') {
    return (
      <SetupError
        title={copy.workspaceTitle}
        description={copy.workspaceDescription}
        error={auth.error ?? 'Could not load the organization workspace.'}
        language={language}
        onLanguageChange={setLanguage}
        onRetry={() => void auth.retry()}
        retryLabel={copy.retry}
        onSignOut={() => void auth.signOut()}
      />
    );
  }

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);
    setNotice(null);
    if (formMode === 'organization' && organizationName.trim().length < 2) {
      setFormError('Tashkilot nomi kamida 2 ta belgidan iborat bo‘lishi kerak.');
      return;
    }
    if (formMode !== 'organization' && !email.trim()) {
      setFormError('Email manzilini kiriting.');
      return;
    }
    if (formMode !== 'organization' && password.length < 8) {
      setFormError('Parol kamida 8 ta belgidan iborat bo‘lishi kerak.');
      return;
    }
    setSubmitting(true);
    try {
      if (formMode === 'organization') {
        await auth.createOrganization(organizationName);
      } else if (formMode === 'sign_up') {
        const hasSession = await auth.signUp(email.trim(), password);
        if (!hasSession) setNotice(copy.emailConfirmation);
      } else {
        await auth.signIn(email.trim(), password);
      }
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'The request could not be completed.');
    } finally {
      setSubmitting(false);
    }
  };

  const createOrg = auth.status === 'needs_organization' || formMode === 'organization';
  return (
    <div className="relative flex min-h-[100dvh] items-center justify-center overflow-hidden bg-slate-950 px-4 py-10 text-slate-100">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(245,158,11,0.17),_transparent_55%)]" />
      <div className="absolute right-5 top-5 flex items-center gap-1 rounded-full border border-white/10 bg-slate-900/80 p-1">
        {(['uz', 'en', 'ru'] as const).map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setLanguage(value)}
            className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${
              language === value ? 'bg-amber-400 text-slate-950' : 'text-slate-400'
            }`}
          >
            {value}
          </button>
        ))}
      </div>
      <section className="relative w-full max-w-md rounded-3xl border border-white/10 bg-slate-900/90 p-7 shadow-2xl backdrop-blur-xl sm:p-9">
        <div className="mb-7 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-400 text-slate-950">
            <Truck className="h-6 w-6" />
          </div>
          <div>
            <div className="font-display text-xl font-extrabold">CargoLine TMS</div>
            <div className="text-xs text-slate-400">{copy.workspaceTitle}</div>
          </div>
        </div>

        <h1 className="font-display text-2xl font-bold">
          {createOrg
            ? copy.createOrganization
            : formMode === 'sign_up'
            ? copy.createAccount
            : copy.signIn}
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-400">{copy.workspaceDescription}</p>

        <form onSubmit={submit} className="mt-6 space-y-4">
          {createOrg ? (
            <label className="block text-xs font-semibold text-slate-300">
              <span className="mb-1.5 block">{copy.companyName}</span>
              <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-slate-950 px-3 py-2.5">
                <Building2 className="h-4 w-4 text-amber-400" />
                <input
                  required
                  minLength={2}
                  maxLength={120}
                  value={organizationName}
                  onChange={(event) => setOrganizationName(event.target.value)}
                  className="w-full bg-transparent text-sm text-white outline-none"
                  autoComplete="organization"
                />
              </div>
            </label>
          ) : (
            <>
              <label className="block text-xs font-semibold text-slate-300">
                <span className="mb-1.5 block">{copy.email}</span>
                <input
                  required
                  type="email"
                  maxLength={254}
                  inputMode="email"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none focus:border-amber-400"
                  autoComplete="email"
                />
              </label>
              <label className="block text-xs font-semibold text-slate-300">
                <span className="mb-1.5 block">{copy.password}</span>
                <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-slate-950 px-3 py-2.5 focus-within:border-amber-400">
                  <LockKeyhole className="h-4 w-4 text-amber-400" />
                  <input
                    required
                    minLength={8}
                    maxLength={128}
                    type="password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className="w-full bg-transparent text-sm text-white outline-none"
                    autoComplete={formMode === 'sign_up' ? 'new-password' : 'current-password'}
                  />
                </div>
              </label>
            </>
          )}

          {(formError || auth.error) && (
            <p
              role="alert"
              className="flex gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-200"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              {formError ?? auth.error}
            </p>
          )}
          {notice && (
            <p role="status" className="rounded-xl border border-sky-500/30 bg-sky-500/10 p-3 text-xs text-sky-200">
              {notice}
            </p>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 py-3 text-sm font-bold text-slate-950 transition hover:bg-amber-300 disabled:cursor-wait disabled:opacity-60"
          >
            {submitting && <LoaderCircle className="h-4 w-4 animate-spin" />}
            {createOrg
              ? copy.createOrganizationButton
              : formMode === 'sign_up'
              ? copy.createAccountButton
              : copy.signInButton}
          </button>
        </form>

        {auth.status !== 'needs_organization' && (
          <button
            type="button"
            onClick={() => {
              setFormError(null);
              setNotice(null);
              setFormMode((current) => (current === 'sign_in' ? 'sign_up' : 'sign_in'));
            }}
            className="mt-5 w-full text-center text-xs font-semibold text-amber-300 hover:underline"
          >
            {formMode === 'sign_up' ? copy.backToSignIn : copy.signUp}
          </button>
        )}
      </section>
    </div>
  );
};

interface SetupErrorProps {
  title: string;
  description: string;
  error: string;
  language: Language;
  onLanguageChange: (language: Language) => void;
  onRetry?: () => void;
  retryLabel?: string;
  onSignOut?: () => void;
}

const SetupError: React.FC<SetupErrorProps> = ({
  title,
  description,
  error,
  language,
  onLanguageChange,
  onRetry,
  retryLabel,
  onSignOut,
}) => (
  <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 text-slate-100">
    <section className="w-full max-w-lg rounded-3xl border border-white/10 bg-slate-900 p-7">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-xl font-bold">{title}</h1>
        <div className="flex gap-1">
          {(['uz', 'en', 'ru'] as const).map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => onLanguageChange(value)}
              className={`rounded-full px-2 py-1 text-[10px] font-bold uppercase ${
                language === value ? 'bg-amber-400 text-slate-950' : 'text-slate-400'
              }`}
            >
              {value}
            </button>
          ))}
        </div>
      </div>
      <p className="mt-2 text-sm text-slate-400">{description}</p>
      <p role="alert" className="mt-5 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">
        {error}
      </p>
      <div className="mt-5 flex gap-2">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="rounded-xl bg-amber-400 px-4 py-2 text-sm font-bold text-slate-950"
          >
            {retryLabel ?? authCopy[language].retry}
          </button>
        )}
        {onSignOut && (
          <button
            type="button"
            onClick={onSignOut}
            className="rounded-xl border border-white/10 px-4 py-2 text-sm font-semibold text-slate-200"
          >
            {authCopy[language].backToSignIn}
          </button>
        )}
      </div>
    </section>
  </div>
);

const TMSWorkspace: React.FC = () => {
  const { activeTab, role, language, shipmentDataStatus, shipmentDataError } = useTMS();
  const auth = useSupabaseAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const workspaceRole = auth.mode === 'supabase' ? auth.organizationRole : role;

  const renderPage = () => {
    if (!canAccessStaffTab(workspaceRole, activeTab)) return <RoleDashboardPage />;
    switch (activeTab) {
      case 'dashboard':
        return <RoleDashboardPage />;
      case 'tracking':
        return <LiveTrackingPage />;
      case 'routes':
        return <RouteOptimizationPage />;
      case 'emergency':
        return <EmergencyCenterPage />;
      case 'analytics':
        return <AnalyticsPage />;
      case 'reports':
        return <ReportsPage />;
      case 'orders':
        return (
          <Suspense
            fallback={
              <div className="py-10 text-center text-sm text-[var(--text-secondary)]">
                Loading orders…
              </div>
            }
          >
            <OrdersPage />
          </Suspense>
        );
      case 'fleet':
        return <FleetPage />;
      case 'finance':
        return <FinancePage />;
      case 'warehouse':
        return <WarehousePage />;
      case 'documents':
        return <DocumentsPage />;
      case 'hr':
        return <HRPage />;
      case 'crm':
        return <CRMPage />;
      case 'chat': {
        const authorName =
          typeof auth.user?.user_metadata?.full_name === 'string'
            ? auth.user.user_metadata.full_name
            : auth.user?.email ?? (auth.mode === 'demo' ? role : 'Employee');
        return <OrganizationChatPage authorName={authorName} language={language} />;
      }
      case 'settings':
        return <SettingsPage />;
    }
  };

  return (
    <div className="tms-ambient-bg relative flex h-[100dvh] overflow-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden opacity-45 dark:opacity-75">
        <VideoEarthBackground variant="global" />
        <div className="absolute inset-0 hidden bg-gradient-to-b from-[#030712]/50 via-[#030712]/25 to-[#030712]/75 dark:block" />
      </div>

      <div className="relative z-10 flex h-[100dvh] w-full">
        <Sidebar mobileOpen={mobileMenuOpen} onCloseMobile={() => setMobileMenuOpen(false)} />
        <div className="flex h-[100dvh] min-w-0 flex-1 flex-col overflow-y-auto">
          <Topbar onOpenMobileMenu={() => setMobileMenuOpen(true)} />
          <main className="mx-auto w-full max-w-[1680px] flex-1 p-5 sm:p-7">
            {auth.mode !== 'demo' && (
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-2 text-xs text-emerald-200">
                <span>{auth.organization?.name} · Supabase organization workspace</span>
                {shipmentDataStatus === 'loading' && (
                  <span className="inline-flex items-center gap-2">
                    <span className="h-3 w-3 animate-spin rounded-full border-2 border-emerald-300 border-t-transparent" />
                    Loading shipments…
                  </span>
                )}
                {shipmentDataStatus === 'error' && (
                  <span role="alert" className="text-red-200">
                    Shipment load failed: {shipmentDataError}
                  </span>
                )}
              </div>
            )}
            <div key={activeTab} className="animate-page-enter">
              {renderPage()}
            </div>
          </main>
        </div>
      </div>
      <ToastContainer />
    </div>
  );
};

const AccessGate: React.FC = () => {
  const { language: initialLanguage, setLanguage, setRole } = useTMS();
  const [language, setSelectedLanguage] = useState<Language>(initialLanguage);
  const [selectedRole, setSelectedRole] = useState<'Admin' | 'Dispatcher' | 'Fleet Manager' | 'Driver'>('Admin');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [authorized, setAuthorized] = useState(false);
  const copy = authCopy[language];
  const accessCode = import.meta.env.VITE_ACCESS_CODE || import.meta.env.VITE_DEMO_GATE_PASSWORD || '1234';

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (password !== accessCode) {
      setFormError(copy.invalidAccessCode);
      return;
    }

    setRole(selectedRole);
    setLanguage(language);
    setAuthorized(true);
  };

  if (authorized) {
    if (selectedRole === 'Driver') {
      return (
        <Suspense
          fallback={
            <div className="flex min-h-screen items-center justify-center bg-slate-950 text-sm text-slate-300">
              Haydovchi ish maydoni yuklanmoqda…
            </div>
          }
        >
          <DriverPortal demoMode onDemoSignOut={() => setAuthorized(false)} />
        </Suspense>
      );
    }
    return <TMSWorkspace />;
  }

  return (
    <div className="relative flex min-h-[100dvh] items-center justify-center overflow-hidden bg-slate-950 px-4 py-10 text-slate-100">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(245,158,11,0.17),_transparent_55%)]" />
      <div className="absolute right-5 top-5 flex items-center gap-1 rounded-full border border-white/10 bg-slate-900/80 p-1">
        {(['uz', 'en', 'ru'] as const).map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setSelectedLanguage(value)}
            className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${
              language === value ? 'bg-amber-400 text-slate-950' : 'text-slate-400'
            }`}
          >
            {value}
          </button>
        ))}
      </div>
      <section className="relative w-full max-w-md rounded-3xl border border-white/10 bg-slate-900/90 p-7 shadow-2xl backdrop-blur-xl sm:p-9">
        <div className="mb-7 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-400 text-slate-950">
            <Truck className="h-6 w-6" />
          </div>
          <div>
            <div className="font-display text-xl font-extrabold">CargoLine TMS</div>
            <div className="text-xs text-slate-400">{copy.workspaceTitle}</div>
          </div>
        </div>

        <h1 className="font-display text-2xl font-bold">{copy.accessTitle}</h1>
        <p className="mt-2 text-sm leading-6 text-slate-400">{copy.accessDescription}</p>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block text-xs font-semibold text-slate-300">
            <span className="mb-1.5 block">{copy.roleLabel}</span>
            <select
              value={selectedRole}
              onChange={(event) => setSelectedRole(event.target.value as typeof selectedRole)}
              className="w-full rounded-xl border border-white/10 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none focus:border-amber-400"
            >
              <option value="Admin">Admin</option>
              <option value="Dispatcher">Dispatcher</option>
              <option value="Fleet Manager">Fleet Manager</option>
              <option value="Driver">{copy.driverRole}</option>
            </select>
          </label>
          <label className="block text-xs font-semibold text-slate-300">
            <span className="mb-1.5 block">{copy.accessCodeLabel}</span>
            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-slate-950 px-3 py-2.5 focus-within:border-amber-400">
              <LockKeyhole className="h-4 w-4 text-amber-400" />
              <input
                required
                maxLength={128}
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full bg-transparent text-sm text-white outline-none"
                autoComplete="current-password"
              />
            </div>
          </label>

          <p className="flex items-center justify-between gap-3 rounded-xl border border-amber-500/25 bg-amber-500/10 p-3 text-xs text-amber-200">
            <span>{copy.entryCodeLabel}</span>
            <code className="rounded-md bg-slate-950/70 px-2 py-1 font-mono-num font-bold tracking-wider">{accessCode}</code>
          </p>
          {formError && (
            <p role="alert" className="flex gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-200">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {formError}
            </p>
          )}
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 py-3 text-sm font-bold text-slate-950 transition hover:bg-amber-300"
          >
            {copy.accessButton}
          </button>
        </form>
      </section>
    </div>
  );
};

const ProductRouter: React.FC = () => {
  const auth = useSupabaseAuth();

  if (auth.status === 'demo') {
    return (
      <TMSProvider>
        <AccessGate />
      </TMSProvider>
    );
  }
  if (auth.status === 'ready') {
    if (auth.organizationRole === 'driver') {
      return (
        <Suspense
          fallback={
            <div className="flex min-h-screen items-center justify-center bg-slate-950 text-sm text-slate-300">
              Loading driver workspace…
            </div>
          }
        >
          <DriverPortal />
        </Suspense>
      );
    }
    return (
      <TMSProvider key={auth.organization?.id ?? 'product'}>
        <TMSWorkspace />
      </TMSProvider>
    );
  }
  return <ProductAuthentication />;
};

export const ProductGate: React.FC = () => (
  <SupabaseAuthProvider>
    <ProductRouter />
  </SupabaseAuthProvider>
);
