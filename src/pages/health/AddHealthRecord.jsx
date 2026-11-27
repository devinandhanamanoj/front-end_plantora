import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, CircularProgress, Typography, alpha, useTheme } from '@mui/material';
import { LocalHospital } from '@mui/icons-material';

/* ---------- Palette (matching your other pages) ---------- */
const moss = '#1F3A2E';
const sun = '#F0C84B';

export default function AddHealthRecord() {
  const theme = useTheme();
  const navigate = useNavigate();
  
  useEffect(() => {
    // Redirect to the health dashboard since the form is handled inline
    navigate('/health');
  }, [navigate]);

  return (
    <Box 
      sx={{ 
        display: 'flex', 
        flexDirection: 'column',
        alignItems: 'center', 
        justifyContent: 'center', 
        minHeight: '60vh',
        textAlign: 'center'
      }}
    >
      {/* Brand Icon with subtle pulse */}
      <Box 
        sx={{ 
          width: 72, 
          height: 72, 
          borderRadius: '50%', 
          bgcolor: alpha(sun, 0.2), 
          color: moss, 
          display: 'grid', 
          placeItems: 'center', 
          mb: 3,
          animation: 'pulse 2s infinite ease-in-out',
          '@keyframes pulse': {
            '0%': { transform: 'scale(0.95)', boxShadow: '0 0 0 0 rgba(240, 200, 75, 0.4)' },
            '70%': { transform: 'scale(1)', boxShadow: '0 0 0 15px rgba(240, 200, 75, 0)' },
            '100%': { transform: 'scale(0.95)', boxShadow: '0 0 0 0 rgba(240, 200, 75, 0)' }
          }
        }}
      >
        <LocalHospital sx={{ fontSize: 36 }} />
      </Box>

      <Typography variant="h5" fontWeight={800} color="text.primary" gutterBottom>
        Opening Health Dashboard
      </Typography>
      
      <Typography variant="body2" color="text.secondary" sx={{ mb: 4, fontWeight: 500 }}>
        Preparing your plant health records...
      </Typography>

      <CircularProgress size={24} sx={{ color: sun }} />
    </Box>
  );
}