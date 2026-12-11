import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  Edit3,
  Eye,
  FileText,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useTMS } from '../context/TMSContext';
import { deleteDocumentBlob, loadDocumentBlob, saveDocumentBlob } from '../utils/documentStore';
import {
  filterDocuments,
  type DocumentCategory,
  type DocumentRecord,
  type DocumentStatus,
} from '../utils/documents';
import { Button, ConfirmationDialog, StatusBadge } from '../components/common';

const DOCUMENT_STORAGE_KEY = 'cargoline_documents';

const INITIAL_DOCUMENTS: DocumentRecord[] = [
  {
    id: 'DOC-501',
    title: 'Xalqaro yuk tashish shartnomasi #12',
    fileName: 'contract-12.pdf',
    category: 'Contract',
    date: '2026-03-01',
    status: 'verified',
    uploaded: false,
  },
  {
    id: 'DOC-502',
    title: 'CMR Waybill - Toshkent / Rotterdam',
    fileName: 'cmr-tashkent-roterdam.pdf',
    category: 'Waybill',
    date: '2026-03-04',
    status: 'active',
    uploaded: false,
  },
  {
    id: 'DOC-503',
    title: 'Transport sug‘urta polisi',
    fileName: 'insurance-policy.pdf',
    category: 'Insurance',
    date: '2026-01-15',
    status: 'verified',
    uploaded: false,
  },
];

const CATEGORIES: DocumentCategory[] = [
  'Contract',
  'Waybill',
  'Insurance',
  'Permit',
  'Invoice',
  'Other',
];

function loadDocuments(): DocumentRecord[] {
  try {
    const raw = localStorage.getItem(DOCUMENT_STORAGE_KEY);
    if (!raw) return INITIAL_DOCUMENTS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed as DocumentRecord[] : INITIAL_DOCUMENTS;
  } catch {
    return INITIAL_DOCUMENTS;
  }
}

