import type {
  User,
  Vehicle,
  Account,
  Transaction,
  Passage,
  Notification,
  Tariff,
  TollSite,
  Statistics,
  LoginRequest,
  RegisterRequest,
  PaginatedResponse,
  AuthTokens,
  PaginationParams,
} from '@/types';
import mockData from '../data/mockData.json';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const findUser = (email: string, password: string): User | undefined => {
  const user = mockData.users.find(
    (u: User) => u.email === email && (password === 'password123' || password === 'test123')
  );
  return user;
};

export const mockAuthService = {
  async login(credentials: LoginRequest): Promise<AuthTokens & { user: User }> {
    await delay(500);
    const user = findUser(credentials.email, credentials.password);
    if (!user) {
      throw new Error('Email ou mot de passe incorrect');
    }
    return {
      accessToken: mockData.auth.access_token,
      refreshToken: mockData.auth.refresh_token,
      user: user,
    };
  },

  async register(data: RegisterRequest): Promise<AuthTokens & { user: User }> {
    await delay(500);
    const newUser: User = {
      id: `user-${Date.now()}`,
      email: data.email,
      firstName: data.firstName,
      lastName: data.lastName,
      role: data.role,
      companyName: data.companyName,
      kycStatus: 'pending',
      createdAt: new Date().toISOString(),
    };
    const accessToken = `mock_access_token_${Date.now()}`;
    const refreshToken = `mock_refresh_token_${Date.now()}`;
    
    localStorage.setItem('sp_access_token', accessToken);
    localStorage.setItem('sp_refresh_token', refreshToken);
    
    return {
      accessToken,
      refreshToken,
      user: newUser,
    };
  },

  async logout(): Promise<void> {
    await delay(200);
  },

  async refreshToken(): Promise<AuthTokens> {
    await delay(300);
    return {
      accessToken: mockData.auth.access_token,
      refreshToken: mockData.auth.refresh_token,
    };
  },

  async getProfile(): Promise<User> {
    await delay(300);
    return mockData.auth.user;
  },

  async updateProfile(data: Partial<User>): Promise<User> {
    await delay(300);
    return { ...mockData.auth.user, ...data };
  },

  isAuthenticated(): boolean {
    return !!localStorage.getItem('sp_access_token');
  },
};

