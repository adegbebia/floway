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
  TableSortLabel,
  InputAdornment,
  Chip,
  Tooltip,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import { Add, Edit, Delete, Search, Business, FilterList, FileDownload } from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '@/hooks/useStore';
import { fetchVehicles, createVehicle, updateVehicle, deleteVehicle } from '@/store/slices/vehicleSlice';
import { useSnackbar, Loading, EmptyState } from '@/components/common';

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

const sites = [
  { value: 'all', label: 'Tous les sites' },
  { value: 'site-1', label: 'Peage Lome-Centre' },
  { value: 'site-2', label: 'Peage Kara' },
  { value: 'site-3', label: 'Peage Sokode' },
];

interface Column {
  id: string;
  label: string;
  sortable: boolean;
  width?: string;
}

const columns: Column[] = [
  { id: 'licensePlate', label: 'Plaque d\'immatriculation', sortable: true },
  { id: 'vehicleType', label: 'Type', sortable: true, width: '120px' },
  { id: 'site', label: 'Site attache', sortable: true, width: '150px' },
  { id: 'passagesCount', label: 'Passages ce mois', sortable: true, width: '140px' },
  { id: 'monthlyCost', label: 'Cout mensuel', sortable: true, width: '130px' },
  { id: 'lastPassage', label: 'Dernier passage', sortable: true, width: '140px' },
  { id: 'status', label: 'Statut', sortable: true, width: '120px' },
  { id: 'actions', label: 'Actions', sortable: false, width: '100px' },
];

