import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { 
  Box, Typography, Button, TextField, MenuItem, 
  InputAdornment, Card, CardContent, CardMedia, Chip, 
  IconButton, Stack, Pagination, useTheme, useMediaQuery,
  CircularProgress, Alert, Dialog, DialogTitle, DialogContent, DialogActions,
  Tooltip, alpha
} from '@mui/material';
import { 
  Add, Search, Visibility, Edit, Delete,
  WbSunny, WaterDrop, LocationOn,
  CheckCircle, Warning, Error as ErrorIcon,
  Sort as SortIcon, Spa
} from '@mui/icons-material';
import { usePlants } from '../../context/PlantContext';

const moss = '#1F3A2E';
const sun = '#F0C84B';

const healthConfig = {
  'Healthy': { color: 'success', icon: <CheckCircle sx={{ fontSize: 15 }} /> },
  'Needs Attention': { color: 'error', icon: <Warning sx={{ fontSize: 15 }} /> },
  'Under Observation': { color: 'warning', icon: <ErrorIcon sx={{ fontSize: 15 }} /> },
};

export default function MyPlants() {
  const { plants, loading, error, deletePlant } = usePlants();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialSearch = searchParams.get('q') || '';

  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState('All');
  const [health, setHealth] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  
  const [deleteId, setDeleteId] = useState(null);
  const [deleteName, setDeleteName] = useState('');

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  useEffect(() => {
    const q = searchParams.get('q') || '';
    setSearch(q);
  }, [searchParams]);

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deletePlant(deleteId);
    } catch (err) {
      console.error("Failed to delete:", err);
      alert("Failed to delete the plant. Please check the console.");
    } finally {
      setDeleteId(null);
      setDeleteName('');
    }
  };

  const filteredPlants = plants
    .filter((plant) => {
      const matchesSearch = plant.name.toLowerCase().includes(search.toLowerCase()) || 
                            (plant.scientific && plant.scientific.toLowerCase().includes(search.toLowerCase()));
      const matchesCategory = category === 'All' || plant.category === category;
      const matchesHealth = health === 'All' || plant.health === health;
      return matchesSearch && matchesCategory && matchesHealth;
    })
    .sort((a, b) => {
      if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
      if (sortBy === 'name-desc') return b.name.localeCompare(a.name);
      return b.id - a.id;
    });

  const inputSx = {
    '& .MuiOutlinedInput-root': {
      borderRadius: '12px',
      bgcolor: (t) => t.palette.mode === 'dark' ? alpha(t.palette.background.paper, 0.5) : '#FAFBFA',
      '& fieldset': { borderColor: 'divider' },
      '&:hover fieldset': { borderColor: 'primary.main' },
      '&.Mui-focused fieldset': { borderColor: 'primary.main', borderWidth: '2px' },
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) return <Alert severity="error" sx={{ mt: 2, borderRadius: '12px' }}>{error}</Alert>;

  return (
    <Box data-aos="fade-up" sx={{ maxWidth: 1400, mx: 'auto', pb: 8 }}>
      
      {/* Header */}
      <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={2} sx={{ mb: 4 }}>
        <Box>
          <Typography variant="h4" fontWeight={800} color="text.primary" sx={{ letterSpacing: '-0.5px' }}>
            My Plants
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Manage and track your botanical collection ({filteredPlants.length} {filteredPlants.length === 1 ? 'plant' : 'plants'}).
          </Typography>
        </Box>
        <Button 
          variant="contained" 
          startIcon={<Add />} 
          onClick={() => navigate('/plants/add')} 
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
          Add New Plant
        </Button>
      </Stack>

      {/* Filter Bar */}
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
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '2fr 1fr 1fr 1fr' }, gap: 2 }}>
          <TextField
            sx={inputSx}
            fullWidth 
            size="small" 
            placeholder="Search by plant name or species..."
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
            {['All', 'Foliage', 'Succulent', 'Flowering', 'Cactus'].map((opt) => (
              <MenuItem key={opt} value={opt}>{opt}</MenuItem>
            ))}
          </TextField>
          <TextField 
            sx={inputSx}
            select 
            fullWidth 
            size="small" 
            label="Health Status" 
            value={health} 
            onChange={(e) => setHealth(e.target.value)} 
          >
            {['All', 'Healthy', 'Needs Attention', 'Under Observation'].map((opt) => (
              <MenuItem key={opt} value={opt}>{opt}</MenuItem>
            ))}
          </TextField>
          <TextField
            sx={inputSx}
            select
            fullWidth
            size="small"
            label="Sort By"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SortIcon fontSize="small" color="action" />
                </InputAdornment>
              )
            }}
          >
            <MenuItem value="newest">Newest First</MenuItem>
            <MenuItem value="name-asc">Name (A-Z)</MenuItem>
            <MenuItem value="name-desc">Name (Z-A)</MenuItem>
          </TextField>
        </Box>
      </Card>

      {/* Grid */}
      {filteredPlants.length === 0 ? (
        <Box sx={{ 
          textAlign: 'center', 
          py: 10, 
          px: 3,
          bgcolor: 'background.paper', 
          borderRadius: '28px', 
          border: '1px dashed', 
          borderColor: 'divider' 
        }}>
          <Box sx={{ width: 64, height: 64, borderRadius: '50%', bgcolor: alpha(sun, 0.15), color: moss, display: 'grid', placeItems: 'center', mx: 'auto', mb: 2 }}>
            <Spa sx={{ fontSize: 32 }} />
          </Box>
          <Typography variant="h6" fontWeight={700} color="text.primary" gutterBottom>
            No plants match your filters
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Try adjusting your search query or clearing active filters.
          </Typography>
          <Button 
            variant="outlined" 
            onClick={() => { setSearch(''); setCategory('All'); setHealth('All'); }} 
            sx={{ borderRadius: '999px', px: 3, textTransform: 'none', fontWeight: 600, borderColor: 'divider', color: 'text.primary' }}
          >
            Clear All Filters
          </Button>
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
            },
            gap: 3,
            alignItems: 'stretch',
          }}
        >
          {filteredPlants.map((plant, index) => {
            const status = healthConfig[plant.health] || healthConfig['Healthy'];
            
            return (
              <Card 
                key={plant.id} 
                elevation={0} 
                data-aos="zoom-in-up" 
                data-aos-delay={Math.min(index * 40, 300)}
                sx={{ 
                  height: '100%', 
                  display: 'flex', 
                  flexDirection: 'column',
                  borderRadius: '28px', 
                  border: '1px solid', 
                  borderColor: 'divider',
                  bgcolor: 'background.paper',
                  overflow: 'hidden',
                  transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                  '&:hover': { 
                    transform: 'translateY(-6px)', 
                    boxShadow: '0 14px 28px rgba(18,36,28,0.10)',
                    borderColor: 'primary.light',
                    '& .plant-card-img': { transform: 'scale(1.05)' }
                  }
                }}
              >
                {/* Image + Floating Status Badge */}
                <Box sx={{ position: 'relative', overflow: 'hidden', height: 210, bgcolor: 'action.hover' }}>
                  <CardMedia
                    component="img"
                    image={plant.image || 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=800'}
                    alt={plant.name}
                    className="plant-card-img"
                    sx={{ 
                      objectFit: 'cover', 
                      width: '100%',
                      height: '100%',
                      transition: 'transform 0.4s ease'
                    }}
                  />
                  <Box
                    sx={{
                      position: 'absolute',
                      top: 12,
                      right: 12,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 0.6,
                      bgcolor: (theme) => alpha(theme.palette.background.paper, 0.92),
                      backdropFilter: 'blur(6px)',
                      px: 1.25,
                      py: 0.45,
                      borderRadius: '999px',
                      boxShadow: '0 2px 10px rgba(0,0,0,0.12)',
                      color: `${status.color}.main`,
                      border: '1px solid',
                      borderColor: (theme) => alpha(theme.palette[status.color].main, 0.3),
                    }}
                  >
                    {status.icon}
                    <Typography variant="caption" fontWeight={700} sx={{ fontSize: '0.7rem', letterSpacing: 0.2 }}>
                      {plant.health}
                    </Typography>
                  </Box>
                </Box>

                {/* Card Content */}
                <CardContent sx={{ p: 2.5, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                  <Box sx={{ mb: 2 }}>
                    <Typography 
                      variant="h6" 
                      fontWeight={700} 
                      noWrap 
                      title={plant.name}
                      sx={{ lineHeight: 1.3, color: 'text.primary' }}
                    >
                      {plant.name}
                    </Typography>
                    <Typography 
                      variant="caption" 
                      color="text.secondary" 
                      sx={{ fontStyle: 'italic', display: 'block', mt: 0.4 }} 
                      noWrap
                    >
                      {plant.scientific || 'Unknown species'}
                    </Typography>
                  </Box>

                  <Stack spacing={1.5} sx={{ mb: 2.5, flexGrow: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'text.secondary' }}>
                      <LocationOn sx={{ fontSize: 18, color: 'text.disabled' }} />
                      <Typography variant="body2" fontWeight={500} noWrap>{plant.location || 'No location set'}</Typography>
                    </Box>
                    <Stack direction="row" spacing={2}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, color: 'text.secondary' }}>
                        <WbSunny sx={{ fontSize: 18, color: 'warning.main' }} />
                        <Typography variant="body2" fontWeight={500}>{plant.sunlight}</Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, color: 'text.secondary' }}>
                        <WaterDrop sx={{ fontSize: 18, color: 'info.main' }} />
                        <Typography variant="body2" fontWeight={500}>{plant.water}</Typography>
                      </Box>
                    </Stack>
                  </Stack>

                  {/* Footer Actions */}
                  <Box sx={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center', 
                    pt: 2, 
                    borderTop: '1px solid', 
                    borderColor: 'divider', 
                    mt: 'auto' 
                  }}>
                    <Chip 
                      label={plant.category} 
                      size="small" 
                      variant="outlined" 
                      color="primary" 
                      sx={{ fontSize: '0.72rem', fontWeight: 600, height: 24, borderRadius: '6px' }} 
                    />
                    
                    <Stack direction="row" spacing={0.5}>
                      <Tooltip title="View Details">
                        <IconButton 
                          size="small" 
                          onClick={() => navigate(`/plants/${plant.id}`)} 
                          sx={{ bgcolor: 'action.hover', borderRadius: '10px', color: 'text.secondary', '&:hover': { bgcolor: 'primary.main', color: 'white' } }}
                        >
                          <Visibility sx={{ fontSize: 18 }} />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Edit Plant">
                        <IconButton 
                          size="small" 
                          onClick={() => navigate(`/plants/${plant.id}/edit`)} 
                          sx={{ bgcolor: 'action.hover', borderRadius: '10px', color: 'text.secondary', '&:hover': { bgcolor: 'info.main', color: 'white' } }}
                        >
                          <Edit sx={{ fontSize: 18 }} />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete Plant">
                        <IconButton 
                          size="small" 
                          onClick={() => { setDeleteId(plant.id); setDeleteName(plant.name); }} 
                          sx={{ bgcolor: 'action.hover', borderRadius: '10px', color: 'text.secondary', '&:hover': { bgcolor: 'error.main', color: 'white' } }}
                        >
                          <Delete sx={{ fontSize: 18 }} />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  </Box>
                </CardContent>
              </Card>
            );
          })}
        </Box>
      )}

      {/* Pagination */}
      {filteredPlants.length > 0 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 6, mb: 2 }}>
          <Pagination 
            count={1} 
            color="primary" 
            shape="rounded" 
            size={isMobile ? 'small' : 'medium'} 
            sx={{ 
              '& .MuiPaginationItem-root': { borderRadius: '10px', fontWeight: 600 } 
            }}
          />
        </Box>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog 
        open={!!deleteId} 
        onClose={() => setDeleteId(null)} 
        PaperProps={{ sx: { borderRadius: '24px', p: 1 } }}
      >
        <DialogTitle sx={{ fontWeight: 800 }}>Delete Plant?</DialogTitle>
        <DialogContent>
          <Typography color="text.secondary">
            Are you sure you want to delete <strong>{deleteName}</strong>? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button 
            onClick={() => setDeleteId(null)} 
            sx={{ borderRadius: '999px', textTransform: 'none', fontWeight: 600, color: 'text.secondary' }}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleDelete} 
            color="error" 
            variant="contained" 
            sx={{ borderRadius: '999px', textTransform: 'none', fontWeight: 700 }}
          >
            Delete Plant
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}