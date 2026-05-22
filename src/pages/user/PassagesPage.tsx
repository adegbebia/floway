import { useEffect, useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TableSortLabel,
  TextField,
  MenuItem,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  ImageList,
  ImageListItem,
} from '@mui/material';
import { FilterList } from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '@/hooks/useStore';
import { fetchPassages, setPassageFilters, clearPassageFilters } from '@/store/slices/passageSlice';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Loading, EmptyState, useSnackbar } from '@/components/common';

const formatCurrency = (amount: number) => `${amount.toFixed(2)} FCFA`;

const statusFilters = [
  { value: '', label: 'Tous' },
  { value: 'success', label: 'Succes' },
  { value: 'failed', label: 'Echoue' },
  { value: 'manual_validation', label: 'Validation manuelle' },
  { value: 'blocked', label: 'Bloque' },
];

export const PassagesPage = () => {
  const dispatch = useAppDispatch();
  const { passages, total, filters, isLoading } = useAppSelector((state) => state.passages);
  const { showSnackbar, SnackbarComponent } = useSnackbar();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [orderBy, setOrderBy] = useState('timestamp');
  const [order, setOrder] = useState<'asc' | 'desc'>('desc');
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [selectedPassage, setSelectedPassage] = useState<typeof passages[0] | null>(null);
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    dispatch(fetchPassages({ page: page + 1, limit: rowsPerPage }));
  }, [dispatch, page, rowsPerPage]);

  const handleSort = (property: string) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const handleChangePage = (_: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleOpenDetail = (passage: typeof passages[0]) => {
    setSelectedPassage(passage);
    setDetailDialogOpen(true);
  };

  const handleCloseDetail = () => {
    setDetailDialogOpen(false);
    setSelectedPassage(null);
  };

  const handleStatusFilterChange = (value: string) => {
    setStatusFilter(value);
    if (value) {
      dispatch(setPassageFilters({ status: value }));
    } else {
      dispatch(clearPassageFilters());
    }
  };

  const filteredPassages = statusFilter
    ? passages.filter(p => p.status === statusFilter)
    : passages;

  const getStatusLabel = (status: string) => {
    return statusFilters.find(f => f.value === status)?.label || status;
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Mes passages</Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Historique de vos passages aux peages
      </Typography>

      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ py: 2 }}>
          <TextField
            select
            size="small"
            label="Filtrer par statut"
            value={statusFilter}
            onChange={(e) => handleStatusFilterChange(e.target.value)}
            sx={{ minWidth: 200 }}
            InputProps={{
              startAdornment: <FilterList sx={{ mr: 1, color: 'action.active' }} />,
            }}
          >
            {statusFilters.map((filter) => (
              <MenuItem key={filter.value} value={filter.value}>
                {filter.label}
              </MenuItem>
            ))}
          </TextField>
        </CardContent>
      </Card>

      <Loading isLoading={isLoading} error={null}>
        {filteredPassages.length === 0 ? (
          <Card>
            <EmptyState
              title="Aucun passage"
              description="Vos passages apparaitront ici apres votre premier trajet"
            />
          </Card>
        ) : (
          <Card>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>
                      <TableSortLabel
                        active={orderBy === 'timestamp'}
                        direction={orderBy === 'timestamp' ? order : 'asc'}
                        onClick={() => handleSort('timestamp')}
                      >
                        Date
                      </TableSortLabel>
                    </TableCell>
                    <TableCell>Site</TableCell>
                    <TableCell>Plaque</TableCell>
                    <TableCell>Montant</TableCell>
                    <TableCell>Statut</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredPassages.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((passage) => (
                    <TableRow
                      key={passage.id}
                      hover
                      onClick={() => handleOpenDetail(passage)}
                      sx={{ cursor: 'pointer' }}
                    >
                      <TableCell>
                        {new Date(passage.timestamp).toLocaleDateString('fr-FR', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </TableCell>
                      <TableCell sx={{ fontWeight: 500 }}>{passage.tollSiteName}</TableCell>
                      <TableCell sx={{ fontFamily: 'monospace', fontWeight: 600 }}>
                        {passage.recognizedPlate || '-'}
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600, color: 'success.main' }}>
                        {formatCurrency(passage.amount)}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={passage.status} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              rowsPerPageOptions={[5, 10, 25]}
              component="div"
              count={total}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              labelRowsPerPage="Lignes par page"
            />
          </Card>
        )}
      </Loading>

      <Dialog open={detailDialogOpen} onClose={handleCloseDetail} maxWidth="md" fullWidth>
        <DialogTitle>Details du passage</DialogTitle>
        <DialogContent>
          {selectedPassage && (
            <Grid container spacing={3} sx={{ mt: 1 }}>
              <Grid size={{ xs: 6 }}>
                <Typography variant="subtitle2" color="text.secondary">Date</Typography>
                <Typography>{new Date(selectedPassage.timestamp).toLocaleString('fr-FR')}</Typography>
              </Grid>
              <Grid size={{ xs: 6 }}>
                <Typography variant="subtitle2" color="text.secondary">Site</Typography>
                <Typography>{selectedPassage.tollSiteName}</Typography>
              </Grid>
              <Grid size={{ xs: 6 }}>
                <Typography variant="subtitle2" color="text.secondary">Plaque reconnue</Typography>
                <Typography sx={{ fontFamily: 'monospace', fontWeight: 600 }}>
                  {selectedPassage.recognizedPlate || '-'}
                </Typography>
              </Grid>
              <Grid size={{ xs: 6 }}>
                <Typography variant="subtitle2" color="text.secondary">Montant</Typography>
                <Typography variant="h6" sx={{ fontWeight: 700, color: 'success.main' }}>
                  {formatCurrency(selectedPassage.amount)}
                </Typography>
              </Grid>
              <Grid size={{ xs: 6 }}>
                <Typography variant="subtitle2" color="text.secondary">Statut</Typography>
                <StatusBadge status={selectedPassage.status} />
              </Grid>
              {selectedPassage.justification && (
                <Grid size={{ xs: 12 }}>
                  <Typography variant="subtitle2" color="text.secondary">Justification</Typography>
                  <Typography>{selectedPassage.justification}</Typography>
                </Grid>
              )}
              {selectedPassage.licensePlateImage && (
                <Grid size={{ xs: 12 }}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Image de la plaque
                  </Typography>
                  <ImageList cols={1} sx={{ maxWidth: 400 }}>
                    <ImageListItem>
                      <img
                        src={selectedPassage.licensePlateImage}
                        alt="Plaque d'immatriculation"
                        loading="lazy"
                        style={{ borderRadius: 8 }}
                      />
                    </ImageListItem>
                  </ImageList>
                </Grid>
              )}
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDetail}>Fermer</Button>
        </DialogActions>
      </Dialog>

      <SnackbarComponent />
    </Box>
  );
};