import { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  AppBar,
  Box,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  Badge,
  Avatar,
  Menu,
  MenuItem,
  Divider,
  useMediaQuery,
  useTheme,
  alpha,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Dashboard,
  DirectionsCar,
  AccountBalanceWallet,
  Receipt,
  Notifications,
  AdminPanelSettings,
  SupervisedUserCircle,
  Logout,
  Person,
  Toll,
  Business,
} from '@mui/icons-material';
import { useAppSelector, useAppDispatch } from '@/hooks/useStore';
import { logout } from '@/store/slices/authSlice';
import { ROLES, ROUTES } from '@/config/constants';
import { gradientPrimary } from '@/config/theme';

const DRAWER_WIDTH = 280;

interface NavItem {
  label: string;
  icon: React.ReactNode;
  path: string;
  roles: readonly string[];
}

const navItems: NavItem[] = [
  { label: 'Tableau de bord', icon: <Dashboard />, path: ROUTES.DASHBOARD, roles: [ROLES.USER] },
  { label: 'Dashboard Entreprise', icon: <Business />, path: ROUTES.ENTERPRISE_DASHBOARD, roles: [ROLES.ENTERPRISE] },
  { label: 'Mes Vehicules', icon: <DirectionsCar />, path: ROUTES.VEHICLES, roles: [ROLES.USER] },
  { label: 'Vehicules Entreprise', icon: <DirectionsCar />, path: ROUTES.ENTERPRISE_VEHICLES, roles: [ROLES.ENTERPRISE] },
  { label: 'Portefeuille', icon: <AccountBalanceWallet />, path: ROUTES.WALLET, roles: [ROLES.USER, ROLES.ENTERPRISE] },
  { label: 'Passages', icon: <Receipt />, path: ROUTES.PASSAGES, roles: [ROLES.USER, ROLES.ENTERPRISE] },
  { label: 'Notifications', icon: <Notifications />, path: ROUTES.NOTIFICATIONS, roles: [ROLES.USER, ROLES.ENTERPRISE] },
  { label: 'Supervision', icon: <Dashboard />, path: ROUTES.MANAGER_DASHBOARD, roles: [ROLES.MANAGER] },
  { label: 'Validations', icon: <SupervisedUserCircle />, path: ROUTES.MANAGER_VALIDATIONS, roles: [ROLES.MANAGER] },
  { label: 'Dashboard', icon: <Dashboard />, path: ROUTES.ADMIN_DASHBOARD, roles: [ROLES.ADMIN] },
  { label: 'Tarifs', icon: <Receipt />, path: ROUTES.ADMIN_TARIFFS, roles: [ROLES.ADMIN] },
  { label: 'Sites', icon: <AdminPanelSettings />, path: ROUTES.ADMIN_SITES, roles: [ROLES.ADMIN] },
  { label: 'Utilisateurs', icon: <SupervisedUserCircle />, path: ROUTES.ADMIN_USERS, roles: [ROLES.ADMIN] },
];

