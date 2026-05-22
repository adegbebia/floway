import { useEffect, useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Checkbox,
  IconButton,
  Button,
  TablePagination,
} from '@mui/material';
import {
  CheckCircle,
  Warning,
  Error,
  Notifications,
  MonetizationOn,
} from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '@/hooks/useStore';
import { fetchNotifications, markNotificationAsRead, markAllNotificationsAsRead } from '@/store/slices/notificationSlice';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Loading, EmptyState, useSnackbar } from '@/components/common';
import type { NotificationType } from '@/types';

const getNotificationIcon = (type: NotificationType) => {
  switch (type) {
    case 'passage_success':
      return <CheckCircle color="success" />;
    case 'passage_failed':
      return <Error color="error" />;
    case 'low_balance':
    case 'negative_balance':
      return <Warning color="warning" />;
    case 'trust_credit_used':
      return <MonetizationOn color="warning" />;
    case 'blocked':
      return <Error color="error" />;
    case 'manual_validation':
      return <Notifications color="info" />;
    default:
      return <Notifications />;
  }
};

export const NotificationsPage = () => {
  const dispatch = useAppDispatch();
  const { notifications, unreadCount, isLoading } = useAppSelector((state) => state.notifications);
  const { showSnackbar, SnackbarComponent } = useSnackbar();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  useEffect(() => {
    dispatch(fetchNotifications({ page: page + 1, limit: rowsPerPage }));
  }, [dispatch, page, rowsPerPage]);

  const handleMarkAsRead = async (id: string) => {
    try {
      await dispatch(markNotificationAsRead(id)).unwrap();
    } catch (error) {
      showSnackbar(error instanceof Error ? error.message : 'Erreur', 'error');
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await dispatch(markAllNotificationsAsRead()).unwrap();
      showSnackbar('Toutes les notifications ont été marquées comme lues', 'success');
    } catch (error) {
      showSnackbar(error instanceof Error ? error.message : 'Erreur', 'error');
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) {
      return `Aujourd'hui à ${date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`;
    } else if (days === 1) {
      return `Hier à ${date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`;
    } else {
      return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Typography variant="h4">Notifications</Typography>
          {unreadCount > 0 && (
            <Typography variant="body2" color="text.secondary">
              {unreadCount} non lue{unreadCount > 1 ? 's' : ''}
            </Typography>
          )}
        </Box>
        {unreadCount > 0 && (
          <Button onClick={handleMarkAllAsRead}>Tout marquer comme lu</Button>
        )}
      </Box>

      <Loading isLoading={isLoading} error={null}>
        {notifications.length === 0 ? (
          <Card>
            <EmptyState
              title="Aucune notification"
              description="Vos notifications apparaîtront ici"
            />
          </Card>
        ) : (
          <Card>
            <List disablePadding>
              {notifications
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((notification) => (
                  <ListItem
                    key={notification.id}
                    sx={{
                      bgcolor: notification.isRead ? 'transparent' : 'action.hover',
                      borderBottom: '1px solid',
                      borderColor: 'divider',
                      '&:last-child': { borderBottom: 'none' },
                    }}
                    secondaryAction={
                      !notification.isRead && (
                        <Checkbox
                          checked={false}
                          onChange={() => handleMarkAsRead(notification.id)}
                          icon={<Checkbox.uncheckedIcon />}
                          checkedIcon={<Checkbox.checkedIcon />}
                        />
                      )
                    }
                  >
                    <ListItemIcon>{getNotificationIcon(notification.type)}</ListItemIcon>
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography variant="body1" sx={{ fontWeight: notification.isRead ? 400 : 600 }}>
                            {notification.title}
                          </Typography>
                          <StatusBadge status={notification.type} size="small" />
                        </Box>
                      }
                      secondary={
                        <Box>
                          <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                            {notification.message}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {formatDate(notification.createdAt)}
                          </Typography>
                        </Box>
                      }
                    />
                  </ListItem>
                ))}
            </List>
            <TablePagination
              rowsPerPageOptions={[5, 10, 25]}
              component="div"
              count={notifications.length}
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

      <SnackbarComponent />
    </Box>
  );
};
