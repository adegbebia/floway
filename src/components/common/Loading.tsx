import { ReactNode } from 'react';
import { Box, CircularProgress, Typography } from '@mui/material';

interface LoadingProps {
  children: ReactNode;
  isLoading: boolean;
  error?: string | null;
}

export const Loading = ({ children, isLoading, error }: LoadingProps) => {
  if (isLoading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '200px',
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '200px',
          flexDirection: 'column',
          gap: 2,
        }}
      >
        <Typography color="error">{error}</Typography>
      </Box>
    );
  }

  return <>{children}</>;
};
