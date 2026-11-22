import { useState } from 'react';
import { 
  Box, Typography, Grid, Card, Button, Chip, IconButton, 
  Divider, Tabs, Tab, Dialog, DialogTitle, DialogContent, 
  DialogActions, TextField, MenuItem, CircularProgress,
  DialogContentText, Select, Avatar, Stack, Tooltip, alpha
} from '@mui/material';
import { 
  Add, Delete, Edit, WaterDrop, LocalFlorist, 
  ContentCut, Close, Spa, BugReport, AutoFixHigh, Warning,
  Schedule, CheckCircle, EventNote
} from '@mui/icons-material';
import { useTasks } from '../../context/TaskContext';
import { usePlants } from '../../context/PlantContext';

const taskConfig = {
  Watering: { icon: <WaterDrop fontSize="small" />, color: 'info' },
  Fertilizing: { icon: <LocalFlorist fontSize="small" />, color: 'success' },
  Pruning: { icon: <ContentCut fontSize="small" />, color: 'secondary' },
  Repotting: { icon: <Spa fontSize="small" />, color: 'primary' },
  'Leaf Cleaning': { icon: <AutoFixHigh fontSize="small" />, color: 'warning' },
  'Pest Inspection': { icon: <BugReport fontSize="small" />, color: 'error' },
};

