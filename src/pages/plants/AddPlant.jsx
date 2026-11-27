import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Box, Typography, Grid, Button, TextField, MenuItem, 
  Card, CardContent, Divider, CircularProgress, Alert, 
  Stack, useTheme, alpha, IconButton
} from '@mui/material';
import { 
  ArrowBack, Save, Spa, WaterDrop, CloudUpload, Close
} from '@mui/icons-material';
import { usePlants } from '../../context/PlantContext';

/* ---------- Palette (matching your other pages) ---------- */
const moss = '#1F3A2E';
const sun = '#F0C84B';

export default function AddPlant() {
  const theme = useTheme();
  const navigate = useNavigate();
  const { addPlant } = usePlants();
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // 1. All form data lives in one state object
  const [formData, setFormData] = useState({
    name: '',
    scientific: '',
    category: 'Foliage',
    location: '',
    sunlight: 'Indirect',
    water: 'Weekly',
    soil: '',
    notes: '',
    health: 'Healthy',
    image: 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=800', // Default image
  });

  // 2. Update state when the user types in text fields
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // 3. Handle Image Upload (Converts file to Base64 string)
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, image: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  // 4. Handle Submit (Connect to API)
  const handleSubmit = async (e) => {
    e.preventDefault(); 
    
    if (!formData.name.trim()) {
      setError('Plant name is required.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await addPlant(formData);
      navigate('/plants'); 
    } catch (err) {
      console.error(err);
      setError('Failed to save plant. Please check your JSON Server.');
      setLoading(false);
    }
  };

  /* Shared input styling to make the form look modern */
  const inputSx = {
    '& .MuiOutlinedInput-root': {
      borderRadius: '12px',
      bgcolor: (t) => t.palette.mode === 'dark' ? alpha(t.palette.background.paper, 0.5) : '#FAFBFA',
      '& fieldset': { borderColor: 'divider' },
      '&:hover fieldset': { borderColor: 'primary.main' },
      '&.Mui-focused fieldset': { borderColor: 'primary.main', borderWidth: '2px' },
    }
  };

  return (
    <Box sx={{ maxWidth: 1040, mx: 'auto', pb: 8 }} data-aos="fade-up">
      
      {/* Header */}
      <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 4 }}>
        <IconButton 
          onClick={() => navigate('/plants')} 
          sx={{ 
            bgcolor: 'background.paper', 
            border: '1px solid', 
            borderColor: 'divider',
            borderRadius: '14px',
            '&:hover': { bgcolor: 'action.hover' }
          }}
        >
          <ArrowBack fontSize="small" />
        </IconButton>
        <Box>
          <Typography variant="h4" fontWeight={800} color="text.primary" sx={{ letterSpacing: '-0.5px' }}>
            Add New Plant
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Grow your indoor jungle.
          </Typography>
        </Box>
      </Stack>

      {error && <Alert severity="error" sx={{ mb: 3, borderRadius: '12px' }}>{error}</Alert>}

      <form onSubmit={handleSubmit}>
        <Grid container spacing={4}>
          
          {/* Left Column: Sticky Image Upload & Preview */}
          <Grid item xs={12} md={4}>
            <Box sx={{ position: 'sticky', top: 24 }}>
              <Card 
                elevation={0} 
                sx={{ 
                  borderRadius: '28px', 
                  border: '1px solid', 
                  borderColor: 'divider',
                  bgcolor: 'background.paper',
                  overflow: 'hidden'
                }}
              >
                <Box 
                  sx={{ 
                    position: 'relative', 
                    width: '100%', 
                    paddingTop: '100%', // 1:1 Aspect Ratio
                    bgcolor: (t) => t.palette.mode === 'dark' ? 'rgba(207,224,187,0.05)' : alpha(theme.palette.primary.main, 0.03),
                    borderBottom: '1px solid',
                    borderColor: 'divider'
                  }}
                >
                  <Box 
                    component="img"
                    src={formData.image}
                    alt="Plant Preview"
                    sx={{ 
                      position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', 
                      objectFit: 'cover' 
                    }}
                  />
                  
                  {/* Upload Overlay */}
                  <Box
                    component="label"
                    sx={{
                      position: 'absolute', inset: 0,
                      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                      bgcolor: 'rgba(18,36,28,0.6)', color: '#fff',
                      opacity: 0, transition: 'opacity 0.2s',
                      cursor: 'pointer',
                      '&:hover': { opacity: 1 }
                    }}
                  >
                    <CloudUpload sx={{ fontSize: 40, mb: 1 }} />
                    <Typography variant="body2" fontWeight={600}>Change Photo</Typography>
                    <input type="file" hidden accept="image/*" onChange={handleImageUpload} />
                  </Box>
                </Box>
                
                <CardContent sx={{ p: 2.5, textAlign: 'center' }}>
                  <Typography variant="caption" color="text.secondary" fontWeight={500}>
                    Click the image to upload a custom photo. JPG, PNG or WEBP.
                  </Typography>
                </CardContent>
              </Card>
            </Box>
          </Grid>

          {/* Right Column: Form Fields */}
          <Grid item xs={12} md={8}>
            <Card 
              elevation={0} 
              sx={{ 
                borderRadius: '28px', 
                border: '1px solid', 
                borderColor: 'divider',
                bgcolor: 'background.paper',
                p: { xs: 3, md: 4 }
              }}
            >
              
              {/* Section 1: Basic Info */}
              <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 3 }}>
                <Box sx={{ width: 32, height: 32, borderRadius: '10px', bgcolor: alpha(sun, 0.2), color: moss, display: 'grid', placeItems: 'center' }}>
                  <Spa fontSize="small" />
                </Box>
                <Typography variant="h6" fontWeight={700}>Basic Information</Typography>
              </Stack>

              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <TextField sx={inputSx} fullWidth label="Plant Name" name="name" value={formData.name} onChange={handleChange} required />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField sx={inputSx} fullWidth label="Scientific Name" name="scientific" value={formData.scientific} onChange={handleChange} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField sx={inputSx} select fullWidth label="Category" name="category" value={formData.category} onChange={handleChange}>
                    <MenuItem value="Foliage">Foliage</MenuItem>
                    <MenuItem value="Succulent">Succulent</MenuItem>
                    <MenuItem value="Flowering">Flowering</MenuItem>
                    <MenuItem value="Cactus">Cactus</MenuItem>
                  </TextField>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField sx={inputSx} fullWidth label="Location" name="location" value={formData.location} onChange={handleChange} />
                </Grid>
              </Grid>

              <Divider sx={{ my: 4, borderStyle: 'dashed' }} />

              {/* Section 2: Care Details */}
              <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 3 }}>
                <Box sx={{ width: 32, height: 32, borderRadius: '10px', bgcolor: alpha(theme.palette.info.main, 0.15), color: theme.palette.info.main, display: 'grid', placeItems: 'center' }}>
                  <WaterDrop fontSize="small" />
                </Box>
                <Typography variant="h6" fontWeight={700}>Care Details</Typography>
              </Stack>

              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <TextField sx={inputSx} select fullWidth label="Sunlight Requirement" name="sunlight" value={formData.sunlight} onChange={handleChange}>
                    <MenuItem value="Low">Low Light</MenuItem>
                    <MenuItem value="Indirect">Indirect Light</MenuItem>
                    <MenuItem value="Bright">Bright Indirect</MenuItem>
                    <MenuItem value="Direct">Direct Sun</MenuItem>
                  </TextField>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField sx={inputSx} select fullWidth label="Watering" name="water" value={formData.water} onChange={handleChange}>
                    <MenuItem value="Daily">Daily</MenuItem>
                    <MenuItem value="Weekly">Weekly</MenuItem>
                    <MenuItem value="Bi-weekly">Bi-weekly</MenuItem>
                    <MenuItem value="Monthly">Monthly</MenuItem>
                  </TextField>
                </Grid>
                <Grid item xs={12}>
                  <TextField sx={inputSx} fullWidth label="Soil Type" name="soil" value={formData.soil} onChange={handleChange} />
                </Grid>
                <Grid item xs={12}>
                  <TextField sx={inputSx} fullWidth multiline rows={3} label="Notes" name="notes" value={formData.notes} onChange={handleChange} />
                </Grid>
              </Grid>

              {/* Action Buttons */}
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 5 }}>
                <Button 
                  variant="outlined" 
                  color="inherit" 
                  onClick={() => navigate('/plants')} 
                  sx={{ borderRadius: '999px', px: 3, textTransform: 'none', fontWeight: 600, borderColor: 'divider' }}
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  variant="contained" 
                  startIcon={loading ? <CircularProgress size={18} color="inherit" /> : <Save />} 
                  disabled={loading}
                  sx={{ 
                    borderRadius: '999px', 
                    px: 4, 
                    textTransform: 'none',
                    fontWeight: 700,
                    bgcolor: sun, 
                    color: moss,
                    boxShadow: 'none',
                    '&:hover': { bgcolor: '#e6bb35', boxShadow: 'none' }
                  }}
                >
                  {loading ? 'Saving...' : 'Save Plant'}
                </Button>
              </Box>

            </Card>
          </Grid>
        </Grid>
      </form>
    </Box>
  );
}