import { useState } from 'react';
import { 
  Box, Typography, Grid, Card, IconButton, Button, 
  Dialog, DialogTitle, DialogContent, DialogActions, 
  TextField, MenuItem, Divider, CircularProgress,
  Chip, Select, Tooltip, Stack, alpha
} from '@mui/material';
import { 
  ChevronLeft, ChevronRight, Add, Close, EventNote, CalendarMonth
} from '@mui/icons-material';
import { useTasks } from '../../context/TaskContext';
import { usePlants } from '../../context/PlantContext';

// Helper to compute status
const getComputedStatus = (task) => {
  if (task.status === 'Completed') return 'Completed';
  if (!task.dueDate) return 'Pending';
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(task.dueDate);
  if (due < today) return 'Overdue';
  return 'Pending';
};

// Theme colors based on status
const statusConfig = {
  Pending: { bg: 'info.light', text: 'info.dark', color: 'info.main' },
  Overdue: { bg: 'error.light', text: 'error.dark', color: 'error.main' },
  Completed: { bg: 'success.light', text: 'success.dark', color: 'success.main' },
};

export default function CareCalendar() {
  const { tasks, loading, addTask, updateTask } = useTasks();
  const { plants } = usePlants();

  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [openModal, setOpenModal] = useState(false);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    plantId: '', type: 'Watering', dueDate: '', dueTime: '', notes: '', status: 'Pending'
  });

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const monthName = currentDate.toLocaleString('default', { month: 'long' });

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
  const goToToday = () => {
    const today = new Date();
    setCurrentDate(today);
    setSelectedDate(today);
  };

  const formatDate = (dateObj) => {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const d = String(dateObj.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  const selectedDateStr = formatDate(selectedDate);
  const tasksForSelectedDay = tasks.filter(t => t.dueDate === selectedDateStr);
  const todayStr = formatDate(new Date());

  const openAddModal = (dateString) => {
    setFormData({ plantId: '', type: 'Watering', dueDate: dateString || selectedDateStr, dueTime: '', notes: '', status: 'Pending' });
    setOpenModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.plantId || !formData.dueDate) return;
    setSaving(true);
    try {
      const plantName = plants.find(p => p.id === formData.plantId)?.name || 'Unknown';
      await addTask({ ...formData, plantName });
      setOpenModal(false);
    } catch (err) { console.error(err); }
    finally { setSaving(false); }
  };

  const handleStatusChange = async (task, newStatus) => {
    await updateTask(task.id, { status: newStatus });
  };

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}><CircularProgress /></Box>;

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
            Care Calendar
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5 }}>
            Schedule and track your plant care across the month.
          </Typography>
        </Box>
        <Button 
          variant="contained" 
          startIcon={<Add />} 
          onClick={() => openAddModal()} 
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

      <Grid container spacing={3} alignItems="stretch">
        {/* Calendar Area */}
        <Grid item xs={12} lg={8.5} sx={{ minWidth: 0 }}>
          <Card 
            elevation={0} 
            sx={{ 
              borderRadius: 4, 
              border: '1px solid', 
              borderColor: 'divider', 
              bgcolor: 'background.paper',
              overflow: 'hidden',
              height: '100%',
              display: 'flex',
              flexDirection: 'column'
            }}
          >
            
            {/* Calendar Controls */}
            <Box sx={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center', 
              px: { xs: 2, sm: 3 }, 
              py: 2.25, 
              borderBottom: '1px solid', 
              borderColor: 'divider',
              flexWrap: 'wrap',
              gap: 1.5
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Typography variant="h5" fontWeight={700} sx={{ minWidth: { xs: 'auto', sm: 175 } }}>
                  {monthName} {year}
                </Typography>
                <Button 
                  size="small" 
                  variant="outlined" 
                  onClick={goToToday} 
                  sx={{ borderRadius: 2, fontWeight: 600, px: 1.5 }}
                >
                  Today
                </Button>
              </Box>

              {/* Status Legend */}
              <Stack direction="row" spacing={2} alignItems="center" sx={{ display: { xs: 'none', sm: 'flex' } }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                  <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'info.main' }} />
                  <Typography variant="caption" color="text.secondary" fontWeight={500}>Pending</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                  <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'error.main' }} />
                  <Typography variant="caption" color="text.secondary" fontWeight={500}>Overdue</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                  <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'success.main' }} />
                  <Typography variant="caption" color="text.secondary" fontWeight={500}>Completed</Typography>
                </Box>
              </Stack>

              <Stack direction="row" spacing={1}>
                <IconButton onClick={prevMonth} size="small" sx={{ bgcolor: 'action.hover', borderRadius: 2 }}>
                  <ChevronLeft />
                </IconButton>
                <IconButton onClick={nextMonth} size="small" sx={{ bgcolor: 'action.hover', borderRadius: 2 }}>
                  <ChevronRight />
                </IconButton>
              </Stack>
            </Box>

            {/* Days of Week Header */}
            <Box sx={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(7, 1fr)', 
              bgcolor: 'background.default', 
              borderBottom: '1px solid', 
              borderColor: 'divider',
              py: 1.25
            }}>
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day, i) => (
                <Box key={day} sx={{ textAlign: 'center' }}>
                  <Typography 
                    variant="caption" 
                    fontWeight={700} 
                    color={i === 0 || i === 6 ? 'error.main' : 'text.secondary'}
                    sx={{ letterSpacing: 0.4 }}
                  >
                    {day}
                  </Typography>
                </Box>
              ))}
            </Box>

            {/* Calendar Grid */}
            <Box sx={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(7, 1fr)', 
              gridAutoRows: { xs: '92px', sm: '116px' }, 
              bgcolor: 'background.paper',
              flex: 1
            }}>
              {Array.from({ length: firstDayOfMonth }).map((_, i) => (
                <Box 
                  key={`empty-${i}`} 
                  sx={{ 
                    borderRight: '1px solid', 
                    borderBottom: '1px solid', 
                    borderColor: 'divider', 
                    bgcolor: (t) => alpha(t.palette.action.hover, 0.35)
                  }} 
                />
              ))}

              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1;
                const dateStr = formatDate(new Date(year, month, day));
                const dayTasks = tasks.filter(t => t.dueDate === dateStr);
                const isToday = dateStr === todayStr;
                const isSelected = dateStr === selectedDateStr;

                return (
                  <Box 
                    key={day}
                    onClick={() => setSelectedDate(new Date(year, month, day))}
                    sx={{ 
                      borderRight: '1px solid', 
                      borderBottom: '1px solid', 
                      borderColor: 'divider',
                      p: { xs: 0.6, sm: 1 }, 
                      display: 'flex',
                      flexDirection: 'column',
                      overflow: 'hidden',
                      bgcolor: isSelected 
                        ? (t) => alpha(t.palette.primary.main, 0.08) 
                        : isToday 
                          ? (t) => alpha(t.palette.info.main, 0.04) 
                          : 'background.paper',
                      outline: isSelected ? '2px solid' : 'none',
                      outlineColor: isSelected ? 'primary.main' : 'transparent',
                      outlineOffset: -2,
                      cursor: 'pointer', 
                      transition: 'background-color 0.15s ease',
                      '&:hover': { 
                        bgcolor: isSelected 
                          ? (t) => alpha(t.palette.primary.main, 0.12) 
                          : 'action.hover' 
                      }
                    }}
                  >
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', mb: 0.5 }}>
                      <Typography 
                        variant="caption" 
                        fontWeight={isToday || isSelected ? 700 : 500} 
                        sx={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'center',
                          width: 24, 
                          height: 24, 
                          borderRadius: '50%',
                          bgcolor: isToday ? 'primary.main' : isSelected ? (t) => alpha(t.palette.primary.main, 0.16) : 'transparent',
                          color: isToday ? 'white' : isSelected ? 'primary.dark' : 'text.primary',
                        }}
                      >
                        {day}
                      </Typography>
                    </Box>

                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.4, overflow: 'hidden' }}>
                      {dayTasks.slice(0, 2).map(task => {
                        const status = getComputedStatus(task);
                        const conf = statusConfig[status];
                        return (
                          <Tooltip key={task.id} title={`${task.type} - ${task.plantName}`} arrow>
                            <Box sx={{ 
                              py: 0.35, 
                              px: 0.75, 
                              borderRadius: 1, 
                              fontSize: '0.66rem', 
                              fontWeight: 600,
                              bgcolor: conf.bg, 
                              color: conf.text,
                              whiteSpace: 'nowrap', 
                              overflow: 'hidden', 
                              textOverflow: 'ellipsis',
                              opacity: status === 'Completed' ? 0.65 : 1,
                              borderLeft: '3px solid', 
                              borderColor: conf.color
                            }}>
                              {task.type}
                            </Box>
                          </Tooltip>
                        );
                      })}
                      {dayTasks.length > 2 && (
                        <Typography 
                          variant="caption" 
                          sx={{ fontSize: '0.65rem', fontWeight: 700, color: 'text.secondary', pl: 0.5, lineHeight: 1.2 }}
                        >
                          +{dayTasks.length - 2} more
                        </Typography>
                      )}
                    </Box>
                  </Box>
                );
              })}
            </Box>
          </Card>
        </Grid>

        {/* Side Panel */}
        <Grid item xs={12} lg={3.5} sx={{ minWidth: 0 }}>
          <Card 
            elevation={0} 
            sx={{ 
              borderRadius: 4, 
              p: 3, 
              height: '100%', 
              border: '1px solid', 
              borderColor: 'divider', 
              bgcolor: 'background.paper',
              display: 'flex', 
              flexDirection: 'column' 
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
              <CalendarMonth fontSize="small" color="primary" />
              <Typography variant="h6" fontWeight={700}>
                {selectedDate.toLocaleDateString('en-US', { weekday: 'long' })}
              </Typography>
            </Box>
            <Typography variant="body2" color="text.secondary" mb={2}>
              {selectedDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </Typography>
            
            <Chip 
              label={`${tasksForSelectedDay.length} ${tasksForSelectedDay.length === 1 ? 'Task' : 'Tasks'}`} 
              size="small" 
              color="primary" 
              variant="outlined"
              sx={{ alignSelf: 'flex-start', mb: 2, fontWeight: 600, borderRadius: 1.5 }}
            />
            <Divider sx={{ mb: 2 }} />

            <Box sx={{ flex: 1, overflowY: 'auto', mb: 2.5, pr: 0.25 }}>
              {tasksForSelectedDay.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 6, px: 1, opacity: 0.75 }}>
                  <EventNote sx={{ fontSize: 44, color: 'text.disabled', mb: 1 }} />
                  <Typography variant="body2" fontWeight={500} color="text.secondary">
                    No tasks scheduled for this day.
                  </Typography>
                </Box>
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  {tasksForSelectedDay.map(task => {
                    const status = getComputedStatus(task);
                    const conf = statusConfig[status];
                    return (
                      <Box 
                        key={task.id} 
                        sx={{ 
                          p: 1.75, 
                          bgcolor: conf.bg, 
                          borderRadius: 2.5, 
                          borderLeft: '4px solid', 
                          borderColor: conf.color 
                        }}
                      >
                        <Typography variant="subtitle2" fontWeight={700} color={conf.text} sx={{ lineHeight: 1.3 }}>
                          {task.type} — {task.plantName}
                        </Typography>
                        <Typography variant="caption" color={conf.text} display="block" mt={0.25} mb={1.25} sx={{ opacity: 0.85, fontWeight: 500 }}>
                          {task.dueTime || 'Anytime'} • {status}
                        </Typography>
                        {task.notes && (
                          <Typography variant="caption" color={conf.text} display="block" mb={1.25} sx={{ opacity: 0.9 }}>
                            {task.notes}
                          </Typography>
                        )}
                        
                        <Select
                          size="small"
                          fullWidth
                          value={task.status}
                          onChange={(e) => handleStatusChange(task, e.target.value)}
                          sx={{ bgcolor: 'background.paper', fontSize: 12, height: 34, borderRadius: 2 }}
                        >
                          <MenuItem value="Pending" sx={{ fontSize: 12 }}>Pending</MenuItem>
                          <MenuItem value="Completed" sx={{ fontSize: 12 }}>Completed</MenuItem>
                        </Select>
                      </Box>
                    );
                  })}
                </Box>
              )}
            </Box>

            <Button 
              variant="outlined" 
              fullWidth 
              startIcon={<Add />} 
              onClick={() => openAddModal(selectedDateStr)} 
              sx={{ borderRadius: 2.5, py: 1, fontWeight: 600, mt: 'auto' }}
            >
              Add Task
            </Button>
          </Card>
        </Grid>
      </Grid>

      {/* Add Modal */}
      <Dialog open={openModal} onClose={() => setOpenModal(false)} fullWidth maxWidth="sm" PaperProps={{ sx: { borderRadius: 4, p: 1 } }}>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 700, pb: 1 }}>
          Schedule New Task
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
                <MenuItem value="Watering">Watering</MenuItem>
                <MenuItem value="Fertilizing">Fertilizing</MenuItem>
                <MenuItem value="Pruning">Pruning</MenuItem>
                <MenuItem value="Repotting">Repotting</MenuItem>
                <MenuItem value="Leaf Cleaning">Leaf Cleaning</MenuItem>
                <MenuItem value="Pest Inspection">Pest Inspection</MenuItem>
              </TextField>
              <Grid container spacing={2}>
                {/* FIXED DATE INPUT */}
                <Grid item xs={12} sm={6}>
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
                      '& input[type="date"]::-webkit-datetime-edit': { color: formData.dueDate ? 'inherit' : 'transparent' },
                      '& input[type="date"]:focus::-webkit-datetime-edit': { color: 'inherit' }
                    }}
                  />
                </Grid>
                {/* FIXED TIME INPUT */}
                <Grid item xs={12} sm={6}>
                  <TextField 
                    fullWidth 
                    type="time" 
                    label="Due Time" 
                    value={formData.dueTime} 
                    onChange={(e) => setFormData({ ...formData, dueTime: e.target.value })} 
                    InputLabelProps={{ shrink: true }} 
                    sx={{
                      '& .MuiOutlinedInput-root': { borderRadius: 2.5 },
                      '& .MuiInputLabel-root': { bgcolor: 'background.paper', px: 0.5 },
                      '& input[type="time"]::-webkit-datetime-edit': { color: formData.dueTime ? 'inherit' : 'transparent' },
                      '& input[type="time"]:focus::-webkit-datetime-edit': { color: 'inherit' }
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
              {saving ? 'Saving...' : 'Schedule Task'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
}