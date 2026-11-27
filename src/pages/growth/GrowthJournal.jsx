import { useState, useMemo, useEffect } from 'react';
import {
  Box, Typography, Card, Button, Avatar, Chip, 
  Dialog, DialogTitle, DialogContent, DialogActions, TextField,
  MenuItem, IconButton, Stack, Snackbar, Alert, CircularProgress,
  alpha, useTheme
} from '@mui/material';
import {
  Add, Height, LocalFlorist, CalendarToday, Close, 
  Timeline, Spa, ExpandMore, CloudUpload
} from '@mui/icons-material';
import { usePlants } from '../../context/PlantContext';
import { useGrowth } from '../../context/GrowthContext';

/* ---------- Palette (matching your other pages) ---------- */
const moss = '#1F3A2E';
const sun = '#F0C84B';

export default function GrowthJournal() {
  const theme = useTheme();
  const { plants } = usePlants();
  const { entries, addEntry, loading } = useGrowth();

  const [selectedPlantId, setSelectedPlantId] = useState('');
  const [openModal, setOpenModal] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [snack, setSnack] = useState({ open: false, message: '', severity: 'success' });
  const [saving, setSaving] = useState(false);

  const [newEntry, setNewEntry] = useState({
    date: new Date().toISOString().slice(0, 10),
    height: '',
    leaves: '',
    stage: 'Vegetative',
    image: '',
    notes: '',
  });

  // Auto-select the first plant when the page loads
  useEffect(() => {
    if (plants.length > 0 && !selectedPlantId) {
      setSelectedPlantId(plants[0].id);
    }
  }, [plants, selectedPlantId]);

  const selectedPlant = plants.find(p => p.id === selectedPlantId);

  // Filter entries for ONLY the selected plant
  const plantEntries = useMemo(() => {
    if (!selectedPlantId) return [];
    return entries
      .filter(e => e.plantId === selectedPlantId)
      .sort((a, b) => new Date(b.date) - new Date(a.date)); // newest first
  }, [entries, selectedPlantId]);

  // Handle Image Upload
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewEntry({ ...newEntry, image: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveEntry = async (e) => {
    e.preventDefault();
    if (!selectedPlantId || !newEntry.date) return;

    setSaving(true);
    try {
      await addEntry({
        plantId: selectedPlantId,
        plantName: selectedPlant.name,
        ...newEntry,
      });
      setSnack({ open: true, message: 'Growth entry saved!', severity: 'success' });
      setOpenModal(false);
      setNewEntry({
        date: new Date().toISOString().slice(0, 10),
        height: '',
        leaves: '',
        stage: 'Vegetative',
        image: '',
        notes: '',
      });
    } catch (err) {
      setSnack({ open: true, message: 'Failed to save entry.', severity: 'error' });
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

  /* 🔧 FIXED DATE STYLING */
  const dateSx = {
    ...inputSx,
    '& input[type="date"]::-webkit-datetime-edit': { color: 'transparent' },
    '& input[type="date"]:focus::-webkit-datetime-edit': { color: 'inherit' },
    '& input[type="date"]:valid::-webkit-datetime-edit': { color: 'inherit' },
  };

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}><CircularProgress /></Box>;

  return (
    <Box data-aos="fade-up" sx={{ maxWidth: 1040, mx: 'auto', pb: 8 }}>
      
      {/* Header */}
      <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={2} sx={{ mb: 4 }}>
        <Box>
          <Typography variant="h4" fontWeight={800} color="text.primary" sx={{ letterSpacing: '-0.5px' }}>
            Growth Journal
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Track the journey of your plants over time.
          </Typography>
        </Box>
      </Stack>

      {/* PLANT SELECTOR */}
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
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr auto' }, gap: 3, alignItems: 'center' }}>
          <TextField
            sx={inputSx}
            select
            fullWidth
            label="Select a Plant"
            value={selectedPlantId}
            onChange={(e) => setSelectedPlantId(e.target.value)}
          >
            {plants.map((plant) => (
              <MenuItem key={plant.id} value={plant.id}>
                {plant.name} — {plant.scientific}
              </MenuItem>
            ))}
          </TextField>

          {selectedPlant && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar 
                  src={selectedPlant.image} 
                  sx={{ width: 48, height: 48, borderRadius: '14px', border: '2px solid', borderColor: 'divider' }} 
                />
                <Box>
                  <Typography variant="subtitle2" fontWeight={700}>{selectedPlant.name}</Typography>
                  <Typography variant="caption" color="text.secondary" fontWeight={500}>
                    {plantEntries.length} {plantEntries.length === 1 ? 'entry' : 'entries'}
                  </Typography>
                </Box>
              </Box>
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={() => setOpenModal(true)}
                sx={{ 
                  borderRadius: '999px', 
                  px: 3, 
                  py: 1, 
                  fontWeight: 700,
                  bgcolor: sun,
                  color: moss,
                  boxShadow: 'none',
                  '&:hover': { bgcolor: '#e6bb35', boxShadow: 'none' }
                }}
              >
                Add Entry
              </Button>
            </Box>
          )}
        </Box>
      </Card>

      {/* TIMELINE SECTION */}
      {!selectedPlant ? (
        <Card elevation={0} sx={{ borderRadius: '28px', p: 6, textAlign: 'center', border: '1px dashed', borderColor: 'divider', bgcolor: 'background.paper' }}>
          <Spa sx={{ fontSize: 60, color: 'text.disabled', mb: 2 }} />
          <Typography variant="h6" color="text.secondary" fontWeight={600}>Select a plant from the dropdown</Typography>
        </Card>
      ) : plantEntries.length === 0 ? (
        <Card elevation={0} sx={{ borderRadius: '28px', p: 6, textAlign: 'center', border: '1px dashed', borderColor: 'divider', bgcolor: 'background.paper' }}>
          <Timeline sx={{ fontSize: 60, color: 'text.disabled', mb: 2 }} />
          <Typography variant="h6" color="text.secondary" fontWeight={600} gutterBottom>No entries for {selectedPlant.name} yet</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>Start tracking how it grows over time.</Typography>
          <Button 
            variant="contained" 
            startIcon={<Add />} 
            onClick={() => setOpenModal(true)} 
            sx={{ 
              borderRadius: '999px', px: 3, py: 1.1, fontWeight: 700, bgcolor: sun, color: moss, boxShadow: 'none', '&:hover': { bgcolor: '#e6bb35', boxShadow: 'none' }
            }}
          >
            Add First Entry
          </Button>
        </Card>
      ) : (
        <Card elevation={0} sx={{ borderRadius: '28px', p: { xs: 3, md: 5 }, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
            <Box>
              <Typography variant="h6" fontWeight={700}>{selectedPlant.name}'s Journey</Typography>
              <Typography variant="caption" color="text.secondary" fontWeight={500}>
                {selectedPlant.category} • {plantEntries.length} total entries
              </Typography>
            </Box>
          </Box>

          <Box
            sx={{
              position: 'relative',
              pl: 4,
              '&::before': { content: '""', position: 'absolute', left: 7, top: 8, bottom: 0, width: 2, bgcolor: 'divider' },
            }}
          >
            {plantEntries.map((entry, index) => (
              <Box
                key={entry.id}
                sx={{ position: 'relative', mb: 4, cursor: 'pointer' }}
                data-aos="fade-left"
                data-aos-delay={index * 50}
                onClick={() => setSelectedEntry(entry)}
              >
                {/* Timeline Dot */}
                <Box sx={{ position: 'absolute', left: -33, top: 12, width: 16, height: 16, borderRadius: '50%', bgcolor: sun, border: '3px solid', borderColor: 'background.paper', zIndex: 1, boxShadow: '0 0 0 2px', boxShadowColor: alpha(sun, 0.3) }} />
                
                <Card 
                  variant="outlined" 
                  sx={{ 
                    borderRadius: '20px', 
                    p: 2, 
                    transition: 'all 0.2s', 
                    borderColor: 'divider',
                    '&:hover': { 
                      bgcolor: (t) => alpha(t.palette.primary.main, 0.03), 
                      transform: 'translateX(6px)',
                      borderColor: 'primary.light'
                    } 
                  }}
                >
                  <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
                    <Avatar 
                      src={entry.image || selectedPlant.image} 
                      variant="rounded" 
                      sx={{ width: 64, height: 64, borderRadius: '12px' }} 
                    />
                    <Box sx={{ flex: 1 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                        <Typography variant="subtitle1" fontWeight={700}>{entry.stage} Stage</Typography>
                        <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <CalendarToday sx={{ fontSize: 12 }} /> {new Date(entry.date).toLocaleDateString()}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', gap: 3, mb: 1 }}>
                        <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }} color="text.secondary" fontWeight={500}>
                          <Height fontSize="small" color="primary" /> {entry.height || '—'} cm
                        </Typography>
                        <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }} color="text.secondary" fontWeight={500}>
                          <LocalFlorist fontSize="small" color="success" /> {entry.leaves || '0'} leaves
                        </Typography>
                      </Box>
                      {entry.notes && (
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 1, fontStyle: 'italic', fontWeight: 500 }}>
                          "{entry.notes}"
                        </Typography>
                      )}
                    </Box>
                    <ExpandMore sx={{ color: 'action.active' }} />
                  </Box>
                </Card>
              </Box>
            ))}
          </Box>
        </Card>
      )}

      {/* ADD ENTRY DIALOG */}
      <Dialog 
        open={openModal} 
        onClose={() => setOpenModal(false)} 
        fullWidth 
        maxWidth="sm" 
        PaperProps={{ sx: { borderRadius: '28px', p: 1 } }}
      >
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 800, pb: 1 }}>
          Add Growth Entry for {selectedPlant?.name}
          <IconButton onClick={() => setOpenModal(false)} size="small" sx={{ borderRadius: '12px', bgcolor: 'action.hover' }}>
            <Close fontSize="small" />
          </IconButton>
        </DialogTitle>

        <form onSubmit={handleSaveEntry}>
          <DialogContent sx={{ pt: 1.5 }}>
            <Stack spacing={2.5} sx={{ mt: 0.5 }}>
              
              <TextField 
                sx={dateSx} 
                fullWidth 
                label="Date" 
                type="date" 
                value={newEntry.date} 
                onChange={(e) => setNewEntry({ ...newEntry, date: e.target.value })} 
                InputLabelProps={{ shrink: true }} 
                required 
              />

              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                <TextField 
                  sx={inputSx} 
                  fullWidth 
                  label="Height (cm)" 
                  type="number" 
                  value={newEntry.height} 
                  onChange={(e) => setNewEntry({ ...newEntry, height: e.target.value })} 
                />
                <TextField 
                  sx={inputSx} 
                  fullWidth 
                  label="Leaf Count" 
                  type="number" 
                  value={newEntry.leaves} 
                  onChange={(e) => setNewEntry({ ...newEntry, leaves: e.target.value })} 
                />
              </Box>

              <TextField 
                sx={inputSx} 
                select 
                fullWidth 
                label="Growth Stage" 
                value={newEntry.stage} 
                onChange={(e) => setNewEntry({ ...newEntry, stage: e.target.value })}
              >
                <MenuItem value="Seedling">Seedling</MenuItem>
                <MenuItem value="Vegetative">Vegetative</MenuItem>
                <MenuItem value="Flowering">Flowering</MenuItem>
                <MenuItem value="Fruiting">Fruiting</MenuItem>
                <MenuItem value="Dormant">Dormant</MenuItem>
              </TextField>

              {/* IMAGE UPLOAD SECTION */}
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
                  src={newEntry.image || 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=800'} 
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
                    Upload Photo
                    <input type="file" hidden accept="image/*" onChange={handleImageUpload} />
                  </Button>
                  <Typography variant="caption" display="block" color="text.secondary" sx={{ mt: 1, fontWeight: 500 }}>
                    JPG, PNG or WEBP
                  </Typography>
                </Box>
              </Box>

              <TextField 
                sx={inputSx} 
                fullWidth 
                label="Notes" 
                multiline 
                rows={3} 
                value={newEntry.notes} 
                onChange={(e) => setNewEntry({ ...newEntry, notes: e.target.value })} 
                placeholder="New leaf unfurled, looks healthy..." 
              />
            </Stack>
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
              {saving ? 'Saving...' : 'Save Entry'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* VIEW ENTRY DIALOG */}
      <Dialog 
        open={!!selectedEntry} 
        onClose={() => setSelectedEntry(null)} 
        fullWidth 
        maxWidth="sm" 
        PaperProps={{ sx: { borderRadius: '28px', overflow: 'hidden' } }}
      >
        {selectedEntry && (
          <>
            <Box component="img" src={selectedEntry.image || selectedPlant.image} alt="Entry" sx={{ width: '100%', height: 300, objectFit: 'cover' }} />
            <DialogContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Chip label={selectedEntry.stage} color="primary" sx={{ fontWeight: 700, borderRadius: '8px' }} />
                <Typography variant="body2" color="text.secondary" fontWeight={600}>
                  {new Date(selectedEntry.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </Typography>
              </Box>
              
              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 3, mb: 2 }}>
                <Box>
                  <Typography variant="caption" color="text.secondary" fontWeight={600}>Height</Typography>
                  <Typography variant="h5" fontWeight={700}>{selectedEntry.height || '—'} cm</Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary" fontWeight={600}>Leaves</Typography>
                  <Typography variant="h5" fontWeight={700}>{selectedEntry.leaves || '0'}</Typography>
                </Box>
              </Box>

              {selectedEntry.notes && (
                <Box sx={{ mt: 2, p: 2.5, bgcolor: 'action.hover', borderRadius: '16px' }}>
                  <Typography variant="body2" fontStyle="italic" fontWeight={500}>"{selectedEntry.notes}"</Typography>
                </Box>
              )}
            </DialogContent>
            <DialogActions sx={{ p: 3, pt: 1 }}>
              <Button 
                onClick={() => setSelectedEntry(null)} 
                variant="contained" 
                sx={{ 
                  borderRadius: '999px', 
                  px: 3, 
                  textTransform: 'none',
                  fontWeight: 700,
                  bgcolor: sun, 
                  color: moss,
                  boxShadow: 'none',
                  '&:hover': { bgcolor: '#e6bb35', boxShadow: 'none' }
                }}
              >
                Close
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* Toast */}
      <Snackbar 
        open={snack.open} 
        autoHideDuration={3000} 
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