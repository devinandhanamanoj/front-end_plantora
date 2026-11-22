import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Box, Typography, Grid, Button, Card, CardContent, Chip, 
  Tabs, Tab, Divider, List, ListItem, ListItemText, ListItemIcon,
  CircularProgress, Alert, Dialog, DialogTitle, DialogContent, DialogActions,
  Stack, Tooltip, alpha
} from '@mui/material';
import { 
  Edit, Delete, ArrowBack, WbSunny, WaterDrop, 
  LocationOn, Terrain, CheckCircle, LocalFlorist, 
  PictureAsPdf, MedicalServices, Timeline, Height, Spa, Notes as NotesIcon
} from '@mui/icons-material';
import { usePlants } from '../../context/PlantContext';
import { useTasks } from '../../context/TaskContext';
import { useGrowth } from '../../context/GrowthContext';

const healthColors = {
  'Healthy': 'success',
  'Needs Attention': 'error',
  'Under Observation': 'warning',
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
  }, [id]);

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
        <Alert severity="error" sx={{ borderRadius: 3 }} action={<Button color="inherit" size="small" onClick={() => navigate('/plants')}>Go Back</Button>}>
          {error || 'Plant not found.'}
        </Alert>
      </Box>
    );
  }

  return (
    <Box data-aos="fade-in" sx={{ pb: 5 }}>
      {/* Top Navigation Bar */}
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        mb: 3.5, 
        flexWrap: 'wrap', 
        gap: 2 
      }}>
        <Button 
          variant="outlined" 
          color="inherit" 
          startIcon={<ArrowBack />} 
          onClick={() => navigate('/plants')} 
          sx={{ borderRadius: 2.5, borderColor: 'divider' }}
        >
          Back to Plants
        </Button>
        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
          <Tooltip title="Generate PDF Report">
            <Button 
              variant="outlined" 
              color="primary" 
              startIcon={<PictureAsPdf />}
              onClick={() => navigate(`/plants/${id}/report`)} 
              sx={{ borderRadius: 2.5 }}
            >
              Report
            </Button>
          </Tooltip>

          <Button 
            variant="contained" 
            startIcon={<Edit />} 
            onClick={() => navigate(`/plants/${id}/edit`)} 
            sx={{ borderRadius: 2.5 }}
          >
            Edit Plant
          </Button>
          <Button 
            variant="outlined" 
            color="error" 
            startIcon={<Delete />} 
            onClick={() => setConfirmOpen(true)} 
            sx={{ borderRadius: 2.5 }}
          >
            Delete
          </Button>
        </Box>
      </Box>

      <Grid container spacing={3.5} alignItems="flex-start">
        {/* Left Column: Image & Notes */}
        <Grid item xs={12} md={5}>
          <Card elevation={0} sx={{ 
            borderRadius: 4, 
            overflow: 'hidden', 
            mb: 3, 
            border: '1px solid', 
            borderColor: 'divider', 
            boxShadow: '0 10px 30px rgba(36, 75, 56, 0.06)' 
          }}>
            <Box 
              component="img" 
              src={plant.image} 
              alt={plant.name} 
              sx={{ width: '100%', height: { xs: 300, sm: 380 }, objectFit: 'cover', display: 'block' }} 
            />
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1.5, mb: 1 }}>
                <Typography variant="h4" fontWeight={700} color="primary.dark" sx={{ lineHeight: 1.2 }}>
                  {plant.name}
                </Typography>
                <Chip 
                  label={plant.health} 
                  color={healthColors[plant.health] || 'default'} 
                  size="small"
                  sx={{ fontWeight: 700, borderRadius: 1.5, mt: 0.5 }} 
                />
              </Box>
              <Typography variant="subtitle1" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                {plant.scientific || 'Unknown species'}
              </Typography>
            </CardContent>
          </Card>
          
          <Card elevation={0} sx={{ borderRadius: 4, p: 3, border: '1px solid', borderColor: 'divider' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
              <NotesIcon fontSize="small" color="primary" />
              <Typography variant="h6" fontWeight={700}>Notes</Typography>
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.8 }}>
              {plant.notes || 'No notes added for this plant yet.'}
            </Typography>
          </Card>
        </Grid>

        {/* Right Column: Specs & History Tabs */}
        <Grid item xs={12} md={7}>
          {/* Specifications Grid */}
          <Card elevation={0} sx={{ borderRadius: 4, p: 3, mb: 3, border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="h6" fontWeight={700} mb={2.5}>Plant Specifications</Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Box sx={{ p: 2, borderRadius: 3, bgcolor: 'background.default', border: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Box sx={{ p: 1, borderRadius: 2, bgcolor: (t) => alpha(t.palette.primary.main, 0.1), display: 'flex' }}>
                    <Spa fontSize="small" color="primary" />
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary" display="block">Category</Typography>
                    <Typography variant="body2" fontWeight={600}>{plant.category}</Typography>
                  </Box>
                </Box>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Box sx={{ p: 2, borderRadius: 3, bgcolor: 'background.default', border: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Box sx={{ p: 1, borderRadius: 2, bgcolor: (t) => alpha(t.palette.secondary.main, 0.1), display: 'flex' }}>
                    <LocationOn fontSize="small" color="action" />
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary" display="block">Location</Typography>
                    <Typography variant="body2" fontWeight={600}>{plant.location || '—'}</Typography>
                  </Box>
                </Box>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Box sx={{ p: 2, borderRadius: 3, bgcolor: 'background.default', border: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Box sx={{ p: 1, borderRadius: 2, bgcolor: (t) => alpha(t.palette.warning.main, 0.1), display: 'flex' }}>
                    <WbSunny fontSize="small" color="warning" />
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary" display="block">Sunlight</Typography>
                    <Typography variant="body2" fontWeight={600}>{plant.sunlight}</Typography>
                  </Box>
                </Box>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Box sx={{ p: 2, borderRadius: 3, bgcolor: 'background.default', border: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Box sx={{ p: 1, borderRadius: 2, bgcolor: (t) => alpha(t.palette.info.main, 0.1), display: 'flex' }}>
                    <WaterDrop fontSize="small" color="info" />
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary" display="block">Watering</Typography>
                    <Typography variant="body2" fontWeight={600}>{plant.water}</Typography>
                  </Box>
                </Box>
              </Grid>

              <Grid item xs={12}>
                <Box sx={{ p: 2, borderRadius: 3, bgcolor: 'background.default', border: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Box sx={{ p: 1, borderRadius: 2, bgcolor: (t) => alpha(t.palette.success.main, 0.1), display: 'flex' }}>
                    <Terrain fontSize="small" color="success" />
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary" display="block">Soil Mix</Typography>
                    <Typography variant="body2" fontWeight={600}>{plant.soil || '—'}</Typography>
                  </Box>
                </Box>
              </Grid>
            </Grid>

            {plant.symptoms && (
              <>
                <Divider sx={{ my: 3 }} />
                <Box sx={{ 
                  p: 2.5, 
                  borderRadius: 3, 
                  bgcolor: (t) => alpha(t.palette.error.main, 0.06), 
                  border: '1px solid', 
                  borderColor: (t) => alpha(t.palette.error.main, 0.2) 
                }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                    <MedicalServices color="error" fontSize="small" />
                    <Typography variant="subtitle2" fontWeight={700} color="error.main">Health Alert</Typography>
                  </Box>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="caption" color="text.secondary" display="block" mb={0.5}>Symptoms</Typography>
                      <Typography variant="body2" fontWeight={500}>{plant.symptoms}</Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="caption" color="text.secondary" display="block" mb={0.5}>Action Taken</Typography>
                      <Typography variant="body2" fontWeight={500}>{plant.actionTaken || 'None yet'}</Typography>
                    </Grid>
                  </Grid>
                </Box>
              </>
            )}
          </Card>

          {/* Tabs for History */}
          <Card elevation={0} sx={{ borderRadius: 4, border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
            <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 2, bgcolor: 'background.default' }}>
              <Tabs value={tabValue} onChange={(e, val) => setTabValue(val)} textColor="primary" indicatorColor="primary">
                <Tab label={`Care History (${plantTasks.length})`} sx={{ fontWeight: 600, py: 2 }} />
                <Tab label={`Growth Journal (${plantGrowth.length})`} sx={{ fontWeight: 600, py: 2 }} />
              </Tabs>
            </Box>
            <CardContent sx={{ p: 0 }}>
              
              {/* CARE HISTORY TAB */}
              {tabValue === 0 && (
                <List disablePadding>
                  {plantTasks.length === 0 ? (
                    <Box sx={{ p: 4, textAlign: 'center' }}>
                      <Typography variant="body1" fontWeight={600} color="text.primary" gutterBottom>
                        No care history yet
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Complete scheduled tasks to build a care log here.
                      </Typography>
                    </Box>
                  ) : (
                    plantTasks.map((task, i) => (
                      <Box key={task.id}>
                        <ListItem sx={{ py: 2, px: 3 }}>
                          <ListItemIcon sx={{ minWidth: 44 }}>
                            {taskIcons[task.type] || <CheckCircle />}
                          </ListItemIcon>
                          <ListItemText 
                            primary={task.type} 
                            secondary={`Due: ${task.dueDate}`}
                            primaryTypographyProps={{ fontWeight: 600 }} 
                          />
                          <Chip 
                            label={task.status} 
                            size="small" 
                            color={task.status === 'Completed' ? 'success' : task.status === 'Pending' ? 'warning' : 'error'} 
                            variant="outlined" 
                            sx={{ fontWeight: 600, borderRadius: 1.5 }}
                          />
                        </ListItem>
                        {i < plantTasks.length - 1 && <Divider component="li" />}
                      </Box>
                    ))
                  )}
                </List>
              )}

              {/* GROWTH JOURNAL TAB */}
              {tabValue === 1 && (
                <Box>
                  {plantGrowth.length === 0 ? (
                    <Box sx={{ p: 4, textAlign: 'center' }}>
                      <Typography variant="body1" fontWeight={600} color="text.primary" gutterBottom>
                        No growth entries yet
                      </Typography>
                      <Typography variant="body2" color="text.secondary" mb={2.5}>
                        Track height, leaf count, and growth stages over time.
                      </Typography>
                      <Button 
                        variant="contained" 
                        startIcon={<LocalFlorist />} 
                        onClick={() => navigate('/growth')} 
                        sx={{ borderRadius: 2.5 }}
                      >
                        Go to Growth Journal
                      </Button>
                    </Box>
                  ) : (
                    <List disablePadding>
                      {plantGrowth.map((entry, i) => (
                        <Box key={entry.id}>
                          <ListItem alignItems="flex-start" sx={{ py: 2, px: 3 }}>
                            <ListItemIcon sx={{ mt: 0.5, minWidth: 44 }}>
                              <Timeline color="primary" />
                            </ListItemIcon>
                            <ListItemText
                              primary={
                                <Stack direction="row" spacing={1.5} alignItems="center">
                                  <Typography variant="subtitle2" fontWeight={700}>{entry.stage} Stage</Typography>
                                  <Chip label={entry.date} size="small" variant="outlined" sx={{ borderRadius: 1.5, height: 22 }} />
                                </Stack>
                              }
                              secondary={
                                <Stack direction="row" spacing={3} sx={{ mt: 1 }}>
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                    <Height fontSize="small" color="action" />
                                    <Typography variant="body2" fontWeight={500}>{entry.height || '—'} cm</Typography>
                                  </Box>
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                    <LocalFlorist fontSize="small" color="success" />
                                    <Typography variant="body2" fontWeight={500}>{entry.leaves || '0'} leaves</Typography>
                                  </Box>
                                </Stack>
                              }
                            />
                          </ListItem>
                          {i < plantGrowth.length - 1 && <Divider component="li" />}
                        </Box>
                      ))}
                    </List>
                  )}
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Delete Confirmation Dialog */}
      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)} PaperProps={{ sx: { borderRadius: 3, p: 0.5 } }}>
        <DialogTitle sx={{ fontWeight: 700 }}>Delete Plant?</DialogTitle>
        <DialogContent>
          <Typography color="text.secondary">
            Are you sure you want to delete <strong>{plant.name}</strong>? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setConfirmOpen(false)} color="inherit" sx={{ borderRadius: 2 }}>Cancel</Button>
          <Button onClick={handleDelete} color="error" variant="contained" sx={{ borderRadius: 2 }}>Delete</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}