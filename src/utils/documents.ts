export type DocumentCategory =
  | 'Contract'
  | 'Waybill'
  | 'Insurance'
  | 'Permit'
  | 'Invoice'
  | 'Other';

export type DocumentStatus = 'verified' | 'active' | 'draft';

export interface DocumentRecord {
  id: string;
  title: string;
  fileName?: string;
  category: DocumentCategory;
  date: string;
  status: DocumentStatus;
  mimeType?: string;
  size?: number;
  uploaded: boolean;
}

export function filterDocuments(
  documents: DocumentRecord[],
  search: string,
  category: 'All' | DocumentCategory
): DocumentRecord[] {
  const term = search.trim().toLowerCase();
  return documents.filter((document) => {
    if (category !== 'All' && document.category !== category) return false;
    if (!term) return true;
    return `${document.id} ${document.title} ${document.fileName ?? ''} ${document.category}`
      .toLowerCase()
      .includes(term);
  });
}
