export interface DemoCustomer {
  id: string;
  name: string;
  country: string;
  activeOrders: number;
  contactName: string;
  email: string;
  phone: string;
  status: 'active' | 'lead' | 'inactive';
  segment: 'Enterprise' | 'SMB' | 'Government';
  address: string;
  notes: string;
}

export const DEMO_CUSTOMERS: DemoCustomer[] = [
  { id: 'cust-1', name: 'UzPharma Global', country: 'Uzbekistan', activeOrders: 1, contactName: 'Madina Saidova', email: 'madina@uzpharma.uz', phone: '+998 71 200 11 22', status: 'active', segment: 'Enterprise', address: 'Toshkent, O‘zbekiston', notes: 'Tibbiy va sovuq zanjir yuklari uchun strategik mijoz.' },
  { id: 'cust-2', name: 'Siemens Mobility Europe', country: 'Germany', activeOrders: 1, contactName: 'Anna Keller', email: 'anna.keller@siemens.de', phone: '+49 30 1234 600', status: 'active', segment: 'Enterprise', address: 'Berlin, Germany', notes: 'Temiryo‘l va texnika uskunalari logistikasi.' },
  { id: 'cust-3', name: 'TSMC / ASML Express', country: 'Netherlands', activeOrders: 1, contactName: 'Lars de Vries', email: 'lars@asml-express.nl', phone: '+31 40 123 45 67', status: 'active', segment: 'Enterprise', address: 'Eindhoven, Netherlands', notes: 'Kritik va tezkor yuklar.' },
  { id: 'cust-4', name: 'DP World Fresh Trade', country: 'UAE', activeOrders: 1, contactName: 'Omar Haddad', email: 'omar@dpworldfresh.ae', phone: '+971 4 555 1020', status: 'lead', segment: 'SMB', address: 'Dubai, UAE', notes: 'Qishloq xo‘jaligi mahsulotlari uchun yangi hamkorlik.' },
  { id: 'cust-5', name: 'BYD Central Asia Energy', country: 'China', activeOrders: 1, contactName: 'Li Wei', email: 'li.wei@bydenergy.cn', phone: '+86 755 1234 6000', status: 'active', segment: 'Enterprise', address: 'Shenzhen, China', notes: 'Energiya va EV komponentlari.' },
  { id: 'cust-6', name: 'Rio Tinto Mining Tech', country: 'Australia', activeOrders: 1, contactName: 'Emily Carter', email: 'emily.carter@riotinto.au', phone: '+61 8 9322 4400', status: 'inactive', segment: 'Enterprise', address: 'Perth, Australia', notes: 'Vaqtincha faol emas; loyihalar bo‘yicha kuzatishda.' },
  { id: 'cust-7', name: 'Embraer Global Logistics', country: 'Brazil', activeOrders: 1, contactName: 'Lucas Mendes', email: 'lucas.mendes@embraer.br', phone: '+55 11 3041 7700', status: 'lead', segment: 'Government', address: 'São Paulo, Brazil', notes: 'Aviatsiya komponentlari uchun yangi yetkazib berish loyihasi.' },
];
