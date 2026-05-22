import { useState } from 'react';
import { Link as RouterLink, useNavigate, useLocation } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Link,
  Alert,
  InputAdornment,
  IconButton,
  CircularProgress,
} from '@mui/material';
import { Visibility, VisibilityOff, DirectionsCar, Email, Lock, Toll } from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '@/hooks/useStore';
import { login, clearError } from '@/store/slices/authSlice';
import { ROUTES } from '@/config/constants';

const getDefaultRoute = (role?: string) => {
  if (role === 'enterprise') return ROUTES.ENTERPRISE_DASHBOARD;
  if (role === 'manager') return ROUTES.MANAGER_DASHBOARD;
  if (role === 'admin') return ROUTES.ADMIN_DASHBOARD;
  return ROUTES.DASHBOARD;
};

export const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { isLoading, error } = useAppSelector((state) => state.auth);

  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || ROUTES.DASHBOARD;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await dispatch(login({ email, password }));
    if (login.fulfilled.match(result)) {
      const userRole = result.payload?.user?.role;
      navigate(getDefaultRoute(userRole), { replace: true });
    }
  };

  const handleCloseError = () => {
    dispatch(clearError());
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex' }}>
      <Box
        sx={{
          flex: 1,
          display: { xs: 'none', md: 'flex' },
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          background: `linear-gradient(rgba(10, 25, 47, 0.7), rgba(10, 25, 47, 0.85)), url('https://images.unsplash.com/photo-1548340748-6d2b7d7da280?w=1920&q=80')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          p: 6,
          position: 'relative',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: 'rgba(255,255,255,0.15)',
            backdropFilter: 'blur(10px)',
            borderRadius: '50%',
            width: 120,
            height: 120,
            mb: 4,
            border: '2px solid rgba(255,255,255,0.2)',
          }}
        >
          <Toll sx={{ fontSize: 60, color: '#fff' }} />
        </Box>
        <Typography
          variant="h2"
          sx={{
            fontWeight: 800,
            color: 'white',
            textAlign: 'center',
            letterSpacing: '-1px',
            mb: 2,
          }}
        >
          FLOW WAY
        </Typography>
        <Typography
          variant="h6"
          sx={{
            color: 'rgba(255,255,255,0.85)',
            textAlign: 'center',
            maxWidth: 400,
            fontWeight: 400,
            lineHeight: 1.6,
          }}
        >
          Gérez vos passages aux péages en toute simplicité. Paiement rapide, suivi en temps réel.
        </Typography>
        <Box sx={{ mt: 6, display: 'flex', gap: 3 }}>
          {[
            { value: '500+', label: 'Utilisateurs' },
            { value: '24/7', label: 'Disponible' },
            { value: '100%', label: 'Sécurisé' },
          ].map((item) => (
            <Box key={item.label} sx={{ textAlign: 'center' }}>
              <Typography variant="h5" sx={{ color: '#fff', fontWeight: 700 }}>
                {item.value}
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)' }}>
                {item.label}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>

      <Box
        sx={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#f8fafc',
          p: { xs: 3, sm: 6 },
        }}
      >
        <Box sx={{ width: '100%', maxWidth: 420 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 5, justifyContent: { xs: 'center', md: 'flex-start' } }}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: '#1a237e',
                borderRadius: 2,
                width: 48,
                height: 48,
              }}
            >
              <DirectionsCar sx={{ fontSize: 28, color: '#fff' }} />
            </Box>
            <Typography variant="h5" sx={{ fontWeight: 800, color: '#1a237e', letterSpacing: '-0.5px' }}>
              FLOW WAY
            </Typography>
          </Box>

          <Typography variant="h4" sx={{ fontWeight: 700, color: '#1e293b', mb: 1 }}>
            Bon retour
          </Typography>
          <Typography variant="body1" sx={{ color: '#64748b', mb: 4 }}>
            Connectez-vous pour accéder à votre compte
          </Typography>

          {error && (
            <Alert severity="error" onClose={handleCloseError} sx={{ mb: 3, borderRadius: 2 }}>
              {error}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit}>
            <TextField
              fullWidth
              label="Adresse email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              sx={{ mb: 2.5 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Email color="action" />
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              fullWidth
              label="Mot de passe"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              sx={{ mb: 3 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Lock color="action" />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            <Button
              type="submit"
              variant="contained"
              fullWidth
              size="large"
              disabled={isLoading}
              sx={{
                mb: 2,
                py: 1.8,
                borderRadius: 2.5,
                fontWeight: 700,
                fontSize: '1.05rem',
                textTransform: 'none',
                background: 'linear-gradient(135deg, #1a237e 0%, #283593 50%, #3949ab 100%)',
                boxShadow: '0 8px 25px rgba(26, 35, 126, 0.45)',
                transition: 'all 0.3s ease',
                '&:hover': {
                  background: 'linear-gradient(135deg, #283593 0%, #3949ab 50%, #5c6bc0 100%)',
                  boxShadow: '0 12px 35px rgba(26, 35, 126, 0.55)',
                  transform: 'translateY(-2px)',
                },
              }}
            >
              {isLoading ? <CircularProgress size={24} color="inherit" /> : 'Se connecter'}
            </Button>
          </Box>

          <Box sx={{ textAlign: 'center', mt: 3 }}>
            <Typography variant="body2" color="text.secondary">
              Pas encore de compte?{' '}
              <Link
                component={RouterLink}
                to={ROUTES.REGISTER}
                sx={{
                  fontWeight: 600,
                  color: 'primary.main',
                  textDecoration: 'none',
                  '&:hover': { textDecoration: 'underline' },
                }}
              >
                Créer un compte
              </Link>
            </Typography>
          </Box>

          <Box sx={{ mt: 4, p: 2.5, bgcolor: '#f1f5f9', borderRadius: 2 }}>
            <Typography variant="caption" color="text.secondary" display="block" gutterBottom sx={{ fontWeight: 600 }}>
              Comptes de test:
            </Typography>
            <Typography variant="caption" component="div" sx={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>
              <Box component="span" sx={{ color: 'primary.main', fontWeight: 600 }}>traore@example.com</Box>
              <Box component="span" sx={{ color: '#94a3b8' }}> / password123 </Box>
              <Box component="span" sx={{ color: '#64748B', fontSize: '0.7rem' }}>(Particulier)</Box>
            </Typography>
            <Typography variant="caption" component="div" sx={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>
              <Box component="span" sx={{ color: 'info.main', fontWeight: 600 }}>youssif@example.com</Box>
              <Box component="span" sx={{ color: '#94a3b8' }}> / password123 </Box>
              <Box component="span" sx={{ color: '#64748B', fontSize: '0.7rem' }}>(Entreprise)</Box>
            </Typography>
            <Typography variant="caption" component="div" sx={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>
              <Box component="span" sx={{ color: 'warning.main', fontWeight: 600 }}>socrate@example.com</Box>
              <Box component="span" sx={{ color: '#94a3b8' }}> / password123 </Box>
              <Box component="span" sx={{ color: '#64748B', fontSize: '0.7rem' }}>(Gestionnaire)</Box>
            </Typography>
            <Typography variant="caption" component="div" sx={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>
              <Box component="span" sx={{ color: 'error.main', fontWeight: 600 }}>admin@example.com</Box>
              <Box component="span" sx={{ color: '#94a3b8' }}> / password123 </Box>
              <Box component="span" sx={{ color: '#64748B', fontSize: '0.7rem' }}>(Admin)</Box>
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};
