import { Chip, ChipProps } from '@mui/material';
import { getStatusColor } from '@/config/theme';
import type { PassageStatus, AccountStatus, NotificationType } from '@/types';

interface StatusBadgeProps {
  status: PassageStatus | AccountStatus | NotificationType | string;
  size?: 'small' | 'medium';
}

const statusLabels: Record<string, string> = {
  success: 'Succès',
  failed: 'Échoué',
  manual_validation: 'Validation manuelle',
  blocked: 'Bloqué',
  pending: 'En attente',
  ok: 'OK',
  low_balance: 'Solde faible',
  negative_balance: 'Solde négatif',
  trust_credit_used: 'Crédit utilisé',
  passage_success: 'Passage réussi',
  passage_failed: 'Passage échoué',
  low_balance_notification: 'Solde faible',
  negative_balance_notification: 'Solde négatif',
  trust_credit_used_notification: 'Crédit utilisé',
  blocked_notification: 'Compte bloqué',
  manual_validation_notification: 'Validation manuelle',
};

export const StatusBadge = ({ status, size = 'small' }: StatusBadgeProps) => {
  const color = getStatusColor(status);
  const label = statusLabels[status] || status;

  const chipProps: ChipProps = {
    label: label,
    size: size,
    sx: {
      bgcolor: `${color}20`,
      color: color,
      fontWeight: 600,
      border: `1px solid ${color}`,
      '& .MuiChip-label': {
        px: 1.5,
      },
    },
  };

  return <Chip {...chipProps} />;
};
