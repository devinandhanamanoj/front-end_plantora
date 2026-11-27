import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Box, Typography, Button, Card, CardContent, Chip, 
  Tabs, Tab, Divider, List, ListItem, ListItemText, ListItemIcon,
  CircularProgress, Alert, Dialog, DialogTitle, DialogContent, DialogActions,
  Stack, Tooltip, alpha, useTheme, IconButton
} from '@mui/material';
import { 
  Edit, Delete, ArrowBack, WbSunny, WaterDrop, 
  LocationOn, Terrain, CheckCircle, LocalFlorist, 
  PictureAsPdf, MedicalServices, Timeline, Height, Spa, Notes as NotesIcon,
  Warning, Error as ErrorIcon
} from '@mui/icons-material';
import { usePlants } from '../../context/PlantContext';
import { useTasks } from '../../context/TaskContext';
import { useGrowth } from '../../context/GrowthContext';

/* ---------- Palette (matching your other pages) ---------- */
const moss = '#1F3A2E';
const sun = '#F0C84B';

const healthConfig = {
  'Healthy': { color: 'success', icon: <CheckCircle sx={{ fontSize: 15 }} /> },
  'Needs Attention': { color: 'error', icon: <Warning sx={{ fontSize: 15 }} /> },
  'Under Observation': { color: 'warning', icon: <ErrorIcon sx={{ fontSize: 15 }} /> },
};

const taskIcons = {
  Watering: <WaterDrop color="info" />,
  Fertilizing: <LocalFlorist color="success" />,
  Pruning: <Terrain color="secondary" />,
  Repotting: <LocalFlorist color="primary" />,
  'Leaf Cleaning': <CheckCircle color="warning" />,
  'Pest Inspection': <MedicalServices color="error" />,
};

