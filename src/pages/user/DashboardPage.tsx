import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Avatar,
  Chip,
  alpha,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import { 
  DirectionsCar, 
  AccountBalanceWallet, 
  Receipt, 
  TrendingUp,
  ArrowForward,
  AccessTime,
  Toll,
  Add,
  CreditCard,
  History,
  Support,
  TrendingDown,
} from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '@/hooks/useStore';
import { fetchBalance } from '@/store/slices/accountSlice';
import { fetchPassages } from '@/store/slices/passageSlice';
import { fetchVehicles } from '@/store/slices/vehicleSlice';
import { StatusAlert, AccountStatusBanner } from '@/components/ui/StatusAlert';
import { Loading } from '@/components/common';
import { ROUTES } from '@/config/constants';

const formatCurrency = (amount: number) => `${amount.toFixed(2)} FCFA`;
import { 
  gradientPrimary, 
  gradientSuccess, 
  gradientWarning, 
  gradientSecondary,
  gradientError,
} from '@/config/theme';

const StatCard = ({ 
  title, 
  value, 
  subtitle, 
  icon, 
  gradient, 
  trend,
  onClick 
}: { 
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  gradient: string;
  trend?: { value: number; positive: boolean };
  onClick?: () => void;
}) => (
  <Card 
    onClick={onClick}
    sx={{ 
      height: '100%', 
      cursor: onClick ? 'pointer' : 'default',
      position: 'relative',
      overflow: 'hidden',
      transition: 'all 0.25s ease',
      '&:hover': onClick ? {
        transform: 'translateY(-2px)',
        boxShadow: '0 8px 25px -5px rgba(0,0,0,0.15)',
      } : {},
    }}
  >
    <Box sx={{ 
      position: 'absolute',
      top: 16,
      right: -20,
      width: 120,
      height: 120,
      borderRadius: '50%',
      background: gradient,
      opacity: 0.12,
      filter: 'blur(20px)',
    }} />
    <CardContent sx={{ position: 'relative', p: 3, height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
        <Box sx={{ 
          width: 52, 
          height: 52, 
          borderRadius: 3,
          background: gradient,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: `0 4px 12px ${alpha('#000', 0.15)}`,
        }}>
          <Box sx={{ color: 'white', '& svg': { fontSize: 26 } }}>{icon}</Box>
        </Box>
        {trend && (
          <Chip 
            size="small"
            icon={trend.positive ? <TrendingUp sx={{ fontSize: 14 }} /> : <TrendingDown sx={{ fontSize: 14 }} />}
            label={`${trend.value}%`}
            sx={{ 
              fontWeight: 700,
              fontSize: '0.7rem',
              height: 26,
              bgcolor: trend.positive ? alpha('#10B981', 0.1) : alpha('#EF4444', 0.1),
              color: trend.positive ? '#10B981' : '#EF4444',
              '& .MuiChip-icon': {
                color: 'inherit',
              },
            }} 
          />
        )}
      </Box>
      <Typography variant="h3" sx={{ fontWeight: 700, mb: 0.5, color: '#1E293B', mt: 'auto' }}>
        {value}
      </Typography>
      <Typography variant="body2" sx={{ color: '#64748B', fontWeight: 500 }}>
        {title}
      </Typography>
      {subtitle && (
        <Typography variant="caption" sx={{ color: '#94A3B8', mt: 0.5 }}>
          {subtitle}
        </Typography>
      )}
    </CardContent>
  </Card>
);

const QuickActionButton = ({ 
  icon, 
  label, 
  onClick,
  primary = false,
}: { 
  icon: React.ReactNode; 
  label: string; 
  onClick: () => void;
  primary?: boolean;
}) => (
  <Button
    variant={primary ? 'contained' : 'text'}
    startIcon={icon}
    onClick={onClick}
    fullWidth
    sx={{
      justifyContent: 'flex-start',
      px: 2.5,
      py: 1.5,
      borderRadius: 2,
      bgcolor: primary ? 'white' : 'transparent',
      color: primary ? '#0D9488' : 'white',
      fontWeight: 600,
      '&:hover': {
        bgcolor: primary ? alpha('#fff', 0.9) : alpha('#fff', 0.1),
      },
    }}
  >
    {label}
  </Button>
);

const PassageItem = ({ 
  passage, 
  onClick 
}: { 
  passage: any; 
  onClick: () => void;
}) => {
  const isSuccess = passage.status === 'success';
  return (
    <Box
      onClick={onClick}
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        p: 2,
        borderRadius: 3,
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        border: '1px solid transparent',
        '&:hover': {
          bgcolor: alpha('#0D9488', 0.04),
          borderColor: alpha('#0D9488', 0.1),
        },
      }}
    >
      <Avatar sx={{ 
        width: 44, 
        height: 44, 
        bgcolor: isSuccess ? alpha('#10B981', 0.1) : alpha('#EF4444', 0.1),
        color: isSuccess ? '#10B981' : '#EF4444',
      }}>
        <Toll sx={{ fontSize: 22 }} />
      </Avatar>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 0.3, color: '#1E293B' }}>
          {passage.tollSiteName}
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <AccessTime sx={{ fontSize: 12, color: '#94A3B8' }} />
          <Typography variant="caption" sx={{ color: '#94A3B8' }}>
            {new Date(passage.timestamp).toLocaleDateString('fr-FR', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </Typography>
        </Box>
      </Box>
      <Box sx={{ textAlign: 'right' }}>
        <Typography variant="h6" sx={{ fontWeight: 700, color: isSuccess ? '#10B981' : '#EF4444' }}>
          {formatCurrency(passage.amount)}
        </Typography>
        <Chip 
          size="small"
          label={isSuccess ? 'Payé' : 'Échoué'}
          sx={{ 
            height: 20,
            fontSize: '0.65rem',
            fontWeight: 600,
            bgcolor: isSuccess ? alpha('#10B981', 0.1) : alpha('#EF4444', 0.1),
            color: isSuccess ? '#10B981' : '#EF4444',
          }} 
        />
      </Box>
    </Box>
  );
};

