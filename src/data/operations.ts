import type { ActivityItem, Incident, NotificationItem } from '../types/tms';

export const INITIAL_INCIDENTS: Incident[] = [
  {
    id: 'inc-suez',
    title: { uz: 'Suvaysh Kanali & Qizil Dengiz Tiqilinchligi', en: 'Red Sea / Suez Corridor Congestion Alert', ru: 'Затор в Суэцком Канале и Красном Морe' },
    description: { uz: 'Suvaysh kanali janubiy kirishida kema navbati va xavfsizlik cheklovlari sababli kechikish kuzatilmoqda', en: 'Maritime traffic bottleneck at Suez Southern Approach causing +5 day transit delays', ru: 'Ограничение судоходства на южном подходе к Суэцкому каналу, задержка до 5 дней' },
    highway: 'Suez Maritime Corridor',
    locationCityId: 'dubai',
    x: 678,
    y: 252,
    severity: 'critical',
    reportedAgo: '2 min ago',
    affectedTruckIds: ['truck-7849'],
    recommendedRouteLabel: { uz: 'Umid Burni yoki Trans-Yevroosiyo Temir Yo‘l / Avto Koridori', en: 'Cape of Good Hope bypass or Trans-Eurasian Silk Road Rail', ru: 'Обход через мыс Доброй Надежды или Трансевразийский коридор' },
    detourExtraKm: 3800,
    detourExtraMin: 420,
    resolved: false,
    rerouteApplied: false,
    imageUrl: '/images/flood-highway.jpg',
  },
  {
    id: 'inc-atlantic',
    title: { uz: 'Shimoliy Atlantika Bo‘roni Ogohlantirishi', en: 'North Atlantic Storm Front Advisory', ru: 'Штормовой Фронт в Северной Атлантике' },
    description: { uz: 'Nyu-York — London yo‘nalishida kuchli siklon sababli havo va dengiz marshrutlari janubga surildi', en: 'Severe North Atlantic low-pressure cyclone shifting NY–London freight corridors south', ru: 'Циклон в Северной Атлантике смещает маршруты Нью-Йорк — Лондон на юг' },
    highway: 'North Atlantic Air/Sea Lane',
    locationCityId: 'london',
    x: 455,
    y: 158,
    severity: 'warning',
    reportedAgo: '18 min ago',
    affectedTruckIds: ['truck-7851'],
    recommendedRouteLabel: { uz: 'Azor orollari janubiy havo koridori', en: 'Azores Southern Jetstream Track', ru: 'Южный воздушный коридор через Азорские острова' },
    detourExtraKm: 420,
    detourExtraMin: 38,
    resolved: false,
    rerouteApplied: false,
  },
];

export const INITIAL_ACTIVITIES: ActivityItem[] = [
  { id: 'act-1', type: 'order', title: { uz: 'Yangi global buyurtma #GL-7846', en: 'New global order #GL-7846', ru: 'Новый глобальный заказ #GL-7846' }, refId: '#GL-7846', timeAgo: '2 min ago' },
  { id: 'act-2', type: 'delivery', title: { uz: 'Yetkazish yakunlandi #GL-7841', en: 'Delivery completed #GL-7841', ru: 'Доставка завершена #GL-7841' }, refId: '#GL-7841', timeAgo: '5 min ago' },
  { id: 'act-3', type: 'incident', title: { uz: 'Suvaysh koridori ogohlantirishi', en: 'Suez Maritime Corridor disruption alert', ru: 'Инцидент в Суэцком коридоре' }, refId: 'SUEZ', timeAgo: '8 min ago' },
  { id: 'act-4', type: 'fleet', title: { uz: 'Boeing 777F Nyu-York → London uchmoqda', en: 'Cargo Jet #AIR-310 airborne', ru: 'Грузовой борт #AIR-310 вылетел' }, refId: '#AIR-310', timeAgo: '12 min ago' },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  { id: 'notif-1', title: { uz: 'Global Alert: Suvaysh koridori sekinlashuvi', en: 'Global Alert: Suez Corridor Bottleneck', ru: 'Тревога: Затор в Суэцком коридоре' }, message: { uz: 'Shanxay → Rotterdam kemasi uchun muqobil yo‘l tayyor.', en: 'Alternative bypass calculated for Vessel #VSL-904.', ru: 'Готов альтернативный маршрут для судна #VSL-904.' }, timeAgo: '2m', type: 'alert', read: false, targetTab: 'emergency' },
  { id: 'notif-2', title: { uz: 'Ipak Yo‘li yetkazmasi yakunlandi', en: 'Silk Road Delivery Completed', ru: 'Доставка по Шёлковому пути завершена' }, message: { uz: 'Buyurtma #GL-7841 Toshkent terminaliga tushirildi.', en: 'Shipment #GL-7841 cleared customs in Tashkent.', ru: 'Заказ #GL-7841 прибыл в терминал Ташкент.' }, timeAgo: '5m', type: 'success', read: false, targetTab: 'orders' },
  { id: 'notif-3', title: { uz: 'Buyurtma #GL-7839 tasdiq kutilmoqda', en: 'Order #GL-7839 Awaiting Dispatch', ru: 'Заказ #GL-7839 ожидает отправки' }, message: { uz: 'San-Paulu → Nyu-York yo‘nalishi uchun transport biriktiring.', en: 'Assign carrier unit for São Paulo → New York corridor.', ru: 'Назначьте транспорт на маршрут Сан-Паулу → Нью-Йорк.' }, timeAgo: '14m', type: 'info', read: true, targetTab: 'orders' },
];
