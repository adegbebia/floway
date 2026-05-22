import { useEffect, useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  IconButton,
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
} from '@mui/material';
import { Add, Edit, Delete } from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '@/hooks/useStore';
import { fetchTariffs, createTariff, updateTariff, deleteTariff } from '@/store/slices/adminSlice';
import { Loading, EmptyState, useSnackbar } from '@/components/common';
const formatCurrency = (amount: number) => `${amount.toFixed(2)} FCFA`;

const vehicleTypes = [
  { value: 'light', label: 'Véhicules légers' },
  { value: 'minibus', label: 'Minibus (9 à 15 places)' },
  { value: 'bus', label: 'Autocars et Bus' },
  { value: 'truck_2', label: 'Poids lourds à 2 essieux' },
  { value: 'truck_3', label: 'Poids lourds à 3 essieux' },
  { value: 'truck_4_5', label: 'Poids lourds à 4 ou 5 essieux' },
  { value: 'truck_6_7', label: 'Poids lourds à 6 ou 7 essieux' },
  { value: 'truck_8_plus', label: 'Poids lourds à 8 essieux et plus' },
];

export const TariffsPage = () => {
  const dispatch = useAppDispatch();
  const { tariffs, isLoading } = useAppSelector((state) => state.admin);
  const { showSnackbar, SnackbarComponent } = useSnackbar();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedTariff, setSelectedTariff] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    vehicleType: 'light',
    amount: '',
    validFrom: '',
  });

  useEffect(() => {
    dispatch(fetchTariffs({ page: page + 1, limit: rowsPerPage }));
  }, [dispatch, page, rowsPerPage]);

  const handleOpenDialog = (tariff?: typeof tariffs[0]) => {
    if (tariff) {
      setSelectedTariff(tariff.id);
      setFormData({
        vehicleType: tariff.vehicleType,
        amount: tariff.amount.toString(),
        validFrom: tariff.validFrom ? tariff.validFrom.split('T')[0] : new Date().toISOString().split('T')[0],
      });
    } else {
      setSelectedTariff(null);
      setFormData({ vehicleType: 'light', amount: '', validFrom: new Date().toISOString().split('T')[0] });
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setSelectedTariff(null);
  };

  const handleSubmit = async () => {
    try {
      const data = {
        vehicleType: formData.vehicleType,
        amount: parseFloat(formData.amount),
        validFrom: formData.validFrom,
      };
      if (selectedTariff) {
        await dispatch(updateTariff({ id: selectedTariff, data })).unwrap();
        showSnackbar('Tarif mis à jour', 'success');
      } else {
        await dispatch(createTariff(data)).unwrap();
        showSnackbar('Tarif créé', 'success');
      }
      handleCloseDialog();
      dispatch(fetchTariffs({ page: page + 1, limit: rowsPerPage }));
    } catch (error) {
      showSnackbar(error instanceof Error ? error.message : 'Erreur', 'error');
    }
  };

  const handleDelete = async () => {
    if (!selectedTariff) return;
    try {
      await dispatch(deleteTariff(selectedTariff)).unwrap();
      showSnackbar('Tarif supprimé', 'success');
      setDeleteDialogOpen(false);
      setSelectedTariff(null);
    } catch (error) {
      showSnackbar(error instanceof Error ? error.message : 'Erreur', 'error');
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">Gestion des tarifs</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => handleOpenDialog()}>
          Nouveau tarif
        </Button>
      </Box>

      <Loading isLoading={isLoading} error={null}>
        {tariffs.length === 0 ? (
          <Card>
            <EmptyState
              title="Aucun tarif"
              description="Créez votre premier tarif"
              action={{ label: 'Ajouter un tarif', onClick: () => handleOpenDialog() }}
            />
          </Card>
        ) : (
          <Card>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Type de véhicule</TableCell>
                    <TableCell>Montant (FCFA)</TableCell>
                    <TableCell>Valide depuis</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {tariffs.map((tariff) => (
                    <TableRow key={tariff.id} hover>
                      <TableCell>
                        {vehicleTypes.find((t) => t.value === tariff.vehicleType)?.label || tariff.vehicleType}
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>{formatCurrency(tariff.amount)}</TableCell>
                      <TableCell>{new Date(tariff.validFrom).toLocaleDateString('fr-FR')}</TableCell>
                      <TableCell align="right">
                        <IconButton size="small" onClick={() => handleOpenDialog(tariff)}>
                          <Edit fontSize="small" />
                        </IconButton>
                        <IconButton size="small" onClick={() => { setSelectedTariff(tariff.id); setDeleteDialogOpen(true); }}>
                          <Delete fontSize="small" color="error" />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              rowsPerPageOptions={[5, 10, 25]}
              component="div"
              count={tariffs.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={(_, newPage) => setPage(newPage)}
              onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
            />
          </Card>
        )}
      </Loading>

      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>{selectedTariff ? 'Modifier le tarif' : 'Nouveau tarif'}</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            select
            label="Type de véhicule"
            value={formData.vehicleType}
            onChange={(e) => setFormData({ ...formData, vehicleType: e.target.value })}
            sx={{ mt: 2, mb: 2 }}
          >
            {vehicleTypes.map((option) => (
              <MenuItem key={option.value} value={option.value}>{option.label}</MenuItem>
            ))}
          </TextField>
          <TextField
            fullWidth
            label="Montant"
            type="number"
            value={formData.amount}
            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            label="Valide depuis"
            type="date"
            value={formData.validFrom}
            onChange={(e) => setFormData({ ...formData, validFrom: e.target.value })}
            InputLabelProps={{ shrink: true }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Annuler</Button>
          <Button onClick={handleSubmit} variant="contained" disabled={!formData.amount || !formData.validFrom}>
            {selectedTariff ? 'Modifier' : 'Créer'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Supprimer le tarif</DialogTitle>
        <DialogContent>
          <Typography>Êtes-vous sûr de vouloir supprimer ce tarif?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Annuler</Button>
          <Button onClick={handleDelete} color="error" variant="contained">Supprimer</Button>
        </DialogActions>
      </Dialog>

      <SnackbarComponent />
    </Box>
  );
};
