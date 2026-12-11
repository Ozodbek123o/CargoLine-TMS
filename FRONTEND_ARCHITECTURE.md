# CargoLine TMS — Frontend Arxitekturasi (1-bosqich)

Ushbu hujjat loyihaning frontend qismi qanday tuzilgani va modullarga bo‘linganini belgilaydi.

## 1. Papkalar Tuzilishi (`src/`)

- `src/components/` — Qayta ishlatiladigan UI komponentlar:
  - `common/` — Button, Input, Modal, Table, StatusBadge va boshqalar.
  - `layout/` — Sidebar, Header, Footer, MainLayout.
  - `map/` — Leaflet xarita komponentlari.
  - `auth/` — Avtorizatsiya komponentlari.
- `src/pages/` — Har bir modulning asosiy sahifalari.
- `src/context/` — Global state va kontekstlar (TMSContext va boshqalar).
- `src/data/` — Modulli demo ma'lumotlar (`shipments.ts`, `vehicles.ts`, `drivers.ts` va h.k.).
- `src/types/` — TypeScript interfeyslari va tiplari.
- `src/utils/` — Yordamchi funksiyalar va formatlash generatorlari.
- `src/i18n/` — Ko‘p tillilik fayllari (O‘zbek, Rus, Ingliz).

## 2. State Boshqaruvi
- React Context API va lokal `useState` orqali demo CRUD va filter amallari bajariladi.
- Sahifalar o‘zgarishida state saqlanishi uchun local storage yoki in-memory state ishlatiladi.
