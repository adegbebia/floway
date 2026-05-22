import { useEffect, useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  InputAdornment,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import { AccountBalanceWallet, Add, TrendingUp, TrendingDown } from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '@/hooks/useStore';
import { fetchBalance, recharge, fetchTransactions, setMinBalanceAlert } from '@/store/slices/accountSlice';
import { StatCard } from '@/components/ui/StatCard';
import { StatusAlert } from '@/components/ui/StatusAlert';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Loading, EmptyState, useSnackbar } from '@/components/common';

const paymentMethods = [
  { value: 'card', label: 'Carte bancaire' },
  { value: 'bank_transfer', label: 'Virement bancaire' },
  { value: 'mobile_money', label: 'Mobile Money' },
];

const formatCurrency = (amount: number) => `${amount.toFixed(2)} FCFA`;

export const WalletPage = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const dispatch = useAppDispatch();
  const { account, transactions, transactionsTotal, isLoading } = useAppSelector((state) => state.account);
  const { showSnackbar, SnackbarComponent } = useSnackbar();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [rechargeDialogOpen, setRechargeDialogOpen] = useState(false);
  const [alertDialogOpen, setAlertDialogOpen] = useState(false);
  const [rechargeData, setRechargeData] = useState({ amount: '', method: 'card' });
  const [alertAmount, setAlertAmount] = useState('');

  useEffect(() => {
    dispatch(fetchBalance());
    dispatch(fetchTransactions({ page: 1, limit: 100 }));
  }, [dispatch]);

  const handleRecharge = async () => {
    try {
      const amount = parseFloat(rechargeData.amount);
      if (isNaN(amount) || amount <= 0) {
        showSnackbar('Montant invalide', 'error');
        return;
      }
      await dispatch(recharge({ amount, method: rechargeData.method })).unwrap();
      dispatch(fetchBalance());
      showSnackbar('Compte recharge avec succes', 'success');
      setRechargeDialogOpen(false);
      setRechargeData({ amount: '', method: 'card' });
    } catch (error) {
      showSnackbar(error instanceof Error ? error.message : 'Erreur', 'error');
    }
  };

  const handleSetAlert = async () => {
    try {
      const amount = parseFloat(alertAmount);
      if (isNaN(amount) || amount < 0) {
        showSnackbar('Montant invalide', 'error');
        return;
      }
      await dispatch(setMinBalanceAlert(amount)).unwrap();
      showSnackbar('Seuil d\'alerte configure', 'success');
      setAlertDialogOpen(false);
      setAlertAmount('');
    } catch (error) {
      showSnackbar(error instanceof Error ? error.message : 'Erreur', 'error');
    }
  };

  const getStatusAlert = () => {
    if (!account) return null;
    if (account.status === 'blocked') {
      return <StatusAlert status="error" title="Compte bloque">Veuillez recharger votre compte.</StatusAlert>;
    }
    if (account.balance < 0) {
      return <StatusAlert status="error" title="Solde negatif">Credit de confiance utilise. Recharge requise.</StatusAlert>;
    }
    if (account.status === 'low_balance') {
      return <StatusAlert status="warning" title="Solde faible">Votre solde est bas. Pensez a recharger.</StatusAlert>;
    }
    return null;
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom sx={{ fontSize: isMobile ? '1.5rem' : '2rem' }}>Portefeuille</Typography>

      {getStatusAlert()}

      <Box sx={{ 
        display: 'grid', 
        gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, 
        gap: 3, 
        mb: 4 
      }}>
        <Card sx={{ height: '100%', bgcolor: account?.balance && account.balance < 0 ? 'error.light' : 'success.light' }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
              <AccountBalanceWallet sx={{ fontSize: isMobile ? 36 : 48, color: 'white' }} />
              <Box>
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)', fontSize: isMobile ? '0.75rem' : '0.875rem' }}>
                  Solde actuel
                </Typography>
                <Typography variant={isMobile ? 'h5' : 'h4'} sx={{ fontWeight: 700, color: 'white' }}>
                  {formatCurrency(account?.balance || 0)}
                </Typography>
              </Box>
            </Box>
          </CardContent>
        </Card>

        <StatCard
          title="Credits de confiance"
          value={account?.trustCreditsRemaining || 0}
          icon={<TrendingUp />}
          color={account?.trustCreditsRemaining === 0 ? '#C62828' : '#F9A825'}
        />

        <Card sx={{ height: '100%' }}>
          <CardContent>
            <Typography variant="body2" color="text.secondary" gutterBottom sx={{ fontSize: isMobile ? '0.75rem' : '0.875rem' }}>
              Seuil d'alerte
            </Typography>
            <Typography variant={isMobile ? 'h6' : 'h5'} sx={{ mb: 2 }}>
              {formatCurrency(account?.minBalanceAlert || 0)}
            </Typography>
            <Button size="small" onClick={() => {
              setAlertAmount(account?.minBalanceAlert?.toString() || '');
              setAlertDialogOpen(true);
            }}>
              Modifier
            </Button>
          </CardContent>
        </Card>
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 1 }}>
        <Typography variant="h5" sx={{ fontSize: isMobile ? '1.1rem' : '1.5rem' }}>Historique des transactions</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => setRechargeDialogOpen(true)}>
          Recharger
        </Button>
      </Box>

      <Loading isLoading={isLoading} error={null}>
        {transactions.length === 0 ? (
          <Card>
            <EmptyState
              title="Aucune transaction"
              description="Vos transactions apparaitront ici"
            />
          </Card>
        ) : (
          <Card>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Date</TableCell>
                    <TableCell>Type</TableCell>
                    <TableCell>Methode</TableCell>
                    <TableCell>Montant</TableCell>
                    <TableCell>Statut</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {transactions
                    .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                    .map((transaction) => (
                      <TableRow key={transaction.id} hover>
                        <TableCell sx={{ fontSize: isMobile ? '0.75rem' : '0.875rem' }}>{new Date(transaction.createdAt).toLocaleDateString('fr-FR')}</TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            {transaction.type === 'recharge' ? (
                              <TrendingUp color="success" sx={{ fontSize: isMobile ? 16 : 20 }} />
                            ) : (
                              <TrendingDown color="error" sx={{ fontSize: isMobile ? 16 : 20 }} />
                            )}
                            <Typography sx={{ fontSize: isMobile ? '0.75rem' : '0.875rem' }}>
                              {transaction.type === 'recharge' ? 'Recharge' : 
                               transaction.type === 'refund' ? 'Remboursement' : 'Passage'}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell sx={{ fontSize: isMobile ? '0.75rem' : '0.875rem' }}>
                          {paymentMethods.find(m => m.value === transaction.method)?.label || transaction.method}
                        </TableCell>
                        <TableCell sx={{ fontWeight: 600, fontSize: isMobile ? '0.75rem' : '0.875rem' }}>
                          {transaction.type === 'recharge' || transaction.type === 'refund' ? '+' : '-'}
                          {formatCurrency(transaction.amount)}
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={transaction.status} />
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              rowsPerPageOptions={[5, 10, 25]}
              component="div"
              count={transactionsTotal}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={(_, newPage) => setPage(newPage)}
              onRowsPerPageChange={(e) => {
                setRowsPerPage(parseInt(e.target.value, 10));
                setPage(0);
              }}
              labelRowsPerPage={isMobile ? '' : 'Lignes par page'}
              labelDisplayedRows={({ from, to, count }) => `${from}-${to} sur ${count}`}
            />
          </Card>
        )}
      </Loading>

      <Dialog open={rechargeDialogOpen} onClose={() => setRechargeDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Recharger mon compte</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Montant"
            type="number"
            value={rechargeData.amount}
            onChange={(e) => setRechargeData({ ...rechargeData, amount: e.target.value })}
            required
            sx={{ mt: 2, mb: 2 }}
            InputProps={{
              startAdornment: <InputAdornment position="start">FCFA</InputAdornment>,
            }}
          />
          <TextField
            fullWidth
            select
            label="Methode de paiement"
            value={rechargeData.method}
            onChange={(e) => setRechargeData({ ...rechargeData, method: e.target.value })}
            required
          >
            {paymentMethods.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRechargeDialogOpen(false)}>Annuler</Button>
          <Button onClick={handleRecharge} variant="contained" disabled={!rechargeData.amount}>
            Recharger
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={alertDialogOpen} onClose={() => setAlertDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Configurer le seuil d'alerte</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Vous recevrez une notification quand votre solde sera inferieur a ce montant.
          </Typography>
          <TextField
            fullWidth
            label="Seuil minimum"
            type="number"
            value={alertAmount}
            onChange={(e) => setAlertAmount(e.target.value)}
            InputProps={{
              startAdornment: <InputAdornment position="start">FCFA</InputAdornment>,
            }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAlertDialogOpen(false)}>Annuler</Button>
          <Button onClick={handleSetAlert} variant="contained">
            Enregistrer
          </Button>
        </DialogActions>
      </Dialog>

      <SnackbarComponent />
    </Box>
  );
};