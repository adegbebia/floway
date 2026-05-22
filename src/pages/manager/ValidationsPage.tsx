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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  ImageList,
  ImageListItem,
  Alert,
} from '@mui/material';
import { Check, Close, AccessTime } from '@mui/icons-material';
import { managerService } from '@/services';
import { useSnackbar, Loading, EmptyState } from '@/components/common';
import { StatusBadge } from '@/components/ui/StatusAlert';
import type { Passage } from '@/types';
const formatCurrency = (amount: number) => `${amount.toFixed(2)} FCFA`;

export const ValidationsPage = () => {
  const { showSnackbar, SnackbarComponent } = useSnackbar();
  const [validations, setValidations] = useState<Passage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selectedPassage, setSelectedPassage] = useState<Passage | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [justification, setJustification] = useState('');
  const [action, setAction] = useState<'approve' | 'reject' | null>(null);

  const loadValidations = async () => {
    try {
      const result = await managerService.getValidations({ page: page + 1, limit: rowsPerPage });
      setValidations(result.data);
    } catch (error) {
      showSnackbar('Erreur lors du chargement des validations', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadValidations();
    const interval = setInterval(loadValidations, 30000);
    return () => clearInterval(interval);
  }, [page, rowsPerPage]);

  const handleOpenValidation = (passage: Passage) => {
    setSelectedPassage(passage);
    setJustification('');
    setAction(null);
    setDialogOpen(true);
  };

  const handleValidate = async () => {
    if (!selectedPassage || !action || !justification.trim()) {
      showSnackbar('La justification est requise', 'warning');
      return;
    }

    try {
      await managerService.validatePassage(selectedPassage.id, {
        action,
        justification: justification.trim(),
      });
      showSnackbar(`Passage ${action === 'approve' ? 'approuvé' : 'rejeté'} avec succès`, 'success');
      setDialogOpen(false);
      loadValidations();
    } catch (error) {
      showSnackbar(error instanceof Error ? error.message : 'Erreur', 'error');
    }
  };

  const getTimeRemaining = (deadline?: string) => {
    if (!deadline) return null;
    const now = new Date();
    const end = new Date(deadline);
    const diff = end.getTime() - now.getTime();
    if (diff <= 0) return 'Expiré';
    const minutes = Math.floor(diff / 60000);
    return `${minutes} min`;
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Validations manuelles</Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Gérez les passages nécessitant une validation manuelle
      </Typography>

      <Loading isLoading={isLoading} error={null}>
        {validations.length === 0 ? (
          <Card>
            <EmptyState
              title="Aucune validation en attente"
              description="Tous les passages ont été traités"
            />
          </Card>
        ) : (
          <Card>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Date</TableCell>
                    <TableCell>Site</TableCell>
                    <TableCell>Plaque</TableCell>
                    <TableCell>Deadline</TableCell>
                    <TableCell>Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {validations.map((passage) => {
                    const timeRemaining = getTimeRemaining(passage.validationDeadline);
                    const isUrgent = timeRemaining && timeRemaining !== 'Expiré' && parseInt(timeRemaining) <= 5;
                    
                    return (
                      <TableRow key={passage.id} hover>
                        <TableCell>
                          {new Date(passage.timestamp).toLocaleString('fr-FR')}
                        </TableCell>
                        <TableCell>{passage.tollSiteName}</TableCell>
                        <TableCell sx={{ fontFamily: 'monospace', fontWeight: 600 }}>
                          {passage.recognizedPlate || '-'}
                        </TableCell>
                        <TableCell>
                          {timeRemaining && (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <AccessTime sx={{ fontSize: 16, color: isUrgent ? 'error.main' : 'text.secondary' }} />
                              <Typography
                                variant="body2"
                                sx={{ color: isUrgent ? 'error.main' : 'text.secondary', fontWeight: isUrgent ? 600 : 400 }}
                              >
                                {timeRemaining}
                              </Typography>
                            </Box>
                          )}
                        </TableCell>
                        <TableCell>
                          <Button
                            size="small"
                            variant="contained"
                            color="primary"
                            onClick={() => handleOpenValidation(passage)}
                          >
                            Traiter
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              rowsPerPageOptions={[5, 10, 25]}
              component="div"
              count={validations.length}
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

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Validation manuelle</DialogTitle>
        <DialogContent>
          {selectedPassage && (
            <Box sx={{ mt: 2 }}>
              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mb: 3 }}>
                <Box>
                  <Typography variant="subtitle2" color="text.secondary">Date</Typography>
                  <Typography>{new Date(selectedPassage.timestamp).toLocaleString('fr-FR')}</Typography>
                </Box>
                <Box>
                  <Typography variant="subtitle2" color="text.secondary">Site</Typography>
                  <Typography>{selectedPassage.tollSiteName}</Typography>
                </Box>
                <Box>
                  <Typography variant="subtitle2" color="text.secondary">Plaque reconnue</Typography>
                  <Typography sx={{ fontFamily: 'monospace', fontWeight: 600, fontSize: '1.2rem' }}>
                    {selectedPassage.recognizedPlate || '-'}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="subtitle2" color="text.secondary">Montant</Typography>
                  <Typography variant="h6">{formatCurrency(selectedPassage.amount)}</Typography>
                </Box>
              </Box>

              {selectedPassage.licensePlateImage && (
                <Box sx={{ mb: 3 }}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>Image de la plaque</Typography>
                  <ImageList cols={1} sx={{ maxWidth: 400 }}>
                    <ImageListItem>
                      <img
                        src={selectedPassage.licensePlateImage}
                        alt="Plaque d'immatriculation"
                        loading="lazy"
                      />
                    </ImageListItem>
                  </ImageList>
                </Box>
              )}

              <Alert severity="info" sx={{ mb: 3 }}>
                Sélectionnez une action et fournissez une justification obligatoire.
              </Alert>

              <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                <Button
                  variant={action === 'approve' ? 'contained' : 'outlined'}
                  color="success"
                  startIcon={<Check />}
                  onClick={() => setAction('approve')}
                  fullWidth
                >
                  Approuver
                </Button>
                <Button
                  variant={action === 'reject' ? 'contained' : 'outlined'}
                  color="error"
                  startIcon={<Close />}
                  onClick={() => setAction('reject')}
                  fullWidth
                >
                  Rejeter
                </Button>
              </Box>

              <TextField
                fullWidth
                multiline
                rows={3}
                label="Justification *"
                value={justification}
                onChange={(e) => setJustification(e.target.value)}
                placeholder="Expliquez la raison de votre décision..."
              />
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Annuler</Button>
          <Button
            onClick={handleValidate}
            variant="contained"
            disabled={!action || !justification.trim()}
          >
            Valider
          </Button>
        </DialogActions>
      </Dialog>

      <SnackbarComponent />
    </Box>
  );
};