function formatSize(size?: number): string {
  if (!size) return 'Namunaviy hujjat';
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${Math.round(size / 1024)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

export const DocumentsPage: React.FC = () => {
  const { showToast, t } = useTMS();
  const copy = t.modules.documents;
  const [documents, setDocuments] = useState<DocumentRecord[]>(loadDocuments);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | DocumentCategory>('All');
  const [uploadOpen, setUploadOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<DocumentRecord | null>(null);
  const [editingDocument, setEditingDocument] = useState<DocumentRecord | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<DocumentCategory>('Contract');
  const [status, setStatus] = useState<DocumentStatus>('draft');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    localStorage.setItem(DOCUMENT_STORAGE_KEY, JSON.stringify(documents));
  }, [documents]);

  const filteredDocuments = useMemo(
    () => filterDocuments(documents, search, categoryFilter),
    [documents, search, categoryFilter]
  );

  const openUpload = () => {
    setTitle('');
    setCategory('Contract');
    setStatus('draft');
    setSelectedFile(null);
    setUploadOpen(true);
  };

  const openEdit = (document: DocumentRecord) => {
    setEditingDocument(document);
    setTitle(document.title);
    setCategory(document.category);
    setStatus(document.status);
    setEditOpen(true);
  };

  const handleUpload = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedFile) {
      showToast('Yuklash uchun fayl tanlang.', 'warning');
      return;
    }
    if (!title.trim()) {
      showToast('Hujjat nomini kiriting.', 'warning');
      return;
    }

    setSaving(true);
    try {
      const maxId = documents.reduce((max, document) => {
        const number = Number(document.id.replace(/\D/g, ''));
        return Number.isFinite(number) ? Math.max(max, number) : max;
      }, 500);
      const record: DocumentRecord = {
        id: `DOC-${maxId + 1}`,
        title: title.trim(),
        fileName: selectedFile.name,
        category,
        date: new Date().toISOString().slice(0, 10),
        status,
        mimeType: selectedFile.type,
        size: selectedFile.size,
        uploaded: true,
      };
      await saveDocumentBlob(record.id, selectedFile);
      setDocuments((current) => [record, ...current]);
      setUploadOpen(false);
      showToast(`${selectedFile.name} yuklandi.`, 'success');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Hujjat yuklanmadi.', 'warning');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!editingDocument || !title.trim()) {
      showToast('Hujjat nomini kiriting.', 'warning');
      return;
    }
    setDocuments((current) =>
      current.map((document) =>
        document.id === editingDocument.id
          ? { ...document, title: title.trim(), category, status }
          : document
      )
    );
    setEditOpen(false);
    setEditingDocument(null);
    showToast(`${editingDocument.id} tahrirlandi.`, 'success');
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      if (deleteTarget.uploaded) await deleteDocumentBlob(deleteTarget.id);
      setDocuments((current) => current.filter((document) => document.id !== deleteTarget.id));
      showToast(`${deleteTarget.id} o‘chirildi.`, 'warning');
      setDeleteTarget(null);
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Hujjat o‘chirilmadi.', 'warning');
    }
  };

  const openStoredFile = async (document: DocumentRecord, download: boolean) => {
    if (!document.uploaded) {
      showToast('Bu namunaviy hujjat. Ochish uchun faylni yuklang.', 'info');
      return;
    }
    try {
      const blob = await loadDocumentBlob(document.id);
      if (!blob) {
        showToast('Hujjat fayli browser xotirasidan topilmadi.', 'warning');
        return;
      }
      const url = URL.createObjectURL(blob);
      if (!download) {
        const viewWindow = window.open(url, '_blank', 'noopener,noreferrer');
        if (!viewWindow) {
          URL.revokeObjectURL(url);
          showToast('Hujjatni ochish uchun brauzer oynalariga ruxsat bering.', 'warning');
          return;
        }
      } else {
        const link = window.document.createElement('a');
        link.href = url;
        link.download = document.fileName ?? document.title;
        link.click();
      }
      window.setTimeout(() => URL.revokeObjectURL(url), download ? 1000 : 60000);
      showToast(download ? 'Hujjat yuklab olinmoqda.' : 'Hujjat ochilmoqda.', 'success');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Hujjatni ochib bo‘lmadi.', 'warning');
    }
  };

  const statusBadge = (documentStatus: DocumentStatus) => (
    <StatusBadge
      dot
      tone={documentStatus === 'verified' ? 'success' : documentStatus === 'active' ? 'info' : 'warning'}
    >
      {documentStatus === 'verified' && <ShieldCheck className="mr-0.5 h-3 w-3" />}
      {documentStatus}
    </StatusBadge>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold">{copy.title}</h1>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">{copy.subtitle}</p>
      </div>

      <div className="tms-card rounded-2xl p-5">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-[var(--text-secondary)]" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={copy.search}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2 pl-9 pr-4 text-xs focus:border-[var(--accent-bright)] focus:outline-none"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value as 'All' | DocumentCategory)}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-semibold focus:outline-none"
          >
            <option value="All">{copy.allCategories}</option>
            {CATEGORIES.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
          <Button
            onClick={openUpload}
            variant="primary"
            className="ml-auto"
          >
            <Upload className="h-4 w-4" /> {copy.upload}
          </Button>
        </div>

        <div className="divide-y divide-[var(--border-subtle)]">
          {filteredDocuments.map((document) => (
            <div key={document.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div className="flex min-w-0 items-center gap-3">
                <div className="rounded-xl bg-[var(--accent-primary)]/10 p-2.5 text-[var(--accent-bright)]">
                  <FileText className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="truncate font-display text-sm font-bold">{document.title}</h2>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {document.category} • {document.date} • {formatSize(document.size)}
                  </p>
                  {document.fileName && (
                    <p className="mt-0.5 truncate font-mono-num text-[10px] text-[var(--text-muted)]">
                      {document.id} • {document.fileName}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                {statusBadge(document.status)}
                <button
                  title="Ko‘rish"
                  onClick={() => void openStoredFile(document, false)}
                  className="flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1.5 text-xs font-bold hover:bg-[var(--bg-hover)]"
                >
                  <Eye className="h-3.5 w-3.5" /> Ko‘rish
                </button>
                <button
                  title="Yuklab olish"
                  onClick={() => void openStoredFile(document, true)}
                  className="rounded-lg border border-[var(--border-subtle)] p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
                >
                  <Download className="h-4 w-4" />
                </button>
                <button
                  title="Tahrirlash"
                  onClick={() => openEdit(document)}
                  className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-white/5 hover:text-[var(--text-primary)]"
                >
                  <Edit3 className="h-4 w-4" />
                </button>
                <button
                  title="O‘chirish"
                  onClick={() => setDeleteTarget(document)}
                  className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-red-500/10 hover:text-red-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
          {filteredDocuments.length === 0 && (
            <div className="py-10 text-center text-sm text-[var(--text-secondary)]">
              Hujjatlar topilmadi.
            </div>
          )}
        </div>
      </div>

      {uploadOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <form onSubmit={(event) => void handleUpload(event)} className="tms-card-strong w-full max-w-md space-y-4 rounded-2xl border border-[var(--border-subtle)] p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">Yangi hujjat yuklash</h3>
              <button type="button" onClick={() => setUploadOpen(false)} className="rounded-lg p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"><X className="h-5 w-5" /></button>
            </div>
            <div className="space-y-3">
              <label className="block text-xs font-semibold text-[var(--text-secondary)]">Hujjat nomi
                <input required value={title} onChange={(event) => setTitle(event.target.value)} className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm focus:outline-none" />
              </label>
              <label className="block text-xs font-semibold text-[var(--text-secondary)]">Kategoriya
                <select value={category} onChange={(event) => setCategory(event.target.value as DocumentCategory)} className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm focus:outline-none">
                  {CATEGORIES.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </label>
              <label className="block text-xs font-semibold text-[var(--text-secondary)]">Holat
                <select value={status} onChange={(event) => setStatus(event.target.value as DocumentStatus)} className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm focus:outline-none">
                  <option value="draft">Draft</option><option value="active">Active</option><option value="verified">Verified</option>
                </select>
              </label>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--border-subtle)] px-4 py-5 text-xs font-bold text-[var(--text-secondary)] hover:border-[var(--accent-bright)]"
              >
                <Plus className="h-4 w-4" />
                {selectedFile ? selectedFile.name : 'Faylni tanlash'}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.txt"
                onChange={(event) => setSelectedFile(event.target.files?.[0] ?? null)}
                className="hidden"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setUploadOpen(false)} className="rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-xs font-bold">Bekor qilish</button>
              <button type="submit" disabled={saving} className="rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white disabled:opacity-50">{saving ? 'Yuklanmoqda...' : 'Yuklash'}</button>
            </div>
          </form>
        </div>
      )}

      {editOpen && editingDocument && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <form onSubmit={handleEdit} className="tms-card-strong w-full max-w-md space-y-4 rounded-2xl border border-[var(--border-subtle)] p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">Hujjatni tahrirlash</h3>
              <button type="button" onClick={() => setEditOpen(false)} className="rounded-lg p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"><X className="h-5 w-5" /></button>
            </div>
            <div className="space-y-3">
              <label className="block text-xs font-semibold text-[var(--text-secondary)]">Hujjat nomi
                <input required value={title} onChange={(event) => setTitle(event.target.value)} className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm focus:outline-none" />
              </label>
              <label className="block text-xs font-semibold text-[var(--text-secondary)]">Kategoriya
                <select value={category} onChange={(event) => setCategory(event.target.value as DocumentCategory)} className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm focus:outline-none">
                  {CATEGORIES.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </label>
              <label className="block text-xs font-semibold text-[var(--text-secondary)]">Holat
                <select value={status} onChange={(event) => setStatus(event.target.value as DocumentStatus)} className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm focus:outline-none">
                  <option value="draft">Draft</option><option value="active">Active</option><option value="verified">Verified</option>
                </select>
              </label>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditOpen(false)} className="rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-xs font-bold">Bekor qilish</button>
              <button type="submit" className="rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white">Saqlash</button>
            </div>
          </form>
        </div>
      )}

      <ConfirmationDialog
        open={Boolean(deleteTarget)}
        title="Hujjatni o‘chirish"
        message={deleteTarget ? `${deleteTarget.title} o‘chirilsinmi? Bu amalni ortga qaytarib bo‘lmaydi.` : ''}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
