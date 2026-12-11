export interface DemoDriver {
  id: string;
  name: string;
  phone: string;
  vehicleId: string;
  status: 'on_route' | 'available' | 'off_duty';
}

export const DEMO_DRIVERS: DemoDriver[] = [
  { id: 'driver-1', name: 'Sardorbek Alimov', phone: '+998 90 412 33 10', vehicleId: 'truck-7842', status: 'on_route' },
  { id: 'driver-2', name: 'Capt. Henrik Lindqvist', phone: '+31 10 492 18 00', vehicleId: 'truck-7849', status: 'on_route' },
  { id: 'driver-3', name: 'Otabek Rustamov', phone: '+998 90 778 90 12', vehicleId: 'truck-7871', status: 'available' },
  { id: 'driver-4', name: 'Lucas Silva', phone: '+55 11 98109 6433', vehicleId: 'truck-7875', status: 'available' },
];
