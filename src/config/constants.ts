export const API_CONFIG = {
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  timeout: 30000,
  endpoints: {
    auth: {
      login: '/api/v1/auth/login',
      register: '/api/v1/auth/register',
      refresh: '/api/v1/auth/refresh',
      logout: '/api/v1/auth/logout',
      profile: '/api/v1/auth/profile',
    },
    vehicles: {
      list: '/api/v1/vehicles',
      create: '/api/v1/vehicles',
      update: (id: string) => `/api/v1/vehicles/${id}`,
      delete: (id: string) => `/api/v1/vehicles/${id}`,
      history: (id: string) => `/api/v1/vehicles/${id}/passages`,
    },
    account: {
      balance: '/api/v1/account/balance',
      recharge: '/api/v1/account/recharge',
      transactions: '/api/v1/account/transactions',
      profile: '/api/v1/account/profile',
    },
    passages: {
      list: '/api/v1/passages',
      detail: (id: string) => `/api/v1/passages/${id}`,
      realtime: '/api/v1/admin/passages/realtime',
    },
    notifications: {
      list: '/api/v1/notifications',
      markRead: (id: string) => `/api/v1/notifications/${id}/read`,
      markAllRead: '/api/v1/notifications/read-all',
    },
    admin: {
      statistics: '/api/v1/admin/statistics',
      tariffs: '/api/v1/admin/tariffs',
      sites: '/api/v1/admin/sites',
      users: '/api/v1/admin/users',
      logs: '/api/v1/admin/logs',
      exports: '/api/v1/admin/exports',
    },
    manager: {
      validation: (id: string) => `/api/v1/manager/validations/${id}`,
      disputes: '/api/v1/manager/disputes',
      realtime: '/api/v1/manager/realtime',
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