export const MainLayout = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { unreadCount } = useAppSelector((state) => state.notifications);

  const filteredNavItems = navItems.filter((item) =>
    user ? item.roles.includes(user.role) : false
  );

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate(ROUTES.LOGIN);
  };

  const DrawerContent = () => (
    <Box sx={{ 
      height: '100%', 
      display: 'flex', 
      flexDirection: 'column',
      bgcolor: '#0F172A'
    }}>
      <Box sx={{ 
        p: 3, 
        display: 'flex', 
        alignItems: 'center', 
        gap: 2,
        background: gradientPrimary,
      }}>
        <Box sx={{ 
          width: 44, 
          height: 44, 
          borderRadius: 2.5, 
          bgcolor: 'rgba(255,255,255,0.2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <Toll sx={{ color: 'white', fontSize: 26 }} />
        </Box>
<Box>
          <Typography variant="h6" sx={{ color: 'white', fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1.2 }}>
            FLOW WAY
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.65rem' }}>
              FLOW WAY
            </Typography>
            {user?.role === 'enterprise' && (
              <Box sx={{ 
                px: 0.75, 
                py: 0.25, 
                bgcolor: alpha('#fff', 0.15), 
                borderRadius: 1,
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
              }}>
                <Business sx={{ fontSize: 10, color: 'rgba(255,255,255,0.8)' }} />
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.6rem', fontWeight: 600 }}>
                  ENTREPRISE
                </Typography>
              </Box>
            )}
            {user?.role === 'manager' && (
              <Box sx={{ 
                px: 0.75, 
                py: 0.25, 
                bgcolor: alpha('#F59E0B', 0.3), 
                borderRadius: 1,
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
              }}>
                <SupervisedUserCircle sx={{ fontSize: 10, color: 'rgba(255,255,255,0.8)' }} />
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.6rem', fontWeight: 600 }}>
                  GESTIONNAIRE
                </Typography>
              </Box>
            )}
            {user?.role === 'admin' && (
              <Box sx={{ 
                px: 0.75, 
                py: 0.25, 
                bgcolor: alpha('#EF4444', 0.3), 
                borderRadius: 1,
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
              }}>
                <AdminPanelSettings sx={{ fontSize: 10, color: 'rgba(255,255,255,0.8)' }} />
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.6rem', fontWeight: 600 }}>
                  ADMIN
                </Typography>
              </Box>
            )}
          </Box>
        </Box>
      </Box>
      
      <Box sx={{ p: 2, flex: 1, overflow: 'auto' }}>
        <Typography variant="overline" sx={{ 
          color: 'rgba(255,255,255,0.4)', 
          fontSize: '0.65rem', 
          fontWeight: 700,
          letterSpacing: '0.1em',
          px: 1.5,
          display: 'block',
          mb: 1
        }}>
          Navigation
        </Typography>
        <List sx={{ p: 0 }}>
          {filteredNavItems.map((item) => (
            <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                selected={location.pathname === item.path}
                onClick={() => {
                  navigate(item.path);
                  if (isMobile) setMobileOpen(false);
                }}
                sx={{
                  borderRadius: 2,
                  mx: 1,
                  py: 1.25,
                  transition: 'all 0.2s ease',
                  '&.Mui-selected': {
                    bgcolor: alpha('#0D9488', 0.15),
                    '&:hover': {
                      bgcolor: alpha('#0D9488', 0.2),
                    },
                    '& .MuiListItemIcon-root': {
                      color: '#14B8A6',
                    },
                    '& .MuiListItemText-primary': {
                      color: '#14B8A6',
                      fontWeight: 600,
                    },
                  },
                  '&:hover': {
                    bgcolor: alpha('#fff', 0.08),
                  },
                  '& .MuiListItemIcon-root': {
                    color: 'rgba(255,255,255,0.6)',
                    minWidth: 40,
                  },
                  '& .MuiListItemText-primary': {
                    color: 'rgba(255,255,255,0.85)',
                    fontWeight: 500,
                    fontSize: '0.9rem',
                  },
                }}
              >
                <ListItemIcon>{item.icon}</ListItemIcon>
                <ListItemText primary={item.label} />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      </Box>

      <Box sx={{ p: 2, borderTop: '1px solid rgba(255,255,255,0.08)' }}>
        <Box sx={{ 
          p: 2, 
          borderRadius: 3, 
          bgcolor: alpha('#fff', 0.05),
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
        }}>
          <Avatar sx={{ 
            width: 38, 
            height: 38, 
            bgcolor: '#14B8A6',
            fontWeight: 600,
            fontSize: '0.9rem',
          }}>
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </Avatar>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="body2" sx={{ 
              color: 'white', 
              fontWeight: 600,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }}>
              {user?.firstName} {user?.lastName}
            </Typography>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.7rem' }}>
              {user?.email}
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#F8FAFC' }}>
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
          ml: { md: `${DRAWER_WIDTH}px` },
          bgcolor: 'white',
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <IconButton
              color="inherit"
              edge="start"
              onClick={handleDrawerToggle}
              sx={{ 
                display: { md: 'none' },
                color: 'text.primary'
              }}
            >
              <MenuIcon />
            </IconButton>
            <Typography variant="h5" sx={{ 
              color: 'text.primary', 
              fontWeight: 700,
              letterSpacing: '-0.02em'
            }}>
              {filteredNavItems.find((item) => item.path === location.pathname)?.label || 
               user?.role === 'enterprise' ? 'Tableau de bord' : 
               user?.role === 'manager' ? 'Supervision' : 'Tableau de bord'}
            </Typography>
          </Box>
          
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <IconButton 
              onClick={() => navigate(ROUTES.NOTIFICATIONS)}
              sx={{ 
                color: 'text.secondary',
                '&:hover': { bgcolor: alpha('#0D9488', 0.1) }
              }}
            >
              <Badge badgeContent={unreadCount} color="error">
                <Notifications />
              </Badge>
            </IconButton>
            <IconButton onClick={handleMenu} sx={{ ml: 1 }}>
              <Avatar sx={{ 
                bgcolor: '#0D9488', 
                width: 36, 
                height: 36,
                fontWeight: 600,
                fontSize: '0.85rem'
              }}>
                {user?.firstName?.[0]}{user?.lastName?.[0]}
              </Avatar>
            </IconButton>
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleCloseMenu}
              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              transformOrigin={{ vertical: 'top', horizontal: 'right' }}
              PaperProps={{
                sx: {
                  mt: 1,
                  minWidth: 200,
                  borderRadius: 3,
                  boxShadow: '0 10px 40px -10px rgba(0,0,0,0.15)',
                }
              }}
            >
              <Box sx={{ px: 2, py: 1.5, borderBottom: '1px solid', borderColor: 'divider' }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                  {user?.firstName} {user?.lastName}
                </Typography>
                <Typography variant="caption" color="text.secondary">{user?.email}</Typography>
              </Box>
              <MenuItem onClick={() => { navigate(ROUTES.PROFILE); handleCloseMenu(); }} sx={{ py: 1.5 }}>
                <ListItemIcon><Person fontSize="small" /></ListItemIcon>
                Profil
              </MenuItem>
              <Divider />
              <MenuItem onClick={handleLogout} sx={{ py: 1.5, color: 'error.main' }}>
                <ListItemIcon><Logout fontSize="small" color="error" /></ListItemIcon>
                Déconnexion
              </MenuItem>
            </Menu>
          </Box>
        </Toolbar>
      </AppBar>
      
      <Box
        component="nav"
        sx={{ width: { md: DRAWER_WIDTH }, flexShrink: { md: 0 } }}
      >
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{ 
            display: { xs: 'block', md: 'none' }, 
            '& .MuiDrawer-paper': { 
              width: DRAWER_WIDTH,
              border: 'none'
            } 
          }}
        >
          <DrawerContent />
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{ 
            display: { xs: 'none', md: 'block' }, 
            '& .MuiDrawer-paper': { 
              width: DRAWER_WIDTH,
              border: 'none',
              boxShadow: '4px 0 24px rgba(0,0,0,0.08)'
            } 
          }}
          open
        >
          <DrawerContent />
        </Drawer>
      </Box>
      
      <Box
        component="main"
        sx={{ 
          flexGrow: 1, 
          p: { xs: 2, md: 5, lg: 8 }, 
          width: { md: `calc(100% - ${DRAWER_WIDTH}px)` }, 
          mt: '72px',
          minHeight: 'calc(100vh - 72px)',
          display: 'flex',
          flexDirection: 'column',
          '& > *': { flex: 1 }
        }}
      >
        <Outlet />
      </Box>
    </Box>
  );
};