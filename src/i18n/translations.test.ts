import { describe, expect, it } from 'vitest';
import { translations } from './translations';

describe('translation module coverage', () => {
  it('provides CRM and business module copy in all supported languages', () => {
    for (const language of ['uz', 'en', 'ru'] as const) {
      expect(translations[language].modules.finance.title.length).toBeGreaterThan(0);
      expect(translations[language].modules.documents.title.length).toBeGreaterThan(0);
      expect(translations[language].modules.hr.title.length).toBeGreaterThan(0);
      expect(translations[language].modules.warehouse.title.length).toBeGreaterThan(0);
      expect(translations[language].modules.crm.title.length).toBeGreaterThan(0);
      expect(translations[language].nav.crm.length).toBeGreaterThan(0);
    }
  });
});
