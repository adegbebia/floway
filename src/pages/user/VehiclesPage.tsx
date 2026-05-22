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
  Alert,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { Add, Edit, Delete, Info } from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '@/hooks/useStore';
import { fetchVehicles, createVehicle, updateVehicle, deleteVehicle } from '@/store/slices/vehicleSlice';
import { useSnackbar, Loading, EmptyState } from '@/components/common';

const MAX_VEHICLES_USER = 10;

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

export const VehiclesPage = () => {
  const dispatch = useAppDispatch();
  const { vehicles, isLoading } = useAppSelector((state) => state.vehicles);
  const { showSnackbar, SnackbarComponent } = useSnackbar();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    licensePlate: '',
    vehicleType: 'light',
  });

  useEffect(() => {
    dispatch(fetchVehicles());
  }, [dispatch]);

  const handleOpenDialog = (vehicle?: typeof vehicles[0]) => {
    if (vehicle) {
      setSelectedVehicle(vehicle.id);
      setFormData({ licensePlate: vehicle.licensePlate, vehicleType: vehicle.vehicleType });
    } else {
      setSelectedVehicle(null);
      setFormData({ licensePlate: '', vehicleType: 'light' });
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setSelectedVehicle(null);
    setFormData({ licensePlate: '', vehicleType: 'light' });
  };

  const handleSubmit = async () => {
    try {
      if (selectedVehicle) {
        await dispatch(updateVehicle({ id: selectedVehicle, data: formData })).unwrap();
        showSnackbar('Véhicule mis à jour', 'success');
      } else {
        await dispatch(createVehicle(formData)).unwrap();
        showSnackbar('Véhicule ajouté', 'success');
      }
      handleCloseDialog();
    } catch (error) {
      showSnackbar(error instanceof Error ? error.message : 'Erreur', 'error');
    }
  };

  const handleDelete = async () => {
    if (!selectedVehicle) return;
    try {
      await dispatch(deleteVehicle(selectedVehicle)).unwrap();
      showSnackbar('Véhicule supprimé', 'success');
      setDeleteDialogOpen(false);
      setSelectedVehicle(null);
    } catch (error) {
      showSnackbar(error instanceof Error ? error.message : 'Erreur', 'error');
    }
  };

  const confirmDelete = (id: string) => {
    setSelectedVehicle(id);
    setDeleteDialogOpen(true);
  };

  const hasReachedLimit = vehicles.length >= MAX_VEHICLES_USER;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 1 }}>
        <Box>
          <Typography variant="h4">Mes véhicules</Typography>
          <Typography variant="body2" color="text.secondary">
            {vehicles.length}/{MAX_VEHICLES_USER} véhicules enregistrés
          </Typography>
        </Box>
        <Button 
          variant="contained" 
          startIcon={<Add />} 
          onClick={() => handleOpenDialog()}
          disabled={hasReachedLimit}
        >
          Ajouter un véhicule
        </Button>
      </Box>

      {hasReachedLimit && (
        <Alert severity="info" sx={{ mb: 3 }} icon={<Info />}>
          Vous avez atteint la limite de {MAX_VEHICLES_USER} véhicules. Pour ajouter plus de véhicules, passez à un compte entreprise.</Alert>
      )}

      <Loading isLoading={isLoading} error={null}>
        {vehicles.length === 0 ? (
          <Card>
            <EmptyState
              title="Aucun véhicule"
              description="Ajoutez votre premier véhicule pour commencer à utiliser FLOW WAY"
              action={{ label: 'Ajouter un véhicule', onClick: () => handleOpenDialog() }}
            />
          </Card>
        ) : (
          <Card>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Plaque d'immatriculation</TableCell>
                    <TableCell>Type de véhicule</TableCell>
                    <TableCell>Date d'ajout</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {vehicles
                    .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                    .map((vehicle) => (
                      <TableRow key={vehicle.id} hover>
                        <TableCell sx={{ fontWeight: 600 }}>{vehicle.licensePlate}</TableCell>
                        <TableCell>
                          {vehicleTypes.find((t) => t.value === vehicle.vehicleType)?.label || vehicle.vehicleType}
                        </TableCell>
                        <TableCell>{new Date(vehicle.createdAt).toLocaleDateString('fr-FR')}</TableCell>
                        <TableCell align="right">
                          <IconButton size="small" onClick={() => handleOpenDialog(vehicle)}>
                            <Edit fontSize="small" />
                          </IconButton>
                          <IconButton size="small" onClick={() => confirmDelete(vehicle.id)}>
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
              count={vehicles.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={(_, newPage) => setPage(newPage)}
              onRowsPerPageChange={(e) => {
                setRowsPerPage(parseInt(e.target.value, 10));
                setPage(0);
              }}
            />
          </Card>
        )}
      </Loading>

      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>{selectedVehicle ? 'Modifier le véhicule' : 'Ajouter un véhicule'}</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Plaque d'immatriculation"
            value={formData.licensePlate}
            onChange={(e) => setFormData({ ...formData, licensePlate: e.target.value.toUpperCase() })}
            required
            sx={{ mt: 2, mb: 2 }}
            placeholder="AB-123-CD"
          />
          <TextField
            fullWidth
            select
            label="Type de véhicule"
            value={formData.vehicleType}
            onChange={(e) => setFormData({ ...formData, vehicleType: e.target.value })}
            required
          >
            {vehicleTypes.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Annuler</Button>
          <Button onClick={handleSubmit} variant="contained" disabled={!formData.licensePlate || hasReachedLimit}>
            {selectedVehicle ? 'Modifier' : 'Ajouter'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Supprimer le véhicule</DialogTitle>
        <DialogContent>
          <Typography>Êtes-vous sûr de vouloir supprimer ce véhicule?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Annuler</Button>
          <Button onClick={handleDelete} color="error" variant="contained">
            Supprimer
          </Button>
        </DialogActions>
      </Dialog>

      <SnackbarComponent />
    </Box>
  );
};
