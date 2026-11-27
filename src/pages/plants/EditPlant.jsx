import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Box, Typography, Grid, Button, TextField, MenuItem, 
  Card, CardContent, Divider, CircularProgress, Alert, 
  Dialog, DialogTitle, DialogContent, DialogActions, 
  Stack, useTheme, alpha, IconButton
} from '@mui/material';
import { 
  ArrowBack, Save, Spa, WaterDrop, Delete, CloudUpload, WarningAmber
} from '@mui/icons-material';
import { usePlants } from '../../context/PlantContext';

/* ---------- Palette (matching your other pages) ---------- */
const moss = '#1F3A2E';
const sun = '#F0C84B';

export default function EditPlant() {
  const theme = useTheme();
  const { id } = useParams();
  const navigate = useNavigate();
  const { getPlantById, updatePlant, deletePlant } = usePlants();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Empty state initially, will be filled by API
  const [formData, setFormData] = useState({
    name: '', scientific: '', category: 'Foliage',
    location: '', sunlight: 'Indirect', water: 'Weekly', 
    soil: '', notes: '', health: 'Healthy', image: ''
  });

  // Fetch plant data on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getPlantById(id);
        setFormData({
          ...data,
          scientific: data.scientific || '',
          location: data.location || '',
          soil: data.soil || '',
          notes: data.notes || ''
        });
      } catch (err) {
        setError('Failed to load plant details.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Handle Image Upload (Converts file to Base64 string)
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return setError('Plant name is required.');

    setSaving(true);
    setError(null);
    try {
      await updatePlant(id, formData);
      navigate('/plants');
    } catch (err) {
      setError('Failed to update plant.');
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await deletePlant(id);
      navigate('/plants');
    } catch (err) {
      setError('Failed to delete plant.');
      setConfirmDelete(false);
    }
  };

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}><CircularProgress /></Box>;
  
  if (error && !formData.name) {
    return <Alert severity="error" action={<Button onClick={() => navigate('/plants')}>Go Back</Button>}>{error}</Alert>;
  }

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
            Edit Plant
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Update details for {formData.name}.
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
                  overflow: 'hidden',
                  mb: 3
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

              {/* Danger Zone */}
              <Card 
                elevation={0} 
                sx={{ 
                  borderRadius: '24px', 
                  border: '1px dashed', 
                  borderColor: 'error.main',
                  bgcolor: (t) => alpha(t.palette.error.main, t.palette.mode === 'dark' ? 0.1 : 0.04),
                  p: 2.5
                }}
              >
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                  <WarningAmber color="error" fontSize="small" />
                  <Typography variant="subtitle2" fontWeight={700} color="error.main">Danger Zone</Typography>
                </Stack>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
                  Once deleted, all data for this plant will be permanently lost.
                </Typography>
                <Button 
                  onClick={() => setConfirmDelete(true)} 
                  variant="outlined" 
                  color="error" 
                  startIcon={<Delete />} 
                  fullWidth
                  sx={{ borderRadius: '999px', textTransform: 'none', fontWeight: 600 }}
                >
                  Delete Plant
                </Button>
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
                <Grid item xs={12} sm={6}>
                  <TextField sx={inputSx} select fullWidth label="Health Status" name="health" value={formData.health} onChange={handleChange}>
                    <MenuItem value="Healthy">Healthy</MenuItem>
                    <MenuItem value="Needs Attention">Needs Attention</MenuItem>
                    <MenuItem value="Under Observation">Under Observation</MenuItem>
                  </TextField>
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
                  <TextField sx={inputSx} select fullWidth label="Sunlight" name="sunlight" value={formData.sunlight} onChange={handleChange}>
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
                  startIcon={saving ? <CircularProgress size={18} color="inherit" /> : <Save />} 
                  disabled={saving}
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
                  {saving ? 'Saving...' : 'Save Changes'}
                </Button>
              </Box>

            </Card>
          </Grid>
        </Grid>
      </form>

      {/* Modern Delete Confirmation Dialog */}
      <Dialog 
        open={confirmDelete} 
        onClose={() => setConfirmDelete(false)}
        PaperProps={{ sx: { borderRadius: '24px', p: 1 } }}
      >
        <DialogTitle sx={{ fontWeight: 800 }}>Delete Plant?</DialogTitle>
        <DialogContent>
          <Typography color="text.secondary">
            Are you sure you want to delete <strong>{formData.name}</strong>? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2, pt: 0 }}>
          <Button 
            onClick={() => setConfirmDelete(false)} 
            sx={{ borderRadius: '999px', textTransform: 'none', fontWeight: 600, color: 'text.secondary' }}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleDelete} 
            color="error" 
            variant="contained" 
            startIcon={<Delete />}
            sx={{ borderRadius: '999px', textTransform: 'none', fontWeight: 700 }}
          >
            Delete Plant
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}