export const DashboardPage = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { account, isLoading: accountLoading } = useAppSelector((state) => state.account);
  const { passages, isLoading: passagesLoading } = useAppSelector((state) => state.passages);
  const { vehicles, isLoading: vehiclesLoading } = useAppSelector((state) => state.vehicles);
  const { user } = useAppSelector((state) => state.auth);
  const [helpDialogOpen, setHelpDialogOpen] = useState(false);

  useEffect(() => {
    dispatch(fetchBalance());
    dispatch(fetchPassages({ page: 1, limit: 10 }));
    dispatch(fetchVehicles());
  }, [dispatch]);

  const recentPassages = passages.slice(0, 6);
  const isLoading = accountLoading || passagesLoading || vehiclesLoading;

  const currentMonthPassages = passages.filter(p => {
    const date = new Date(p.timestamp);
    const now = new Date();
    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  });

  const totalSpentThisMonth = currentMonthPassages
    .filter(p => p.status === 'success')
    .reduce((sum, p) => sum + p.amount, 0);

  const getAccountStatus = () => {
    if (!account) return 'ok';
    if (account.status === 'blocked') return 'blocked';
    if (account.balance < 0 && account.trustCreditsRemaining > 0) return 'negative_balance';
    if (account.balance < 0 && account.trustCreditsRemaining === 0) return 'blocked';
    if (account.balance < 10) return 'low_balance';
    return 'ok';
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Bonjour';
    if (hour < 18) return 'Bon après-midi';
    return 'Bonsoir';
  };

  const getInitials = (firstName?: string, lastName?: string) => {
    if (!firstName) return 'U';
    return firstName.charAt(0).toUpperCase();
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#F8FAFC', pb: 4 }}>
      <Box sx={{ 
        background: 'linear-gradient(135deg, #0D9488 0%, #14B8A6 50%, #0D9488 100%)',
        color: 'white',
        py: 4,
        px: 4,
        mb: 4,
        borderRadius: { xs: 0, md: 3 },
        position: 'relative',
        overflow: 'hidden',
      }}>
        <Box sx={{ 
          position: 'absolute',
          top: -50,
          right: -50,
          width: 300,
          height: 300,
          borderRadius: '50%',
          bgcolor: 'white',
          opacity: 0.05,
        }} />
        <Box sx={{ 
          position: 'absolute',
          bottom: -80,
          left: -80,
          width: 250,
          height: 250,
          borderRadius: '50%',
          bgcolor: 'white',
          opacity: 0.05,
        }} />
        <Box sx={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 3 }}>
          <Avatar sx={{ 
            width: 72, 
            height: 72, 
            bgcolor: 'white',
            color: '#0D9488',
            fontSize: '1.75rem',
            fontWeight: 700,
          }}>
            {getInitials(user?.firstName, user?.lastName)}
          </Avatar>
          <Box>
            <Typography variant="h2" sx={{ fontWeight: 700, mb: 0.5, color: 'white' }}>
              {getGreeting()}, {user?.firstName} !
            </Typography>
            <Typography variant="body1" sx={{ opacity: 0.9, color: 'white' }}>
              Bienvenue sur FLOW WAY, {user?.firstName} !
            </Typography>
          </Box>
        </Box>
      </Box>

      <Box sx={{ maxWidth: 2000, mx: 'auto' }}>
        <AccountStatusBanner
          balance={account?.balance || 0}
          trustCreditsRemaining={account?.trustCreditsRemaining || 0}
          status={getAccountStatus()}
        />

        <Loading isLoading={isLoading} error={null}>
          <Grid container spacing={4} sx={{ mb: 6 }}>
            <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
              <StatCard
                title="Solde disponible"
                value={`${formatCurrency(account?.balance || 0)}`}
                icon={<AccountBalanceWallet />}
                gradient={gradientSuccess}
                subtitle={account?.balance < 0 ? 'Solde négatif' : 'Montant disponible'}
                onClick={() => navigate(ROUTES.WALLET)}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
              <StatCard
                title="Crédits de confiance"
                value={account?.trustCreditsRemaining || 0}
                icon={<CreditCard />}
                gradient={gradientPrimary}
                subtitle={account?.trustCreditsRemaining === 0 ? 'Crédits épuisés' : 'Crédits restants'}
                onClick={() => navigate(ROUTES.WALLET)}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
              <StatCard
                title="Véhicules"
                value={vehicles.length}
                icon={<DirectionsCar />}
                gradient={gradientSecondary}
                subtitle="Véhicules actifs"
                onClick={() => navigate(ROUTES.VEHICLES)}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
              <StatCard
                title="Dépenses ce mois"
                value={`${totalSpentThisMonth.toFixed(2)} FCFA`}
                icon={<Receipt />}
                gradient={account?.balance < 0 ? gradientError : gradientWarning}
                subtitle={`${currentMonthPassages.length} passages`}
                onClick={() => navigate(ROUTES.PASSAGES)}
              />
            </Grid>
          </Grid>

          <Grid container spacing={3}>
            <Grid size={{ xs: 12, lg: 8 }}>
              <Card sx={{ height: '100%' }}>
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                    <Box>
                      <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5, color: '#1E293B' }}>
                        Passages récents
                      </Typography>
                    </Box>
                    <Button 
                      endIcon={<ArrowForward />}
                      onClick={() => navigate(ROUTES.PASSAGES)}
                      sx={{ fontWeight: 600, color: '#0D9488' }}
                    >
                      Voir tout
                    </Button>
                  </Box>
                  
                  {recentPassages.length === 0 ? (
                    <Box sx={{ 
                      py: 8, 
                      textAlign: 'center',
                      bgcolor: alpha('#0D9488', 0.04),
                      borderRadius: 4,
                    }}>
                      <Receipt sx={{ fontSize: 56, color: '#CBD5E1', mb: 2 }} />
                      <Typography variant="h6" sx={{ color: '#64748B', mb: 1, fontWeight: 600 }}>
                        Aucun passage enregistré
                      </Typography>
                      <Typography variant="body2" sx={{ color: '#94A3B8', mb: 3 }}>
                        Vos passages apparaîtront ici automatiquement après votre premier trajet.
                      </Typography>
                      <Button 
                        variant="contained"
                        startIcon={<DirectionsCar />}
                        onClick={() => navigate(ROUTES.VEHICLES)}
                      >
                        Ajouter un véhicule
                      </Button>
                    </Box>
                  ) : (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                      {recentPassages.map((passage) => (
                        <PassageItem 
                          key={passage.id} 
                          passage={passage}
                          onClick={() => navigate(ROUTES.PASSAGES)}
                        />
                      ))}
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>

            <Grid size={{ xs: 12, lg: 4 }}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <Card sx={{ bgcolor: gradientPrimary, color: 'white' }}>
                  <CardContent sx={{ p: 3 }}>
                    <Typography variant="h5" sx={{ fontWeight: 700, mb: 3, color: 'white' }}>
                      Actions rapides
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                      <QuickActionButton 
                        icon={<Add />}
                        label="Ajouter un véhicule"
                        onClick={() => navigate(ROUTES.VEHICLES)}
                        primary
                      />
                      <QuickActionButton 
                        icon={<CreditCard />}
                        label="Recharger mon compte"
                        onClick={() => navigate(ROUTES.WALLET)}
                        primary
                      />
                      <QuickActionButton 
                        icon={<History />}
                        label="Historique complet"
                        onClick={() => navigate(ROUTES.PASSAGES)}
                        primary
                      />
                    </Box>
                  </CardContent>
                </Card>

                <Card sx={{ flex: 1 }}>
                  <CardContent sx={{ p: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                      <Box sx={{ 
                        width: 44, 
                        height: 44, 
                        borderRadius: 2,
                        bgcolor: alpha('#6366F1', 0.1),
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}>
                        <Support sx={{ color: '#6366F1', fontSize: 24 }} />
                      </Box>
                      <Box>
                        <Typography variant="h6" sx={{ fontWeight: 700, color: '#1E293B' }}>
                          Besoin d'aide ?
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#64748B' }}>
                          Nous sommes là pour vous aider
                        </Typography>
                      </Box>
                    </Box>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <Button
                        variant="outlined"
                        fullWidth
                        onClick={() => setHelpDialogOpen(true)}
                        sx={{
                          justifyContent: 'flex-start',
                          px: 2,
                          py: 1.5,
                          borderRadius: 2,
                          borderColor: '#E2E8F0',
                          color: '#64748B',
                          fontWeight: 500,
                          '&:hover': {
                            borderColor: '#0D9488',
                            bgcolor: alpha('#0D9488', 0.04),
                            color: '#0D9488',
                          },
                        }}
                      >
                        Consulter la FAQ
                      </Button>
                      <Button
                        variant="outlined"
                        fullWidth
                        onClick={() => setHelpDialogOpen(true)}
                        sx={{
                          justifyContent: 'flex-start',
                          px: 2,
                          py: 1.5,
                          borderRadius: 2,
                          borderColor: '#E2E8F0',
                          color: '#64748B',
                          fontWeight: 500,
                          '&:hover': {
                            borderColor: '#0D9488',
                            bgcolor: alpha('#0D9488', 0.04),
                            color: '#0D9488',
                          },
                        }}
                      >
                        Contacter le support
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              </Box>
            </Grid>
          </Grid>
        </Loading>
      </Box>

      <Dialog open={helpDialogOpen} onClose={() => setHelpDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Besoin d'aide ?</DialogTitle>
        <DialogContent>
          <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1, mt: 2 }}>Comment recharger mon compte ?</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Allez dans la section "Portefeuille" et cliquez sur "Recharger". Vous pouvez payer par carte ou Mobile Money.
          </Typography>
          
          <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>Comment ajouter un véhicule ?</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Dans l'onglet "Véhicules", cliquez sur "Ajouter" et renseignez la plaque et le modèle de votre véhicule.
          </Typography>

          <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>Contactez-nous</Typography>
          <Typography variant="body2" color="text.secondary">
            Email: support@flowway.com<br />
            Téléphone: +221 33 000 00 00
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setHelpDialogOpen(false)}>Fermer</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
