import type { CityNode } from '../types/tms';

export const WORLD_CONTINENT_PATHS: { id: string; name: string; d: string }[] = [
  { id: 'north-america', name: 'North America', d: 'M 75,85 L 155,62 L 245,55 L 330,78 L 385,125 L 352,162 L 325,205 L 288,242 L 260,268 L 235,288 L 210,275 L 195,248 L 165,222 L 155,172 L 118,142 L 78,125 Z' },
  { id: 'greenland', name: 'Greenland', d: 'M 380,38 L 445,30 L 478,58 L 448,96 L 395,92 Z' },
  { id: 'south-america', name: 'South America', d: 'M 282,315 L 335,308 L 385,342 L 428,392 L 408,458 L 368,522 L 338,558 L 315,542 L 312,482 L 292,415 L 270,358 Z' },
  { id: 'europe', name: 'Europe', d: 'M 520,162 L 542,128 L 575,105 L 615,82 L 662,88 L 685,128 L 672,175 L 642,202 L 605,208 L 575,195 L 548,205 L 522,195 Z' },
  { id: 'uk', name: 'UK & Ireland', d: 'M 518,132 L 538,124 L 546,148 L 525,156 Z' },
  { id: 'africa', name: 'Africa', d: 'M 528,225 L 595,215 L 652,232 L 692,272 L 718,318 L 695,382 L 668,452 L 635,492 L 595,478 L 578,412 L 552,358 L 512,318 L 502,265 Z' },
  { id: 'asia', name: 'Asia & Eurasia', d: 'M 665,86 L 755,68 L 868,62 L 985,78 L 1078,108 L 1045,152 L 1015,192 L 978,245 L 948,295 L 908,345 L 878,372 L 852,332 L 818,308 L 788,332 L 758,288 L 715,275 L 685,235 L 655,202 L 672,155 Z' },
  { id: 'japan', name: 'Japan', d: 'M 1015,195 L 1038,182 L 1046,218 L 1022,236 Z' },
  { id: 'indonesia', name: 'Maritime SE Asia', d: 'M 875,385 L 925,380 L 965,396 L 945,412 L 885,405 Z' },
  { id: 'australia', name: 'Australia', d: 'M 945,442 L 1015,430 L 1068,465 L 1062,515 L 1005,532 L 945,508 L 930,472 Z' },
];

export const GLOBAL_CORRIDORS: { id: string; name: string; points: [number, number][] }[] = [
  { id: 'silk-road', name: 'Trans-Eurasian Silk Road', points: [[562,152],[645,202],[765,205],[755,215],[965,245]] },
  { id: 'suez-asia', name: 'Maritime Suez-Asia Corridor', points: [[562,152],[675,245],[722,265],[798,298],[892,368],[965,245]] },
  { id: 'trans-atlantic', name: 'Trans-Atlantic Express', points: [[315,198],[445,152],[532,145],[562,152]] },
  { id: 'trans-pacific', name: 'Trans-Pacific Gateway', points: [[965,245],[1028,212],[1140,215]] },
  { id: 'americas', name: 'Americas Freight Spine', points: [[195,222],[315,198],[405,452]] },
  { id: 'cape-route', name: 'Europe-Africa Cape Link', points: [[532,145],[642,462],[892,368]] },
  { id: 'oceania', name: 'APAC-Oceania Corridor', points: [[892,368],[1042,495]] },
];

