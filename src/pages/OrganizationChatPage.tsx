import React, { useCallback, useEffect, useRef, useState } from 'react';
import { MessageCircle, RefreshCw, Send } from 'lucide-react';
import { useSupabaseAuth } from '../context/SupabaseAuthContext';
import type { Language, OrganizationChatMessage } from '../types/tms';
import { translations } from '../i18n/translations';

const STORAGE_KEY = 'cargoline-organization-chat-v1';
const MAX_MESSAGES = 100;
const POLL_INTERVAL_MS = 5000;

interface OrganizationChatPageProps {
  authorName: string;
  language: Language;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseLocalMessage(value: unknown): OrganizationChatMessage {
  if (
    !isRecord(value) ||
    typeof value.id !== 'string' ||
    typeof value.senderId !== 'string' ||
    typeof value.senderName !== 'string' ||
    typeof value.body !== 'string' ||
    typeof value.createdAt !== 'string'
  ) {
    throw new Error('Stored chat messages have an invalid format.');
  }
  return {
    id: value.id,
    senderId: value.senderId,
    senderName: value.senderName,
    body: value.body,
    createdAt: value.createdAt,
  };
}

function parseDatabaseMessage(value: unknown): OrganizationChatMessage {
  if (
    !isRecord(value) ||
    typeof value.id !== 'string' ||
    typeof value.sender_user_id !== 'string' ||
    typeof value.sender_name !== 'string' ||
    typeof value.body !== 'string' ||
    typeof value.created_at !== 'string'
  ) {
    throw new Error('The server returned a chat message in an invalid format.');
  }
  return {
    id: value.id,
    senderId: value.sender_user_id,
    senderName: value.sender_name,
    body: value.body,
    createdAt: value.created_at,
  };
}

function readLocalMessages(): OrganizationChatMessage[] {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) throw new Error('Stored chat messages are not a list.');
  return parsed.map(parseLocalMessage).slice(-MAX_MESSAGES);
}

export const OrganizationChatPage: React.FC<OrganizationChatPageProps> = ({
  authorName,
  language,
}) => {
  const auth = useSupabaseAuth();
  const copy = translations[language].chat;
  const [messages, setMessages] = useState<OrganizationChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const loadMessages = useCallback(async (showLoading = false) => {
    if (showLoading) setLoading(true);
    try {
      if (auth.mode === 'demo') {
        setMessages(readLocalMessages());
      } else {
        if (!auth.client || !auth.organization) {
          throw new Error('Organization session is unavailable.');
        }
        const { data, error: loadError } = await auth.client
          .from('organization_chat_messages')
          .select('id, sender_user_id, sender_name, body, created_at')
          .eq('organization_id', auth.organization.id)
          .order('created_at', { ascending: false })
          .limit(MAX_MESSAGES);
        if (loadError) throw loadError;
        setMessages((data ?? []).map(parseDatabaseMessage).reverse());
      }
      setError(null);
    } catch (loadError) {
      setError(
        `${copy.loadError} ${loadError instanceof Error ? loadError.message : 'Unknown error.'}`
      );
    } finally {
      if (showLoading) setLoading(false);
    }
  }, [auth.client, auth.mode, auth.organization, copy.loadError]);

  useEffect(() => {
    void loadMessages(true);
    const intervalId = window.setInterval(() => void loadMessages(), POLL_INTERVAL_MS);
    return () => window.clearInterval(intervalId);
  }, [loadMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const body = draft.trim();
    if (!body || sending) return;

    setSending(true);
    setError(null);
    try {
      if (auth.mode === 'demo') {
        const message: OrganizationChatMessage = {
          id: crypto.randomUUID(),
          senderId: authorName,
          senderName: authorName,
          body,
          createdAt: new Date().toISOString(),
        };
        const updatedMessages = [...readLocalMessages(), message].slice(-MAX_MESSAGES);
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedMessages));
        setMessages(updatedMessages);
      } else {
        if (!auth.client || !auth.organization || !auth.user) {
          throw new Error('Organization session is unavailable.');
        }
        const { data, error: sendError } = await auth.client
          .from('organization_chat_messages')
          .insert({
            organization_id: auth.organization.id,
            sender_user_id: auth.user.id,
            body,
          })
          .select('id, sender_user_id, sender_name, body, created_at')
          .single();
        if (sendError) throw sendError;
        setMessages((current) => [...current, parseDatabaseMessage(data)].slice(-MAX_MESSAGES));
      }
      setDraft('');
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : 'The message could not be sent.');
    } finally {
      setSending(false);
    }
  };

  const locale = language === 'uz' ? 'uz-UZ' : language === 'ru' ? 'ru-RU' : 'en-US';

  return (
    <section className="mx-auto flex h-[min(76vh,820px)] min-h-[420px] max-w-5xl flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-xl">
      <header className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-bright)]">
            <MessageCircle className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-lg font-bold">{copy.title}</h1>
            <p className="text-xs text-[var(--text-secondary)]">{copy.subtitle}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void loadMessages(true)}
          disabled={loading}
          aria-label={copy.retry}
          className="rounded-lg border border-[var(--border-subtle)] p-2 text-[var(--text-secondary)] transition hover:text-[var(--text-primary)] disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </header>

      <div className="flex-1 space-y-3 overflow-y-auto p-4 sm:p-5" aria-live="polite">
        {loading && messages.length === 0 ? (
          <p role="status" className="py-10 text-center text-sm text-[var(--text-secondary)]">
            {copy.loading}
          </p>
        ) : messages.length === 0 ? (
          <p className="py-10 text-center text-sm text-[var(--text-secondary)]">{copy.empty}</p>
        ) : (
          messages.map((message) => {
            const isOwnMessage = auth.user ? message.senderId === auth.user.id : message.senderId === authorName;
            return (
              <article
                key={message.id}
                className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 sm:max-w-[70%] ${
                    isOwnMessage
                      ? 'rounded-br-md bg-[var(--accent-soft)] text-[var(--text-primary)]'
                      : 'rounded-bl-md border border-[var(--border-subtle)] bg-[var(--bg-surface-strong)]'
                  }`}
                >
                  <div className="mb-1 flex items-center gap-2">
                    <span className="text-xs font-bold text-[var(--accent-bright)]">
                      {isOwnMessage ? copy.you : message.senderName}
                    </span>
                    <time className="text-[10px] text-[var(--text-muted)]">
                      {new Date(message.createdAt).toLocaleString(locale, {
                        dateStyle: 'short',
                        timeStyle: 'short',
                      })}
                    </time>
                  </div>
                  <p className="whitespace-pre-wrap break-words text-sm">{message.body}</p>
                </div>
              </article>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {error && (
        <p role="alert" className="mx-4 mb-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
          {error}
        </p>
      )}
      <form onSubmit={sendMessage} className="flex items-end gap-2 border-t border-[var(--border-subtle)] p-3 sm:p-4">
        <textarea
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }}
          maxLength={2000}
          rows={2}
          placeholder={copy.placeholder}
          aria-label={copy.placeholder}
          className="max-h-32 min-h-11 flex-1 resize-y rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2.5 text-sm outline-none focus:border-[var(--border-glow)]"
        />
        <button
          type="submit"
          disabled={!draft.trim() || sending}
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-[var(--accent)] px-4 text-sm font-bold text-[var(--accent-contrast)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Send className="h-4 w-4" />
          <span className="hidden sm:inline">{copy.send}</span>
        </button>
      </form>
    </section>
  );
};
