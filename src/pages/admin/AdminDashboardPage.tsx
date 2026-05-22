import { useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
} from '@mui/material';
import { DirectionsCar, AttachMoney, Warning, TrendingUp } from '@mui/icons-material';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { useAppDispatch, useAppSelector } from '@/hooks/useStore';
import { fetchStatistics } from '@/store/slices/adminSlice';
import { StatCard } from '@/components/ui/StatCard';
import { Loading } from '@/components/common';

const formatCurrency = (amount: number) => `${amount.toFixed(2)} FCFA`;

const passageData = [
  { day: 'Lun', passages: 245 },
  { day: 'Mar', passages: 312 },
  { day: 'Mer', passages: 278 },
  { day: 'Jeu', passages: 389 },
  { day: 'Ven', passages: 456 },
  { day: 'Sam', passages: 523 },
  { day: 'Dim', passages: 412 },
];

const revenueData = [
  { day: 'Lun', revenue: 3675 },
  { day: 'Mar', revenue: 4680 },
  { day: 'Mer', revenue: 4170 },
  { day: 'Jeu', revenue: 5835 },
  { day: 'Ven', revenue: 6840 },
  { day: 'Sam', revenue: 7845 },
  { day: 'Dim', revenue: 6180 },
];

export const AdminDashboardPage = () => {
  const dispatch = useAppDispatch();
  const { statistics, isLoading } = useAppSelector((state) => state.admin);

  useEffect(() => {
    dispatch(fetchStatistics());
  }, [dispatch]);

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Dashboard Administrateur</Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Vue d'ensemble du système FLOW WAY
      </Typography>

      <Loading isLoading={isLoading} error={null}>
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <StatCard
              title="Total passages"
              value={statistics?.totalPassages || 0}
              icon={<DirectionsCar />}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <StatCard
              title="Recettes totales"
              value={`${formatCurrency(statistics?.totalRevenue || 0)}`}
              icon={<AttachMoney />}
              color="#2E7D32"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <StatCard
              title="Taux validation manuelle"
              value={`${statistics?.manualValidationRate?.toFixed(1) || '0'}%`}
              icon={<Warning />}
              color={statistics?.manualValidationRate && statistics.manualValidationRate > 10 ? '#C62828' : '#F9A825'}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <StatCard
              title="Passages aujourd'hui"
              value={statistics?.todayPassages || 0}
              icon={<TrendingUp />}
            />
          </Grid>
        </Grid>

        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>Passages cette semaine</Typography>
                <Box sx={{ height: 280, mt: 2 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={passageData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="day" stroke="#64748B" fontSize={12} />
                      <YAxis stroke="#64748B" fontSize={12} />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#fff', 
                          border: '1px solid #E2E8F0',
                          borderRadius: 8,
                        }}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="passages" 
                        stroke="#0D9488" 
                        strokeWidth={3}
                        dot={{ fill: '#0D9488', strokeWidth: 2 }}
                        activeDot={{ r: 6, fill: '#0D9488' }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>Recettes journalières (€)</Typography>
                <Box sx={{ height: 280, mt: 2 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={revenueData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="day" stroke="#64748B" fontSize={12} />
                      <YAxis stroke="#64748B" fontSize={12} />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#fff', 
                          border: '1px solid #E2E8F0',
                          borderRadius: 8,
                        }}
                        formatter={(value) => [`${value} €`, 'Recettes']}
                      />
                      <Bar dataKey="revenue" fill="#10B981" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Loading>
    </Box>
  );
};