// Helper to compute status (auto overdue detection)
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
      const payload = { ...formData, plantName };
      if (editingTask) await updateTask(editingTask.id, payload);
      else await addTask(payload);
      setOpenModal(false);
    } catch (err) { console.error(err); }
    finally { setSaving(false); }
  };

  const handleStatusChange = async (task, newStatus) => {
    await updateTask(task.id, { status: newStatus });
  };

  const handleDelete = async () => {
    await deleteTask(deleteId);
    setDeleteId(null);
  };

  // Stats
  const pendingCount = tasks.filter(t => getComputedStatus(t) === 'Pending').length;
  const overdueCount = tasks.filter(t => getComputedStatus(t) === 'Overdue').length;
  const completedCount = tasks.filter(t => t.status === 'Completed').length;

  // Filtered tasks based on tab
  const filteredTasks = tasks.filter(t => {
    const computed = getComputedStatus(t);
    if (tab === 1) return computed === 'Pending';
    if (tab === 2) return computed === 'Overdue';
    if (tab === 3) return computed === 'Completed';
    return true;
  }).sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}><CircularProgress /></Box>;

  const statCards = [
    { label: 'Pending', val: pendingCount, hint: 'Scheduled care routines', color: 'info', icon: <Schedule /> },
    { label: 'Overdue', val: overdueCount, hint: 'Past due date — check soon', color: 'error', icon: <Warning /> },
    { label: 'Completed', val: completedCount, hint: 'Finished care logs', color: 'success', icon: <CheckCircle /> },
  ];

  return (
    <Box data-aos="fade-up" sx={{ pb: 5 }}>
      {/* Header */}
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: { xs: 'flex-start', sm: 'center' }, 
        mb: 4, 
        flexWrap: 'wrap', 
        gap: 2 
      }}>
        <Box>
          <Typography variant="h4" fontWeight={700} color="primary.dark" sx={{ letterSpacing: '-0.5px' }}>
            Care Tasks
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5 }}>
            Keep your plants thriving with timely watering, pruning, and checkups.
          </Typography>
        </Box>
        <Button 
          variant="contained" 
          startIcon={<Add />} 
          onClick={openAddModal} 
          sx={{ 
            borderRadius: 2.5, 
            px: 3, 
            py: 1.15, 
            fontWeight: 600,
            boxShadow: '0 4px 14px rgba(71, 118, 83, 0.25)'
          }}
        >
          Add Task
        </Button>
      </Box>

      {/* Stats */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {statCards.map((stat, i) => (
          <Grid item xs={12} sm={4} key={i}>
            <Card 
              elevation={0} 
              sx={{ 
                borderRadius: 4, 
                p: 2.5, 
                border: '1px solid', 
                borderColor: 'divider',
                bgcolor: 'background.paper',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 2,
                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                '&:hover': { transform: 'translateY(-3px)', boxShadow: '0 10px 24px rgba(36, 75, 56, 0.06)' }
              }}
            >
              <Box>
                <Typography variant="body2" fontWeight={600} color="text.secondary">
                  {stat.label}
                </Typography>
                <Typography variant="h4" fontWeight={700} sx={{ my: 0.25, lineHeight: 1.2 }}>
                  {stat.val}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {stat.hint}
                </Typography>
              </Box>
              <Avatar 
                sx={{ 
                  width: 52, 
                  height: 52, 
                  borderRadius: 3,
                  bgcolor: (t) => alpha(t.palette[stat.color].main, 0.12),
                  color: `${stat.color}.main`
                }}
              >
                {stat.icon}
              </Avatar>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Tasks List Card */}
      <Card 
        elevation={0} 
        sx={{ 
          borderRadius: 4, 
          border: '1px solid', 
          borderColor: 'divider',
          bgcolor: 'background.paper',
          overflow: 'hidden'
        }}
      >
        <Box sx={{ borderBottom: 1, borderColor: 'divider', px: { xs: 1.5, sm: 3 }, bgcolor: 'background.default' }}>
          <Tabs 
            value={tab} 
            onChange={(e, v) => setTab(v)}
            textColor="primary"
            indicatorColor="primary"
          >
            <Tab label={`All (${tasks.length})`} sx={{ fontWeight: 600, py: 2 }} />
            <Tab label={`Pending (${pendingCount})`} sx={{ fontWeight: 600, py: 2 }} />
            <Tab label={`Overdue (${overdueCount})`} sx={{ fontWeight: 600, py: 2 }} />
            <Tab label={`Completed (${completedCount})`} sx={{ fontWeight: 600, py: 2 }} />
          </Tabs>
        </Box>

        <Box sx={{ p: { xs: 1.5, sm: 2.5 } }}>
          {filteredTasks.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 7, px: 2 }}>
              <EventNote sx={{ fontSize: 44, color: 'text.disabled', mb: 1 }} />
              <Typography variant="subtitle1" fontWeight={600} color="text.primary" gutterBottom>
                No tasks in this view
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
                Add a care task to stay on top of your plant schedule.
              </Typography>
              <Button variant="outlined" startIcon={<Add />} onClick={openAddModal} sx={{ borderRadius: 2.5 }}>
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
                      px: { xs: 1, sm: 1.5 }, 
                      gap: 2, 
                      flexWrap: { xs: 'wrap', md: 'nowrap' },
                      borderRadius: 3,
                      transition: 'background-color 0.2s ease',
                      '&:hover': { bgcolor: 'action.hover' }
                    }}
                  >
                    <Avatar 
                      variant="rounded"
                      sx={{ 
                        width: 44, 
                        height: 44, 
                        borderRadius: 2.5,
                        bgcolor: (t) => alpha(t.palette[cfg.color].main, 0.14), 
                        color: `${cfg.color}.main`,
                        flexShrink: 0
                      }}
                    >
                      {cfg.icon}
                    </Avatar>
                    
                    <Box sx={{ flex: 1, minWidth: 180, opacity: isCompleted ? 0.65 : 1 }}>
                      <Typography 
                        variant="subtitle1" 
                        fontWeight={700} 
                        sx={{ 
                          textDecoration: 'none',
                          lineHeight: 1.3
                        }}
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
                        sx={{ fontWeight: 700, borderRadius: 1.5 }}
                      />

                      <Select
                        size="small"
                        value={task.status}
                        onChange={(e) => handleStatusChange(task, e.target.value)}
                        sx={{ 
                          minWidth: 132, 
                          bgcolor: 'background.paper', 
                          borderRadius: 2,
                          fontWeight: 500
                        }}
                      >
                        <MenuItem value="Pending">Pending</MenuItem>
                        <MenuItem value="Completed">Completed</MenuItem>
                      </Select>

                      <Stack direction="row" spacing={0.5}>
                        <Tooltip title="Edit Task">
                          <IconButton 
                            size="small" 
                            color="info" 
                            onClick={() => openEditModal(task)}
                            sx={{ bgcolor: 'action.hover', borderRadius: 2 }}
                          >
                            <Edit fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete Task">
                          <IconButton 
                            size="small" 
                            color="error" 
                            onClick={() => setDeleteId(task.id)}
                            sx={{ bgcolor: 'action.hover', borderRadius: 2 }}
                          >
                            <Delete fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    </Stack>
                  </Box>
                  {i < filteredTasks.length - 1 && <Divider sx={{ my: 0.5 }} />}
                </Box>
              );
            })
          )}
        </Box>
      </Card>

      {/* Add / Edit Dialog */}
      <Dialog open={openModal} onClose={() => setOpenModal(false)} fullWidth maxWidth="sm" PaperProps={{ sx: { borderRadius: 4, p: 1 } }}>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 700, pb: 1 }}>
          {editingTask ? 'Edit Task' : 'Add New Task'}
          <IconButton onClick={() => setOpenModal(false)} size="small" sx={{ borderRadius: 2 }}>
            <Close />
          </IconButton>
        </DialogTitle>
        <form onSubmit={handleSave}>
          <DialogContent sx={{ pt: 1.5 }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, mt: 0.5 }}>
              <TextField 
                select 
                fullWidth 
                label="Select Plant" 
                value={formData.plantId} 
                onChange={(e) => setFormData({ ...formData, plantId: e.target.value })} 
                required
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2.5 } }}
              >
                {plants.map(p => <MenuItem key={p.id} value={p.id}>{p.name}</MenuItem>)}
              </TextField>
              <TextField 
                select 
                fullWidth 
                label="Task Type" 
                value={formData.type} 
                onChange={(e) => setFormData({ ...formData, type: e.target.value })} 
                required
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2.5 } }}
              >
                {Object.keys(taskConfig).map(key => <MenuItem key={key} value={key}>{key}</MenuItem>)}
              </TextField>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  {/* FIXED DATE INPUT */}
                  <TextField 
                    fullWidth 
                    type="date" 
                    label="Due Date" 
                    value={formData.dueDate} 
                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })} 
                    InputLabelProps={{ shrink: true }} 
                    required 
                    sx={{
                      '& .MuiOutlinedInput-root': { borderRadius: 2.5 },
                      '& input[type="date"]::-webkit-datetime-edit': { 
                        color: formData.dueDate ? 'inherit' : 'transparent' 
                      },
                      '& input[type="date"]:focus::-webkit-datetime-edit': { 
                        color: 'inherit' 
                      }
                    }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  {/* FIXED TIME INPUT */}
                  <TextField 
                    fullWidth 
                    type="time" 
                    label="Due Time" 
                    value={formData.dueTime} 
                    onChange={(e) => setFormData({ ...formData, dueTime: e.target.value })} 
                    InputLabelProps={{ shrink: true }} 
                    sx={{
                      '& .MuiOutlinedInput-root': { borderRadius: 2.5 },
                      '& input[type="time"]::-webkit-datetime-edit': { 
                        color: formData.dueTime ? 'inherit' : 'transparent' 
                      },
                      '& input[type="time"]:focus::-webkit-datetime-edit': { 
                        color: 'inherit' 
                      }
                    }}
                  />
                </Grid>
              </Grid>
              <TextField 
                fullWidth 
                label="Notes" 
                multiline 
                rows={2} 
                value={formData.notes} 
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })} 
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2.5 } }}
              />
            </Box>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3, pt: 2 }}>
            <Button onClick={() => setOpenModal(false)} color="inherit" sx={{ borderRadius: 2.5, px: 2.5 }}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={saving} sx={{ borderRadius: 2.5, px: 4, fontWeight: 600 }}>
              {saving ? 'Saving...' : (editingTask ? 'Save Changes' : 'Create Task')}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={!!deleteId} onClose={() => setDeleteId(null)} PaperProps={{ sx: { borderRadius: 3, p: 0.5 } }}>
        <DialogTitle sx={{ fontWeight: 700 }}>Delete Task?</DialogTitle>
        <DialogContent>
          <DialogContentText>This task will be permanently removed from your list.</DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setDeleteId(null)} color="inherit" sx={{ borderRadius: 2 }}>Cancel</Button>
          <Button onClick={handleDelete} color="error" variant="contained" sx={{ borderRadius: 2 }}>Delete</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}