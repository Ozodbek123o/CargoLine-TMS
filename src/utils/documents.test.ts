import { describe, expect, it } from 'vitest';
import { filterDocuments, type DocumentRecord } from './documents';

describe('document filtering', () => {
  const documents: DocumentRecord[] = [
    { id: 'DOC-1', title: 'Transport contract', category: 'Contract', date: '2026-12-01', status: 'verified', uploaded: true },
    { id: 'DOC-2', title: 'CMR waybill', category: 'Waybill', date: '2026-12-02', status: 'active', uploaded: true },
  ];

  it('filters by search text and category', () => {
    expect(filterDocuments(documents, 'contract', 'All')).toHaveLength(1);
    expect(filterDocuments(documents, '', 'Waybill')).toEqual([documents[1]]);
  });

  it('can search by file name', () => {
    const records = [{ ...documents[0], fileName: 'contract-2026.pdf' }];
    expect(filterDocuments(records, '2026.pdf', 'All')).toHaveLength(1);
  });
});
