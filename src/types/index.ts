export type UserRole = 'user' | 'enterprise' | 'manager' | 'admin';

export type PassageStatus = 
  | 'success' 
  | 'failed' 
  | 'manual_validation' 
  | 'blocked' 
  | 'pending';

export type AccountStatus = 
  | 'ok' 
  | 'low_balance' 
  | 'negative_balance' 
  | 'trust_credit_used' 
  | 'blocked';

export type NotificationType = 
  | 'passage_success' 
  | 'passage_failed' 
  | 'low_balance' 
  | 'negative_balance' 
  | 'trust_credit_used' 
  | 'blocked' 
  | 'manual_validation';

export type VehicleType = 'car' | 'truck' | 'motorcycle' | 'bus';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  companyName?: string;
  kycStatus?: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface Vehicle {
  id: string;
  licensePlate: string;
  vehicleType: VehicleType;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Account {
  id: string;
  userId: string;
  balance: number;
  trustCreditsRemaining: number;
  minBalanceAlert: number;
  status: AccountStatus;
}

export interface Transaction {
  id: string;
  userId: string;
  amount: number;
  type: 'recharge' | 'passage' | 'refund';
  method: 'card' | 'bank_transfer' | 'mobile_money';
  status: 'completed' | 'pending' | 'failed';
  createdAt: string;
}

export interface Passage {
  id: string;
  userId: string;
  vehicleId: string;
  tollSiteId: string;
  tollSiteName: string;
  amount: number;
  status: PassageStatus;
  licensePlateImage?: string;
  recognizedPlate?: string;
  timestamp: string;
  validationDeadline?: string;
  justification?: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  passageId?: string;
  createdAt: string;
}

export interface Tariff {
  id: string;
  vehicleType: VehicleType;
  amount: number;
  siteId?: string;
  validFrom: string;
  validTo?: string;
}

export interface TollSite {
  id: string;
  name: string;
  location: string;
  lanes: number;
  isActive: boolean;
}

export interface Statistics {
  totalPassages: number;
  totalRevenue: number;
  manualValidationRate: number;
  activeIncidents: number;
  todayPassages: number;
  todayRevenue: number;
}

export interface PaginationParams {
  page: number;
  limit: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: 'user' | 'enterprise';
  companyName?: string;
}
