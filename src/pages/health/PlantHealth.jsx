import { useState } from 'react';
import {
  Box, Typography, Card, Button, List, ListItem, Chip, Divider,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField, MenuItem,
  IconButton, CircularProgress, Stack, alpha, useTheme
} from '@mui/material';
import { 
  Edit, Warning, CheckCircle, Search, Close 
} from '@mui/icons-material';
import { usePlants } from '../../context/PlantContext';
import { useHealth } from '../../context/HealthContext';

/* ---------- Palette (matching your other pages) ---------- */
const moss = '#1F3A2E';
const sun = '#F0C84B';

const healthConfig = {
  'Healthy': { color: 'success', icon: <CheckCircle fontSize="small" /> },
  'Needs Attention': { color: 'error', icon: <Warning fontSize="small" /> },
  'Under Observation': { color: 'warning', icon: <Search fontSize="small" /> },
};

export default function PlantHealth() {
  const theme = useTheme();
  const { plants, updatePlant, loading: plantsLoading } = usePlants();
  const { addRecord, updateRecord } = useHealth();

  const [openModal, setOpenModal] = useState(false);
  const [editingPlantId, setEditingPlantId] = useState(null);
  const [editingRecordId, setEditingRecordId] = useState(null);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    symptoms: '',
    severity: 'Low',
    description: '',
    actionTaken: '',
    status: 'Under Observation',
    image: '',
  });

  const selectedPlant = plants.find(p => p.id === editingPlantId);

  // Compute stats
  const healthyCount = plants.filter(p => p.health === 'Healthy').length;
  const attentionCount = plants.filter(p => p.health === 'Needs Attention').length;
  const observationCount = plants.filter(p => p.health === 'Under Observation').length;

  const handleOpenEdit = (plant) => {
    setEditingPlantId(plant.id);
    setEditingRecordId(plant.healthRecordId || null); 
    setFormData({
      symptoms: plant.symptoms || '',
      severity: plant.severity || 'Low',
      description: plant.healthNotes || '',
      actionTaken: plant.actionTaken || '',
      status: plant.health,
      image: plant.healthImage || '',
    });
    setOpenModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const recordPayload = {
        plantId: editingPlantId,
        plantName: selectedPlant.name,
        ...formData,
      };

      if (editingRecordId) {
        await updateRecord(editingRecordId, recordPayload);
      } else {
        await addRecord(recordPayload);
      }

      await updatePlant(editingPlantId, {
        health: formData.status,
        symptoms: formData.symptoms,
        severity: formData.severity,
        healthNotes: formData.description,
        actionTaken: formData.actionTaken,
        healthImage: formData.image,
      });

      setOpenModal(false);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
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

  if (plantsLoading) return <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}><CircularProgress /></Box>;

  return (
    <Box data-aos="fade-up" sx={{ maxWidth: 1040, mx: 'auto', pb: 8 }}>
      
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight={800} color="text.primary" sx={{ letterSpacing: '-0.5px' }}>
          Plant Health
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          Monitor symptoms and recovery across your collection.
        </Typography>
      </Box>

      {/* Stats */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' }, gap: 3, mb: 4 }}>
        {[
          { label: 'Healthy Plants', val: healthyCount, accent: 'success.main', icon: <CheckCircle /> },
          { label: 'Needs Attention', val: attentionCount, accent: 'error.main', icon: <Warning /> },
          { label: 'Under Observation', val: observationCount, accent: 'warning.main', icon: <Search /> },
        ].map((stat, i) => (
          <Card 
            key={i}
            elevation={0} 
            sx={{ 
              borderRadius: '28px', 
              p: 2.5, 
              border: '1px solid', 
              borderColor: 'divider',
              bgcolor: 'background.paper',
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              transition: 'transform 0.2s ease, box-shadow 0.2s ease',
              '&:hover': { transform: 'translateY(-3px)', boxShadow: '0 12px 24px rgba(18,36,28,0.10)' }
            }}
          >
            <Box
              sx={{
                width: 52, height: 52, borderRadius: '16px', flexShrink: 0,
                display: 'grid', placeItems: 'center',
                bgcolor: (t) => alpha(t.palette[stat.accent.split('.')[0]].main, t.palette.mode === 'dark' ? 0.15 : 0.1),
                color: stat.accent,
              }}
            >
              {stat.icon}
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="body2" color="text.secondary" fontWeight={500} noWrap>{stat.label}</Typography>
              <Typography variant="h4" fontWeight={800} sx={{ lineHeight: 1.15, my: 0.25 }}>{stat.val}</Typography>
            </Box>
            <Box sx={{ ml: 'auto', width: 6, alignSelf: 'stretch', borderRadius: 4, bgcolor: stat.accent }} />
          </Card>
        ))}
      </Box>

      {/* Plants List */}
      <Card elevation={0} sx={{ borderRadius: '28px', border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', overflow: 'hidden' }}>
        <Box sx={{ p: 3, borderBottom: 1, borderColor: 'divider', bgcolor: (t) => alpha(t.palette.background.default, 0.5) }}>
          <Typography variant="h6" fontWeight={700}>Plant Health Records</Typography>
        </Box>
        <List sx={{ p: 0 }}>
          {plants.length === 0 ? (
            <Box sx={{ p: 6, textAlign: 'center' }}>
              <Typography color="text.secondary" fontWeight={500}>No plants yet. Add one to get started!</Typography>
            </Box>
          ) : (
            plants.map((plant, i) => {
              const conf = healthConfig[plant.health] || healthConfig['Healthy'];
              return (
                <Box key={plant.id}>
                  <ListItem sx={{ py: 2.5, px: { xs: 2, sm: 3 }, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
                    <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flex: 1, minWidth: 0 }}>
                      <Box
                        component="img"
                        src={plant.image}
                        alt={plant.name}
                        sx={{ width: 48, height: 48, borderRadius: '14px', objectFit: 'cover' }}
                      />
                      <Box sx={{ minWidth: 0 }}>
                        <Typography variant="subtitle1" fontWeight={700} noWrap>{plant.name}</Typography>
                        <Typography variant="caption" color="text.secondary" fontWeight={500} noWrap>
                          {plant.symptoms ? `Symptom: ${plant.symptoms}` : 'No active symptoms'}
                        </Typography>
                      </Box>
                    </Box>
                    <Stack direction="row" alignItems="center" spacing={1.5}>
                      <Chip
                        label={plant.health}
                        size="small"
                        icon={conf.icon}
                        color={conf.color}
                        variant="outlined"
                        sx={{ fontWeight: 700, borderRadius: '8px', '& .MuiChip-icon': { color: 'inherit' } }}
                      />
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<Edit />}
                        onClick={() => handleOpenEdit(plant)}
                        sx={{ borderRadius: '999px', textTransform: 'none', fontWeight: 600, borderColor: 'divider', color: 'text.primary' }}
                      >
                        Edit
                      </Button>
                    </Stack>
                  </ListItem>
                  {i < plants.length - 1 && <Divider sx={{ borderStyle: 'dashed' }} />}
                </Box>
              );
            })
          )}
        </List>
      </Card>

      {/* Edit Modal */}
      <Dialog 
        open={openModal} 
        onClose={() => setOpenModal(false)} 
        fullWidth 
        maxWidth="sm" 
        PaperProps={{ sx: { borderRadius: '28px', p: 1 } }}
      >
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 800, pb: 1 }}>
          Update Health for {selectedPlant?.name}
          <IconButton onClick={() => setOpenModal(false)} size="small" sx={{ borderRadius: '12px', bgcolor: 'action.hover' }}>
            <Close fontSize="small" />
          </IconButton>
        </DialogTitle>

        <form onSubmit={handleSave}>
          <DialogContent sx={{ pt: 1.5 }}>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2.5, mt: 0.5 }}>
              
              <TextField
                sx={inputSx} select fullWidth label="Health Status" value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                required
              >
                <MenuItem value="Healthy">Healthy</MenuItem>
                <MenuItem value="Needs Attention">Needs Attention</MenuItem>
                <MenuItem value="Under Observation">Under Observation</MenuItem>
              </TextField>

              <TextField
                sx={inputSx} select fullWidth label="Severity" value={formData.severity}
                onChange={(e) => setFormData({ ...formData, severity: e.target.value })}
              >
                <MenuItem value="Low">Low</MenuItem>
                <MenuItem value="Medium">Medium</MenuItem>
                <MenuItem value="High">High</MenuItem>
              </TextField>

              <Box sx={{ gridColumn: '1 / -1' }}>
                <TextField
                  sx={inputSx} fullWidth label="Symptoms" value={formData.symptoms}
                  onChange={(e) => setFormData({ ...formData, symptoms: e.target.value })}
                  placeholder="e.g. Yellowing tips, drooping leaves"
                />
              </Box>

              <Box sx={{ gridColumn: '1 / -1' }}>
                <TextField
                  sx={inputSx} fullWidth multiline rows={2} label="Description" value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Detailed description of the issue..."
                />
              </Box>

              <Box sx={{ gridColumn: '1 / -1' }}>
                <TextField
                  sx={inputSx} fullWidth multiline rows={2} label="Action Taken" value={formData.actionTaken}
                  onChange={(e) => setFormData({ ...formData, actionTaken: e.target.value })}
                  placeholder="e.g. Reduced watering, moved to shade"
                />
              </Box>

              <Box sx={{ gridColumn: '1 / -1' }}>
                <TextField
                  sx={inputSx} fullWidth label="Photo Evidence URL" value={formData.image}
                  onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                  placeholder="https://..."
                />
              </Box>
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
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
}