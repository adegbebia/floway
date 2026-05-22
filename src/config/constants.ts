export const API_CONFIG = {
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  timeout: 30000,
  endpoints: {
    auth: {
      login: '/auth/login',
      register: '/auth/register',
      refresh: '/auth/refresh',
      logout: '/auth/logout',
      profile: '/auth/me',
    },
    vehicles: {
      list: '/vehicules/',
      create: '/vehicules/',
      update: (id: string) => `/vehicules/${id}`,
      delete: (id: string) => `/vehicules/${id}`,
      history: (id: string) => `/vehicules/${id}/passages`,
    },
    account: {
      balance: '/compte/',
      recharge: '/compte/recharge',
      transactions: '/compte/transactions',
      seuilAlerte: '/compte/seuil-alerte',
      profile: '/auth/me',
    },
    passages: {
      list: '/historiques/',
      detail: (id: string) => `/historiques/${id}`,
      realtime: '/passages/realtime',
    },
    notifications: {
      list: '/notifications',
      markRead: (id: string) => `/notifications/${id}/read`,
      markAllRead: '/notifications/read-all',
    },
    admin: {
      statistics: '/admin/statistics',
      tariffs: '/admin/tariffs',
      sites: '/admin/sites',
      users: '/admin/users',
      logs: '/admin/logs',
      exports: '/admin/exports',
    },
    manager: {
      validation: (id: string) => `/manager/validations/${id}`,
      disputes: '/manager/disputes',
      realtime: '/manager/realtime',
    },
  },
};

export const TOKEN_KEYS = {
  accessToken: 'sp_access_token',
  refreshToken: 'sp_refresh_token',
};

export const ROLES = {
  USER: 'user',
  ENTERPRISE: 'enterprise',
  MANAGER: 'manager',
  ADMIN: 'admin',
} as const;

export const CURRENCY = {
  symbol: 'FCFA',
  code: 'XOF',
  name: 'Franc CFA',
};

export const formatCurrency = (amount: number): string => {
  return `${amount.toFixed(2)} ${CURRENCY.symbol}`;
};

export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  PROFILE: '/profile',
  DASHBOARD: '/dashboard',
  ENTERPRISE_DASHBOARD: '/enterprise/dashboard',
  ENTERPRISE_VEHICLES: '/enterprise/vehicles',
  VEHICLES: '/vehicles',
  VEHICLE_DETAIL: '/vehicles/:id',
  WALLET: '/wallet',
  TRANSACTIONS: '/transactions',
  PASSAGES: '/passages',
  PASSAGE_DETAIL: '/passages/:id',
  NOTIFICATIONS: '/notifications',
  MANAGER_DASHBOARD: '/manager/dashboard',
  MANAGER_VALIDATIONS: '/manager/validations',
  MANAGER_DISPUTES: '/manager/disputes',
  ADMIN_DASHBOARD: '/admin/dashboard',
  ADMIN_TARIFFS: '/admin/tariffs',
  ADMIN_SITES: '/admin/sites',
  ADMIN_USERS: '/admin/users',
  ADMIN_LOGS: '/admin/logs',
  ADMIN_EXPORTS: '/admin/exports',
};
