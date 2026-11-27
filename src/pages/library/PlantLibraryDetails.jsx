import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Box, Typography, Button, Card, CardContent, Chip, 
  CircularProgress, Alert, Stack, Snackbar, alpha, useTheme
} from '@mui/material';
import { 
  ArrowBack, WbSunny, WaterDrop, Spa, Thermostat, Opacity, Add
} from '@mui/icons-material';
import { usePlants } from '../../context/PlantContext';

/* ---------- Palette (matching your other pages) ---------- */
const moss = '#1F3A2E';
const sun = '#F0C84B';

export default function PlantLibraryDetails() {
  const theme = useTheme();
  const { id } = useParams();
  const navigate = useNavigate();
  const { library, plants, addPlant } = usePlants();
  
  const [plant, setPlant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // Snackbar state for alerts
  const [snack, setSnack] = useState({ open: false, message: '', severity: 'success' });

  useEffect(() => {
    if (library.length > 0) {
      const found = library.find(p => p.id.toString() === id.toString());
      setPlant(found);
      setLoading(false);
    }
  }, [library, id]);

  const handleAddToMyPlants = async () => {
    // 1. Check for duplicates
    const isAlreadyAdded = plants.some(p => p.name.toLowerCase() === plant.commonName.toLowerCase());
    
    if (isAlreadyAdded) {
      setSnack({ 
        open: true, 
        message: `${plant.commonName} is already in your collection!`, 
        severity: 'warning' 
      });
      return;
    }

    // 2. Add plant
    setSaving(true);
    try {
      await addPlant({
        name: plant.commonName,
        scientific: plant.scientificName,
        category: plant.category,
        image: plant.image,
        location: 'Not set',
        sunlight: plant.sunlight,
        water: plant.watering,
        soil: 'Standard potting mix',
        notes: plant.description,
        health: 'Healthy',
      });
      setSnack({ open: true, message: `${plant.commonName} added to My Plants!`, severity: 'success' });
      setTimeout(() => navigate('/plants'), 1000);
    } catch (err) {
      setSnack({ open: true, message: 'Failed to add plant.', severity: 'error' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}><CircularProgress /></Box>;
  if (!plant) return <Alert severity="error" sx={{ borderRadius: '12px' }}>Plant not found in library.</Alert>;

  return (
    <Box data-aos="fade-in" sx={{ maxWidth: 1100, mx: 'auto', pb: 8 }}>
      
      {/* Header */}
      <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 4 }}>
        <Button 
          variant="outlined" 
          color="inherit" 
          onClick={() => navigate('/library')} 
          sx={{ 
            minWidth: 0, 
            p: 1.25, 
            borderRadius: '14px', 
            borderColor: 'divider',
            bgcolor: 'background.paper',
            '&:hover': { bgcolor: 'action.hover' }
          }}
        >
          <ArrowBack fontSize="small" />
        </Button>
        <Box>
          <Typography variant="h4" fontWeight={800} color="text.primary" sx={{ letterSpacing: '-0.5px' }}>
            Plant Details
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Learn more about this species before adding it to your collection.
          </Typography>
        </Box>
      </Stack>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1.1fr 1fr' }, gap: 3, alignItems: 'stretch' }}>
        
        {/* Left Column: Image & Main Info */}
        <Card 
          elevation={0} 
          sx={{ 
            borderRadius: '28px', 
            overflow: 'hidden', 
            border: '1px solid', 
            borderColor: 'divider',
            bgcolor: 'background.paper',
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          <Box sx={{ position: 'relative', height: { xs: 300, md: 420 }, width: '100%' }}>
            <Box 
              component="img" 
              src={plant.image} 
              alt={plant.commonName} 
              sx={{ width: '100%', height: '100%', objectFit: 'cover' }} 
            />
            <Box 
              sx={{ 
                position: 'absolute', inset: 0, 
                background: 'linear-gradient(to top, rgba(18,36,28,0.85) 0%, rgba(18,36,28,0) 50%)' 
              }} 
            />
            <Box sx={{ position: 'absolute', bottom: 24, left: 24, right: 24, color: '#fff' }}>
              <Stack direction="row" spacing={1} mb={1.5}>
                <Chip label={plant.category} size="small" sx={{ bgcolor: sun, color: moss, fontWeight: 700 }} />
                <Chip 
                  label={`Difficulty: ${plant.difficulty}`} 
                  size="small"
                  sx={{ 
                    bgcolor: 'rgba(255,255,255,0.18)', 
                    color: '#fff', 
                    fontWeight: 600,
                    backdropFilter: 'blur(4px)'
                  }} 
                />
              </Stack>
              <Typography variant="h3" fontWeight={800} sx={{ lineHeight: 1.1, mb: 0.5 }}>
                {plant.commonName}
              </Typography>
              <Typography variant="h6" sx={{ fontStyle: 'italic', opacity: 0.85, fontWeight: 400 }}>
                {plant.scientificName}
              </Typography>
            </Box>
          </Box>
          
          <CardContent sx={{ p: { xs: 3, md: 4 } }}>
            <Typography variant="overline" color="text.secondary" fontWeight={700} sx={{ letterSpacing: 1 }}>
              About this plant
            </Typography>
            <Typography variant="body1" color="text.primary" sx={{ lineHeight: 1.75, mt: 1, fontWeight: 500 }}>
              {plant.description}
            </Typography>
          </CardContent>
        </Card>

        {/* Right Column: Specs & Action */}
        <Stack spacing={3}>
          <Card 
            elevation={0} 
            sx={{ 
              borderRadius: '28px', 
              p: { xs: 3, md: 4 }, 
              border: '1px solid', 
              borderColor: 'divider',
              bgcolor: 'background.paper'
            }}
          >
            <Typography variant="h6" fontWeight={700} mb={3}>Plant Specifications</Typography>
            
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
              {[
                { label: 'Sunlight', val: plant.sunlight, icon: <WbSunny />, color: 'warning' },
                { label: 'Watering', val: plant.watering, icon: <WaterDrop />, color: 'info' },
                { label: 'Humidity', val: plant.humidity || 'Medium', icon: <Opacity />, color: 'primary' },
                { label: 'Temperature', val: plant.temperature || '18-24°C', icon: <Thermostat />, color: 'error' },
              ].map((spec, i) => (
                <Box 
                  key={i} 
                  sx={{ 
                    p: 2, 
                    borderRadius: '16px', 
                    bgcolor: (t) => t.palette.mode === 'dark' ? 'rgba(255,255,255,0.03)' : alpha(theme.palette.action.hover, 0.5),
                    border: '1px solid',
                    borderColor: 'divider'
                  }}
                >
                  <Typography variant="caption" color="text.secondary" fontWeight={600} display="block" mb={1}>
                    {spec.label}
                  </Typography>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <Box sx={{ color: `${spec.color}.main`, display: 'flex' }}>{spec.icon}</Box>
                    <Typography variant="body2" fontWeight={700}>{spec.val}</Typography>
                  </Stack>
                </Box>
              ))}
              
              <Box 
                sx={{ 
                  gridColumn: '1 / -1', 
                  p: 2, 
                  borderRadius: '16px', 
                  bgcolor: (t) => t.palette.mode === 'dark' ? 'rgba(255,255,255,0.03)' : alpha(theme.palette.action.hover, 0.5),
                  border: '1px solid',
                  borderColor: 'divider'
                }}
              >
                <Typography variant="caption" color="text.secondary" fontWeight={600} display="block" mb={1}>
                  Soil
                </Typography>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Spa color="success" />
                  <Typography variant="body2" fontWeight={700}>{plant.soil || 'Standard potting mix'}</Typography>
                </Stack>
              </Box>
            </Box>
          </Card>

          <Card 
            elevation={0} 
            sx={{ 
              borderRadius: '28px', 
              p: { xs: 3, md: 4 }, 
              border: '1px solid', 
              borderColor: 'divider', 
              bgcolor: (t) => alpha(t.palette.primary.main, t.palette.mode === 'dark' ? 0.1 : 0.04),
              textAlign: 'center',
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center'
            }}
          >
            <Box sx={{ width: 64, height: 64, borderRadius: '50%', bgcolor: alpha(sun, 0.2), color: moss, display: 'grid', placeItems: 'center', mb: 2 }}>
              <Spa fontSize="large" />
            </Box>
            <Typography variant="h6" fontWeight={800} mb={1}>Ready to grow this?</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3, maxWidth: 280 }}>
              Add {plant.commonName} to your indoor jungle and we'll remind you when it needs care.
            </Typography>
            <Button 
              variant="contained" 
              size="large" 
              fullWidth 
              startIcon={<Add />}
              onClick={handleAddToMyPlants}
              disabled={saving}
              sx={{ 
                borderRadius: '999px', 
                py: 1.5, 
                fontSize: '1rem',
                fontWeight: 700,
                bgcolor: sun,
                color: moss,
                boxShadow: 'none',
                '&:hover': { bgcolor: '#e6bb35', boxShadow: 'none' }
              }}
            >
              {saving ? 'Adding...' : 'Add to My Plants'}
            </Button>
          </Card>
        </Stack>
      </Box>

      <Snackbar 
        open={snack.open} 
        autoHideDuration={4000} 
        onClose={() => setSnack({ ...snack, open: false })} 
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert severity={snack.severity} sx={{ borderRadius: '12px', fontWeight: 600, boxShadow: '0 8px 24px rgba(0,0,0,0.2)' }}>
          {snack.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}