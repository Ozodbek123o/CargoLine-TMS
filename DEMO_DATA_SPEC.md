# CargoLine TMS — Demo Ma’lumotlar Spektri (Demo Data Spec)

Ushbu hujjat backend mavjud bo‘lmagan holatda ishlatiladigan demo ma'lumotlar tuzilmasini belgilaydi.

## 1. Talab qilinadigan Demo Ma’lumotlar Fayllari (`src/data/`)
- `users.ts` — Foydalanuvchilar va rollar
- `shipments.ts` — Yuklar va buyurtmalar
- `customers.ts` — Mijozlar va hamkorlar
- `vehicles.ts` — Transport vositalari
- `drivers.ts` — Haydovchilar
- `routes.ts` — Marshrutlar va yo‘nalishlar
- `incidents.ts` — Favqulodda hodisalar
- `invoices.ts` — Moliyaviy hisob-fakturalar
- `expenses.ts` — Xarajatlar
- `warehouses.ts` — Omborlar va zaxiralar
- `documents.ts` — Hujjatlar markazi
- `employees.ts` — Xodimlar va HR
- `notifications.ts` — Bildirishnomalar

## 2. Talablar
- Barcha demo obyektlar o‘zaro ID’lar orqali bog‘langan bo‘lishi kerak (masalan, yuk haydovchiga va transportga bog‘langan).
- Frontend orqali yangi yozuv qo‘shish, tahrirlash va o‘chirish imkoniyati ta'minlanishi lozim.
