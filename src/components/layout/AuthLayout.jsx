import { Box, Typography } from '@mui/material';
import { Spa } from '@mui/icons-material';

export default function AuthLayout({ children }) {
  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* Left Side - Nature Image */}
      <Box
        sx={{
          flex: 1,
          display: { xs: 'none', md: 'flex' },
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          backgroundImage: 'url("https://images.unsplash.com/photo-1466781783364-36c955e42a7f?q=80&w=2071&auto=format&fit=crop")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          position: 'relative',
          color: 'white',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.4)', // Dark overlay for text readability
            zIndex: 1,
          }
        }}
      >
        <Box sx={{ position: 'relative', zIndex: 2, textAlign: 'center', p: 5 }}>
          <Spa sx={{ fontSize: 60, mb: 2 }} />
          <Typography variant="h3" fontWeight="bold" gutterBottom>
            Plantora
          </Typography>
          <Typography variant="h6" sx={{ opacity: 0.9, maxWidth: 400 }}>
            Nurture Every Leaf, Grow Every Day.
          </Typography>
        </Box>
      </Box>

      {/* Right Side - Form Area */}
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          bgcolor: 'background.paper',
          p: 4,
        }}
      >
        <Box sx={{ width: '100%', maxWidth: 400 }}>
          {children}
        </Box>
      </Box>
    </Box>
  );
}