import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { 
  Box, Typography, Grid, Button, TextField, MenuItem, 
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
    try {
      await deletePlant(deleteId);
    } catch (err) {
      console.error("Failed to delete", err);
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

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) return <Alert severity="error" sx={{ mt: 2, borderRadius: 3 }}>{error}</Alert>;

  return (
    <Box data-aos="fade-up" sx={{ pb: 4 }}>
      {/* Header */}
      <Box sx={{ 
        display: 'flex', 
        flexDirection: { xs: 'column', sm: 'row' }, 
        justifyContent: 'space-between', 
        alignItems: { xs: 'stretch', sm: 'center' }, 
        mb: 4, 
        gap: 2 
      }}>
        <Box>
          <Typography variant="h4" fontWeight={700} color="primary.dark" sx={{ letterSpacing: '-0.5px' }}>
            My Plants
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5 }}>
            Manage and track your botanical collection ({filteredPlants.length} {filteredPlants.length === 1 ? 'plant' : 'plants'}).
          </Typography>
        </Box>
        <Button 
          variant="contained" 
          startIcon={<Add />} 
          onClick={() => navigate('/plants/add')} 
          sx={{ 
            px: 3, 
            py: 1.2, 
            borderRadius: 2.5, 
            fontWeight: 600,
            boxShadow: '0 4px 14px rgba(71, 118, 83, 0.25)',
            alignSelf: { xs: 'flex-start', sm: 'auto' }
          }}
        >
          Add New Plant
        </Button>
      </Box>

      {/* Filter Bar */}
      <Card 
        elevation={0} 
        sx={{ 
          p: 2.5, 
          mb: 4, 
          borderRadius: 4, 
          border: '1px solid', 
          borderColor: 'divider',
          bgcolor: 'background.paper'
        }}
      >
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth 
              size="small" 
              placeholder="Search by plant name or species..."
              value={search} 
              onChange={(e) => setSearch(e.target.value)}
              InputProps={{ 
                startAdornment: <InputAdornment position="start"><Search color="action" fontSize="small" /></InputAdornment> 
              }}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2.5 } }}
            />
          </Grid>
          <Grid item xs={12} sm={4} md={2.5}>
            <TextField 
              select 
              fullWidth 
              size="small" 
              label="Category" 
              value={category} 
              onChange={(e) => setCategory(e.target.value)} 
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2.5 } }}
            >
              {['All', 'Foliage', 'Succulent', 'Flowering', 'Cactus'].map((opt) => (
                <MenuItem key={opt} value={opt}>{opt}</MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={4} md={2.5}>
            <TextField 
              select 
              fullWidth 
              size="small" 
              label="Health Status" 
              value={health} 
              onChange={(e) => setHealth(e.target.value)} 
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2.5 } }}
            >
              {['All', 'Healthy', 'Needs Attention', 'Under Observation'].map((opt) => (
                <MenuItem key={opt} value={opt}>{opt}</MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={4} md={3}>
            <TextField
              select
              fullWidth
              size="small"
              label="Sort By"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              InputProps={{
                startAdornment: <InputAdornment position="start"><SortIcon fontSize="small" color="action" /></InputAdornment>
              }}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2.5 } }}
            >
              <MenuItem value="newest">Newest First</MenuItem>
              <MenuItem value="name-asc">Name (A-Z)</MenuItem>
              <MenuItem value="name-desc">Name (Z-A)</MenuItem>
            </TextField>
          </Grid>
        </Grid>
      </Card>

      {/* Grid */}
      {filteredPlants.length === 0 ? (
        <Box sx={{ 
          textAlign: 'center', 
          py: 10, 
          px: 3,
          bgcolor: 'background.paper', 
          borderRadius: 4, 
          border: '1px dashed', 
          borderColor: 'divider' 
        }}>
          <Spa sx={{ fontSize: 48, color: 'text.disabled', mb: 1.5 }} />
          <Typography variant="h6" fontWeight={600} color="text.primary" gutterBottom>
            No plants match your filters
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
            Try adjusting your search query or clearing active filters.
          </Typography>
          <Button 
            variant="outlined" 
            onClick={() => { setSearch(''); setCategory('All'); setHealth('All'); }} 
            sx={{ borderRadius: 2, px: 3 }}
          >
            Clear All Filters
          </Button>
        </Box>
      ) : (
        <Grid container spacing={3}>
          {filteredPlants.map((plant, index) => {
            const status = healthConfig[plant.health] || healthConfig['Healthy'];
            
            return (
              <Grid item xs={12} sm={6} md={4} lg={3} key={plant.id} data-aos="zoom-in-up" data-aos-delay={Math.min(index * 40, 300)}>
                <Card elevation={0} sx={{ 
                  height: '100%', 
                  display: 'flex', 
                  flexDirection: 'column',
                  borderRadius: 4, 
                  border: '1px solid', 
                  borderColor: 'divider',
                  overflow: 'hidden',
                  transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                  '&:hover': { 
                    transform: 'translateY(-6px)', 
                    boxShadow: '0 14px 28px rgba(36, 75, 56, 0.1)',
                    borderColor: 'primary.light',
                    '& .plant-card-img': { transform: 'scale(1.05)' }
                  }
                }}>
                  
                  {/* Image + Floating Status Badge */}
                  <Box sx={{ position: 'relative', overflow: 'hidden', height: 210, bgcolor: 'action.hover' }}>
                    <CardMedia
                      component="img"
                      height="210"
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
                        borderRadius: 99,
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

                    <Stack spacing={1.2} sx={{ mb: 2.5, flexGrow: 1 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'text.secondary' }}>
                        <LocationOn sx={{ fontSize: 17, color: 'text.disabled' }} />
                        <Typography variant="body2" noWrap>{plant.location || 'No location set'}</Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6, color: 'text.secondary' }}>
                          <WbSunny sx={{ fontSize: 17, color: 'warning.main' }} />
                          <Typography variant="body2">{plant.sunlight}</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6, color: 'text.secondary' }}>
                          <WaterDrop sx={{ fontSize: 17, color: 'info.main' }} />
                          <Typography variant="body2">{plant.water}</Typography>
                        </Box>
                      </Box>
                    </Stack>

                    {/* Footer Actions */}
                    <Box sx={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center', 
                      pt: 1.75, 
                      borderTop: '1px solid', 
                      borderColor: 'divider', 
                      mt: 'auto' 
                    }}>
                      <Chip 
                        label={plant.category} 
                        size="small" 
                        variant="outlined" 
                        color="primary" 
                        sx={{ fontSize: '0.72rem', fontWeight: 600, height: 24, borderRadius: 1.5 }} 
                      />
                      
                      <Stack direction="row" spacing={0.5}>
                        <Tooltip title="View Details">
                          <IconButton 
                            size="small" 
                            color="primary" 
                            onClick={() => navigate(`/plants/${plant.id}`)} 
                            sx={{ bgcolor: 'action.hover', '&:hover': { bgcolor: 'primary.main', color: 'white' } }}
                          >
                            <Visibility sx={{ fontSize: 18 }} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Edit Plant">
                          <IconButton 
                            size="small" 
                            color="info" 
                            onClick={() => navigate(`/plants/${plant.id}/edit`)} 
                            sx={{ bgcolor: 'action.hover', '&:hover': { bgcolor: 'info.main', color: 'white' } }}
                          >
                            <Edit sx={{ fontSize: 18 }} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete Plant">
                          <IconButton 
                            size="small" 
                            color="error" 
                            onClick={() => { setDeleteId(plant.id); setDeleteName(plant.name); }} 
                            sx={{ bgcolor: 'action.hover', '&:hover': { bgcolor: 'error.main', color: 'white' } }}
                          >
                            <Delete sx={{ fontSize: 18 }} />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}

      {/* Pagination */}
      {filteredPlants.length > 0 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 6, mb: 2 }}>
          <Pagination count={1} color="primary" shape="rounded" size={isMobile ? 'small' : 'medium'} />
        </Box>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteId} onClose={() => setDeleteId(null)} PaperProps={{ sx: { borderRadius: 3, p: 0.5 } }}>
        <DialogTitle sx={{ fontWeight: 700 }}>Delete Plant?</DialogTitle>
        <DialogContent>
          <Typography color="text.secondary">
            Are you sure you want to delete <strong>{deleteName}</strong>? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setDeleteId(null)} color="inherit" sx={{ borderRadius: 2 }}>Cancel</Button>
          <Button onClick={handleDelete} color="error" variant="contained" sx={{ borderRadius: 2 }}>Delete</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}