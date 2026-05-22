import { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  Box,
  TextField,
  Button,
  Typography,
  Link,
  Alert,
  InputAdornment,
  IconButton,
  CircularProgress,
  Tabs,
  Tab,
  Stepper,
  Step,
  StepLabel,
} from '@mui/material';
import { 
  Visibility, 
  VisibilityOff, 
  DirectionsCar, 
  Email, 
  Lock, 
  Person, 
  Business, 
  Toll,
  SupervisedUserCircle,
  AdminPanelSettings
} from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '@/hooks/useStore';
import { register, clearError } from '@/store/slices/authSlice';
import { ROUTES } from '@/config/constants';

const steps = ['Type de compte', 'Informations', 'Confirmation'];

const getDashboardRoute = (role: string) => {
  if (role === 'enterprise') return ROUTES.ENTERPRISE_DASHBOARD;
  if (role === 'manager') return ROUTES.MANAGER_DASHBOARD;
  if (role === 'admin') return ROUTES.ADMIN_DASHBOARD;
  return ROUTES.DASHBOARD;
};

export const RegisterPage = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [tab, setTab] = useState(0);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    companyName: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { isLoading, error } = useAppSelector((state) => state.auth);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleNext = () => {
    if (activeStep === 0) {
      if (!formData.firstName || !formData.lastName) {
        return;
      }
    }
    if (activeStep === 1) {
      if (!formData.email || !formData.password || formData.password !== formData.confirmPassword) {
        return;
      }
    }
    setActiveStep((prev) => prev + 1);
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const role = tab === 0 ? 'user' : 'enterprise';
    const result = await dispatch(register({
      email: formData.email,
      password: formData.password,
      firstName: formData.firstName,
      lastName: formData.lastName,
      role,
      companyName: tab === 1 ? formData.companyName : undefined,
    }));
    if (register.fulfilled.match(result)) {
      navigate(getDashboardRoute(role), { replace: true });
    }
  };


  const handleCloseError = () => {
    dispatch(clearError());
  };

  const passwordError = formData.confirmPassword && formData.password !== formData.confirmPassword;

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex' }}>
      <Box
        sx={{
          flex: 1,
          display: { xs: 'none', md: 'flex' },
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          background: `linear-gradient(rgba(10, 25, 47, 0.7), rgba(10, 25, 47, 0.85)), url('https://upload.wikimedia.org/wikipedia/commons/e/e0/P%C3%A9age_autoroute_Maroc.jpg')`,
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
            mb: 5,
          }}
        >
          Rejoignez des milliers d'utilisateurs et simplifiez vos déplacements sur les routes togolaises.
        </Typography>
        <Box sx={{ display: 'flex', gap: 4 }}>
          {[
            { icon: '🚗', title: 'Véhicules', desc: 'Enregistrez plusieurs véhicules' },
            { icon: '💳', title: 'Paiement', desc: 'Paiement en ligne rapide' },
            { icon: '📊', title: 'Suivi', desc: 'Historique des passages' },
          ].map((item) => (
            <Box
              key={item.title}
              sx={{
                textAlign: 'center',
                p: 2,
                bgcolor: 'rgba(255,255,255,0.1)',
                borderRadius: 2,
                backdropFilter: 'blur(10px)',
                minWidth: 120,
              }}
            >
              <Typography variant="h4" sx={{ mb: 1 }}>{item.icon}</Typography>
              <Typography variant="body2" sx={{ color: '#fff', fontWeight: 600 }}>
                {item.title}
              </Typography>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)' }}>
                {item.desc}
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
          p: { xs: 3, sm: 4 },
          overflowY: 'auto',
        }}
      >
        <Box sx={{ width: '100%', maxWidth: 480, py: 4 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 4, justifyContent: { xs: 'center', md: 'flex-start' } }}>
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
            Créer un compte
          </Typography>
          <Typography variant="body1" sx={{ color: '#64748b', mb: 4 }}>
            Rejoignez-nous en quelques étapes
          </Typography>

          <Stepper activeStep={activeStep} alternativeLabel sx={{ mb: 4 }}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          <Tabs
            value={tab}
            onChange={(_, newValue) => setTab(newValue)}
            variant="fullWidth"
            sx={{
              mb: 3,
              '& .MuiTabs-indicator': {
                background: 'linear-gradient(90deg, #1a237e, #3949ab)',
                height: 3,
                borderRadius: 2,
              },
              '& .MuiTab-root': {
                textTransform: 'none',
                fontWeight: 600,
                fontSize: '0.95rem',
              },
            }}
          >
            <Tab icon={<Person />} label="Particulier" />
            <Tab icon={<Business />} label="Entreprise" />
          </Tabs>

          {error && (
            <Alert severity="error" onClose={handleCloseError} sx={{ mb: 3, borderRadius: 2 }}>
              {error}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit}>
            {activeStep === 0 && (
              <Box>
                <TextField
                  fullWidth
                  label="Prénom"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  required
                  sx={{ mb: 2 }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Person color="action" />
                      </InputAdornment>
                    ),
                  }}
                />
                <TextField
                  fullWidth
                  label="Nom"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  required
                  sx={{ mb: 2 }}
                />
                {tab === 1 && (
                  <TextField
                    fullWidth
                    label="Nom de l'entreprise"
                    name="companyName"
                    value={formData.companyName}
                    onChange={handleChange}
                    required
                    sx={{ mb: 2 }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Business color="action" />
                        </InputAdornment>
                      ),
                    }}
                  />
                )}
              </Box>
            )}

            {activeStep === 1 && (
              <Box>
                <TextField
                  fullWidth
                  label="Adresse email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  sx={{ mb: 2 }}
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
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  sx={{ mb: 2 }}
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
                <TextField
                  fullWidth
                  label="Confirmer le mot de passe"
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  error={passwordError}
                  helperText={passwordError ? 'Les mots de passe ne correspondent pas' : ''}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Lock color="action" />
                      </InputAdornment>
                    ),
                  }}
                />
              </Box>
            )}

            {activeStep === 2 && (
              <Box sx={{ textAlign: 'center', py: 3, bgcolor: '#f8fafc', borderRadius: 3, px: 3 }}>
                <Box
                  sx={{
                    bgcolor: '#e8f5e9',
                    borderRadius: '50%',
                    width: 80,
                    height: 80,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mx: 'auto',
                    mb: 2,
                  }}
                >
                  {tab === 0 ? <Person sx={{ fontSize: 40, color: '#2e7d32' }} /> : <Business sx={{ fontSize: 40, color: '#2e7d32' }} />}
                </Box>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 700 }}>
                  Prêt à créer votre compte
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {tab === 0 ? 'Compte particulier' : 'Compte entreprise'}
                </Typography>
                <Typography variant="body2" color="primary.main" sx={{ fontWeight: 600, mt: 1 }}>
                  {formData.firstName} {formData.lastName}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {formData.email}
                </Typography>
              </Box>
            )}

            <Box sx={{ display: 'flex', gap: 2, mt: 3 }}>
              {activeStep > 0 && (
                <Button
                  variant="outlined"
                  fullWidth
                  onClick={handleBack}
                  sx={{ py: 1.5, borderRadius: 2.5, textTransform: 'none', fontWeight: 600 }}
                >
                  Retour
                </Button>
              )}
              {activeStep < 2 ? (
                <Button
                  variant="contained"
                  fullWidth
                  onClick={handleNext}
                  disabled={
                    activeStep === 0 ? (!formData.firstName || !formData.lastName) :
                    activeStep === 1 ? (!formData.email || !formData.password || !!passwordError) : false
                  }
                  sx={{
                    py: 1.5,
                    fontWeight: 600,
                    borderRadius: 2.5,
                    textTransform: 'none',
                    background: 'linear-gradient(135deg, #1a237e 0%, #3949ab 100%)',
                    boxShadow: '0 4px 15px rgba(26, 35, 126, 0.35)',
                    '&:hover': {
                      background: 'linear-gradient(135deg, #283593 0%, #5c6bc0 100%)',
                      boxShadow: '0 6px 20px rgba(26, 35, 126, 0.45)',
                    },
                  }}
                >
                  Suivant
                </Button>
              ) : (
                <Button
                  type="submit"
                  variant="contained"
                  fullWidth
                  size="large"
                  disabled={isLoading}
                  sx={{
                    py: 1.8,
                    fontWeight: 700,
                    borderRadius: 2.5,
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
                  {isLoading ? <CircularProgress size={24} color="inherit" /> : 'Créer mon compte'}
                </Button>
              )}
            </Box>
          </Box>

          <Box sx={{ textAlign: 'center', mt: 3 }}>
            <Typography variant="body2" color="text.secondary">
              Déjà un compte?{' '}
              <Link
                component={RouterLink}
                to={ROUTES.LOGIN}
                sx={{
                  fontWeight: 600,
                  color: 'primary.main',
                  textDecoration: 'none',
                  '&:hover': { textDecoration: 'underline' },
                }}
              >
                Se connecter
              </Link>
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};
