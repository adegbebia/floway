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
  TextField,
  MenuItem,
  Button,
} from '@mui/material';
import { adminService } from '@/services';
import { Loading, EmptyState, useSnackbar } from '@/components/common';
import type { User } from '@/types';

const roles = [
  { value: 'user', label: 'Particulier' },
  { value: 'enterprise', label: 'Entreprise' },
  { value: 'manager', label: 'Gestionnaire' },
  { value: 'admin', label: 'Administrateur' },
];

export const UsersPage = () => {
  const { showSnackbar, SnackbarComponent } = useSnackbar();
  const [users, setUsers] = useState<User[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const loadUsers = async () => {
    try {
      setIsLoading(true);
      const result = await adminService.getUsers({ page: page + 1, limit: rowsPerPage });
      setUsers(result.data);
      setTotal(result.total);
    } catch (error) {
      showSnackbar('Erreur lors du chargement des utilisateurs', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [page, rowsPerPage]);

  const handleRoleChange = async (userId: string, newRole: string) => {
    try {
      await adminService.updateUserRole(userId, newRole);
      showSnackbar('Rôle mis à jour', 'success');
      loadUsers();
    } catch (error) {
      showSnackbar(error instanceof Error ? error.message : 'Erreur', 'error');
    }
  };

  const getRoleLabel = (role: string) => {
    return roles.find((r) => r.value === role)?.label || role;
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Gestion des utilisateurs</Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Gérez les rôles et permissions des utilisateurs
      </Typography>

      <Loading isLoading={isLoading} error={null}>
        {users.length === 0 ? (
          <Card>
            <EmptyState title="Aucun utilisateur" description="Aucun utilisateur trouvé" />
          </Card>
        ) : (
          <Card>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Nom</TableCell>
                    <TableCell>Email</TableCell>
                    <TableCell>Entreprise</TableCell>
                    <TableCell>Rôle</TableCell>
                    <TableCell>Statut KYC</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {users.map((user) => (
                    <TableRow key={user.id} hover>
                      <TableCell sx={{ fontWeight: 600 }}>
                        {user.firstName} {user.lastName}
                      </TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>{user.companyName || '-'}</TableCell>
                      <TableCell>
                        <TextField
                          select
                          size="small"
                          value={user.role}
                          onChange={(e) => handleRoleChange(user.id, e.target.value)}
                          sx={{ minWidth: 150 }}
                        >
                          {roles.map((role) => (
                            <MenuItem key={role.value} value={role.value}>
                              {role.label}
                            </MenuItem>
                          ))}
                        </TextField>
                      </TableCell>
                      <TableCell>
                        <Typography
                          sx={{
                            color:
                              user.kycStatus === 'approved'
                                ? 'success.main'
                                : user.kycStatus === 'rejected'
                                ? 'error.main'
                                : 'warning.main',
                            fontWeight: 600,
                          }}
                        >
                          {user.kycStatus ? user.kycStatus.charAt(0).toUpperCase() + user.kycStatus.slice(1) : '-'}
                        </Typography>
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
              onPageChange={(_, newPage) => setPage(newPage)}
              onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
            />
          </Card>
        )}
      </Loading>

      <SnackbarComponent />
    </Box>
  );
};
