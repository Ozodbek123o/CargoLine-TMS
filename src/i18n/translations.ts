import type { Language } from '../types/tms';

export interface TranslationSchema {
  brand: {
    name: string;
    subtitle: string;
    badgeTop: string;
    badgeBottom: string;
  };
  nav: {
    dashboard: string;
    tracking: string;
    routes: string;
    emergency: string;
    analytics: string;
    reports: string;
    orders: string;
    fleet: string;
    finance: string;
    warehouse: string;
    documents: string;
    hr: string;
    crm: string;
    chat: string;
    settings: string;
  };
  chat: {
    title: string;
    subtitle: string;
    placeholder: string;
    send: string;
    loading: string;
    loadError: string;
    empty: string;
    retry: string;
    you: string;
  };
  modules: {
    finance: {
      title: string; subtitle: string; paidRevenue: string; paidExpense: string;
      outstanding: string; overdue: string; netProfit: string; invoices: string;
      expenses: string; searchInvoice: string; searchExpense: string; newInvoice: string;
      newExpense: string; client: string; amount: string; status: string; date: string;
      actions: string; edit: string; delete: string; category: string;
      create: string; save: string; cancel: string; expenseCategories: string;
    };
    documents: {
      title: string; subtitle: string; search: string; allCategories: string;
      upload: string; view: string; download: string; edit: string; delete: string;
      noDocuments: string; uploadTitle: string; editTitle: string; documentName: string;
      category: string; status: string; chooseFile: string; deleteTitle: string;
    };
    hr: {
      title: string; subtitle: string; total: string; active: string;
      search: string; allDepartments: string; allStatuses: string; newEmployee: string;
      position: string; department: string; status: string; rating: string;
      edit: string; delete: string; noEmployees: string; employeeName: string;
      email: string; phone: string; startDate: string; address: string; notes: string;
      details: string; close: string; createTitle: string; editTitle: string;
    };
    warehouse: {
      title: string; subtitle: string; operation: string; search: string;
      allWarehouses: string; allCategories: string; lowStock: string; product: string;
      category: string; warehouse: string; location: string; quantity: string;
      actions: string; recentTransactions: string; noTransactions: string;
      newProduct: string; editProduct: string; minQuantity: string; unit: string;
      stockIn: string; stockOut: string; save: string; cancel: string;
    };
    crm: {
      title: string; subtitle: string; newCustomer: string; total: string;
      active: string; lead: string; inactive: string; search: string;
      allStatuses: string; allSegments: string; orderHistory: string;
      selectCustomer: string; noCustomers: string; noOrders: string;
      contact: string; country: string; segment: string; status: string;
      address: string; notes: string; edit: string; delete: string;
      createTitle: string; editTitle: string; customerName: string;
    };
  };
  topbar: {
    searchPlaceholder: string;
    noResults: string;
    notifications: string;
    markAllRead: string;
    allCaughtUp: string;
    role: string;
    switchRole: string;
    signOut: string;
    profileName: string;
    profileNameRequired: string;
    profileSaved: string;
    profileSaveFailed: string;
    uploadAvatar: string;
    avatarFormatError: string;
    avatarSizeError: string;
    avatarReadFailed: string;
    avatarUpdated: string;
    avatarUploadFailed: string;
    saveProfile: string;
    liveSimOn: string;
    liveSimOff: string;
  };
  dashboard: {
    heroTitle: string;
    heroHighlight: string;
    heroSubtitle: string;
    heroTagline: string;
    exploreMore: string;
    openTracking: string;
    activeTrucks: string;
    deliveries: string;
    incidents: string;
    users: string;
    cityOpsTitle: string;
    cityOpsBadge: string;
    cityOpsHeadline1: string;
    cityOpsHeadline2: string;
    cityOpsDesc: string;
    deliveriesToday: string;
    responseTime: string;
    allSystemsTitle: string;
    allSystemsDesc: string;
    viewDiagnostics: string;
    recentShipments: string;
    viewAllOrders: string;
    workspaceOverview: string;
    fleetTelemetryNotConnected: string;
    noShipmentsYet: string;
    loadingShipments: string;
  };
  tracking: {
    title: string;
    realtime: string;
    paused: string;
    deliveryProgress: string;
    departure: string;
    arrivalEta: string;
    timeLeft: string;
    speed: string;
    fuel: string;
    temp: string;
    driver: string;
    cargo: string;
    activeFleetList: string;
    selectTruckHint: string;
    reroutedBadge: string;
    simulateToggle: string;
    gpsLabel: string;
    autoPan: string;
    pauseAutoPan: string;
    resumeAutoPan: string;
  };
  routes: {
    title: string;
    from: string;
    to: string;
    findRoute: string;
    fastestRoute: string;
    optimalRoute: string;
    ecoRoute: string;
    bestRoute: string;
    optimalBadge: string;
    alternativeRoutes: string;
    fuelEstimate: string;
    riskLevel: string;
    riskLow: string;
    riskMedium: string;
    riskHigh: string;
    dispatchOrder: string;
    swapCities: string;
    liveRoadRoute: string;
    loadingRoadRoute: string;
    estimatedRoadRoute: string;
    roadRouteUnavailable: string;
    roadNetwork: string;
  };
  emergency: {
    title: string;
    live: string;
    affectedArea: string;
    viewDetails: string;
    recommendedRoute: string;
    alternativeAvailable: string;
    alternativeApplied: string;
    showRoute: string;
    applyReroute: string;
    resolveIncident: string;
    reportIncident: string;
    allClearTitle: string;
    allClearDesc: string;
    affectedTrucks: string;
    detourImpact: string;
    activeIncidents: string;
    resolvedHistory: string;
    nasaFeedTitle: string;
    nasaFeedLoading: string;
    nasaFeedLive: string;
    nasaFeedUpdating: string;
    nasaFeedError: string;
    nasaFeedEmpty: string;
    nasaUpdated: string;
    openSource: string;
    coordinates: string;
  };
  analytics: {
    title: string;
    period: string;
    thisWeek: string;
    thisMonth: string;
    thisQuarter: string;
    totalOrders: string;
    totalDeliveries: string;
    onTimeDelivery: string;
    completed: string;
    incidents: string;
    activeNow: string;
    cargoVolume: string;
    fromSelectedPeriod: string;
    noData: string;
    co2Saved: string;
    deliveriesOverview: string;
    transportStatus: string;
    onRoute: string;
    delivered: string;
    delayed: string;
    pending: string;
    fleetEfficiency: string;
    avgSpeed: string;
    fuelSaved: string;
    slaCompliance: string;
  };
  reports: {
    title: string;
    totalOrders: string;
    totalRevenue: string;
    successRate: string;
    topRegions: string;
    activityLog: string;
    exportCsv: string;
    exportJson: string;
    regionBreakdown: string;
    shipmentsShare: string;
  };
  orders: {
    title: string;
    subtitle: string;
    newOrder: string;
    exportCsv: string;
    allStatuses: string;
    pending: string;
    inTransit: string;
    delivered: string;
    delayed: string;
    orderId: string;
    client: string;
    route: string;
    cargo: string;
    truck: string;
    status: string;
    price: string;
    actions: string;
    unassigned: string;
    waybill: string;
    printWaybill: string;
    createTitle: string;
    clientLabel: string;
    cargoLabel: string;
    weightLabel: string;
    originLabel: string;
    destLabel: string;
    priorityLabel: string;
    priceLabel: string;
    assignTruckLabel: string;
    transportMode: string;
    modeRoad: string;
    modeSea: string;
    modeAir: string;
    assignedCarrier: string;
    uploadPod: string;
    openPod: string;
    podRequired: string;
    copyTrackingLink: string;
    trackingLinkCopied: string;
    trackingLinkCopyFailed: string;
    submitOrder: string;
    cancel: string;
  };
  fleet: {
    title: string;
    subtitle: string;
    addTruck: string;
    totalVehicles: string;
    onRouteCount: string;
    idleCount: string;
    maintenanceCount: string;
    plate: string;
    model: string;
    driver: string;
    telemetry: string;
    status: string;
    assignRoute: string;
    setMaintenance: string;
    setAvailable: string;
    addTruckTitle: string;
    codeLabel: string;
    plateLabel: string;
    modelLabel: string;
    driverNameLabel: string;
    driverPhoneLabel: string;
  };
  settings: {
    title: string;
    general: string;
    team: string;
    teamDescription: string;
    inviteMember: string;
    inviteEmail: string;
    member: string;
    members: string;
    invitations: string;
    role: string;
    currentUser: string;
    revokeInvite: string;
    owner: string;
    admin: string;
    dispatcher: string;
    fleetManager: string;
    driver: string;
    viewer: string;
    pending: string;
    accepted: string;
    revoked: string;
    noMembers: string;
    noInvites: string;
    permissionRequired: string;
    inviteFailed: string;
    actionFailed: string;
    notifications: string;
    security: string;
    integrations: string;
    appearance: string;
    about: string;
    themeMode: string;
    light: string;
    dark: string;
    system: string;
    accentColor: string;
    animations: string;
    animationsDesc: string;
    compactSidebar: string;
    compactSidebarDesc: string;
    saveChanges: string;
    resetData: string;
    companyName: string;
    currency: string;
    language: string;
    autoRefresh: string;
    autoRefreshDesc: string;
    emailAlerts: string;
    smsAlerts: string;
    twoFactor: string;
    version: string;
    savedToast: string;
    resetToast: string;
    backgroundVideo: string;
    backgroundVideoDesc: string;
    uploadVideo: string;
    videoUrlLabel: string;
    applyUrl: string;
    resetVideo: string;
  };
  common: {
    km: string;
    kmh: string;
    tons: string;
    close: string;
    search: string;
    filter: string;
    details: string;
    delete: string;
  };
}

