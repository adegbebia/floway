import { useEffect, useState } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
} from '@mui/material';
import { DirectionsCar, Warning, CheckCircle, Cancel } from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '@/hooks/useStore';
import { fetchRealtimePassages } from '@/store/slices/passageSlice';
import { managerService } from '@/services';
import { StatCard } from '@/components/ui/StatCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Loading } from '@/components/common';
const formatCurrency = (amount: number) => `${amount.toFixed(2)} FCFA`;

export const ManagerDashboardPage = () => {
  const dispatch = useAppDispatch();
  const { realtimePassages } = useAppSelector((state) => state.passages);
  const [stats, setStats] = useState({
    todayPassages: 0,
    pendingValidations: 0,
    manualValidationRate: 0,
    activeIncidents: 0,
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const passages = await managerService.getRealtimeData();
        dispatch(fetchRealtimePassages(undefined));
        
        const pending = passages.filter(p => p.status === 'manual_validation').length;
        const rate = passages.length > 0 
          ? ((passages.filter(p => p.status === 'manual_validation').length / passages.length) * 100).toFixed(1)
          : 0;
        
        setStats({
          todayPassages: passages.length,
          pendingValidations: pending,
          manualValidationRate: parseFloat(rate as string),
          activeIncidents: passages.filter(p => p.status === 'blocked').length,
        });
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, [dispatch]);

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Supervision en temps réel</Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Vue d'ensemble de l'activité des péages
      </Typography>

      <Loading isLoading={isLoading} error={null}>
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <StatCard
              title="Passages aujourd'hui"
              value={stats.todayPassages}
              icon={<DirectionsCar />}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <StatCard
              title="Validations en attente"
              value={stats.pendingValidations}
              icon={<Warning />}
              color={stats.pendingValidations > 0 ? '#F9A825' : '#2E7D32'}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <StatCard
              title="Taux validation manuelle"
              value={`${stats.manualValidationRate}%`}
              icon={<CheckCircle />}
              color={stats.manualValidationRate > 10 ? '#C62828' : '#2E7D32'}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <StatCard
              title="Incidents actifs"
              value={stats.activeIncidents}
              icon={<Cancel />}
              color={stats.activeIncidents > 0 ? '#C62828' : '#2E7D32'}
            />
          </Grid>
        </Grid>

        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>Passages récents</Typography>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Heure</TableCell>
                    <TableCell>Site</TableCell>
                    <TableCell>Plaque reconnue</TableCell>
                    <TableCell>Montant</TableCell>
                    <TableCell>Statut</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {realtimePassages.slice(0, 10).map((passage) => (
                    <TableRow key={passage.id} hover>
                      <TableCell>
                        {new Date(passage.timestamp).toLocaleTimeString('fr-FR')}
                      </TableCell>
                      <TableCell>{passage.tollSiteName}</TableCell>
                      <TableCell sx={{ fontFamily: 'monospace', fontWeight: 600 }}>
                        {passage.recognizedPlate || '-'}
                      </TableCell>
                      <TableCell>{formatCurrency(passage.amount)}</TableCell>
                      <TableCell>
                        <StatusBadge status={passage.status} />
                      </TableCell>
                    </TableRow>
                  ))}
                  {realtimePassages.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} sx={{ textAlign: 'center', py: 4 }}>
                        <Typography color="text.secondary">Aucun passage récent</Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      </Loading>
    </Box>
  );
};
