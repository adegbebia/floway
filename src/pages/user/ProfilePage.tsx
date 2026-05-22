import { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Avatar,
  Divider,
  Alert,
} from '@mui/material';
import { Person } from '@mui/icons-material';
import { useAppSelector, useAppDispatch } from '@/hooks/useStore';
import { authService } from '@/services';
import { setUser } from '@/store/slices/authSlice';
import { useSnackbar } from '@/components/common';

export const ProfilePage = () => {
  const { user } = useAppSelector((state) => state.auth);
  const dispatch = useAppDispatch();
  const { showSnackbar, SnackbarComponent } = useSnackbar();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    companyName: user?.companyName || '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    try {
      const updatedUser = await authService.updateProfile(formData);
      dispatch(setUser(updatedUser));
      showSnackbar('Profil mis à jour', 'success');
      setIsEditing(false);
    } catch (error) {
      showSnackbar(error instanceof Error ? error.message : 'Erreur', 'error');
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'user':
        return 'Particulier';
      case 'enterprise':
        return 'Entreprise';
      case 'manager':
        return 'Gestionnaire';
      case 'admin':
        return 'Administrateur';
      default:
        return role;
    }
  };

  const getKycStatusLabel = (status?: string) => {
    switch (status) {
      case 'pending':
        return 'En attente';
      case 'approved':
        return 'Approuvé';
      case 'rejected':
        return 'Rejeté';
      default:
        return '-';
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Mon profil</Typography>

      <Card sx={{ maxWidth: 600 }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, mb: 3 }}>
            <Avatar sx={{ width: 80, height: 80, bgcolor: 'primary.main', fontSize: '2rem' }}>
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </Avatar>
            <Box>
              <Typography variant="h5">
                {user?.firstName} {user?.lastName}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {getRoleLabel(user?.role || '')}
              </Typography>
            </Box>
          </Box>

          <Divider sx={{ my: 3 }} />

          {user?.role === 'enterprise' && (
            <>
              <Box sx={{ mb: 3 }}>
                <Typography variant="subtitle2" color="text.secondary">Entreprise</Typography>
                <Typography variant="body1">{user.companyName || '-'}</Typography>
              </Box>
              <Box sx={{ mb: 3 }}>
                <Typography variant="subtitle2" color="text.secondary">Statut KYC</Typography>
                <Typography variant="body1">{getKycStatusLabel(user.kycStatus)}</Typography>
              </Box>
              <Divider sx={{ my: 3 }} />
            </>
          )}

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Prénom"
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
              disabled={!isEditing}
              fullWidth
            />
            <TextField
              label="Nom"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              disabled={!isEditing}
              fullWidth
            />
            <TextField
              label="Email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              disabled={!isEditing}
              fullWidth
              type="email"
            />
            {user?.role === 'enterprise' && (
              <TextField
                label="Nom de l'entreprise"
                name="companyName"
                value={formData.companyName}
                onChange={handleChange}
                disabled={!isEditing}
                fullWidth
              />
            )}
          </Box>

          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            {isEditing ? (
              <>
                <Button variant="contained" onClick={handleSubmit}>
                  Enregistrer
                </Button>
                <Button variant="outlined" onClick={() => {
                  setIsEditing(false);
                  setFormData({
                    firstName: user?.firstName || '',
                    lastName: user?.lastName || '',
                    email: user?.email || '',
                    companyName: user?.companyName || '',
                  });
                }}>
                  Annuler
                </Button>
              </>
            ) : (
              <Button variant="outlined" startIcon={<Person />} onClick={() => setIsEditing(true)}>
                Modifier le profil
              </Button>
            )}
          </Box>
        </CardContent>
      </Card>

      <SnackbarComponent />
    </Box>
  );
};
