import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Typography, Card, CardContent, CardMedia, Button, TextField,
  InputAdornment, Chip, Stack, MenuItem, CircularProgress, Snackbar, Alert,
  Dialog, DialogTitle, DialogContent, DialogActions, IconButton, useTheme, alpha
} from '@mui/material';
import { 
  Search, Add, WbSunny, WaterDrop, Spa, Close, Visibility, CloudUpload 
} from '@mui/icons-material';
import { usePlants } from '../../context/PlantContext';

/* ---------- Palette (matching your other pages) ---------- */
const moss = '#1F3A2E';
const sun = '#F0C84B';

export default function PlantLibrary() {
  const theme = useTheme();
  const { plants, library, addPlant, addLibraryPlant, loading } = usePlants();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [snack, setSnack] = useState({ open: false, message: '', severity: 'success' });
  const [savingId, setSavingId] = useState(null);

  const [openModal, setOpenModal] = useState(false);
  const [savingToLibrary, setSavingToLibrary] = useState(false);
  const [newPlant, setNewPlant] = useState({
    commonName: '', scientificName: '', category: 'Flowering',
    description: '', sunlight: 'Indirect', watering: 'Weekly',
    difficulty: 'Easy', image: ''
  });

  const filteredLibrary = library.filter((plant) => {
    const matchesSearch = plant.commonName.toLowerCase().includes(search.toLowerCase()) ||
                          plant.scientificName.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === 'All' || plant.category === category;
    return matchesSearch && matchesCategory;
  });

  const handleAddToMyPlants = async (libPlant) => {
    const isAlreadyAdded = plants.some(p => p.name.toLowerCase() === libPlant.commonName.toLowerCase());

    if (isAlreadyAdded) {
      setSnack({ open: true, message: `${libPlant.commonName} is already in your collection!`, severity: 'warning' });
      return;
    }

    setSavingId(libPlant.id);
    try {
      const plantToSave = {
        name: libPlant.commonName,
        scientific: libPlant.scientificName,
        category: libPlant.category,
        image: libPlant.image,
        location: 'Not set',
        sunlight: libPlant.sunlight,
        water: libPlant.watering,
        soil: 'Standard potting mix',
        notes: libPlant.description,
        health: 'Healthy',
      };
      await addPlant(plantToSave);
      setSnack({ open: true, message: `${libPlant.commonName} added to My Plants!`, severity: 'success' });
    } catch (err) {
      setSnack({ open: true, message: 'Failed to add plant.', severity: 'error' });
    } finally {
      setSavingId(null);
    }
  };

  // Handle Image Upload for the Modal
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewPlant({ ...newPlant, image: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveToLibrary = async (e) => {
    e.preventDefault();
    if (!newPlant.commonName) return;
    setSavingToLibrary(true);
    try {
      const payload = {
        ...newPlant,
        image: newPlant.image || 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=800'
      };
      await addLibraryPlant(payload);
      setSnack({ open: true, message: `${newPlant.commonName} added to the Library!`, severity: 'success' });
      setOpenModal(false);
      setNewPlant({ commonName: '', scientificName: '', category: 'Flowering', description: '', sunlight: 'Indirect', watering: 'Weekly', difficulty: 'Easy', image: '' });
    } catch (err) {
      setSnack({ open: true, message: 'Failed to add plant to library.', severity: 'error' });
    } finally {
      setSavingToLibrary(false);
    }
  };

  /* Shared input styling */
  const inputSx = {
    '& .MuiOutlinedInput-root': {
      borderRadius: '12px',
      bgcolor: (t) => t.palette.mode === 'dark' ? alpha(t.palette.background.paper, 0.5) : '#FAFBFA',
      '& fieldset': { borderColor: 'divider' },
      '&:hover fieldset': { borderColor: 'primary.main' },
      '&.Mui-focused fieldset': { borderColor: 'primary.main', borderWidth: '2px' },
    }
  };

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}><CircularProgress /></Box>;

  return (
    <Box data-aos="fade-up" sx={{ maxWidth: 1400, mx: 'auto', pb: 8 }}>
      
      {/* Header */}
      <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={2} sx={{ mb: 4 }}>
        <Box>
          <Typography variant="h4" fontWeight={800} color="text.primary" sx={{ letterSpacing: '-0.5px' }}>
            Plant Library
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Discover and manage plants for the future ({filteredLibrary.length} plants).
          </Typography>
        </Box>
        <Button 
          variant="contained" 
          startIcon={<Add />} 
          onClick={() => setOpenModal(true)} 
          sx={{ 
            borderRadius: '999px', 
            px: 3, 
            py: 1.1, 
            fontWeight: 700,
            bgcolor: sun,
            color: moss,
            boxShadow: 'none',
            '&:hover': { bgcolor: '#e6bb35', boxShadow: 'none' }
          }}
        >
          Add to Library
        </Button>
      </Stack>

      {/* Search + Filter */}
      <Card 
        elevation={0} 
        sx={{ 
          p: 2.5, 
          mb: 4, 
          borderRadius: '28px', 
          border: '1px solid', 
          borderColor: 'divider',
          bgcolor: 'background.paper'
        }}
      >
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '2fr 1fr' }, gap: 2 }}>
          <TextField
            sx={inputSx}
            fullWidth 
            size="small" 
            placeholder="Search by name or species..."
            value={search} 
            onChange={(e) => setSearch(e.target.value)}
            InputProps={{ 
              startAdornment: (
                <InputAdornment position="start">
                  <Search color="action" fontSize="small" />
                </InputAdornment>
              ) 
            }}
          />
          <TextField
            sx={inputSx}
            select 
            fullWidth 
            size="small" 
            label="Category" 
            value={category} 
            onChange={(e) => setCategory(e.target.value)}
          >
            {['All', 'Flowering', 'Medicinal', 'Foliage', 'Succulent'].map((opt) => (
              <MenuItem key={opt} value={opt}>{opt}</MenuItem>
            ))}
          </TextField>
        </Box>
      </Card>

      {/* Cards Grid */}
      {filteredLibrary.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 8, bgcolor: 'background.paper', borderRadius: '28px', border: '1px dashed', borderColor: 'divider' }}>
          <Typography variant="h6" color="text.secondary">No plants found matching your search.</Typography>
        </Box>
      ) : (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, 1fr)',
              md: 'repeat(3, 1fr)',
              lg: 'repeat(4, 1fr)',
              xl: 'repeat(5, 1fr)',
            },
            gap: 3,
            alignItems: 'stretch',
          }}
        >
          {filteredLibrary.map((plant) => (
            <Card
              key={plant.id}
              elevation={0}
              sx={{
                height: 380,
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                borderRadius: '28px',
                border: '1px solid',
                borderColor: 'divider',
                overflow: 'hidden',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: '0 12px 24px rgba(18,36,28,0.10)',
                },
              }}
            >
              {/* Image */}
              <Box sx={{ position: 'relative', height: 180, flexShrink: 0, overflow: 'hidden' }}>
                <CardMedia
                  component="img"
                  image={plant.image}
                  alt={plant.commonName}
                  sx={{ 
                    height: '100%', 
                    width: '100%', 
                    objectFit: 'cover',
                    transition: 'transform 0.4s ease',
                    '&:hover': { transform: 'scale(1.05)' }
                  }}
                />
                <Chip
                  label={plant.difficulty}
                  size="small"
                  variant="outlined"
                  sx={{
                    position: 'absolute', 
                    top: 12, 
                    right: 12, 
                    fontWeight: 700,
                    bgcolor: 'background.paper', 
                    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                    color: plant.difficulty === 'Easy' ? 'success.dark' : plant.difficulty === 'Medium' ? 'warning.dark' : 'error.dark',
                    borderColor: plant.difficulty === 'Easy' ? 'success.main' : plant.difficulty === 'Medium' ? 'warning.main' : 'error.main',
                    '& .MuiChip-label': { color: 'inherit' }
                  }}
                />
              </Box>

              {/* Content */}
              <CardContent sx={{ p: 2.5, flexGrow: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                <Box sx={{ mb: 1.5, minHeight: 48 }}>
                  <Typography variant="h6" fontWeight={700} noWrap title={plant.commonName}>{plant.commonName}</Typography>
                  <Typography variant="caption" color="text.secondary" fontStyle="italic" display="block" noWrap>{plant.scientificName}</Typography>
                </Box>

                <Stack direction="row" spacing={2.5} sx={{ mb: 2 }}>
                  <Typography variant="caption" sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }} color="text.secondary" fontWeight={500}>
                    <WbSunny fontSize="small" sx={{ color: sun }} /> {plant.sunlight}
                  </Typography>
                  <Typography variant="caption" sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }} color="text.secondary" fontWeight={500}>
                    <WaterDrop fontSize="small" color="info" /> {plant.watering}
                  </Typography>
                </Stack>

                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pt: 2, borderTop: '1px solid', borderColor: 'divider', mt: 'auto' }}>
                  <Chip 
                    label={plant.category} 
                    size="small" 
                    variant="outlined" 
                    color="primary" 
                    sx={{ fontSize: '0.7rem', height: 24, fontWeight: 600, borderRadius: '6px' }} 
                  />

                  <Stack direction="row" spacing={1}>
                    <IconButton 
                      size="small" 
                      onClick={() => navigate(`/library/${plant.id}`)} 
                      sx={{ bgcolor: 'action.hover', borderRadius: '10px', color: 'text.secondary', '&:hover': { color: 'primary.main' } }}
                    >
                      <Visibility fontSize="small" />
                    </IconButton>
                    <Button
                      variant="contained"
                      size="small"
                      onClick={() => handleAddToMyPlants(plant)}
                      disabled={savingId === plant.id}
                      sx={{ 
                        borderRadius: '999px', 
                        px: 2, 
                        fontSize: '0.75rem', 
                        fontWeight: 700,
                        bgcolor: sun,
                        color: moss,
                        boxShadow: 'none',
                        '&:hover': { bgcolor: '#e6bb35', boxShadow: 'none' }
                      }}
                    >
                      {savingId === plant.id ? '...' : 'Add'}
                    </Button>
                  </Stack>
                </Box>
              </CardContent>
            </Card>
          ))}
        </Box>
      )}

      {/* Add to Library Modal */}
      <Dialog 
        open={openModal} 
        onClose={() => setOpenModal(false)} 
        fullWidth 
        maxWidth="sm" 
        PaperProps={{ sx: { borderRadius: '28px', p: 1 } }}
      >
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 800, pb: 1 }}>
          Add New Plant to Library
          <IconButton onClick={() => setOpenModal(false)} size="small" sx={{ borderRadius: '12px', bgcolor: 'action.hover' }}>
            <Close fontSize="small" />
          </IconButton>
        </DialogTitle>
        <form onSubmit={handleSaveToLibrary}>
          <DialogContent sx={{ pt: 1.5 }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, mt: 0.5 }}>
              
              <TextField sx={inputSx} fullWidth label="Common Name" value={newPlant.commonName} onChange={(e) => setNewPlant({ ...newPlant, commonName: e.target.value })} required />
              <TextField sx={inputSx} fullWidth label="Scientific Name" value={newPlant.scientificName} onChange={(e) => setNewPlant({ ...newPlant, scientificName: e.target.value })} />

              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                <TextField sx={inputSx} select fullWidth label="Category" value={newPlant.category} onChange={(e) => setNewPlant({ ...newPlant, category: e.target.value })}>
                  <MenuItem value="Flowering">Flowering</MenuItem>
                  <MenuItem value="Medicinal">Medicinal</MenuItem>
                  <MenuItem value="Foliage">Foliage</MenuItem>
                  <MenuItem value="Succulent">Succulent</MenuItem>
                </TextField>
                <TextField sx={inputSx} select fullWidth label="Difficulty" value={newPlant.difficulty} onChange={(e) => setNewPlant({ ...newPlant, difficulty: e.target.value })}>
                  <MenuItem value="Easy">Easy</MenuItem>
                  <MenuItem value="Medium">Medium</MenuItem>
                  <MenuItem value="Hard">Hard</MenuItem>
                </TextField>
              </Box>

              {/* Image Upload Section in Modal */}
              <Box sx={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: 3, 
                p: 2, 
                border: '1px dashed', 
                borderColor: 'divider', 
                borderRadius: '16px',
                bgcolor: (t) => t.palette.mode === 'dark' ? 'rgba(207,224,187,0.05)' : alpha(theme.palette.primary.main, 0.03),
              }}>
                <Box 
                  component="img"
                  src={newPlant.image || 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=800'} 
                  sx={{ width: 80, height: 80, borderRadius: '12px', objectFit: 'cover' }}
                />
                <Box>
                  <Button 
                    variant="outlined" 
                    component="label" 
                    startIcon={<CloudUpload />} 
                    size="small"
                    sx={{ borderRadius: '999px', textTransform: 'none', fontWeight: 600, borderColor: 'divider', color: 'text.primary' }}
                  >
                    Upload Image
                    <input type="file" hidden accept="image/*" onChange={handleImageUpload} />
                  </Button>
                  <Typography variant="caption" display="block" color="text.secondary" sx={{ mt: 1, fontWeight: 500 }}>
                    JPG, PNG or WEBP
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                <TextField sx={inputSx} select fullWidth label="Sunlight" value={newPlant.sunlight} onChange={(e) => setNewPlant({ ...newPlant, sunlight: e.target.value })}>
                  <MenuItem value="Full Sun">Full Sun</MenuItem>
                  <MenuItem value="Partial Sun">Partial Sun</MenuItem>
                  <MenuItem value="Indirect">Indirect</MenuItem>
                  <MenuItem value="Low">Low</MenuItem>
                </TextField>
                <TextField sx={inputSx} select fullWidth label="Watering" value={newPlant.watering} onChange={(e) => setNewPlant({ ...newPlant, watering: e.target.value })}>
                  <MenuItem value="Daily">Daily</MenuItem>
                  <MenuItem value="Weekly">Weekly</MenuItem>
                  <MenuItem value="Bi-weekly">Bi-weekly</MenuItem>
                  <MenuItem value="Monthly">Monthly</MenuItem>
                </TextField>
              </Box>

              <TextField sx={inputSx} fullWidth label="Description" multiline rows={3} value={newPlant.description} onChange={(e) => setNewPlant({ ...newPlant, description: e.target.value })} />
            </Box>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3, pt: 1 }}>
            <Button 
              onClick={() => setOpenModal(false)} 
              sx={{ borderRadius: '999px', textTransform: 'none', fontWeight: 600, color: 'text.secondary', px: 2.5 }}
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              variant="contained" 
              disabled={savingToLibrary} 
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
              {savingToLibrary ? 'Saving...' : 'Save to Library'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Alert Toast */}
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