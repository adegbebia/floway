import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { store } from '@/store';
import { theme } from '@/config/theme';
import { MainLayout, ProtectedRoute } from '@/components/layout';
import { ROUTES, ROLES } from '@/config/constants';
import { LoginPage, RegisterPage } from '@/pages/auth';
import { DashboardPage, VehiclesPage, WalletPage, PassagesPage, NotificationsPage, ProfilePage } from '@/pages/user';
import { ManagerDashboardPage, ValidationsPage } from '@/pages/manager';
import { AdminDashboardPage, TariffsPage, SitesPage, UsersPage } from '@/pages/admin';
import { EnterpriseDashboardPage, EnterpriseVehiclesPage } from '@/pages/enterprise';
import { useAppDispatch, useAppSelector } from '@/hooks/useStore';
import { fetchProfile } from '@/store/slices/authSlice';

function AppContent() {
  const dispatch = useAppDispatch();
  const { isAuthenticated, user } = useAppSelector((state) => state.auth);

  useEffect(() => {
    if (isAuthenticated && !user) {
      dispatch(fetchProfile());
    }
  }, [isAuthenticated, user, dispatch]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path={ROUTES.LOGIN} element={<LoginPage />} />
        <Route path={ROUTES.REGISTER} element={<RegisterPage />} />

        <Route element={<ProtectedRoute allowedRoles={[ROLES.USER]} />}>
          <Route element={<MainLayout />}>
            <Route path={ROUTES.DASHBOARD} element={<DashboardPage />} />
            <Route path={ROUTES.VEHICLES} element={<VehiclesPage />} />
            <Route path={ROUTES.WALLET} element={<WalletPage />} />
            <Route path={ROUTES.TRANSACTIONS} element={<WalletPage />} />
            <Route path={ROUTES.PASSAGES} element={<PassagesPage />} />
            <Route path={ROUTES.NOTIFICATIONS} element={<NotificationsPage />} />
            <Route path={ROUTES.PROFILE} element={<ProfilePage />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute allowedRoles={[ROLES.ENTERPRISE]} />}>
          <Route element={<MainLayout />}>
            <Route path={ROUTES.ENTERPRISE_DASHBOARD} element={<EnterpriseDashboardPage />} />
            <Route path={ROUTES.ENTERPRISE_VEHICLES} element={<EnterpriseVehiclesPage />} />
            <Route path={ROUTES.WALLET} element={<WalletPage />} />
            <Route path={ROUTES.TRANSACTIONS} element={<WalletPage />} />
            <Route path={ROUTES.PASSAGES} element={<PassagesPage />} />
            <Route path={ROUTES.NOTIFICATIONS} element={<NotificationsPage />} />
            <Route path={ROUTES.PROFILE} element={<ProfilePage />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute allowedRoles={[ROLES.MANAGER]} />}>
          <Route element={<MainLayout />}>
            <Route path={ROUTES.MANAGER_DASHBOARD} element={<ManagerDashboardPage />} />
            <Route path={ROUTES.MANAGER_VALIDATIONS} element={<ValidationsPage />} />
            <Route path={ROUTES.NOTIFICATIONS} element={<NotificationsPage />} />
            <Route path={ROUTES.PROFILE} element={<ProfilePage />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]} />}>
          <Route element={<MainLayout />}>
            <Route path={ROUTES.ADMIN_DASHBOARD} element={<AdminDashboardPage />} />
            <Route path={ROUTES.ADMIN_TARIFFS} element={<TariffsPage />} />
            <Route path={ROUTES.ADMIN_SITES} element={<SitesPage />} />
            <Route path={ROUTES.ADMIN_USERS} element={<UsersPage />} />
            <Route path={ROUTES.NOTIFICATIONS} element={<NotificationsPage />} />
            <Route path={ROUTES.PROFILE} element={<ProfilePage />} />
          </Route>
        </Route>

        <Route path="/" element={<Navigate to={ROUTES.LOGIN} replace />} />
        <Route path="*" element={<Navigate to={ROUTES.LOGIN} replace />} />
      </Routes>
    </BrowserRouter>
  );
}

function App() {
  return (
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <AppContent />
      </ThemeProvider>
    </Provider>
  );
}

export default App;