export default function PlantDetails() {
  const theme = useTheme();
  const { id } = useParams();
  const navigate = useNavigate();
  
  const { getPlantById, deletePlant } = usePlants();
  const { tasks } = useTasks();
  const { entries } = useGrowth();
  
  const [plant, setPlant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tabValue, setTabValue] = useState(0);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    const fetchPlant = async () => {
      try {
        const data = await getPlantById(id);
        setPlant(data);
      } catch (err) {
        setError('Failed to load plant details. It might have been deleted.');
      } finally {
        setLoading(false);
      }
    };
    fetchPlant();
  }, [id, getPlantById]);

  const plantTasks = useMemo(() => {
    return tasks
      .filter(t => t.plantId === id)
      .sort((a, b) => new Date(b.dueDate) - new Date(a.dueDate));
  }, [tasks, id]);

  const plantGrowth = useMemo(() => {
    return entries
      .filter(e => e.plantId === id)
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [entries, id]);

  const handleDelete = async () => {
    try {
      await deletePlant(id);
      navigate('/plants');
    } catch (err) {
      setError('Failed to delete plant.');
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !plant) {
    return (
      <Box sx={{ maxWidth: 600, mx: 'auto', mt: 4 }}>
        <Alert severity="error" sx={{ borderRadius: '12px' }} action={<Button color="inherit" size="small" onClick={() => navigate('/plants')}>Go Back</Button>}>
          {error || 'Plant not found.'}
        </Alert>
      </Box>
    );
  }

  const status = healthConfig[plant.health] || healthConfig['Healthy'];

  return (
    <Box data-aos="fade-in" sx={{ maxWidth: 1200, mx: 'auto', pb: 8 }}>
      
      {/* Top Navigation Bar */}
      <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={2} sx={{ mb: 4 }}>
        <Button 
          variant="outlined" 
          color="inherit" 
          onClick={() => navigate('/plants')} 
          sx={{ 
            minWidth: 0, 
            px: 2, 
            py: 1, 
            borderRadius: '14px', 
            borderColor: 'divider',
            bgcolor: 'background.paper',
            '&:hover': { bgcolor: 'action.hover' }
          }}
        >
          <ArrowBack fontSize="small" sx={{ mr: 1 }} /> Back
        </Button>
        
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Tooltip title="Generate PDF Report">
            <IconButton 
              onClick={() => navigate(`/plants/${id}/report`)} 
              sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', borderRadius: '14px', p: 1.25, color: 'text.secondary', '&:hover': { color: 'primary.main' } }}
            >
              <PictureAsPdf fontSize="small" />
            </IconButton>
          </Tooltip>
          
          <Tooltip title="Delete Plant">
            <IconButton 
              onClick={() => setConfirmOpen(true)} 
              sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', borderRadius: '14px', p: 1.25, color: 'text.secondary', '&:hover': { color: 'error.main' } }}
            >
              <Delete fontSize="small" />
            </IconButton>
          </Tooltip>

          <Button 
            variant="contained" 
            startIcon={<Edit />} 
            onClick={() => navigate(`/plants/${id}/edit`)} 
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
            Edit Plant
          </Button>
        </Stack>
      </Stack>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '5fr 7fr' }, gap: 3.5, alignItems: 'start' }}>
        
        {/* Left Column: Image & Notes */}
        <Stack spacing={3}>
          <Card 
            elevation={0} 
            sx={{ 
              borderRadius: '28px', 
              overflow: 'hidden', 
              border: '1px solid', 
              borderColor: 'divider',
              bgcolor: 'background.paper',
              position: 'relative'
            }}
          >
            <Box 
              component="img" 
              src={plant.image} 
              alt={plant.name} 
              sx={{ width: '100%', height: { xs: 300, sm: 400 }, objectFit: 'cover', display: 'block' }} 
            />
            <Box sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(18,36,28,0.85) 0%, rgba(18,36,28,0) 50%)' }} />
            
            <Box sx={{ position: 'absolute', bottom: 24, left: 24, right: 24, color: '#fff' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 2 }}>
                <Box>
                  <Typography variant="h3" fontWeight={800} sx={{ lineHeight: 1.1, mb: 0.5 }}>
                    {plant.name}
                  </Typography>
                  <Typography variant="subtitle1" sx={{ fontStyle: 'italic', opacity: 0.85, fontWeight: 400 }}>
                    {plant.scientific || 'Unknown species'}
                  </Typography>
                </Box>
                <Chip 
                  label={plant.health} 
                  icon={status.icon}
                  size="small"
                  sx={{ 
                    bgcolor: 'rgba(255,255,255,0.18)', 
                    color: '#fff', 
                    fontWeight: 700,
                    backdropFilter: 'blur(4px)',
                    border: '1px solid rgba(255,255,255,0.3)',
                    '& .MuiChip-icon': { color: '#fff' }
                  }} 
                />
              </Box>
            </Box>
          </Card>
          
          <Card elevation={0} sx={{ borderRadius: '28px', p: 3, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
            <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 2 }}>
              <Box sx={{ width: 32, height: 32, borderRadius: '10px', bgcolor: alpha(sun, 0.15), color: moss, display: 'grid', placeItems: 'center' }}>
                <NotesIcon fontSize="small" />
              </Box>
              <Typography variant="h6" fontWeight={700}>Care Notes</Typography>
            </Stack>
            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.75, fontWeight: 500 }}>
              {plant.notes || 'No notes added for this plant yet.'}
            </Typography>
          </Card>
        </Stack>

        {/* Right Column: Specs & History Tabs */}
        <Stack spacing={3.5}>
          
          {/* Specifications Grid */}
          <Card elevation={0} sx={{ borderRadius: '28px', p: 3.5, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
            <Typography variant="h6" fontWeight={700} mb={3}>Plant Specifications</Typography>
            
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
              {[
                { label: 'Category', val: plant.category, icon: <Spa />, color: 'primary' },
                { label: 'Location', val: plant.location || '—', icon: <LocationOn />, color: 'secondary' },
                { label: 'Sunlight', val: plant.sunlight, icon: <WbSunny />, color: 'warning' },
                { label: 'Watering', val: plant.water, icon: <WaterDrop />, color: 'info' },
              ].map((spec, i) => (
                <Box 
                  key={i} 
                  sx={{ 
                    p: 2, 
                    borderRadius: '16px', 
                    bgcolor: (t) => t.palette.mode === 'dark' ? 'rgba(255,255,255,0.03)' : alpha(theme.palette.action.hover, 0.5),
                    border: '1px solid',
                    borderColor: 'divider',
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: 2 
                  }}
                >
                  <Box sx={{ width: 40, height: 40, borderRadius: '12px', bgcolor: alpha(theme.palette[spec.color].main, 0.1), color: `${spec.color}.main`, display: 'grid', placeItems: 'center' }}>
                    {spec.icon}
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary" fontWeight={600} display="block">{spec.label}</Typography>
                    <Typography variant="body2" fontWeight={700}>{spec.val}</Typography>
                  </Box>
                </Box>
              ))}
              
              <Box 
                sx={{ 
                  gridColumn: '1 / -1', 
                  p: 2, 
                  borderRadius: '16px', 
                  bgcolor: (t) => t.palette.mode === 'dark' ? 'rgba(255,255,255,0.03)' : alpha(theme.palette.action.hover, 0.5),
                  border: '1px solid',
                  borderColor: 'divider',
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: 2 
                }}
              >
                <Box sx={{ width: 40, height: 40, borderRadius: '12px', bgcolor: alpha(theme.palette.success.main, 0.1), color: 'success.main', display: 'grid', placeItems: 'center' }}>
                  <Terrain />
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary" fontWeight={600} display="block">Soil Mix</Typography>
                  <Typography variant="body2" fontWeight={700}>{plant.soil || '—'}</Typography>
                </Box>
              </Box>
            </Box>

            {plant.symptoms && (
              <Box sx={{ 
                mt: 3,
                p: 2.5, 
                borderRadius: '16px', 
                bgcolor: (t) => alpha(t.palette.error.main, t.palette.mode === 'dark' ? 0.1 : 0.04), 
                border: '1px solid', 
                borderColor: (t) => alpha(t.palette.error.main, 0.2) 
              }}>
                <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
                  <MedicalServices color="error" fontSize="small" />
                  <Typography variant="subtitle2" fontWeight={800} color="error.main">Health Alert</Typography>
                </Stack>
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
                  <Box>
                    <Typography variant="caption" color="text.secondary" fontWeight={600} display="block" mb={0.5}>Symptoms</Typography>
                    <Typography variant="body2" fontWeight={600}>{plant.symptoms}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary" fontWeight={600} display="block" mb={0.5}>Action Taken</Typography>
                    <Typography variant="body2" fontWeight={600}>{plant.actionTaken || 'None yet'}</Typography>
                  </Box>
                </Box>
              </Box>
            )}
          </Card>

          {/* Tabs for History */}
          <Card elevation={0} sx={{ borderRadius: '28px', border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', overflow: 'hidden' }}>
            <Box sx={{ borderBottom: 1, borderColor: 'divider', px: { xs: 1.5, sm: 3 }, bgcolor: (t) => alpha(t.palette.background.default, 0.5) }}>
              <Tabs 
                value={tabValue} 
                onChange={(e, val) => setTabValue(val)} 
                textColor="primary" 
                indicatorColor="primary"
                variant="scrollable"
                scrollButtons="auto"
                sx={{ '& .MuiTab-root': { fontWeight: 700, py: 2.5, textTransform: 'none', fontSize: '0.95rem' } }}
              >
                <Tab label={`Care History (${plantTasks.length})`} />
                <Tab label={`Growth Journal (${plantGrowth.length})`} />
              </Tabs>
            </Box>
            <CardContent sx={{ p: 0 }}>
              
              {/* CARE HISTORY TAB */}
              {tabValue === 0 && (
                <List disablePadding>
                  {plantTasks.length === 0 ? (
                    <Box sx={{ p: 6, textAlign: 'center' }}>
                      <Typography variant="body1" fontWeight={700} color="text.primary" gutterBottom>
                        No care history yet
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Complete scheduled tasks to build a care log here.
                      </Typography>
                    </Box>
                  ) : (
                    plantTasks.map((task, i) => (
                      <Box key={task.id}>
                        <ListItem sx={{ py: 2, px: { xs: 2, sm: 3 } }}>
                          <ListItemIcon sx={{ minWidth: 48 }}>
                            <Box sx={{ width: 38, height: 38, borderRadius: '12px', bgcolor: 'action.hover', display: 'grid', placeItems: 'center' }}>
                              {taskIcons[task.type] || <CheckCircle />}
                            </Box>
                          </ListItemIcon>
                          <ListItemText 
                            primary={task.type} 
                            secondary={`Due: ${task.dueDate}`}
                            primaryTypographyProps={{ fontWeight: 700 }} 
                            secondaryTypographyProps={{ fontWeight: 500, mt: 0.5 }}
                          />
                          <Chip 
                            label={task.status} 
                            size="small" 
                            color={task.status === 'Completed' ? 'success' : task.status === 'Pending' ? 'warning' : 'error'} 
                            variant="outlined" 
                            sx={{ fontWeight: 700, borderRadius: '8px' }}
                          />
                        </ListItem>
                        {i < plantTasks.length - 1 && <Divider sx={{ borderStyle: 'dashed', mx: 3 }} />}
                      </Box>
                    ))
                  )}
                </List>
              )}

              {/* GROWTH JOURNAL TAB */}
              {tabValue === 1 && (
                <Box>
                  {plantGrowth.length === 0 ? (
                    <Box sx={{ p: 6, textAlign: 'center' }}>
                      <Typography variant="body1" fontWeight={700} color="text.primary" gutterBottom>
                        No growth entries yet
                      </Typography>
                      <Typography variant="body2" color="text.secondary" mb={3}>
                        Track height, leaf count, and growth stages over time.
                      </Typography>
                      <Button 
                        variant="contained" 
                        startIcon={<LocalFlorist />} 
                        onClick={() => navigate('/growth')} 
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
                        Go to Growth Journal
                      </Button>
                    </Box>
                  ) : (
                    <List disablePadding>
                      {plantGrowth.map((entry, i) => (
                        <Box key={entry.id}>
                          <ListItem alignItems="flex-start" sx={{ py: 2.5, px: { xs: 2, sm: 3 } }}>
                            <ListItemIcon sx={{ mt: 0.5, minWidth: 48 }}>
                              <Box sx={{ width: 38, height: 38, borderRadius: '12px', bgcolor: alpha(theme.palette.primary.main, 0.1), color: 'primary.main', display: 'grid', placeItems: 'center' }}>
                                <Timeline fontSize="small" />
                              </Box>
                            </ListItemIcon>
                            <ListItemText
                              primary={
                                <Stack direction="row" spacing={1.5} alignItems="center">
                                  <Typography variant="subtitle1" fontWeight={700}>{entry.stage} Stage</Typography>
                                  <Chip label={entry.date} size="small" variant="outlined" sx={{ borderRadius: '6px', height: 22, fontWeight: 600 }} />
                                </Stack>
                              }
                              secondary={
                                <Stack direction="row" spacing={3} sx={{ mt: 1.5 }}>
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                                    <Height fontSize="small" color="action" />
                                    <Typography variant="body2" fontWeight={600}>{entry.height || '—'} cm</Typography>
                                  </Box>
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                                    <LocalFlorist fontSize="small" color="success" />
                                    <Typography variant="body2" fontWeight={600}>{entry.leaves || '0'} leaves</Typography>
                                  </Box>
                                </Stack>
                              }
                            />
                          </ListItem>
                          {i < plantGrowth.length - 1 && <Divider sx={{ borderStyle: 'dashed', mx: 3 }} />}
                        </Box>
                      ))}
                    </List>
                  )}
                </Box>
              )}
            </CardContent>
          </Card>
        </Stack>
      </Box>

      {/* Delete Confirmation Dialog */}
      <Dialog 
        open={confirmOpen} 
        onClose={() => setConfirmOpen(false)} 
        PaperProps={{ sx: { borderRadius: '24px', p: 1 } }}
      >
        <DialogTitle sx={{ fontWeight: 800 }}>Delete Plant?</DialogTitle>
        <DialogContent>
          <Typography color="text.secondary">
            Are you sure you want to delete <strong>{plant.name}</strong>? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button 
            onClick={() => setConfirmOpen(false)} 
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