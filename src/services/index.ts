import { mockAuthService, mockVehicleService, mockAccountService, mockPassageService, mockNotificationService, mockAdminService, mockManagerService } from './mockService';

export const api = null as any;
export const handleApiError = (error: unknown) => error instanceof Error ? error.message : 'Erreur';

export const authService = mockAuthService;
export const vehicleService = mockVehicleService;
export const accountService = mockAccountService;
export const passageService = mockPassageService;
export const notificationService = mockNotificationService;
export const adminService = mockAdminService;
export const managerService = mockManagerService;

export { mockAuthService, mockVehicleService, mockAccountService, mockPassageService, mockNotificationService, mockAdminService, mockManagerService };
