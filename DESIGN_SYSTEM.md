# CargoLine TMS — Design System (2-bosqich)

Ushbu hujjat loyihada qo‘llaniladigan vizual standartlar va UI komponentlar qoidalarini belgilaydi.

## 1. Vizual Stil va Ranglar
- **Primary:** Professional ko‘k/to‘q ko‘k (Logistika va transport uslubiga mos).
- **Secondary / Accent:** To‘q sariq yoki yashil (statuslar uchun).
- **Neutral:** Oq, kulrang fon va to‘q kulrang matnlar.

## 2. Asosiy UI Komponentlar Standarti
1. **Button:** Primary, Secondary, Danger, Outline turlari. Hover va Active holatlari.
2. **Input / Select:** Forma maydonlari uchun yagona border, radius va focus effektlari.
3. **DataTable:** Ustunlar sarlavhasi, qatorlar hover effekti, pagination va saralash.
4. **StatusBadge:** Yuk va transport statuslari uchun rangli nishonlar (`Draft`, `In Transit`, `Delivered`, `Delayed`, `Cancelled`).
5. **Modal / Drawer:** Ma'lumot qo'shish va tahrirlash oynalari uchun standart qolip.
6. **Loading & Empty State:** Ma'lumot yuklanayotganda va bo'sh bo'lganda ko'rsatiladigan standart bloklar.

## 3. Umumiy React Komponentlar
Komponentlar `src/components/common/` papkasida joylashgan va `@/components/common` o'rniga nisbiy `../components/common` importi bilan foydalaniladi:

- `Button`: `primary`, `secondary`, `outline`, `danger`, `ghost` variantlari va kichik/o'rta/katta o'lchamlar.
- `Input` va `Select`: forma maydonlari uchun yagona border, radius, fokus va xatolik holati.
- `StatusBadge`: `success`, `warning`, `danger`, `info`, `neutral` rang tonlari.
- `DataTable<T>`: umumiy ustun konfiguratsiyasi, hover holati va bo'sh ma'lumot bloki.
- `Modal`: qo'shish/tahrirlash va batafsil ma'lumot oynalari uchun.
- `Drawer`: keng qirrali yon panelni ochish uchun.
- `ConfirmationDialog`: o'chirish va xavfli amallarni tasdiqlash uchun.

Komponentlar mavjud `--accent-*`, `--bg-*`, `--text-*` va `--border-*` CSS o'zgaruvchilaridan foydalanadi. Shuning uchun accent, dark/light theme va light/dark rejimlari bilan avtomatik moslashadi.