export const translations: Record<Language, TranslationSchema> = {
  uz: {
    brand: {
      name: 'CargoLineTMS',
      subtitle: 'Global Logistika & Nazorat',
      badgeTop: 'Global Tarmoq.',
      badgeBottom: 'Xavfsiz Logistika',
    },
    nav: {
      dashboard: 'Bosh sahifa',
      tracking: 'Jonli Kuzatuv',
      routes: 'Marshrutlar',
      emergency: 'Favqulodda Markaz',
      analytics: 'Tizim Tahlili',
      reports: 'Hisobotlar',
      orders: 'Buyurtmalar',
      fleet: 'Avtopark',
      finance: 'Moliya',
      warehouse: 'Ombor',
      documents: 'Hujjatlar',
      hr: 'Xodimlar (HR)',
      crm: 'CRM',
      chat: 'Umumiy chat',
      settings: 'Sozlamalar',
    },
    chat: {
      title: 'Xodimlar chati',
      subtitle: 'Tashkilot xodimlari bilan umumiy yozishma.',
      placeholder: 'Xabar yozing...',
      send: 'Yuborish',
      loading: 'Xabarlar yuklanmoqda...',
      loadError: 'Xabarlarni yuklab bo‘lmadi.',
      empty: 'Hozircha xabarlar yo‘q. Suhbatni boshlang.',
      retry: 'Qayta yuklash',
      you: 'Siz',
    },
    modules: {
      finance: { title: 'Moliya va Hisob-kitoblar', subtitle: 'Daromadlar, xarajatlar, invoyslar va to‘lov holatini boshqarish', paidRevenue: 'To‘langan daromad', paidExpense: 'To‘langan xarajat', outstanding: 'Kutilayotgan to‘lov', overdue: 'Muddati o‘tgan', netProfit: 'Sof foyda', invoices: 'Invoyslar', expenses: 'Xarajatlar', searchInvoice: 'Invoys yoki mijoz...', searchExpense: 'Xarajat yoki kategoriya...', newInvoice: 'Yangi invoys', newExpense: 'Yangi xarajat', client: 'Mijoz', amount: 'Summa', status: 'Holat', date: 'Sana', actions: 'Amallar', edit: 'Tahrirlash', delete: 'O‘chirish', category: 'Kategoriya', create: 'Yaratish', save: 'Saqlash', cancel: 'Bekor qilish', expenseCategories: 'To‘langan xarajatlar bo‘limlari' },
      documents: { title: 'Hujjatlar Markazi', subtitle: 'Shartnomalar, yukxatlar, sug‘urta va ruxsatnomalar', search: 'Nomi, fayl yoki ID bo‘yicha qidirish...', allCategories: 'Barcha kategoriyalar', upload: 'Hujjat yuklash', view: 'Ko‘rish', download: 'Yuklab olish', edit: 'Tahrirlash', delete: 'O‘chirish', noDocuments: 'Hujjatlar topilmadi.', uploadTitle: 'Yangi hujjat yuklash', editTitle: 'Hujjatni tahrirlash', documentName: 'Hujjat nomi', category: 'Kategoriya', status: 'Holat', chooseFile: 'Faylni tanlash', deleteTitle: 'Hujjatni o‘chirish' },
      hr: { title: 'Xodimlar va HR', subtitle: 'Xodim profillari, lavozimlar, bo‘limlar va ish holati', total: 'Jami', active: 'Faol', search: 'Xodim, lavozim yoki email...', allDepartments: 'Barcha bo‘limlar', allStatuses: 'Barcha holatlar', newEmployee: 'Yangi xodim', position: 'Lavozim', department: 'Bo‘lim', status: 'Ish holati', rating: 'Reyting', edit: 'Tahrirlash', delete: 'O‘chirish', noEmployees: 'Xodimlar topilmadi.', employeeName: 'Ism va familiya', email: 'Email', phone: 'Telefon', startDate: 'Ishga kirgan sana', address: 'Manzil', notes: 'Izoh', details: 'Batafsil', close: 'Yopish', createTitle: 'Yangi xodim', editTitle: 'Xodimni tahrirlash' },
      warehouse: { title: 'Ombor Boshqaruvi', subtitle: 'Omborlar, qoldiq, kirim va chiqim operatsiyalari', operation: 'Kirim / Chiqim', search: 'Nom, SKU yoki joylashuv...', allWarehouses: 'Barcha omborlar', allCategories: 'Barcha kategoriyalar', lowStock: 'Kam qoldiq', product: 'Mahsulot', category: 'Kategoriya', warehouse: 'Ombor', location: 'Joy', quantity: 'Qoldiq', actions: 'Amallar', recentTransactions: 'So‘nggi operatsiyalar', noTransactions: 'Operatsiyalar yo‘q.', newProduct: 'Yangi mahsulot', editProduct: 'Mahsulotni tahrirlash', minQuantity: 'Minimal qoldiq', unit: 'Birlik', stockIn: 'Kirim', stockOut: 'Chiqim', save: 'Saqlash', cancel: 'Bekor qilish' },
      crm: { title: 'CRM va Mijozlar', subtitle: 'Mijoz profillari, aloqa ma’lumotlari va buyurtmalar tarixi', newCustomer: 'Yangi mijoz', total: 'Jami mijozlar', active: 'Faol mijozlar', lead: 'Potensial mijozlar', inactive: 'Nofaol mijozlar', search: 'Mijoz, aloqa yoki email...', allStatuses: 'Barcha holatlar', allSegments: 'Barcha segmentlar', orderHistory: 'Buyurtmalar tarixi', selectCustomer: 'Batafsil ma’lumot uchun mijozni tanlang.', noCustomers: 'Mijozlar topilmadi.', noOrders: 'Buyurtmalar yo‘q.', contact: 'Aloqa shaxsi', country: 'Mamlakat', segment: 'Segment', status: 'Ishlash holati', address: 'Manzil', notes: 'Izoh', edit: 'Tahrirlash', delete: 'O‘chirish', createTitle: 'Yangi mijoz', editTitle: 'Mijozni tahrirlash', customerName: 'Mijoz nomi' },
    },
    topbar: {
      searchPlaceholder: 'Buyurtma, fura, haydovchi yoki shaharni qidiring...',
      noResults: 'Mos natija topilmadi',
      notifications: 'Bildirishnomalar',
      markAllRead: 'Barchasini o‘qilgan qilish',
      allCaughtUp: 'Yangi xabarlar yo‘q',
      role: 'Rol',
      switchRole: 'Rolni almashtirish',
      signOut: 'Chiqish',
      profileName: 'Profil nomi',
      profileNameRequired: 'Ism bo‘sh bo‘lishi mumkin emas.',
      profileSaved: 'Profil nomi saqlandi.',
      profileSaveFailed: 'Profil nomini saqlab bo‘lmadi.',
      uploadAvatar: 'Avatar yuklash',
      avatarFormatError: 'JPG, PNG yoki WebP formatidagi rasm tanlang.',
      avatarSizeError: 'Rasm hajmi 1 MB dan oshmasligi kerak.',
      avatarReadFailed: 'Rasmni o‘qib bo‘lmadi.',
      avatarUpdated: 'Avatar yangilandi.',
      avatarUploadFailed: 'Avatarni yuklab bo‘lmadi.',
      saveProfile: 'Saqlash',
      liveSimOn: 'GPS Jonli',
      liveSimOff: 'GPS Pauza',
    },
    dashboard: {
      heroTitle: 'CargoLine',
      heroHighlight: 'TMS',
      heroSubtitle: 'Global Multimodal Logistika & Flot Boshqaruvi',
      heroTagline: '6 qit’a, 140+ port va xalqaro koridorlar bo‘ylab aqlli nazorat.',
      exploreMore: 'Batafsil Ko‘rish',
      openTracking: 'Global Kuzatuv',
      activeTrucks: 'Faol Transportlar',
      deliveries: 'Yetkazmalar',
      incidents: 'Hodisalar',
      users: 'Global Mijozlar',
      cityOpsTitle: 'Global Operatsiyalar',
      cityOpsBadge: 'Jahon Dispetcher Markazi',
      cityOpsHeadline1: 'Global Tarmoq.',
      cityOpsHeadline2: 'Aqlli Logistika.',
      cityOpsDesc: 'Avto, dengiz va havo yuk tashishlarini yagona global platformada birlashtiruvchi nazorat markazi.',
      deliveriesToday: 'Bugungi Yetkazmalar',
      responseTime: 'Reaksiya Vaqti',
      allSystemsTitle: 'Barcha Global Tizimlar Barqaror',
      allSystemsDesc: 'Sun’iy yo‘ldosh GPS/AIS telemetriyasi va xalqaro xavfsizlik protokollari 24/7 faol.',
      viewDiagnostics: 'Tizim Holatini Ko‘rish',
      recentShipments: 'Faol Xalqaro Yuklar',
      viewAllOrders: 'Barcha Buyurtmalar',
      workspaceOverview: 'Tashkilot ish maydoni ko‘rinishi',
      fleetTelemetryNotConnected: 'Avtopark GPS/telematika integratsiyasi ulanmagan. Jonli transport joylashuvi mavjud emas.',
      noShipmentsYet: 'Tashkilotingizda hali yuklar yo‘q. Buyurtmalar sahifasidan birinchi yukni yarating.',
      loadingShipments: 'Tashkilot yuklari yuklanmoqda…',
    },
    tracking: {
      title: 'Jonli Kuzatuv',
      realtime: 'Real-Vaqt',
      paused: 'Pauza',
      deliveryProgress: 'Yetkazish Jarayoni',
      departure: 'Jo‘nash',
      arrivalEta: 'Yetib borish (ETA)',
      timeLeft: 'Qolgan vaqt',
      speed: 'Tezlik',
      fuel: 'Yoqilg‘i',
      temp: 'Harorat',
      driver: 'Haydovchi',
      cargo: 'Yuk turi',
      activeFleetList: 'Yo‘ldagi Transportlar',
      selectTruckHint: 'Xaritada furani tanlang',
      reroutedBadge: 'Aylanma yo‘l faol',
      simulateToggle: 'GPS Simulyatsiya',
      gpsLabel: 'GPS',
      autoPan: 'Avto siljish',
      pauseAutoPan: 'Avto siljishni to‘xtatish',
      resumeAutoPan: 'Avto siljishni davom ettirish',
    },
    routes: {
      title: 'Global Marshrutni Optimallashtirish',
      from: 'Qayerdan (Hub / Port)',
      to: 'Qayerga (Hub / Port)',
      findRoute: 'Marshrut Topish',
      fastestRoute: 'Havo Yuk (Air Express)',
      optimalRoute: 'Multimodal (Optimal)',
      ecoRoute: 'Dengiz Konteyner (Eco)',
      bestRoute: 'Eng Yaxshi Marshrut',
      optimalBadge: 'Optimal',
      alternativeRoutes: 'Muqobil Global Yo‘llar',
      fuelEstimate: 'Yoqilg‘i xarajati',
      riskLevel: 'Xavf darajasi',
      riskLow: 'Past',
      riskMedium: 'O‘rtacha',
      riskHigh: 'Yuqori',
      dispatchOrder: 'Shu marshrut bilan buyurtma yaratish',
      swapCities: 'Almashtirish',
      liveRoadRoute: 'OSRM yo‘l marshruti · OpenStreetMap',
      loadingRoadRoute: 'Haqiqiy yo‘l marshruti qidirilmoqda…',
      estimatedRoadRoute: 'Hisobiy global yo‘nalish',
      roadRouteUnavailable: 'OSRM mavjud emas — hisobiy yo‘nalish ko‘rsatildi',
      roadNetwork: 'OpenStreetMap yo‘l tarmog‘i',
    },
    emergency: {
      title: 'Favqulodda Holatlar Markazi',
      live: 'Jonli',
      affectedArea: 'Ta’sirlangan Hudud',
      viewDetails: 'Batafsil Ko‘rish',
      recommendedRoute: 'Tavsiya Etilgan Marshrut',
      alternativeAvailable: 'Muqobil xavfsiz yo‘nalish mavjud',
      alternativeApplied: 'Muqobil marshrut barcha ta’sirlangan furalarga qo‘llandi',
      showRoute: 'Marshrutni Ko‘rsatish',
      applyReroute: 'Aylanma Yo‘lga O‘tkazish',
      resolveIncident: 'Hal Qilindi Deb Belgilash',
      reportIncident: 'Yangi Hodisa Qayd Etish',
      allClearTitle: 'Barcha Yo‘llar Ochiq',
      allClearDesc: 'Hozirda faol favqulodda to‘siqlar yo‘q.',
      affectedTrucks: 'Ta’sirlangan furalar',
      detourImpact: 'Aylanma yo‘l farqi',
      activeIncidents: 'Faol ogohlantirishlar',
      resolvedHistory: 'Bartaraf etilgan',
      nasaFeedTitle: 'NASA EONET · Global tabiiy hodisalar',
      nasaFeedLoading: 'NASA hodisalari yuklanmoqda…',
      nasaFeedLive: 'NASA ma’lumotlari jonli',
      nasaFeedUpdating: 'Yangilanmoqda',
      nasaFeedError: 'NASA manbasiga ulanib bo‘lmadi',
      nasaFeedEmpty: 'Hozir ochiq tabiiy hodisalar topilmadi',
      nasaUpdated: 'Yangilandi',
      openSource: 'Manbani ochish',
      coordinates: 'Koordinatalar',
    },
    analytics: {
      title: 'Tizim Tahlili',
      period: 'Davrni tanlang',
      thisWeek: 'Bu Hafta',
      thisMonth: 'Bu Oy',
      thisQuarter: 'Bu Chorak',
      totalOrders: 'Jami buyurtmalar',
      totalDeliveries: 'Jami buyurtmalar',
      onTimeDelivery: 'Yetkazish darajasi',
      completed: 'Yakunlangan',
      incidents: 'Hodisalar',
      activeNow: 'Hozir faol',
      cargoVolume: 'Yuk hajmi',
      fromSelectedPeriod: 'Tanlangan davr bo‘yicha',
      noData: 'Tanlangan davrda buyurtmalar yo‘q',
      co2Saved: 'Tejalgan CO₂',
      deliveriesOverview: 'Sana bo‘yicha buyurtmalar',
      transportStatus: 'Transport Holati',
      onRoute: 'Yo‘lda',
      delivered: 'Yetkazilgan',
      delayed: 'Kechikkan',
      pending: 'Kutilmoqda',
      fleetEfficiency: 'Avtopark Samaradorligi',
      avgSpeed: 'O‘rtacha Tezlik',
      fuelSaved: 'O‘rtacha yonilg‘i qoldig‘i',
      slaCompliance: 'Yetkazish darajasi',
    },
    reports: {
      title: 'Hisobotlar va Ko‘rsatkichlar',
      totalOrders: 'Jami Buyurtmalar',
      totalRevenue: 'Umumiy Tushum',
      successRate: 'Muvaffaqiyat Darajasi',
      topRegions: 'Yetakchi Hududlar',
      activityLog: 'Harakatlar Tarixi',
      exportCsv: 'CSV Yuklash',
      exportJson: 'JSON Yuklash',
      regionBreakdown: 'Hududlar kesimida ulush',
      shipmentsShare: 'Yuk tashish ulushi',
    },
    orders: {
      title: 'Buyurtmalar Boshqaruvi',
      subtitle: 'Barcha yuk tashish shartnomalari, holatlar va nakladnoylar',
      newOrder: 'Yangi Buyurtma',
      exportCsv: 'CSV Eksport',
      allStatuses: 'Barchasi',
      pending: 'Kutilmoqda',
      inTransit: 'Yo‘lda',
      delivered: 'Yetkazildi',
      delayed: 'Kechikdi',
      orderId: 'Buyurtma ID',
      client: 'Mijoz',
      route: 'Yo‘nalish',
      cargo: 'Yuk & Vazn',
      truck: 'Biriktirilgan Fura',
      status: 'Holat',
      price: 'Narx',
      actions: 'Amallar',
      unassigned: 'Biriktirilmagan',
      waybill: 'Yuk Xati (TTN)',
      printWaybill: 'Chop Etish',
      createTitle: 'Yangi Yuk Buyurtmasi Yaratish',
      clientLabel: 'Mijoz / Kompaniya nomi',
      cargoLabel: 'Yuk tavsifi',
      weightLabel: 'Vazn (tonna)',
      originLabel: 'Jo‘nash shahri',
      destLabel: 'Manzil shahri',
      priorityLabel: 'Muhimlik darajasi',
      priceLabel: 'Shartnoma summasi ($)',
      assignTruckLabel: 'Fura biriktirish',
      transportMode: 'Tashish turi',
      modeRoad: 'Avto / yo‘l',
      modeSea: 'Dengiz',
      modeAir: 'Havo',
      assignedCarrier: 'Tashuvchi hamkor',
      uploadPod: 'Yetkazilganlik hujjatini yuklash',
      openPod: 'POD hujjatini ochish',
      podRequired: 'Avval yetkazilganlik tasdig‘i (POD) faylini yuklang.',
      copyTrackingLink: 'Kuzatuv havolasini nusxalash',
      trackingLinkCopied: 'Kuzatuv havolasi nusxalandi.',
      trackingLinkCopyFailed: 'Kuzatuv havolasini nusxalab bo‘lmadi.',
      submitOrder: 'Buyurtmani Saqlash',
      cancel: 'Bekor qilish',
    },
    fleet: {
      title: 'Avtopark va Haydovchilar',
      subtitle: 'Transport vositalari texnik holati, yonilg‘i va telemetriya',
      addTruck: 'Fura Qo‘shish',
      totalVehicles: 'Jami Transport',
      onRouteCount: 'Yo‘lda',
      idleCount: 'Bo‘sh (Tayyor)',
      maintenanceCount: 'Ta’mirda',
      plate: 'Davlat Raqami',
      model: 'Model',
      driver: 'Haydovchi',
      telemetry: 'Telemetriya',
      status: 'Holat',
      assignRoute: 'Kuzatish',
      setMaintenance: 'Ta’mirga O‘tkazish',
      setAvailable: 'Safga Qaytarish',
      addTruckTitle: 'Avtoparkka Yangi Transport Qo‘shish',
      codeLabel: 'Bort raqami (masalan: #7880)',
      plateLabel: 'Davlat raqami (masalan: 01 A 880 AA)',
      modelLabel: 'Transport modeli',
      driverNameLabel: 'Haydovchi F.I.Sh',
      driverPhoneLabel: 'Telefon raqami',
    },
    settings: {
      title: 'Sozlamalar',
      general: 'Umumiy',
      team: 'Jamoa',
      teamDescription: 'Tashkilot a’zolari, rollari va takliflarini boshqaring.',
      inviteMember: 'A’zoni taklif qilish',
      inviteEmail: 'Email manzili',
      member: 'A’zo',
      members: 'Jamoa a’zolari',
      invitations: 'Takliflar',
      role: 'Rol',
      currentUser: 'Sizning hisobingiz',
      revokeInvite: 'Taklifni bekor qilish',
      owner: 'Egasi',
      admin: 'Administrator',
      dispatcher: 'Dispetcher',
      fleetManager: 'Avtopark menejeri',
      driver: 'Haydovchi',
      viewer: 'Kuzatuvchi',
      pending: 'Kutilmoqda',
      accepted: 'Qabul qilingan',
      revoked: 'Bekor qilingan',
      noMembers: 'Jamoa a’zolari topilmadi.',
      noInvites: 'Takliflar yo‘q.',
      permissionRequired: 'Bu amal uchun tashkilot admini ruxsati kerak.',
      inviteFailed: 'Taklif yaratilmadi.',
      actionFailed: 'Amal bajarilmadi.',
      notifications: 'Bildirishnomalar',
      security: 'Xavfsizlik',
      integrations: 'Integratsiyalar',
      appearance: 'Ko‘rinish',
      about: 'Tizim Haqida',
      themeMode: 'Tema Rejimi',
      light: 'Yorug‘',
      dark: 'Tungi',
      system: 'Tizim',
      accentColor: 'Asosiy Rang',
      animations: 'Animatsiyalar',
      animationsDesc: 'Silliq o‘tishlar va jonli indikatorlarni yoqish',
      compactSidebar: 'Ixcham Menyu',
      compactSidebarDesc: 'Yon menyuni faqat ikonkalar ko‘rinishida saqlash',
      saveChanges: 'O‘zgarishlarni Saqlash',
      resetData: 'Ma’lumotlarni Tiklash',
      companyName: 'Kompaniya Nomi',
      currency: 'Hisob Valyutasi',
      language: 'Interfeys Tili',
      autoRefresh: 'Avtomatik GPS Yangilanish',
      autoRefreshDesc: 'Furalar koordinatasini har 3 soniyada yangilash',
      emailAlerts: 'Email Ogohlantirishlar',
      smsAlerts: 'SMS Favqulodda Xabarlar',
      twoFactor: 'Ikki Bosqichli Autentifikatsiya (2FA)',
      version: 'CargoLineTMS Platforma v2.4.0',
      savedToast: 'Sozlamalar muvaffaqiyatli saqlandi!',
      resetToast: 'Barcha ma’lumotlar boshlang‘ich holatga qaytarildi.',
      backgroundVideo: 'Orqa Fon Videosi (Yer Shari / Maxsus Video)',
      backgroundVideoDesc: 'O‘zingiz xohlagan MP4/WebM videoni yuklang yoki link kiriting',
      uploadVideo: 'Video Yuklash (MP4 / WebM)',
      videoUrlLabel: 'Yoki video URL manzilini kiriting',
      applyUrl: 'Qo‘llash',
      resetVideo: 'Standart Yer Videosi',
    },
    common: {
      km: 'km',
      kmh: 'km/soat',
      tons: 't',
      close: 'Yopish',
      search: 'Qidirish',
      filter: 'Filtr',
      details: 'Batafsil',
      delete: 'O‘chirish',
    },
  },
  en: {
    brand: {
      name: 'CargoLineTMS',
      subtitle: 'Global Logistics & Command',
      badgeTop: 'Global Reach.',
      badgeBottom: 'Smart Logistics',
    },
    nav: {
      dashboard: 'Dashboard',
      tracking: 'Live Tracking',
      routes: 'Route Optimization',
      emergency: 'Emergency Center',
      analytics: 'Analytics',
      reports: 'Reports',
      orders: 'Orders',
      fleet: 'Fleet',
      finance: 'Finance',
      warehouse: 'Warehouse',
      documents: 'Documents',
      hr: 'HR',
      crm: 'CRM',
      chat: 'Team chat',
      settings: 'Settings',
    },
    chat: {
      title: 'Team chat',
      subtitle: 'A shared conversation for your organization.',
      placeholder: 'Write a message...',
      send: 'Send',
      loading: 'Loading messages...',
      loadError: 'Could not load messages.',
      empty: 'No messages yet. Start the conversation.',
      retry: 'Reload',
      you: 'You',
    },
    modules: {
      finance: { title: 'Finance & Accounting', subtitle: 'Manage revenue, expenses, invoices and payment status', paidRevenue: 'Paid revenue', paidExpense: 'Paid expenses', outstanding: 'Outstanding payments', overdue: 'Overdue', netProfit: 'Net profit', invoices: 'Invoices', expenses: 'Expenses', searchInvoice: 'Invoice or client...', searchExpense: 'Expense or category...', newInvoice: 'New invoice', newExpense: 'New expense', client: 'Client', amount: 'Amount', status: 'Status', date: 'Date', actions: 'Actions', edit: 'Edit', delete: 'Delete', category: 'Category', create: 'Create', save: 'Save', cancel: 'Cancel', expenseCategories: 'Paid expenses by category' },
      documents: { title: 'Document Center', subtitle: 'Contracts, waybills, insurance and permits', search: 'Search name, file or ID...', allCategories: 'All categories', upload: 'Upload document', view: 'View', download: 'Download', edit: 'Edit', delete: 'Delete', noDocuments: 'No documents found.', uploadTitle: 'Upload new document', editTitle: 'Edit document', documentName: 'Document name', category: 'Category', status: 'Status', chooseFile: 'Choose file', deleteTitle: 'Delete document' },
      hr: { title: 'Employees & HR', subtitle: 'Employee profiles, positions, departments and work status', total: 'Total', active: 'Active', search: 'Employee, position or email...', allDepartments: 'All departments', allStatuses: 'All statuses', newEmployee: 'New employee', position: 'Position', department: 'Department', status: 'Work status', rating: 'Rating', edit: 'Edit', delete: 'Delete', noEmployees: 'No employees found.', employeeName: 'Full name', email: 'Email', phone: 'Phone', startDate: 'Start date', address: 'Address', notes: 'Notes', details: 'Details', close: 'Close', createTitle: 'New employee', editTitle: 'Edit employee' },
      warehouse: { title: 'Warehouse Management', subtitle: 'Warehouses, stock, inbound and outbound operations', operation: 'Stock in / out', search: 'Name, SKU or location...', allWarehouses: 'All warehouses', allCategories: 'All categories', lowStock: 'Low stock', product: 'Product', category: 'Category', warehouse: 'Warehouse', location: 'Location', quantity: 'Quantity', actions: 'Actions', recentTransactions: 'Recent transactions', noTransactions: 'No transactions.', newProduct: 'New product', editProduct: 'Edit product', minQuantity: 'Minimum quantity', unit: 'Unit', stockIn: 'Stock in', stockOut: 'Stock out', save: 'Save', cancel: 'Cancel' },
      crm: { title: 'CRM & Customers', subtitle: 'Customer profiles, contact details and order history', newCustomer: 'New customer', total: 'Total customers', active: 'Active customers', lead: 'Potential customers', inactive: 'Inactive customers', search: 'Customer, contact or email...', allStatuses: 'All statuses', allSegments: 'All segments', orderHistory: 'Order history', selectCustomer: 'Select a customer to view details.', noCustomers: 'No customers found.', noOrders: 'No orders.', contact: 'Contact person', country: 'Country', segment: 'Segment', status: 'Work status', address: 'Address', notes: 'Notes', edit: 'Edit', delete: 'Delete', createTitle: 'New customer', editTitle: 'Edit customer', customerName: 'Customer name' },
    },
    topbar: {
      searchPlaceholder: 'Search orders, trucks, drivers, or cities...',
      noResults: 'No matching results found',
      notifications: 'Notifications',
      markAllRead: 'Mark all read',
      allCaughtUp: 'All caught up',
      role: 'Role',
      switchRole: 'Switch Role',
      signOut: 'Sign out',
      profileName: 'Profile name',
      profileNameRequired: 'Name cannot be empty.',
      profileSaved: 'Profile name saved.',
      profileSaveFailed: 'Could not save profile name.',
      uploadAvatar: 'Upload avatar',
      avatarFormatError: 'Choose a JPG, PNG, or WebP image.',
      avatarSizeError: 'Image must be 1 MB or smaller.',
      avatarReadFailed: 'Could not read the image.',
      avatarUpdated: 'Avatar updated.',
      avatarUploadFailed: 'Could not upload the avatar.',
      saveProfile: 'Save',
      liveSimOn: 'GPS Live',
      liveSimOff: 'GPS Paused',
    },
    dashboard: {
      heroTitle: 'CargoLine',
      heroHighlight: 'TMS',
      heroSubtitle: 'Global Multimodal Logistics & Fleet Operations',
      heroTagline: 'Unified command across 6 continents, 140+ international hubs, road, sea, and air.',
      exploreMore: 'Explore More',
      openTracking: 'Global Tracking',
      activeTrucks: 'Active Fleet Units',
      deliveries: 'Global Deliveries',
      incidents: 'Incidents',
      users: 'Global Clients',
      cityOpsTitle: 'Global Operations',
      cityOpsBadge: 'Worldwide Command',
      cityOpsHeadline1: 'Global Reach.',
      cityOpsHeadline2: 'Smart Logistics.',
      cityOpsDesc: 'Together for a safer, faster, and globally connected intercontinental freight network.',
      deliveriesToday: 'Deliveries Today',
      responseTime: 'Response Time',
      allSystemsTitle: 'All Global Systems Operational',
      allSystemsDesc: 'Satellite GPS/AIS telemetry and intercontinental risk protocols are active 24/7.',
      viewDiagnostics: 'System Diagnostics',
      recentShipments: 'Active Global Shipments',
      viewAllOrders: 'View All Orders',
      workspaceOverview: 'Organization workspace overview',
      fleetTelemetryNotConnected: 'Fleet GPS/telematics is not connected. Live vehicle locations are unavailable.',
      noShipmentsYet: 'Your organization has no shipments yet. Create the first one from Orders.',
      loadingShipments: 'Loading organization shipments…',
    },
    tracking: {
      title: 'Live Tracking',
      realtime: 'Real-Time',
      paused: 'Paused',
      deliveryProgress: 'Delivery Progress',
      departure: 'Departure',
      arrivalEta: 'Arrival (ETA)',
      timeLeft: 'Time Left',
      speed: 'Speed',
      fuel: 'Fuel',
      temp: 'Cargo Temp',
      driver: 'Driver',
      cargo: 'Cargo',
      activeFleetList: 'Active Vehicles',
      selectTruckHint: 'Select a vehicle on the map',
      reroutedBadge: 'Detour Active',
      simulateToggle: 'Live Simulation',
      gpsLabel: 'GPS',
      autoPan: 'Auto-pan',
      pauseAutoPan: 'Pause auto-pan',
      resumeAutoPan: 'Resume auto-pan',
    },
    routes: {
      title: 'Global Route Optimization',
      from: 'Origin Hub / Port',
      to: 'Destination Hub / Port',
      findRoute: 'Find Route',
      fastestRoute: 'Air Freight Express',
      optimalRoute: 'Multimodal Balanced',
      ecoRoute: 'Ocean Container (Eco)',
      bestRoute: 'Best Global Route',
      optimalBadge: 'Optimal',
      alternativeRoutes: 'Alternative Corridors',
      fuelEstimate: 'Est. Fuel Cost',
      riskLevel: 'Risk Level',
      riskLow: 'Low',
      riskMedium: 'Medium',
      riskHigh: 'High',
      dispatchOrder: 'Create Order on This Route',
      swapCities: 'Swap cities',
      liveRoadRoute: 'OSRM road route · OpenStreetMap',
      loadingRoadRoute: 'Finding a real road route…',
      estimatedRoadRoute: 'Estimated global corridor',
      roadRouteUnavailable: 'OSRM unavailable — showing estimated route',
      roadNetwork: 'OpenStreetMap road network',
    },
    emergency: {
      title: 'Emergency Center',
      live: 'Live',
      affectedArea: 'Affected Area',
      viewDetails: 'View Details',
      recommendedRoute: 'Recommended Route',
      alternativeAvailable: 'Alternative safe route is available',
      alternativeApplied: 'Alternative route dispatched to affected fleet',
      showRoute: 'Show Route',
      applyReroute: 'Apply Reroute',
      resolveIncident: 'Mark Resolved',
      reportIncident: 'Report Incident',
      allClearTitle: 'All Corridors Clear',
      allClearDesc: 'No active emergency closures across monitored highways.',
      affectedTrucks: 'Affected Trucks',
      detourImpact: 'Detour Impact',
      activeIncidents: 'Active Alerts',
      resolvedHistory: 'Resolved',
      nasaFeedTitle: 'NASA EONET · Global natural events',
      nasaFeedLoading: 'Loading NASA events…',
      nasaFeedLive: 'NASA feed live',
      nasaFeedUpdating: 'Updating',
      nasaFeedError: 'Could not reach NASA event feed',
      nasaFeedEmpty: 'No open natural events found',
      nasaUpdated: 'Updated',
      openSource: 'Open source',
      coordinates: 'Coordinates',
    },
    analytics: {
      title: 'System Analytics',
      period: 'Select period',
      thisWeek: 'This Week',
      thisMonth: 'This Month',
      thisQuarter: 'This Quarter',
      totalOrders: 'Total orders',
      totalDeliveries: 'Total orders',
      onTimeDelivery: 'Delivery rate',
      completed: 'Completed',
      incidents: 'Incidents',
      activeNow: 'Active now',
      cargoVolume: 'Cargo volume',
      fromSelectedPeriod: 'For selected period',
      noData: 'No orders in the selected period',
      co2Saved: 'CO₂ Saved',
      deliveriesOverview: 'Orders by date',
      transportStatus: 'Transport Status',
      onRoute: 'On Route',
      delivered: 'Delivered',
      delayed: 'Delayed',
      pending: 'Pending',
      fleetEfficiency: 'Fleet Performance',
      avgSpeed: 'Average Speed',
      fuelSaved: 'Average fuel remaining',
      slaCompliance: 'Delivery rate',
    },
    reports: {
      title: 'Reports & Insights',
      totalOrders: 'Total Orders',
      totalRevenue: 'Total Revenue',
      successRate: 'Success Rate',
      topRegions: 'Top Regions',
      activityLog: 'Activity Log',
      exportCsv: 'Export CSV',
      exportJson: 'Export JSON',
      regionBreakdown: 'Regional Distribution',
      shipmentsShare: 'Shipments share',
    },
    orders: {
      title: 'Orders & Shipments',
      subtitle: 'Manage freight contracts, dispatches, statuses, and printable waybills',
      newOrder: 'New Order',
      exportCsv: 'Export CSV',
      allStatuses: 'All',
      pending: 'Pending',
      inTransit: 'In Transit',
      delivered: 'Delivered',
      delayed: 'Delayed',
      orderId: 'Order ID',
      client: 'Client',
      route: 'Route',
      cargo: 'Cargo & Weight',
      truck: 'Assigned Truck',
      status: 'Status',
      price: 'Revenue',
      actions: 'Actions',
      unassigned: 'Unassigned',
      waybill: 'Waybill',
      printWaybill: 'Print Waybill',
      createTitle: 'Create New Freight Order',
      clientLabel: 'Client / Company Name',
      cargoLabel: 'Cargo Description',
      weightLabel: 'Weight (tons)',
      originLabel: 'Origin City',
      destLabel: 'Destination City',
      priorityLabel: 'Priority',
      priceLabel: 'Contract Value ($)',
      assignTruckLabel: 'Assign Truck',
      transportMode: 'Transport mode',
      modeRoad: 'Road',
      modeSea: 'Sea',
      modeAir: 'Air',
      assignedCarrier: 'Partner carrier',
      uploadPod: 'Upload proof of delivery',
      openPod: 'Open POD document',
      podRequired: 'Upload proof of delivery (POD) before marking this shipment delivered.',
      copyTrackingLink: 'Copy tracking link',
      trackingLinkCopied: 'Tracking link copied.',
      trackingLinkCopyFailed: 'Could not copy the tracking link.',
      submitOrder: 'Create Order',
      cancel: 'Cancel',
    },
    fleet: {
      title: 'Fleet & Drivers',
      subtitle: 'Vehicle telemetry, fuel health, and driver assignments',
      addTruck: 'Add Vehicle',
      totalVehicles: 'Total Vehicles',
      onRouteCount: 'On Route',
      idleCount: 'Available',
      maintenanceCount: 'Maintenance',
      plate: 'License Plate',
      model: 'Model',
      driver: 'Driver',
      telemetry: 'Telemetry',
      status: 'Status',
      assignRoute: 'Track',
      setMaintenance: 'Send to Service',
      setAvailable: 'Mark Available',
      addTruckTitle: 'Add Vehicle to Fleet',
      codeLabel: 'Unit Code (e.g. #7880)',
      plateLabel: 'License Plate (e.g. 01 A 880 AA)',
      modelLabel: 'Truck Model',
      driverNameLabel: 'Driver Full Name',
      driverPhoneLabel: 'Driver Phone',
    },
    settings: {
      title: 'Settings',
      general: 'General',
      team: 'Team',
      teamDescription: 'Manage organization members, roles, and invitations.',
      inviteMember: 'Invite member',
      inviteEmail: 'Email address',
      member: 'Member',
      members: 'Team members',
      invitations: 'Invitations',
      role: 'Role',
      currentUser: 'Your account',
      revokeInvite: 'Revoke invite',
      owner: 'Owner',
      admin: 'Admin',
      dispatcher: 'Dispatcher',
      fleetManager: 'Fleet manager',
      driver: 'Driver',
      viewer: 'Viewer',
      pending: 'Pending',
      accepted: 'Accepted',
      revoked: 'Revoked',
      noMembers: 'No team members found.',
      noInvites: 'No invitations.',
      permissionRequired: 'Organization admin permission is required for this action.',
      inviteFailed: 'The invitation could not be created.',
      actionFailed: 'The action could not be completed.',
      notifications: 'Notifications',
      security: 'Security',
      integrations: 'Integrations',
      appearance: 'Appearance',
      about: 'About',
      themeMode: 'Theme Mode',
      light: 'Light',
      dark: 'Dark',
      system: 'System',
      accentColor: 'Accent Color',
      animations: 'Animations',
      animationsDesc: 'Enable smooth UI transitions and live pulses',
      compactSidebar: 'Compact Sidebar',
      compactSidebarDesc: 'Collapse sidebar navigation into icons only',
      saveChanges: 'Save Changes',
      resetData: 'Reset Data',
      companyName: 'Company Name',
      currency: 'Display Currency',
      language: 'Interface Language',
      autoRefresh: 'Auto-Refresh Telemetry',
      autoRefreshDesc: 'Stream simulated GPS coordinates every 3 seconds',
      emailAlerts: 'Email Incident Alerts',
      smsAlerts: 'SMS Critical Warnings',
      twoFactor: 'Two-Factor Authentication (2FA)',
      version: 'CargoLineTMS Platform v2.4.0',
      savedToast: 'Settings saved successfully!',
      resetToast: 'All data has been restored to its defaults.',
      backgroundVideo: 'Background Video (Earth Globe / Custom)',
      backgroundVideoDesc: 'Upload your own MP4/WebM video file or paste a direct video URL',
      uploadVideo: 'Upload Video (MP4 / WebM)',
      videoUrlLabel: 'Or paste a direct video URL',
      applyUrl: 'Apply',
      resetVideo: 'Default Earth Video',
    },
    common: {
      km: 'km',
      kmh: 'km/h',
      tons: 't',
      close: 'Close',
      search: 'Search',
      filter: 'Filter',
      details: 'Details',
      delete: 'Delete',
    },
  },
  ru: {
    brand: {
      name: 'CargoLineTMS',
      subtitle: 'Глобальная Логистика',
      badgeTop: 'Глобальная Сеть.',
      badgeBottom: 'Умная Логистика',
    },
    nav: {
      dashboard: 'Главная',
      tracking: 'Трекинг',
      routes: 'Маршруты',
      emergency: 'Чрезвычайный Центр',
      analytics: 'Аналитика',
      reports: 'Отчёты',
      orders: 'Заказы',
      fleet: 'Автопарк',
      finance: 'Финансы',
      warehouse: 'Склад',
      documents: 'Документы',
      hr: 'HR',
      crm: 'CRM',
      chat: 'Общий чат',
      settings: 'Настройки',
    },
    chat: {
      title: 'Чат сотрудников',
      subtitle: 'Общая переписка сотрудников организации.',
      placeholder: 'Напишите сообщение...',
      send: 'Отправить',
      loading: 'Загрузка сообщений...',
      loadError: 'Не удалось загрузить сообщения.',
      empty: 'Сообщений пока нет. Начните общение.',
      retry: 'Обновить',
      you: 'Вы',
    },
    modules: {
      finance: { title: 'Финансы и расчёты', subtitle: 'Управление доходами, расходами, счетами и статусами оплат', paidRevenue: 'Оплаченный доход', paidExpense: 'Оплаченные расходы', outstanding: 'Ожидаемые платежи', overdue: 'Просрочено', netProfit: 'Чистая прибыль', invoices: 'Счета', expenses: 'Расходы', searchInvoice: 'Счёт или клиент...', searchExpense: 'Расход или категория...', newInvoice: 'Новый счёт', newExpense: 'Новый расход', client: 'Клиент', amount: 'Сумма', status: 'Статус', date: 'Дата', actions: 'Действия', edit: 'Редактировать', delete: 'Удалить', category: 'Категория', create: 'Создать', save: 'Сохранить', cancel: 'Отмена', expenseCategories: 'Оплаченные расходы по категориям' },
      documents: { title: 'Центр документов', subtitle: 'Контракты, накладные, страховки и разрешения', search: 'Поиск по имени, файлу или ID...', allCategories: 'Все категории', upload: 'Загрузить документ', view: 'Просмотр', download: 'Скачать', edit: 'Редактировать', delete: 'Удалить', noDocuments: 'Документы не найдены.', uploadTitle: 'Загрузить новый документ', editTitle: 'Редактировать документ', documentName: 'Название документа', category: 'Категория', status: 'Статус', chooseFile: 'Выбрать файл', deleteTitle: 'Удалить документ' },
      hr: { title: 'Сотрудники и HR', subtitle: 'Профили сотрудников, должности, отделы и рабочий статус', total: 'Всего', active: 'Активные', search: 'Сотрудник, должность или email...', allDepartments: 'Все отделы', allStatuses: 'Все статусы', newEmployee: 'Новый сотрудник', position: 'Должность', department: 'Отдел', status: 'Рабочий статус', rating: 'Рейтинг', edit: 'Редактировать', delete: 'Удалить', noEmployees: 'Сотрудники не найдены.', employeeName: 'Имя и фамилия', email: 'Email', phone: 'Телефон', startDate: 'Дата начала работы', address: 'Адрес', notes: 'Примечание', details: 'Подробнее', close: 'Закрыть', createTitle: 'Новый сотрудник', editTitle: 'Редактировать сотрудника' },
      warehouse: { title: 'Управление складом', subtitle: 'Склады, остатки, приход и расход', operation: 'Приход / расход', search: 'Название, SKU или место...', allWarehouses: 'Все склады', allCategories: 'Все категории', lowStock: 'Мало остатка', product: 'Товар', category: 'Категория', warehouse: 'Склад', location: 'Местоположение', quantity: 'Остаток', actions: 'Действия', recentTransactions: 'Последние операции', noTransactions: 'Операций нет.', newProduct: 'Новый товар', editProduct: 'Редактировать товар', minQuantity: 'Минимальный остаток', unit: 'Единица', stockIn: 'Приход', stockOut: 'Расход', save: 'Сохранить', cancel: 'Отмена' },
      crm: { title: 'CRM и клиенты', subtitle: 'Профили клиентов, контакты и история заказов', newCustomer: 'Новый клиент', total: 'Всего клиентов', active: 'Активные клиенты', lead: 'Потенциальные клиенты', inactive: 'Неактивные клиенты', search: 'Клиент, контакт или email...', allStatuses: 'Все статусы', allSegments: 'Все сегменты', orderHistory: 'История заказов', selectCustomer: 'Выберите клиента для просмотра данных.', noCustomers: 'Клиенты не найдены.', noOrders: 'Заказов нет.', contact: 'Контактное лицо', country: 'Страна', segment: 'Сегмент', status: 'Статус работы', address: 'Адрес', notes: 'Примечание', edit: 'Редактировать', delete: 'Удалить', createTitle: 'Новый клиент', editTitle: 'Редактировать клиента', customerName: 'Название клиента' },
    },
    topbar: {
      searchPlaceholder: 'Поиск заказов, фур, водителей или городов...',
      noResults: 'Совпадений не найдено',
      notifications: 'Уведомления',
      markAllRead: 'Прочитать все',
      allCaughtUp: 'Новых уведомлений нет',
      role: 'Роль',
      switchRole: 'Сменить роль',
      signOut: 'Выйти',
      profileName: 'Имя профиля',
      profileNameRequired: 'Имя не может быть пустым.',
      profileSaved: 'Имя профиля сохранено.',
      profileSaveFailed: 'Не удалось сохранить имя профиля.',
      uploadAvatar: 'Загрузить аватар',
      avatarFormatError: 'Выберите изображение JPG, PNG или WebP.',
      avatarSizeError: 'Размер изображения не должен превышать 1 МБ.',
      avatarReadFailed: 'Не удалось прочитать изображение.',
      avatarUpdated: 'Аватар обновлён.',
      avatarUploadFailed: 'Не удалось загрузить аватар.',
      saveProfile: 'Сохранить',
      liveSimOn: 'GPS Live',
      liveSimOff: 'GPS Пауза',
    },
    dashboard: {
      heroTitle: 'CargoLine',
      heroHighlight: 'TMS',
      heroSubtitle: 'Глобальная Мультимодальная Логистика',
      heroTagline: 'Единое управление перевозками на 6 континентах: авто, море и авиация.',
      exploreMore: 'Подробнее',
      openTracking: 'Глобальный Трекинг',
      activeTrucks: 'Активный Транспорт',
      deliveries: 'Доставки в Мире',
      incidents: 'Инциденты',
      users: 'Клиенты',
      cityOpsTitle: 'Глобальные Операции',
      cityOpsBadge: 'Мировой Центр Управления',
      cityOpsHeadline1: 'Весь Мир.',
      cityOpsHeadline2: 'Умная Логистика.',
      cityOpsDesc: 'Единая инфраструктура безопасности и маршрутизации для межконтинентальных перевозок.',
      deliveriesToday: 'Доставок Сегодня',
      responseTime: 'Время Реакции',
      allSystemsTitle: 'Все Мировые Системы в Норме',
      allSystemsDesc: 'Спутниковая GPS/AIS-телеметрия и протоколы контроля рисков активны 24/7.',
      viewDiagnostics: 'Диагностика Системы',
      recentShipments: 'Активные Международные Рейсы',
      viewAllOrders: 'Все Заказы',
      workspaceOverview: 'Обзор рабочего пространства организации',
      fleetTelemetryNotConnected: 'GPS/телематика автопарка не подключена. Данные о местоположении недоступны.',
      noShipmentsYet: 'В организации пока нет грузов. Создайте первый заказ на странице заказов.',
      loadingShipments: 'Загрузка отправлений организации…',
    },
    tracking: {
      title: 'Онлайн Трекинг',
      realtime: 'В реальном времени',
      paused: 'Пауза',
      deliveryProgress: 'Прогресс Доставки',
      departure: 'Отправление',
      arrivalEta: 'Прибытие (ETA)',
      timeLeft: 'Осталось',
      speed: 'Скорость',
      fuel: 'Топливо',
      temp: 'Температура',
      driver: 'Водитель',
      cargo: 'Груз',
      activeFleetList: 'Транспорт в пути',
      selectTruckHint: 'Выберите фуру на карте',
      reroutedBadge: 'Объезд активен',
      simulateToggle: 'GPS Симуляция',
      gpsLabel: 'GPS',
      autoPan: 'Автопанорама',
      pauseAutoPan: 'Остановить автопанораму',
      resumeAutoPan: 'Продолжить автопанораму',
    },
    routes: {
      title: 'Глобальная Оптимизация Маршрутов',
      from: 'Пункт отправления (Хаб / Порт)',
      to: 'Пункт назначения (Хаб / Порт)',
      findRoute: 'Найти Маршрут',
      fastestRoute: 'Авиа Экспресс',
      optimalRoute: 'Мультимодальный',
      ecoRoute: 'Морской Контейнер (Eco)',
      bestRoute: 'Лучший Маршрут',
      optimalBadge: 'Оптимальный',
      alternativeRoutes: 'Альтернативные Коридоры',
      fuelEstimate: 'Расход топлива',
      riskLevel: 'Уровень риска',
      riskLow: 'Низкий',
      riskMedium: 'Средний',
      riskHigh: 'Высокий',
      dispatchOrder: 'Создать заказ по маршруту',
      swapCities: 'Поменять местами',
      liveRoadRoute: 'Маршрут OSRM · OpenStreetMap',
      loadingRoadRoute: 'Поиск реального дорожного маршрута…',
      estimatedRoadRoute: 'Расчётный глобальный коридор',
      roadRouteUnavailable: 'OSRM недоступен — показан расчётный маршрут',
      roadNetwork: 'Дорожная сеть OpenStreetMap',
    },
    emergency: {
      title: 'Центр Чрезвычайных Ситуаций',
      live: 'Live',
      affectedArea: 'Зона Ограничения',
      viewDetails: 'Подробнее',
      recommendedRoute: 'Рекомендуемый Маршрут',
      alternativeAvailable: 'Доступен безопасный объездной путь',
      alternativeApplied: 'Объездной маршрут назначен затронутому транспорту',
      showRoute: 'Показать Маршрут',
      applyReroute: 'Направить в Объезд',
      resolveIncident: 'Закрыть Инцидент',
      reportIncident: 'Сообщить об Инциденте',
      allClearTitle: 'Все Трассы Свободны',
      allClearDesc: 'Активных перекрытий и угроз на магистралях нет.',
      affectedTrucks: 'Затронутые фуры',
      detourImpact: 'Разница объезда',
      activeIncidents: 'Активные тревоги',
      resolvedHistory: 'Устранено',
      nasaFeedTitle: 'NASA EONET · Природные явления мира',
      nasaFeedLoading: 'Загрузка событий NASA…',
      nasaFeedLive: 'Лента NASA активна',
      nasaFeedUpdating: 'Обновление',
      nasaFeedError: 'Не удалось подключиться к ленте NASA',
      nasaFeedEmpty: 'Открытых природных явлений не найдено',
      nasaUpdated: 'Обновлено',
      openSource: 'Открыть источник',
      coordinates: 'Координаты',
    },
    analytics: {
      title: 'Системная Аналитика',
      period: 'Выберите период',
      thisWeek: 'Эта Неделя',
      thisMonth: 'Этот Месяц',
      thisQuarter: 'Этот Квартал',
      totalOrders: 'Всего заказов',
      totalDeliveries: 'Всего заказов',
      onTimeDelivery: 'Доля доставок',
      completed: 'Завершено',
      incidents: 'Инциденты',
      activeNow: 'Активно сейчас',
      cargoVolume: 'Объём груза',
      fromSelectedPeriod: 'За выбранный период',
      noData: 'Нет заказов за выбранный период',
      co2Saved: 'Экономия CO₂',
      deliveriesOverview: 'Заказы по датам',
      transportStatus: 'Статус Транспорта',
      onRoute: 'В пути',
      delivered: 'Доставлено',
      delayed: 'Задержка',
      pending: 'Ожидает',
      fleetEfficiency: 'Эффективность Парка',
      avgSpeed: 'Средняя Скорость',
      fuelSaved: 'Средний остаток топлива',
      slaCompliance: 'Доля доставок',
    },
    reports: {
      title: 'Отчёты и Показатели',
      totalOrders: 'Всего Заказов',
      totalRevenue: 'Общая Выручка',
      successRate: 'Успешность',
      topRegions: 'Топ Регионов',
      activityLog: 'Журнал Событий',
      exportCsv: 'Скачать CSV',
      exportJson: 'Скачать JSON',
      regionBreakdown: 'Распределение по регионам',
      shipmentsShare: 'Доля перевозок',
    },
    orders: {
      title: 'Управление Заказами',
      subtitle: 'Контракты на перевозку, статусы и печатные накладные',
      newOrder: 'Новый Заказ',
      exportCsv: 'Экспорт CSV',
      allStatuses: 'Все',
      pending: 'Ожидает',
      inTransit: 'В пути',
      delivered: 'Доставлен',
      delayed: 'Задержан',
      orderId: 'ID Заказа',
      client: 'Клиент',
      route: 'Маршрут',
      cargo: 'Груз и Вес',
      truck: 'Фура',
      status: 'Статус',
      price: 'Сумма',
      actions: 'Действия',
      unassigned: 'Не назначена',
      waybill: 'Накладная (ТТН)',
      printWaybill: 'Печать',
      createTitle: 'Создать Новый Заказ',
      clientLabel: 'Клиент / Компания',
      cargoLabel: 'Описание груза',
      weightLabel: 'Вес (тонны)',
      originLabel: 'Город отправления',
      destLabel: 'Город назначения',
      priorityLabel: 'Приоритет',
      priceLabel: 'Стоимость ($)',
      assignTruckLabel: 'Назначить фуру',
      transportMode: 'Вид перевозки',
      modeRoad: 'Авто / дорога',
      modeSea: 'Море',
      modeAir: 'Авиа',
      assignedCarrier: 'Перевозчик-партнёр',
      uploadPod: 'Загрузить подтверждение доставки',
      openPod: 'Открыть POD',
      podRequired: 'Перед статусом «Доставлен» загрузите подтверждение доставки (POD).',
      copyTrackingLink: 'Скопировать ссылку отслеживания',
      trackingLinkCopied: 'Ссылка отслеживания скопирована.',
      trackingLinkCopyFailed: 'Не удалось скопировать ссылку отслеживания.',
      submitOrder: 'Сохранить Заказ',
      cancel: 'Отмена',
    },
    fleet: {
      title: 'Автопарк и Водители',
      subtitle: 'Состояние техники, топливо и телеметрия рейсов',
      addTruck: 'Добавить Фуру',
      totalVehicles: 'Всего Машин',
      onRouteCount: 'В рейсе',
      idleCount: 'Свободны',
      maintenanceCount: 'В сервисе',
      plate: 'Гос. Номер',
      model: 'Модель',
      driver: 'Водитель',
      telemetry: 'Телеметрия',
      status: 'Статус',
      assignRoute: 'Следить',
      setMaintenance: 'В Сервис',
      setAvailable: 'В Строй',
      addTruckTitle: 'Добавить Транспорт в Парк',
      codeLabel: 'Бортовой код (напр. #7880)',
      plateLabel: 'Гос. номер (напр. 01 A 880 AA)',
      modelLabel: 'Модель тягача',
      driverNameLabel: 'ФИО водителя',
      driverPhoneLabel: 'Телефон водителя',
    },
    settings: {
      title: 'Настройки',
      general: 'Общие',
      team: 'Команда',
      teamDescription: 'Управляйте участниками организации, ролями и приглашениями.',
      inviteMember: 'Пригласить участника',
      inviteEmail: 'Адрес эл. почты',
      member: 'Участник',
      members: 'Участники команды',
      invitations: 'Приглашения',
      role: 'Роль',
      currentUser: 'Ваш аккаунт',
      revokeInvite: 'Отозвать приглашение',
      owner: 'Владелец',
      admin: 'Администратор',
      dispatcher: 'Диспетчер',
      fleetManager: 'Менеджер автопарка',
      driver: 'Водитель',
      viewer: 'Наблюдатель',
      pending: 'Ожидает',
      accepted: 'Принято',
      revoked: 'Отозвано',
      noMembers: 'Участники команды не найдены.',
      noInvites: 'Приглашений нет.',
      permissionRequired: 'Для этого действия нужны права администратора организации.',
      inviteFailed: 'Не удалось создать приглашение.',
      actionFailed: 'Не удалось выполнить действие.',
      notifications: 'Уведомления',
      security: 'Безопасность',
      integrations: 'Интеграции',
      appearance: 'Оформление',
      about: 'О Системе',
      themeMode: 'Режим Темы',
      light: 'Светлая',
      dark: 'Тёмная',
      system: 'Системная',
      accentColor: 'Акцентный Цвет',
      animations: 'Анимации',
      animationsDesc: 'Включить плавные переходы и живые индикаторы',
      compactSidebar: 'Компактное Меню',
      compactSidebarDesc: 'Свернуть боковую панель до иконок',
      saveChanges: 'Сохранить Изменения',
      resetData: 'Сбросить данные',
      companyName: 'Название Компании',
      currency: 'Валюта',
      language: 'Язык Интерфейса',
      autoRefresh: 'Автообновление GPS',
      autoRefreshDesc: 'Обновлять координаты транспорта каждые 3 секунды',
      emailAlerts: 'Email Уведомления',
      smsAlerts: 'SMS Экстренные Оповещения',
      twoFactor: 'Двухфакторная Аутентификация (2FA)',
      version: 'Платформа CargoLineTMS v2.4.0',
      savedToast: 'Настройки успешно сохранены!',
      resetToast: 'Все данные восстановлены по умолчанию.',
      backgroundVideo: 'Фоновое Видео (Планета Земля / Своё)',
      backgroundVideoDesc: 'Загрузите собственный файл MP4/WebM или вставьте прямую ссылку',
      uploadVideo: 'Загрузить Видео (MP4 / WebM)',
      videoUrlLabel: 'Или вставьте URL видео',
      applyUrl: 'Применить',
      resetVideo: 'Стандартное Видео Земли',
    },
    common: {
      km: 'км',
      kmh: 'км/ч',
      tons: 'т',
      close: 'Закрыть',
      search: 'Поиск',
      filter: 'Фильтр',
      details: 'Детали',
      delete: 'Удалить',
    },
  },
};