export const EnterpriseVehiclesPage = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const dispatch = useAppDispatch();
  const { vehicles, isLoading } = useAppSelector((state) => state.vehicles);
  const { showSnackbar, SnackbarComponent } = useSnackbar();
  
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [siteFilter, setSiteFilter] = useState('all');
  const [sortBy, setSortBy] = useState('licensePlate');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [formData, setFormData] = useState({
    licensePlate: '',
    vehicleType: 'light',
    siteId: 'all',
  });

  useEffect(() => {
    dispatch(fetchVehicles());
  }, [dispatch]);

  const handleSort = (column: string) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder('asc');
    }
  };

  const handleOpenDialog = (vehicle?: typeof vehicles[0]) => {
    if (vehicle) {
      setSelectedVehicle(vehicle.id);
      setFormData({ licensePlate: vehicle.licensePlate, vehicleType: vehicle.vehicleType, siteId: 'all' });
    } else {
      setSelectedVehicle(null);
      setFormData({ licensePlate: '', vehicleType: 'light', siteId: 'all' });
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setSelectedVehicle(null);
    setFormData({ licensePlate: '', vehicleType: 'light', siteId: 'all' });
  };

  const handleSubmit = async () => {
    try {
      if (selectedVehicle) {
        await dispatch(updateVehicle({ id: selectedVehicle, data: formData })).unwrap();
        showSnackbar('Vehicule mis a jour', 'success');
      } else {
        await dispatch(createVehicle(formData)).unwrap();
        showSnackbar('Vehicule ajoute', 'success');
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
      showSnackbar('Vehicule supprime', 'success');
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

  const filteredVehicles = vehicles.filter((vehicle) => {
    const matchesSearch = vehicle.licensePlate.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  const sortedVehicles = [...filteredVehicles].sort((a, b) => {
    const aValue = a[sortBy as keyof typeof a] ?? '';
    const bValue = b[sortBy as keyof typeof b] ?? '';
    if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
    if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  const paginatedVehicles = sortedVehicles.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const getStatusChip = (index: number) => {
    const statuses = ['active', 'active', 'inactive'];
    const status = statuses[index % 3];
    return (
      <Chip
        size="small"
        label={status === 'active' ? 'Actif' : 'Inactif'}
        color={status === 'active' ? 'success' : 'default'}
        sx={{ fontSize: '0.7rem' }}
      />
    );
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Business sx={{ color: 'primary.main' }} />
            Vehicules de l&apos;entreprise
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Gestion de {vehicles.length} vehicule(s) - Sans limite
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button variant="outlined" startIcon={<FileDownload />} size="small">
            Exporter
          </Button>
          <Button variant="contained" startIcon={<Add />} onClick={() => handleOpenDialog()}>
            Ajouter un vehicule
          </Button>
        </Box>
      </Box>

      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ py: 2 }}>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            <TextField
              size="small"
              placeholder="Rechercher une plaque..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              sx={{ minWidth: 250, flex: 1 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search color="action" />
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              size="small"
              select
              label="Site"
              value={siteFilter}
              onChange={(e) => setSiteFilter(e.target.value)}
              sx={{ minWidth: 180 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <FilterList color="action" />
                  </InputAdornment>
                ),
              }}
            >
              {sites.map((site) => (
                <MenuItem key={site.value} value={site.value}>
                  {site.label}
                </MenuItem>
              ))}
            </TextField>
          </Box>
        </CardContent>
      </Card>

      <Loading isLoading={isLoading} error={null}>
        {vehicles.length === 0 ? (
          <Card>
            <EmptyState
              title="Aucun vehicule"
              description="Ajoutez le premier vehicule de votre flotte"
              action={{ label: 'Ajouter un vehicule', onClick: () => handleOpenDialog() }}
            />
          </Card>
        ) : (
          <Card>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    {columns.map((column) => (
                      <TableCell key={column.id} sx={{ width: column.width }}>
                        {column.sortable ? (
                          <TableSortLabel
                            active={sortBy === column.id}
                            direction={sortBy === column.id ? sortOrder : 'asc'}
                            onClick={() => handleSort(column.id)}
                          >
                            {column.label}
                          </TableSortLabel>
                        ) : (
                          column.label
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paginatedVehicles.map((vehicle, index) => (
                    <TableRow key={vehicle.id} hover>
                      <TableCell sx={{ fontWeight: 600, fontFamily: 'monospace' }}>
                        {vehicle.licensePlate}
                      </TableCell>
                      <TableCell>
                        {vehicleTypes.find((t) => t.value === vehicle.vehicleType)?.label || vehicle.vehicleType}
                      </TableCell>
                      <TableCell>
                        <Chip size="small" label={sites[1].label} sx={{ fontSize: '0.7rem' }} />
                      </TableCell>
                      <TableCell align="center">12</TableCell>
                      <TableCell>{formatCurrency(4500)}</TableCell>
                      <TableCell>{new Date().toLocaleDateString('fr-FR')}</TableCell>
                      <TableCell>{getStatusChip(index)}</TableCell>
                      <TableCell>
                        <Tooltip title="Modifier">
                          <IconButton size="small" onClick={() => handleOpenDialog(vehicle)}>
                            <Edit fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Supprimer">
                          <IconButton size="small" onClick={() => confirmDelete(vehicle.id)}>
                            <Delete fontSize="small" color="error" />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              rowsPerPageOptions={[5, 10, 25, 50]}
              component="div"
              count={filteredVehicles.length}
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
        <DialogTitle>{selectedVehicle ? 'Modifier le vehicule' : 'Ajouter un vehicule'}</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Plaque d'immatriculation"
            value={formData.licensePlate}
            onChange={(e) => setFormData({ ...formData, licensePlate: e.target.value.toUpperCase() })}
            required
            sx={{ mt: 2, mb: 2 }}
            placeholder="TG-1234-AB"
          />
          <TextField
            fullWidth
            select
            label="Type de vehicule"
            value={formData.vehicleType}
            onChange={(e) => setFormData({ ...formData, vehicleType: e.target.value })}
            required
            sx={{ mb: 2 }}
          >
            {vehicleTypes.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            fullWidth
            select
            label="Site principal"
            value={formData.siteId}
            onChange={(e) => setFormData({ ...formData, siteId: e.target.value })}
          >
            {sites.filter(s => s.value !== 'all').map((site) => (
              <MenuItem key={site.value} value={site.value}>
                {site.label}
              </MenuItem>
            ))}
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Annuler</Button>
          <Button onClick={handleSubmit} variant="contained" disabled={!formData.licensePlate}>
            {selectedVehicle ? 'Modifier' : 'Ajouter'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Supprimer le vehicule</DialogTitle>
        <DialogContent>
          <Typography>Etes-vous sur de vouloir supprimer ce vehicule?</Typography>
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