import { useState } from 'react';
import { 
  Box, Typography, Grid, Card, Button, Chip, IconButton, 
  Divider, Tabs, Tab, Dialog, DialogTitle, DialogContent, 
  DialogActions, TextField, MenuItem, CircularProgress,
  DialogContentText, Select, Avatar, Stack, Tooltip, alpha, useTheme
} from '@mui/material';
import { 
  Add, Delete, Edit, WaterDrop, LocalFlorist, 
  ContentCut, Close, Spa, BugReport, AutoFixHigh, Warning,
  Schedule, CheckCircle, EventNote
} from '@mui/icons-material';
import { useTasks } from '../../context/TaskContext';
import { usePlants } from '../../context/PlantContext';

const moss = '#1F3A2E';
const sun = '#F0C84B';

const taskConfig = {
  Watering: { icon: <WaterDrop fontSize="small" />, color: 'info' },
  Fertilizing: { icon: <LocalFlorist fontSize="small" />, color: 'success' },
  Pruning: { icon: <ContentCut fontSize="small" />, color: 'secondary' },
  Repotting: { icon: <Spa fontSize="small" />, color: 'primary' },
  'Leaf Cleaning': { icon: <AutoFixHigh fontSize="small" />, color: 'warning' },
  'Pest Inspection': { icon: <BugReport fontSize="small" />, color: 'error' },
};

const getComputedStatus = (task) => {
  if (task.status === 'Completed') return 'Completed';
  if (!task.dueDate) return 'Pending';
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(task.dueDate);
  if (due < today) return 'Overdue';
  return 'Pending';
};