export const CITIES: CityNode[] = [
  { id: 'tashkent', name: { uz: 'Toshkent', en: 'Tashkent', ru: 'Ташкент' }, x: 765, y: 205, latitude: 41.2995, longitude: 69.2401, regionCode: 'TAS', continent: 'Central Asia', isHub: true },
  { id: 'samarkand', name: { uz: 'Samarqand', en: 'Samarkand', ru: 'Самарканд' }, x: 755, y: 215, latitude: 39.6542, longitude: 66.9597, regionCode: 'SKD', continent: 'Central Asia' },
  { id: 'rotterdam', name: { uz: 'Rotterdam', en: 'Rotterdam', ru: 'Роттердам' }, x: 562, y: 152, latitude: 51.9244, longitude: 4.4777, regionCode: 'RTM', continent: 'Europe', isHub: true },
  { id: 'london', name: { uz: 'London', en: 'London', ru: 'Лондон' }, x: 532, y: 145, latitude: 51.5072, longitude: -0.1276, regionCode: 'LHR', continent: 'Europe', isHub: true },
  { id: 'istanbul', name: { uz: 'Istanbul', en: 'Istanbul', ru: 'Стамбул' }, x: 645, y: 202, latitude: 41.0082, longitude: 28.9784, regionCode: 'IST', continent: 'Eurasia', isHub: true },
  { id: 'moscow', name: { uz: 'Moskva', en: 'Moscow', ru: 'Москва' }, x: 668, y: 128, latitude: 55.7558, longitude: 37.6173, regionCode: 'MOW', continent: 'Eurasia' },
  { id: 'dubai', name: { uz: 'Dubay', en: 'Dubai', ru: 'Дубай' }, x: 722, y: 265, latitude: 25.2048, longitude: 55.2708, regionCode: 'DXB', continent: 'Middle East', isHub: true },
  { id: 'mumbai', name: { uz: 'Mumbay', en: 'Mumbai', ru: 'Мумбаи' }, x: 798, y: 298, latitude: 19.076, longitude: 72.8777, regionCode: 'BOM', continent: 'South Asia' },
  { id: 'singapore', name: { uz: 'Singapur', en: 'Singapore', ru: 'Сингапур' }, x: 892, y: 368, latitude: 1.3521, longitude: 103.8198, regionCode: 'SIN', continent: 'Asia-Pacific', isHub: true },
  { id: 'shanghai', name: { uz: 'Shanxay', en: 'Shanghai', ru: 'Шанхай' }, x: 965, y: 245, latitude: 31.2304, longitude: 121.4737, regionCode: 'SHA', continent: 'Asia-Pacific', isHub: true },
  { id: 'tokyo', name: { uz: 'Tokio', en: 'Tokyo', ru: 'Токио' }, x: 1028, y: 212, latitude: 35.6762, longitude: 139.6503, regionCode: 'TYO', continent: 'Asia-Pacific', isHub: true },
  { id: 'new_york', name: { uz: 'Nyu-York', en: 'New York', ru: 'Нью-Йорк' }, x: 315, y: 198, latitude: 40.7128, longitude: -74.006, regionCode: 'NYC', continent: 'North America', isHub: true },
  { id: 'los_angeles', name: { uz: 'Los-Anjeles', en: 'Los Angeles', ru: 'Лос-Анджелес' }, x: 195, y: 222, latitude: 34.0522, longitude: -118.2437, regionCode: 'LAX', continent: 'North America', isHub: true },
  { id: 'sao_paulo', name: { uz: 'San-Paulu', en: 'São Paulo', ru: 'Сан-Паулу' }, x: 405, y: 452, latitude: -23.5505, longitude: -46.6333, regionCode: 'GRU', continent: 'South America', isHub: true },
  { id: 'johannesburg', name: { uz: 'Yoxannesburg', en: 'Johannesburg', ru: 'Йоханнесбург' }, x: 642, y: 462, latitude: -26.2041, longitude: 28.0473, regionCode: 'JNB', continent: 'Africa', isHub: true },
  { id: 'sydney', name: { uz: 'Sidney', en: 'Sydney', ru: 'Сидней' }, x: 1042, y: 495, latitude: -33.8688, longitude: 151.2093, regionCode: 'SYD', continent: 'Oceania', isHub: true },
];

export const GLOBAL_ROUTE_PAIRS: { from: string; to: string }[] = [
  { from: 'tashkent', to: 'rotterdam' }, { from: 'tashkent', to: 'shanghai' },
  { from: 'tashkent', to: 'dubai' }, { from: 'shanghai', to: 'rotterdam' },
  { from: 'london', to: 'new_york' }, { from: 'london', to: 'johannesburg' },
  { from: 'dubai', to: 'singapore' }, { from: 'los_angeles', to: 'tokyo' },
  { from: 'new_york', to: 'sao_paulo' }, { from: 'singapore', to: 'sydney' },
  { from: 'tokyo', to: 'sydney' }, { from: 'moscow', to: 'istanbul' },
  { from: 'istanbul', to: 'rotterdam' }, { from: 'moscow', to: 'tashkent' },
  { from: 'sao_paulo', to: 'johannesburg' },
];

export const UZ_OUTLINE_PATH = 'M 220,210 L 270,168 L 345,145 L 430,126 L 510,112 L 590,118 L 665,92 L 745,108 L 820,96 L 900,118 L 955,165 L 925,215 L 866,255 L 838,315 L 772,348 L 710,334 L 645,370 L 575,355 L 505,380 L 430,350 L 365,362 L 300,320 L 238,278 Z';

export const UZ_HIGHWAYS: { id: string; points: [number, number][] }[] = [
  { id: 'm39', points: [[240,278],[365,246],[510,225],[645,205],[765,205],[838,315]] },
  { id: 'a380', points: [[300,320],[430,300],[575,280],[710,334],[772,348]] },
  { id: 'samarkand-bukhara', points: [[430,350],[505,380],[575,355],[645,370]] },
  { id: 'east-west', points: [[665,92],[745,108],[820,96],[900,118],[955,165]] },
];
