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
  Switch,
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
import { fetchSites, createSite, updateSite, deleteSite } from '@/store/slices/adminSlice';
import { Loading, EmptyState, useSnackbar } from '@/components/common';

export const SitesPage = () => {
  const dispatch = useAppDispatch();
  const { sites, isLoading } = useAppSelector((state) => state.admin);
  const { showSnackbar, SnackbarComponent } = useSnackbar();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedSite, setSelectedSite] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    location: '',
    lanes: '2',
    isActive: true,
  });

  useEffect(() => {
    dispatch(fetchSites({ page: page + 1, limit: rowsPerPage }));
  }, [dispatch, page, rowsPerPage]);

  const handleOpenDialog = (site?: typeof sites[0]) => {
    if (site) {
      setSelectedSite(site.id);
      setFormData({
        name: site.name,
        location: site.location,
        lanes: site.lanes.toString(),
        isActive: site.isActive,
      });
    } else {
      setSelectedSite(null);
      setFormData({ name: '', location: '', lanes: '2', isActive: true });
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setSelectedSite(null);
  };

  const handleSubmit = async () => {
    try {
      const data = {
        name: formData.name,
        location: formData.location,
        lanes: parseInt(formData.lanes),
        isActive: formData.isActive,
      };
      if (selectedSite) {
        await dispatch(updateSite({ id: selectedSite, data })).unwrap();
        showSnackbar('Site mis à jour', 'success');
      } else {
        await dispatch(createSite(data)).unwrap();
        showSnackbar('Site créé', 'success');
      }
      handleCloseDialog();
      dispatch(fetchSites({ page: page + 1, limit: rowsPerPage }));
    } catch (error) {
      showSnackbar(error instanceof Error ? error.message : 'Erreur', 'error');
    }
  };

  const handleDelete = async () => {
    if (!selectedSite) return;
    try {
      await dispatch(deleteSite(selectedSite)).unwrap();
      showSnackbar('Site supprimé', 'success');
      setDeleteDialogOpen(false);
      setSelectedSite(null);
    } catch (error) {
      showSnackbar(error instanceof Error ? error.message : 'Erreur', 'error');
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">Gestion des sites de péage</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => handleOpenDialog()}>
          Nouveau site
        </Button>
      </Box>

      <Loading isLoading={isLoading} error={null}>
        {sites.length === 0 ? (
          <Card>
            <EmptyState
              title="Aucun site"
              description="Créez votre premier site de péage"
              action={{ label: 'Ajouter un site', onClick: () => handleOpenDialog() }}
            />
          </Card>
        ) : (
          <Card>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Nom</TableCell>
                    <TableCell>Localisation</TableCell>
                    <TableCell>Voies</TableCell>
                    <TableCell>Statut</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {sites.map((site) => (
                    <TableRow key={site.id} hover>
                      <TableCell sx={{ fontWeight: 600 }}>{site.name}</TableCell>
                      <TableCell>{site.location}</TableCell>
                      <TableCell>{site.lanes}</TableCell>
                      <TableCell>
                        <Typography
                          sx={{
                            color: site.isActive ? 'success.main' : 'error.main',
                            fontWeight: 600,
                          }}
                        >
                          {site.isActive ? 'Actif' : 'Inactif'}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <IconButton size="small" onClick={() => handleOpenDialog(site)}>
                          <Edit fontSize="small" />
                        </IconButton>
                        <IconButton size="small" onClick={() => { setSelectedSite(site.id); setDeleteDialogOpen(true); }}>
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
              count={sites.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={(_, newPage) => setPage(newPage)}
              onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
            />
          </Card>
        )}
      </Loading>

      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>{selectedSite ? 'Modifier le site' : 'Nouveau site'}</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Nom du site"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            sx={{ mt: 2, mb: 2 }}
          />
          <TextField
            fullWidth
            label="Localisation"
            value={formData.location}
            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            label="Nombre de voies"
            type="number"
            value={formData.lanes}
            onChange={(e) => setFormData({ ...formData, lanes: e.target.value })}
            sx={{ mb: 2 }}
          />
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Switch
              checked={formData.isActive}
              onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
            />
            <Typography>Site actif</Typography>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Annuler</Button>
          <Button onClick={handleSubmit} variant="contained" disabled={!formData.name || !formData.location}>
            {selectedSite ? 'Modifier' : 'Créer'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Supprimer le site</DialogTitle>
        <DialogContent>
          <Typography>Êtes-vous sûr de vouloir supprimer ce site?</Typography>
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
