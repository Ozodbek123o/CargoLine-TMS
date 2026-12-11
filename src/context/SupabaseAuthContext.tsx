import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { Session, SupabaseClient, User } from '@supabase/supabase-js';
import { backendConfiguration } from '../lib/supabase';

export type OrganizationRole =
  | 'owner'
  | 'admin'
  | 'dispatcher'
  | 'fleet_manager'
  | 'driver'
  | 'viewer';
export type AuthStatus =
  | 'demo'
  | 'config_error'
  | 'loading'
  | 'signed_out'
  | 'needs_organization'
  | 'ready'
  | 'error';

interface Organization {
  id: string;
  name: string;
}

interface SupabaseAuthValue {
  mode: 'demo' | 'supabase';
  status: AuthStatus;
  client: SupabaseClient | null;
  session: Session | null;
  user: User | null;
  organization: Organization | null;
  organizationRole: OrganizationRole | null;
  error: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<boolean>;
  createOrganization: (name: string) => Promise<void>;
  signOut: () => Promise<void>;
  retry: () => Promise<void>;
}

const SupabaseAuthContext = createContext<SupabaseAuthValue | null>(null);

function isOrganizationRole(value: unknown): value is OrganizationRole {
  return (
    value === 'owner' ||
    value === 'admin' ||
    value === 'dispatcher' ||
    value === 'fleet_manager' ||
    value === 'driver' ||
    value === 'viewer'
  );
}

export const SupabaseAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const client = backendConfiguration.mode === 'supabase' ? backendConfiguration.client : null;
  const [status, setStatus] = useState<AuthStatus>(() =>
    backendConfiguration.mode === 'demo'
      ? 'demo'
      : backendConfiguration.mode === 'invalid'
      ? 'config_error'
      : 'loading'
  );
  const [session, setSession] = useState<Session | null>(null);
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [organizationRole, setOrganizationRole] = useState<OrganizationRole | null>(null);
  const [error, setError] = useState(
    backendConfiguration.mode === 'invalid' ? backendConfiguration.error : null
  );
  const lookupSequence = useRef(0);

  const resolveSession = useCallback(
    async (nextSession: Session | null) => {
      const requestId = ++lookupSequence.current;
      setSession(nextSession);
      setOrganization(null);
      setOrganizationRole(null);
      setError(null);

      if (!client) {
        setStatus(backendConfiguration.mode === 'demo' ? 'demo' : 'config_error');
        return;
      }
      if (!nextSession) {
        setStatus('signed_out');
        return;
      }

      setStatus('loading');
      try {
        await client.rpc('accept_pending_organization_invites');
      } catch {
        // Ignore if migration has not been applied yet
      }
      const { data: membership, error: membershipError } = await client
        .from('organization_members')
        .select('organization_id, role')
        .eq('user_id', nextSession.user.id)
        .order('created_at', { ascending: true })
        .limit(1)
        .maybeSingle();

      if (requestId !== lookupSequence.current) return;
      if (membershipError) {
        setError(membershipError.message);
        setStatus('error');
        return;
      }
      if (!membership) {
        setStatus('needs_organization');
        return;
      }
      if (
        typeof membership.organization_id !== 'string' ||
        !isOrganizationRole(membership.role)
      ) {
        setError('The organization membership record is invalid.');
        setStatus('error');
        return;
      }

      const { data: organizationData, error: organizationError } = await client
        .from('organizations')
        .select('id, name')
        .eq('id', membership.organization_id)
        .single();

      if (requestId !== lookupSequence.current) return;
      if (organizationError) {
        setError(organizationError.message);
        setStatus('error');
        return;
      }
      if (
        !organizationData ||
        typeof organizationData.id !== 'string' ||
        typeof organizationData.name !== 'string'
      ) {
        setError('The organization record is invalid.');
        setStatus('error');
        return;
      }

      setOrganization({ id: organizationData.id, name: organizationData.name });
      setOrganizationRole(membership.role);
      setStatus('ready');
    },
    [client]
  );

  useEffect(() => {
    if (!client) return undefined;
    let active = true;
    const resolveActiveSession = async (nextSession: Session | null) => {
      if (active) await resolveSession(nextSession);
    };
    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((_event, nextSession) => {
      void resolveActiveSession(nextSession);
    });

    void client.auth
      .getSession()
      .then(({ data, error: sessionError }) => {
        if (!active) return;
        if (sessionError) {
          setError(sessionError.message);
          setStatus('error');
          return;
        }
        void resolveActiveSession(data.session);
      })
      .catch((sessionError: unknown) => {
        if (!active) return;
        setError(sessionError instanceof Error ? sessionError.message : 'Could not load session.');
        setStatus('error');
      });

    return () => {
      active = false;
      lookupSequence.current += 1;
      subscription.unsubscribe();
    };
  }, [client, resolveSession]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      if (!client) throw new Error('Supabase is not configured.');
      const { error: signInError } = await client.auth.signInWithPassword({ email, password });
      if (signInError) throw signInError;
    },
    [client]
  );

  const signUp = useCallback(
    async (email: string, password: string) => {
      if (!client) throw new Error('Supabase is not configured.');
      const { data, error: signUpError } = await client.auth.signUp({ email, password });
      if (signUpError) throw signUpError;
      return Boolean(data.session);
    },
    [client]
  );

  const createOrganization = useCallback(
    async (name: string) => {
      if (!client) throw new Error('Supabase is not configured.');
      const { error: createError } = await client.rpc('create_organization_with_owner', {
        organization_name: name.trim(),
      });
      if (createError) throw createError;
      const { data, error: sessionError } = await client.auth.getSession();
      if (sessionError) throw sessionError;
      await resolveSession(data.session);
    },
    [client, resolveSession]
  );

  const signOut = useCallback(async () => {
    if (!client) return;
    const { error: signOutError } = await client.auth.signOut();
    if (signOutError) throw signOutError;
  }, [client]);

  const retry = useCallback(async () => {
    if (!client) return;
    const { data, error: sessionError } = await client.auth.getSession();
    if (sessionError) {
      setError(sessionError.message);
      setStatus('error');
      return;
    }
    await resolveSession(data.session);
  }, [client, resolveSession]);

  const value = useMemo<SupabaseAuthValue>(
    () => ({
      mode: backendConfiguration.mode === 'demo' ? 'demo' : 'supabase',
      status,
      client,
      session,
      user: session?.user ?? null,
      organization,
      organizationRole,
      error,
      signIn,
      signUp,
      createOrganization,
      signOut,
      retry,
    }),
    [
      client,
      createOrganization,
      error,
      organization,
      organizationRole,
      retry,
      session,
      signIn,
      signOut,
      signUp,
      status,
    ]
  );

  return <SupabaseAuthContext.Provider value={value}>{children}</SupabaseAuthContext.Provider>;
};

export function useSupabaseAuth(): SupabaseAuthValue {
  const context = useContext(SupabaseAuthContext);
  if (!context) throw new Error('useSupabaseAuth must be used within SupabaseAuthProvider');
  return context;
}