export default function CareTasks() {
  const theme = useTheme();
  const { tasks, loading, addTask, deleteTask, updateTask } = useTasks();
  const { plants } = usePlants();
  
  const [tab, setTab] = useState(0);
  const [openModal, setOpenModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    plantId: '', type: 'Watering', dueDate: '', dueTime: '', notes: '', status: 'Pending'
  });

  const openAddModal = () => {
    setEditingTask(null);
    setFormData({ plantId: '', type: 'Watering', dueDate: '', dueTime: '', notes: '', status: 'Pending' });
    setOpenModal(true);
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setFormData(task);
    setOpenModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.plantId || !formData.dueDate) return;
    
    setSaving(true);
    try {
      const plantName = plants.find(p => p.id === formData.plantId)?.name || 'Unknown';
      
      // ✅ FIX: We DO NOT add an 'id' here. 
      // JSON Server will generate a safe, standard ID automatically.
      const payload = { 
        plantId: formData.plantId,
        plantName: plantName,
        type: formData.type,
        dueDate: formData.dueDate,
        dueTime: formData.dueTime,
        notes: formData.notes,
        status: formData.status || 'Pending'
      };

      if (editingTask) {
        await updateTask(editingTask.id, payload);
      } else {
        await addTask(payload);
      }
      setOpenModal(false);
    } catch (err) { 
      console.error("Failed to save task:", err);
      alert("Failed to save task. Check console."); 
    }
    finally { setSaving(false); }
  };

  const handleStatusChange = async (task, newStatus) => {
    await updateTask(task.id, { status: newStatus });
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteTask(deleteId);
    } catch (err) {
      console.error("Failed to delete task:", err);
      alert("Failed to delete the task. Check console.");
    } finally {
      setDeleteId(null);
    }
  };

  const pendingCount = tasks.filter(t => getComputedStatus(t) === 'Pending').length;
  const overdueCount = tasks.filter(t => getComputedStatus(t) === 'Overdue').length;
  const completedCount = tasks.filter(t => t.status === 'Completed').length;

  const filteredTasks = tasks.filter(t => {
    const computed = getComputedStatus(t);
    if (tab === 1) return computed === 'Pending';
    if (tab === 2) return computed === 'Overdue';
    if (tab === 3) return computed === 'Completed';
    return true;
  }).sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}><CircularProgress /></Box>;

  const statCards = [
    { label: 'Pending', val: pendingCount, hint: 'Scheduled care routines', accent: moss, icon: <Schedule /> },
    { label: 'Overdue', val: overdueCount, hint: 'Past due date — check soon', accent: theme.palette.error.main, icon: <Warning /> },
    { label: 'Completed', val: completedCount, hint: 'Finished care logs', accent: sun, icon: <CheckCircle /> },
  ];

  const inputSx = {
    '& .MuiOutlinedInput-root': {
      borderRadius: '12px',
      bgcolor: (t) => t.palette.mode === 'dark' ? alpha(t.palette.background.paper, 0.5) : '#FAFBFA',
      '& fieldset': { borderColor: 'divider' },
      '&:hover fieldset': { borderColor: 'primary.main' },
      '&.Mui-focused fieldset': { borderColor: 'primary.main', borderWidth: '2px' },
    }
  };

  const dateTimeSx = {
    ...inputSx,
    '& input[type="date"], & input[type="time"]': {
      minHeight: '1.4375em',
    },
    '& input[type="date"]::-webkit-datetime-edit, & input[type="time"]::-webkit-datetime-edit': { 
      color: 'transparent' 
    },
    '& input[type="date"]:focus::-webkit-datetime-edit, & input[type="time"]:focus::-webkit-datetime-edit': { 
      color: 'inherit' 
    },
    '& input[type="date"]:valid::-webkit-datetime-edit, & input[type="time"]:valid::-webkit-datetime-edit': { 
      color: 'inherit' 
    },
  };

  return (
    <Box data-aos="fade-up" sx={{ maxWidth: 1040, mx: 'auto', pb: 8 }}>
      
      {/* Header */}
      <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={2} sx={{ mb: 4 }}>
        <Box>
          <Typography variant="h4" fontWeight={800} color="text.primary" sx={{ letterSpacing: '-0.5px' }}>
            Care Tasks
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Keep your plants thriving with timely watering, pruning, and checkups.
          </Typography>
        </Box>
        <Button 
          variant="contained" 
          startIcon={<Add />} 
          onClick={openAddModal} 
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
          Add Task
        </Button>
      </Stack>

      {/* Stats */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' }, gap: 3, mb: 4 }}>
        {statCards.map((stat, i) => (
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
                bgcolor: (t) => (t.palette.mode === 'dark' ? 'rgba(207,224,187,0.12)' : alpha(stat.accent, 0.1)),
                color: stat.accent,
              }}
            >
              {stat.icon}
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="body2" color="text.secondary" fontWeight={500} noWrap>{stat.label}</Typography>
              <Typography variant="h4" fontWeight={800} sx={{ lineHeight: 1.15, my: 0.25 }}>{stat.val}</Typography>
              <Typography variant="caption" color="text.secondary" noWrap display="block">{stat.hint}</Typography>
            </Box>
            <Box sx={{ ml: 'auto', width: 6, alignSelf: 'stretch', borderRadius: 4, bgcolor: stat.accent }} />
          </Card>
        ))}
      </Box>

      {/* Tasks List Card */}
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
        <Box sx={{ borderBottom: 1, borderColor: 'divider', px: { xs: 1.5, sm: 3 }, bgcolor: (t) => alpha(t.palette.background.default, 0.5) }}>
          <Tabs 
            value={tab} 
            onChange={(e, v) => setTab(v)}
            textColor="primary"
            indicatorColor="primary"
            variant="scrollable"
            scrollButtons="auto"
            sx={{
              '& .MuiTab-root': { fontWeight: 600, py: 2, textTransform: 'none', fontSize: '0.95rem' }
            }}
          >
            <Tab label={`All (${tasks.length})`} />
            <Tab label={`Pending (${pendingCount})`} />
            <Tab label={`Overdue (${overdueCount})`} />
            <Tab label={`Completed (${completedCount})`} />
          </Tabs>
        </Box>

        <Box sx={{ p: { xs: 1.5, sm: 2.5 } }}>
          {filteredTasks.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 7, px: 2 }}>
              <Box sx={{ width: 64, height: 64, borderRadius: '50%', bgcolor: alpha(sun, 0.15), color: moss, display: 'grid', placeItems: 'center', mx: 'auto', mb: 2 }}>
                <EventNote sx={{ fontSize: 32 }} />
              </Box>
              <Typography variant="subtitle1" fontWeight={700} color="text.primary" gutterBottom>
                No tasks in this view
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Add a care task to stay on top of your plant schedule.
              </Typography>
              <Button 
                variant="outlined" 
                startIcon={<Add />} 
                onClick={openAddModal} 
                sx={{ borderRadius: '999px', px: 3, textTransform: 'none', fontWeight: 600, borderColor: 'divider', color: 'text.primary' }}
              >
                Add Task
              </Button>
            </Box>
          ) : (
            filteredTasks.map((task, i) => {
              const cfg = taskConfig[task.type] || taskConfig.Watering;
              const computedStatus = getComputedStatus(task);
              const isCompleted = computedStatus === 'Completed';
              
              return (
                <Box key={task.id}>
                  <Box 
                    sx={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      py: 2, 
                      px: { xs: 1, sm: 2 }, 
                      gap: 2, 
                      flexWrap: { xs: 'wrap', md: 'nowrap' },
                      borderRadius: '16px',
                      transition: 'background-color 0.2s ease',
                      '&:hover': { bgcolor: 'action.hover' }
                    }}
                  >
                    <Avatar 
                      variant="rounded"
                      sx={{ 
                        width: 48, 
                        height: 48, 
                        borderRadius: '14px',
                        bgcolor: (t) => alpha(t.palette[cfg.color].main, 0.12), 
                        color: `${cfg.color}.main`,
                        flexShrink: 0
                      }}
                    >
                      {cfg.icon}
                    </Avatar>
                    
                    <Box sx={{ flex: 1, minWidth: 180, opacity: isCompleted ? 0.6 : 1 }}>
                      <Typography 
                        variant="subtitle1" 
                        fontWeight={700} 
                        sx={{ lineHeight: 1.3 }}
                      >
                        {task.type} — {task.plantName}
                      </Typography>
                      <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" sx={{ mt: 0.4 }}>
                        <Typography variant="body2" color="text.secondary" fontWeight={500}>
                          {task.dueDate} {task.dueTime && `at ${task.dueTime}`}
                        </Typography>
                        {task.notes && (
                          <Typography variant="caption" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                            • {task.notes}
                          </Typography>
                        )}
                      </Stack>
                    </Box>

                    <Stack direction="row" alignItems="center" spacing={1.5} sx={{ ml: { xs: 0, md: 'auto' } }}>
                      <Chip 
                        label={computedStatus} 
                        size="small" 
                        color={computedStatus === 'Overdue' ? 'error' : computedStatus === 'Completed' ? 'success' : 'warning'} 
                        variant="outlined"
                        icon={computedStatus === 'Overdue' ? <Warning fontSize="small" /> : undefined}
                        sx={{ fontWeight: 700, borderRadius: '8px' }}
                      />

                      <Select
                        size="small"
                        value={task.status}
                        onChange={(e) => handleStatusChange(task, e.target.value)}
                        sx={{ 
                          minWidth: 130, 
                          bgcolor: 'background.default', 
                          borderRadius: '10px',
                          fontWeight: 600,
                          fontSize: '0.875rem',
                          '& fieldset': { borderColor: 'divider' }
                        }}
                      >
                        <MenuItem value="Pending">Pending</MenuItem>
                        <MenuItem value="Completed">Completed</MenuItem>
                      </Select>

                      <Stack direction="row" spacing={0.5}>
                        <Tooltip title="Edit Task">
                          <IconButton 
                            size="small" 
                            onClick={() => openEditModal(task)}
                            sx={{ bgcolor: 'background.default', color: 'text.secondary', borderRadius: '10px', '&:hover': { color: 'info.main' } }}
                          >
                            <Edit fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete Task">
                          <IconButton 
                            size="small" 
                            onClick={() => setDeleteId(task.id)}
                            sx={{ bgcolor: 'background.default', color: 'text.secondary', borderRadius: '10px', '&:hover': { color: 'error.main' } }}
                          >
                            <Delete fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    </Stack>
                  </Box>
                  {i < filteredTasks.length - 1 && <Divider sx={{ my: 1, borderStyle: 'dashed' }} />}
                </Box>
              );
            })
          )}
        </Box>
      </Card>

      {/* Add / Edit Dialog */}
      <Dialog 
        open={openModal} 
        onClose={() => setOpenModal(false)} 
        fullWidth 
        maxWidth="sm" 
        PaperProps={{ sx: { borderRadius: '28px', p: 1 } }}
      >
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 800, pb: 1 }}>
          {editingTask ? 'Edit Task' : 'Add New Task'}
          <IconButton onClick={() => setOpenModal(false)} size="small" sx={{ borderRadius: '12px', bgcolor: 'action.hover' }}>
            <Close fontSize="small" />
          </IconButton>
        </DialogTitle>
        <form onSubmit={handleSave}>
          <DialogContent sx={{ pt: 1.5 }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, mt: 0.5 }}>
              <TextField 
                sx={inputSx} 
                select 
                fullWidth 
                label="Select Plant" 
                value={formData.plantId} 
                onChange={(e) => setFormData({ ...formData, plantId: e.target.value })} 
                required
              >
                {plants.map(p => <MenuItem key={p.id} value={p.id}>{p.name}</MenuItem>)}
              </TextField>
              <TextField 
                sx={inputSx} 
                select 
                fullWidth 
                label="Task Type" 
                value={formData.type} 
                onChange={(e) => setFormData({ ...formData, type: e.target.value })} 
                required
              >
                {Object.keys(taskConfig).map(key => <MenuItem key={key} value={key}>{key}</MenuItem>)}
              </TextField>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField 
                    sx={dateTimeSx} 
                    fullWidth 
                    type="date" 
                    label="Due Date" 
                    value={formData.dueDate} 
                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })} 
                    InputLabelProps={{ shrink: true }} 
                    required 
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField 
                    sx={dateTimeSx} 
                    fullWidth 
                    type="time" 
                    label="Due Time" 
                    value={formData.dueTime} 
                    onChange={(e) => setFormData({ ...formData, dueTime: e.target.value })} 
                    InputLabelProps={{ shrink: true }} 
                  />
                </Grid>
              </Grid>
              <TextField 
                sx={inputSx} 
                fullWidth 
                label="Notes" 
                multiline 
                rows={3} 
                value={formData.notes} 
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })} 
              />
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
              {saving ? 'Saving...' : (editingTask ? 'Save Changes' : 'Create Task')}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog 
        open={!!deleteId} 
        onClose={() => setDeleteId(null)} 
        PaperProps={{ sx: { borderRadius: '24px', p: 1 } }}
      >
        <DialogTitle sx={{ fontWeight: 800 }}>Delete Task?</DialogTitle>
        <DialogContent>
          <DialogContentText color="text.secondary">
            This task will be permanently removed from your list.
          </DialogContentText>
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
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}