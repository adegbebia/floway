import { Box, Alert, AlertTitle, AlertProps } from '@mui/material';

interface StatusAlertProps extends Omit<AlertProps, 'severity'> {
  status: 'success' | 'warning' | 'error' | 'info';
  title?: string;
}

const statusColors = {
  success: {
    bgcolor: 'rgba(46, 125, 50, 0.1)',
    borderColor: 'rgba(46, 125, 50, 0.5)',
  },
  warning: {
    bgcolor: 'rgba(249, 168, 37, 0.1)',
    borderColor: 'rgba(249, 168, 37, 0.5)',
  },
  error: {
    bgcolor: 'rgba(198, 40, 40, 0.1)',
    borderColor: 'rgba(198, 40, 40, 0.5)',
  },
  info: {
    bgcolor: 'rgba(21, 101, 192, 0.1)',
    borderColor: 'rgba(21, 101, 192, 0.5)',
  },
};

export const StatusAlert = ({ status, title, children, sx, ...props }: StatusAlertProps) => {
  const colors = statusColors[status];

  return (
    <Box
      sx={{
        border: '1px solid',
        borderColor: colors.borderColor,
        borderRadius: 1,
        bgcolor: colors.bgcolor,
        ...sx,
      }}
    >
      <Alert severity={status} {...props}>
        {title && <AlertTitle sx={{ fontWeight: 600 }}>{title}</AlertTitle>}
        {children}
      </Alert>
    </Box>
  );
};

interface AccountStatusBannerProps {
  balance: number;
  trustCreditsRemaining: number;
  status: string;
}

export const AccountStatusBanner = ({ balance, trustCreditsRemaining, status }: AccountStatusBannerProps) => {
  if (status === 'ok' && balance >= 0) {
    return null;
  }

  if (balance < 0 && trustCreditsRemaining > 0) {
    return (
      <StatusAlert status="warning" sx={{ mb: 3 }}>
        <strong>Passage autorisé</strong> - Solde négatif, recharge requise. 
        Crédits de confiance restants: {trustCreditsRemaining}
      </StatusAlert>
    );
  }

  if (status === 'blocked' || (balance < 0 && trustCreditsRemaining === 0)) {
    return (
      <StatusAlert status="error" sx={{ mb: 3 }}>
        <strong>Blocage</strong> - Solde négatif et crédits de confiance épuisés. 
        Veuillez recharger votre compte.
      </StatusAlert>
    );
  }

  if (status === 'low_balance' || balance < 10) {
    return (
      <StatusAlert status="warning" sx={{ mb: 3 }}>
        <strong>Solde faible</strong> - Veuillez recharger votre compte pour éviter les désagréments.
      </StatusAlert>
    );
  }

  return null;
};