export const mockVehicleService = {
  async getVehicles(): Promise<Vehicle[]> {
    await delay(400);
    return mockData.vehicles;
  },

  async getVehicle(id: string): Promise<Vehicle | undefined> {
    await delay(300);
    return mockData.vehicles.find((v: Vehicle) => v.id === id);
  },

  async createVehicle(data: Omit<Vehicle, 'id' | 'createdAt' | 'updatedAt'>): Promise<Vehicle> {
    await delay(400);
    const newVehicle: Vehicle = {
      ...data,
      id: `vehicle-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    return newVehicle;
  },

  async deleteVehicle(_id: string): Promise<void> {
    await delay(300);
  },

  async updateVehicle(id: string, data: Partial<Vehicle>): Promise<Vehicle> {
    await delay(300);
    const vehicle = mockData.vehicles.find((v: Vehicle) => v.id === id);
    if (!vehicle) throw new Error('Véhicule non trouvé');
    return { ...vehicle, ...data, updatedAt: new Date().toISOString() };
  },
};

export const mockAccountService = {
  async getAccount(): Promise<Account> {
    await delay(300);
    return mockData.accounts[0];
  },

  async getBalance(): Promise<Account> {
    await delay(300);
    return mockData.accounts[0];
  },

  async recharge(amount: number, method: string): Promise<Transaction> {
    await delay(500);
    const tx: Transaction = {
      id: `tx-${Date.now()}`,
      userId: mockData.auth.user.id,
      amount,
      type: 'recharge',
      method: method as 'card' | 'bank_transfer' | 'mobile_money',
      status: 'completed',
      createdAt: new Date().toISOString(),
    };
    mockData.transactions.unshift(tx);
    if (mockData.accounts[0]) {
      mockData.accounts[0].balance += amount;
    }
    return tx;
  },

  async getTransactions(_params?: PaginationParams): Promise<{ data: Transaction[]; total: number }> {
    await delay(400);
    return {
      data: mockData.transactions,
      total: mockData.transactions.length,
    };
  },

  async setMinBalanceAlert(amount: number): Promise<Account> {
    await delay(300);
    if (mockData.accounts[0]) {
      mockData.accounts[0].minBalanceAlert = amount;
    }
    return mockData.accounts[0];
  },
};

export const mockPassageService = {
  async getPassages(page = 1, limit = 10): Promise<PaginatedResponse<Passage>> {
    await delay(400);
    const start = (page - 1) * limit;
    const data = mockData.passages.slice(start, start + limit);
    return {
      data,
      total: mockData.passages.length,
      page,
      limit,
      totalPages: Math.ceil(mockData.passages.length / limit),
    };
  },

  async getPassage(id: string): Promise<Passage | undefined> {
    await delay(300);
    return mockData.passages.find((p: Passage) => p.id === id);
  },

  async validatePassage(id: string, justification?: string): Promise<Passage> {
    await delay(500);
    const passage = mockData.passages.find((p: Passage) => p.id === id);
    if (!passage) throw new Error('Passage non trouvé');
    return { ...passage, status: 'success', justification };
  },

  async rejectPassage(id: string, justification: string): Promise<Passage> {
    await delay(500);
    const passage = mockData.passages.find((p: Passage) => p.id === id);
    if (!passage) throw new Error('Passage non trouvé');
    return { ...passage, status: 'failed', justification };
  },
};

export const mockNotificationService = {
  async getNotifications(): Promise<Notification[]> {
    await delay(300);
    return mockData.notifications;
  },

  async markAsRead(_id: string): Promise<void> {
    await delay(200);
  },

  async markAllAsRead(): Promise<void> {
    await delay(300);
  },
};

export const mockAdminService = {
  async getUsers(page = 1, limit = 10): Promise<PaginatedResponse<User>> {
    await delay(400);
    const start = (page - 1) * limit;
    const data = mockData.users.slice(start, start + limit);
    return {
      data,
      total: mockData.users.length,
      page,
      limit,
      totalPages: Math.ceil(mockData.users.length / limit),
    };
  },

  async getSites(params?: PaginationParams): Promise<PaginatedResponse<TollSite>> {
    await delay(300);
    const page = params?.page || 1;
    const limit = params?.limit || 10;
    const start = (page - 1) * limit;
    const data = mockData.tollSites.slice(start, start + limit);
    return {
      data,
      total: mockData.tollSites.length,
      page,
      limit,
      totalPages: Math.ceil(mockData.tollSites.length / limit),
    };
  },

  async getStatistics(): Promise<Statistics> {
    await delay(300);
    return mockData.statistics;
  },

  async createTollSite(data: Omit<TollSite, 'id'>): Promise<TollSite> {
    await delay(400);
    return { ...data, id: `site-${Date.now()}` };
  },

  async updateTollSite(id: string, data: Partial<TollSite>): Promise<TollSite> {
    await delay(400);
    const site = mockData.tollSites.find((s: TollSite) => s.id === id);
    if (!site) throw new Error('Site non trouvé');
    return { ...site, ...data };
  },

  async deleteTollSite(id: string): Promise<void> {
    await delay(300);
    const index = mockData.tollSites.findIndex((s: TollSite) => s.id === id);
    if (index === -1) throw new Error('Site non trouvé');
    mockData.tollSites.splice(index, 1);
  },

  async deleteTariff(id: string): Promise<void> {
    await delay(300);
    const index = mockData.tariffs.findIndex((t: Tariff) => t.id === id);
    if (index === -1) throw new Error('Tarif non trouvé');
    mockData.tariffs.splice(index, 1);
  },

  async updateTariff(id: string, data: Partial<Tariff>): Promise<Tariff> {
    await delay(400);
    const tariff = mockData.tariffs.find((t: Tariff) => t.id === id);
    if (!tariff) throw new Error('Tarif non trouvé');
    return { ...tariff, ...data };
  },

  async getTariffs(params?: PaginationParams): Promise<PaginatedResponse<Tariff>> {
    await delay(300);
    const page = params?.page || 1;
    const limit = params?.limit || 10;
    const start = (page - 1) * limit;
    const data = mockData.tariffs.slice(start, start + limit);
    return {
      data,
      total: mockData.tariffs.length,
      page,
      limit,
      totalPages: Math.ceil(mockData.tariffs.length / limit),
    };
  },

  async createTariff(data: Omit<Tariff, 'id'>): Promise<Tariff> {
    await delay(400);
    return { ...data, id: `tariff-${Date.now()}` };
  },
};

export const mockManagerService = {
  async getStatistics(): Promise<Statistics> {
    await delay(400);
    return mockData.statistics;
  },

  async getPendingValidations(page = 1, limit = 10): Promise<PaginatedResponse<Passage>> {
    await delay(400);
    const pending = mockData.passages.filter(
      (p: Passage) => p.status === 'pending' || p.status === 'manual_validation'
    );
    const start = (page - 1) * limit;
    const data = pending.slice(start, start + limit);
    return {
      data,
      total: pending.length,
      page,
      limit,
      totalPages: Math.ceil(pending.length / limit),
    };
  },
};