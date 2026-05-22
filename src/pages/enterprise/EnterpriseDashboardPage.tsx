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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  alpha,
  Tabs,
  Tab,
} from '@mui/material';
import { 
  DirectionsCar, 
  AccountBalanceWallet, 
  Receipt,
  TrendingUp,
  TrendingDown,
  Business,
  Assessment,
  LocationOn,
  BarChart,
  Download,
  FilterList,
} from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '@/hooks/useStore';
import { fetchBalance } from '@/store/slices/accountSlice';
import { fetchPassages } from '@/store/slices/passageSlice';
import { fetchVehicles } from '@/store/slices/vehicleSlice';
import { StatCard } from '@/components/ui/StatCard';
import { Loading } from '@/components/common';
import { ROUTES } from '@/config/constants';
import { 
  gradientPrimary, 
  gradientSuccess, 
  gradientWarning,
  gradientSecondary,
} from '@/config/theme';

const formatCurrency = (amount: number) => `${amount.toFixed(2)} FCFA`;

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel = (props: TabPanelProps) => {
  const { children, value, index, ...other } = props;
  return (
    <Box role="tabpanel" hidden={value !== index} {...other}>
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </Box>
  );
};

export const EnterpriseDashboardPage = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { account, isLoading: accountLoading } = useAppSelector((state) => state.account);
  const { passages, isLoading: passagesLoading } = useAppSelector((state) => state.passages);
  const { vehicles, isLoading: vehiclesLoading } = useAppSelector((state) => state.vehicles);
  const { user } = useAppSelector((state) => state.auth);
  const [tabValue, setTabValue] = useState(0);

  useEffect(() => {
    dispatch(fetchBalance());
    dispatch(fetchPassages({ page: 1, limit: 100 }));
    dispatch(fetchVehicles());
  }, [dispatch]);

  const isLoading = accountLoading || passagesLoading || vehiclesLoading;

  const currentMonthPassages = passages.filter(p => {
    const date = new Date(p.timestamp);
    const now = new Date();
    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  });

  const totalSpentThisMonth = currentMonthPassages
    .filter(p => p.status === 'success')
    .reduce((sum, p) => sum + p.amount, 0);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Bonjour';
    if (hour < 18) return 'Bon apres-midi';
    return 'Bonsoir';
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#F8FAFC', pb: 4 }}>
      <Box sx={{ 
        background: 'linear-gradient(135deg, #1E40AF 0%, #3B82F6 50%, #1E40AF 100%)',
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
            color: '#1E40AF',
            fontSize: '1.75rem',
            fontWeight: 700,
          }}>
            <Business sx={{ fontSize: 36 }} />
          </Avatar>
          <Box>
            <Typography variant="h2" sx={{ fontWeight: 700, mb: 0.5, color: 'white' }}>
              {getGreeting()}, {user?.firstName}!
            </Typography>
            <Typography variant="body1" sx={{ opacity: 0.9, color: 'white' }}>
              {user?.companyName || 'Votre entreprise'} - Tableau de bord consolide FLOW WAY
            </Typography>
          </Box>
        </Box>
      </Box>

      <Box sx={{ px: { xs: 2, md: 4 } }}>
        <Loading isLoading={isLoading} error={null}>
          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
              <StatCard
                title="Solde total"
                value={formatCurrency(account?.balance || 0)}
                icon={<AccountBalanceWallet />}
                gradient={gradientSuccess}
                subtitle="Solde disponible"
                onClick={() => navigate(ROUTES.WALLET)}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
              <StatCard
                title="Vehicules actifs"
                value={vehicles.length}
                icon={<DirectionsCar />}
                gradient={gradientPrimary}
                subtitle="Flotte enregistree"
                onClick={() => navigate(ROUTES.ENTERPRISE_VEHICLES)}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
              <StatCard
                title="Passages ce mois"
                value={currentMonthPassages.length}
                icon={<Receipt />}
                gradient={gradientSecondary}
                subtitle={`${currentMonthPassages.filter(p => p.status === 'success').length} reussis`}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
              <StatCard
                title="Cout total mensuel"
                value={formatCurrency(totalSpentThisMonth)}
                icon={<BarChart />}
                gradient={gradientWarning}
                subtitle="Depenses consolidees"
                trend={{ value: 8.5, positive: false }}
              />
            </Grid>
          </Grid>

          <Card>
            <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 3, pt: 2 }}>
              <Tabs 
                value={tabValue} 
                onChange={(_, newValue) => setTabValue(newValue)}
                sx={{
                  '& .MuiTab-root': {
                    fontWeight: 600,
                    textTransform: 'none',
                  },
                }}
              >
                <Tab icon={<Assessment sx={{ fontSize: 18 }} />} iconPosition="start" label="Rapports par site" />
                <Tab icon={<DirectionsCar sx={{ fontSize: 18 }} />} iconPosition="start" label="Statistiques flotte" />
                <Tab icon={<BarChart sx={{ fontSize: 18 }} />} iconPosition="start" label="Analyse mensuelle" />
              </Tabs>
            </Box>

            <TabPanel value={tabValue} index={0}>
              <Box sx={{ px: 3, pb: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6">Rapports par site de peage</Typography>
                  <Button size="small" startIcon={<Download />} variant="outlined">
                    Exporter CSV
                  </Button>
                </Box>
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Site</TableCell>
                        <TableCell align="center">Passages</TableCell>
                        <TableCell align="right">Revenu (FCFA)</TableCell>
                        <TableCell align="right">% du total</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      <TableRow hover>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <LocationOn sx={{ fontSize: 18, color: '#0D9488' }} />
                            <Typography variant="body2" sx={{ fontWeight: 500 }}>Peage Lome-Centre</Typography>
                          </Box>
                        </TableCell>
                        <TableCell align="center">245</TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" sx={{ fontWeight: 600, color: '#10B981' }}>
                            {formatCurrency(122500)}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Chip size="small" label="38%" sx={{ fontSize: '0.7rem', bgcolor: alpha('#10B981', 0.1), color: '#10B981' }} />
                        </TableCell>
                      </TableRow>
                      <TableRow hover>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <LocationOn sx={{ fontSize: 18, color: '#0D9488' }} />
                            <Typography variant="body2" sx={{ fontWeight: 500 }}>Peage Kara</Typography>
                          </Box>
                        </TableCell>
                        <TableCell align="center">189</TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" sx={{ fontWeight: 600, color: '#10B981' }}>
                            {formatCurrency(94500)}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Chip size="small" label="29%" sx={{ fontSize: '0.7rem', bgcolor: alpha('#10B981', 0.1), color: '#10B981' }} />
                        </TableCell>
                      </TableRow>
                      <TableRow hover>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <LocationOn sx={{ fontSize: 18, color: '#0D9488' }} />
                            <Typography variant="body2" sx={{ fontWeight: 500 }}>Peage Sokode</Typography>
                          </Box>
                        </TableCell>
                        <TableCell align="center">156</TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" sx={{ fontWeight: 600, color: '#10B981' }}>
                            {formatCurrency(78000)}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Chip size="small" label="24%" sx={{ fontSize: '0.7rem', bgcolor: alpha('#10B981', 0.1), color: '#10B981' }} />
                        </TableCell>
                      </TableRow>
                      <TableRow hover>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <LocationOn sx={{ fontSize: 18, color: '#0D9488' }} />
                            <Typography variant="body2" sx={{ fontWeight: 500 }}>Peage Atakpame</Typography>
                          </Box>
                        </TableCell>
                        <TableCell align="center">98</TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" sx={{ fontWeight: 600, color: '#10B981' }}>
                            {formatCurrency(49000)}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Chip size="small" label="9%" sx={{ fontSize: '0.7rem', bgcolor: alpha('#10B981', 0.1), color: '#10B981' }} />
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>
            </TabPanel>

            <TabPanel value={tabValue} index={1}>
              <Box sx={{ px: 3, pb: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6">Statistiques par vehicule</Typography>
                  <Button size="small" startIcon={<FilterList />} variant="outlined">
                    Filtrer
                  </Button>
                </Box>
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Plaque</TableCell>
                        <TableCell align="center">Passages</TableCell>
                        <TableCell align="right">Cout (FCFA)</TableCell>
                        <TableCell align="right">Activite</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      <TableRow hover>
                        <TableCell sx={{ fontFamily: 'monospace', fontWeight: 600 }}>TG-1234-1</TableCell>
                        <TableCell align="center">45</TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>{formatCurrency(22500)}</Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Box sx={{ width: 60, height: 6, borderRadius: 3, bgcolor: alpha('#0D9488', 0.2), overflow: 'hidden' }}>
                            <Box sx={{ width: '90%', height: '100%', bgcolor: '#0D9488', borderRadius: 3 }} />
                          </Box>
                        </TableCell>
                      </TableRow>
                      <TableRow hover>
                        <TableCell sx={{ fontFamily: 'monospace', fontWeight: 600 }}>TG-5678-2</TableCell>
                        <TableCell align="center">38</TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>{formatCurrency(19000)}</Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Box sx={{ width: 60, height: 6, borderRadius: 3, bgcolor: alpha('#0D9488', 0.2), overflow: 'hidden' }}>
                            <Box sx={{ width: '76%', height: '100%', bgcolor: '#0D9488', borderRadius: 3 }} />
                          </Box>
                        </TableCell>
                      </TableRow>
                      <TableRow hover>
                        <TableCell sx={{ fontFamily: 'monospace', fontWeight: 600 }}>TG-9012-3</TableCell>
                        <TableCell align="center">32</TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>{formatCurrency(16000)}</Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Box sx={{ width: 60, height: 6, borderRadius: 3, bgcolor: alpha('#0D9488', 0.2), overflow: 'hidden' }}>
                            <Box sx={{ width: '64%', height: '100%', bgcolor: '#0D9488', borderRadius: 3 }} />
                          </Box>
                        </TableCell>
                      </TableRow>
                      <TableRow hover>
                        <TableCell sx={{ fontFamily: 'monospace', fontWeight: 600 }}>TG-3456-4</TableCell>
                        <TableCell align="center">28</TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>{formatCurrency(14000)}</Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Box sx={{ width: 60, height: 6, borderRadius: 3, bgcolor: alpha('#0D9488', 0.2), overflow: 'hidden' }}>
                            <Box sx={{ width: '56%', height: '100%', bgcolor: '#0D9488', borderRadius: 3 }} />
                          </Box>
                        </TableCell>
                      </TableRow>
                      <TableRow hover>
                        <TableCell sx={{ fontFamily: 'monospace', fontWeight: 600 }}>TG-7890-5</TableCell>
                        <TableCell align="center">22</TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>{formatCurrency(11000)}</Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Box sx={{ width: 60, height: 6, borderRadius: 3, bgcolor: alpha('#0D9488', 0.2), overflow: 'hidden' }}>
                            <Box sx={{ width: '44%', height: '100%', bgcolor: '#0D9488', borderRadius: 3 }} />
                          </Box>
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>
            </TabPanel>

            <TabPanel value={tabValue} index={2}>
              <Box sx={{ px: 3, pb: 3 }}>
                <Grid container spacing={3}>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Card variant="outlined">
                      <CardContent>
                        <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                          Evolution des depenses
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
                          <Typography variant="h4" sx={{ fontWeight: 700 }}>
                            {formatCurrency(totalSpentThisMonth)}
                          </Typography>
                          <Chip 
                            size="small" 
                            icon={<TrendingDown sx={{ fontSize: 14 }} />}
                            label="8.5%"
                            sx={{ 
                              bgcolor: alpha('#EF4444', 0.1),
                              color: '#EF4444',
                              '& .MuiChip-icon': { color: 'inherit' },
                            }}
                          />
                        </Box>
                        <Typography variant="caption" color="text.secondary">
                          Par rapport au mois dernier
                        </Typography>
                        <Box sx={{ mt: 2, display: 'flex', gap: 1 }}>
                          <Box sx={{ flex: 1, p: 2, bgcolor: alpha('#0D9488', 0.05), borderRadius: 2 }}>
                            <Typography variant="caption" color="text.secondary">Moy. quotidienne</Typography>
                            <Typography variant="h6" sx={{ fontWeight: 600 }}>
                              {formatCurrency(totalSpentThisMonth / 30)}
                            </Typography>
                          </Box>
                          <Box sx={{ flex: 1, p: 2, bgcolor: alpha('#0D9488', 0.05), borderRadius: 2 }}>
                            <Typography variant="caption" color="text.secondary">Cout moyen/passage</Typography>
                            <Typography variant="h6" sx={{ fontWeight: 600 }}>
                              {currentMonthPassages.length > 0 
                                ? formatCurrency(totalSpentThisMonth / currentMonthPassages.length)
                                : formatCurrency(0)}
                            </Typography>
                          </Box>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Card variant="outlined">
                      <CardContent>
                        <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                          Previsions mensuelles
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
                          <Typography variant="h4" sx={{ fontWeight: 700 }}>
                            {formatCurrency(totalSpentThisMonth * 1.1)}
                          </Typography>
                          <Chip 
                            size="small"
                            label="+10%"
                            sx={{ 
                              bgcolor: alpha('#F59E0B', 0.1),
                              color: '#F59E0B',
                            }}
                          />
                        </Box>
                        <Typography variant="caption" color="text.secondary">
                          Estimation fin de mois
                        </Typography>
                        <Box sx={{ mt: 2 }}>
                          <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                            Repartition par categorie
                          </Typography>
                          {[
                            { label: 'Camions', value: 45, color: '#1E40AF' },
                            { label: 'Voitures', value: 35, color: '#0D9488' },
                            { label: 'Bus', value: 12, color: '#F59E0B' },
                            { label: 'Motos', value: 8, color: '#6366F1' },
                          ].map((cat) => (
                            <Box key={cat.label} sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                              <Box sx={{ 
                                width: cat.value, 
                                height: 8, 
                                bgcolor: cat.color,
                                borderRadius: 1,
                                transition: 'width 0.3s ease',
                              }} />
                              <Typography variant="caption" sx={{ minWidth: 60 }}>
                                {cat.label}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {cat.value}%
                              </Typography>
                            </Box>
                          ))}
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                </Grid>
              </Box>
            </TabPanel>
          </Card>
        </Loading>
      </Box>
    </Box>
  );
};