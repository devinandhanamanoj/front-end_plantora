import { useMemo } from 'react';
import { 
  Box, Typography, Grid, Card, CircularProgress, Alert, Avatar, Divider, Stack, alpha 
} from '@mui/material';
import { 
  Spa, LocalFlorist, CheckCircle, TrendingUp, WarningAmber, 
  Insights, Notes as NotesIcon, AutoGraph 
} from '@mui/icons-material';
import { usePlants } from '../../context/PlantContext';
import { useTasks } from '../../context/TaskContext';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, 
  ResponsiveContainer, Cell, PieChart, Pie, LineChart, Line 
} from 'recharts';

const BANNER_IMAGE = 'https://encrypted-tbn3.gstatic.com/licensed-image?q=tbn:ANd9GcQItpyQJwm2Zb75GaBjihytSwutWJWAFTurDvCctmrbeWMWuwC4vcT8ReWz4uG1bagFUE1BtozNYawpDBg';
const SPOTLIGHT_IMAGE = 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?q=80&w=800&auto=format&fit=crop';

export default function Analytics() {
  const { plants, loading: plantsLoading } = usePlants();
  const { tasks, loading: tasksLoading } = useTasks();

  const stats = useMemo(() => {
    if (plantsLoading || tasksLoading) return null;

    const totalPlants = plants.length;
    const healthyPlants = plants.filter(p => p.health === 'Healthy').length;
    const needsAttention = plants.filter(p => p.health !== 'Healthy').length;
    
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'Completed').length;
    const pendingTasks = tasks.filter(t => t.status !== 'Completed').length;
    const completionRate = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

    // 1. Plant Categories
    const plantCategories = plants.reduce((acc, plant) => {
      acc[plant.category] = (acc[plant.category] || 0) + 1;
      return acc;
    }, {});
    const categoryData = Object.entries(plantCategories)
      .map(([label, count]) => ({ label, percent: Math.round((count / totalPlants) * 100), count }))
      .sort((a, b) => b.count - a.count);

    // 2. Task Types
    const taskDistribution = tasks.reduce((acc, task) => {
      acc[task.type] = (acc[task.type] || 0) + 1;
      return acc;
    }, {});
    const taskData = Object.entries(taskDistribution)
      .map(([label, count]) => ({ label, percent: Math.round((count / totalTasks) * 100), count }))
      .sort((a, b) => b.count - a.count);

    // 3. Task vs Days Line Chart (Last 30 Days)
    const dailyTaskData = [];
    const today = new Date();
    
    for (let i = 29; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const displayDate = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      
      const taskCount = tasks.filter(t => t.dueDate === dateStr).length;
      
      dailyTaskData.push({
        date: displayDate,
        tasks: taskCount
      });
    }

    const topCategory = categoryData[0]?.label || 'Foliage';
    const topTask = taskData[0]?.label || 'Watering';
    const recent30DayTasks = dailyTaskData.reduce((sum, item) => sum + item.tasks, 0);

    return { 
      totalPlants, healthyPlants, needsAttention, totalTasks, completedTasks, pendingTasks, completionRate, 
      categoryData, taskData, dailyTaskData, topCategory, topTask, recent30DayTasks 
    };
  }, [plants, tasks, plantsLoading, tasksLoading]);

  if (plantsLoading || tasksLoading) return <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}><CircularProgress /></Box>;
  if (!stats) return <Alert severity="error" sx={{ borderRadius: 3 }}>Failed to load analytics data.</Alert>;

  const categoryColors = ['#477653', '#A8BE9B', '#244B38', '#E8EFE4', '#788579'];
  const barColors = ['#244B38', '#477653', '#A8BE9B', '#788579', '#E8EFE4'];

  return (
    <Box data-aos="fade-up" sx={{ pb: 5 }}>
      {/* Top Banner: Flush Full-Height Image Panel */}
      <Card 
        elevation={0} 
        sx={{ 
          borderRadius: 4, 
          mb: 3.5, 
          border: '1px solid', 
          borderColor: 'divider',
          overflow: 'hidden',
          bgcolor: (t) => alpha(t.palette.success.light, 0.14),
        }}
      >
        <Grid container sx={{ minHeight: { xs: 'auto', md: 176 } }}>
          <Grid 
            item 
            xs={12} 
            md={7} 
            lg={8} 
            sx={{ 
              p: { xs: 3, md: 4 }, 
              display: 'flex', 
              flexDirection: 'column', 
              justifyContent: 'center' 
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, mb: 0.75 }}>
              <Insights color="primary" fontSize="small" />
              <Typography variant="overline" fontWeight={700} color="primary.main" sx={{ letterSpacing: 1, lineHeight: 1.2 }}>
                Collection Telemetry
              </Typography>
            </Box>
            <Typography variant="h4" fontWeight={700} color="primary.dark" sx={{ letterSpacing: '-0.5px', lineHeight: 1.2 }}>
              Analytics
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1, maxWidth: 600, lineHeight: 1.65 }}>
              Insights into your plant care journey, collection balance, task consistency, and overall plant vitality across your indoor space.
            </Typography>
          </Grid>

          <Grid 
            item 
            xs={12} 
            md={5} 
            lg={4} 
            sx={{ 
              position: 'relative', 
              minHeight: { xs: 160, md: '100%' },
              overflow: 'hidden'
            }}
          >
            <Box 
              component="img" 
              src={BANNER_IMAGE} 
              alt="Caring for green potted houseplants" 
              sx={{ 
                position: 'absolute',
                inset: 0,
                width: '100%', 
                height: '100%', 
                objectFit: 'cover', 
                objectPosition: 'center',
                display: 'block' 
              }} 
            />
            {/* Soft left edge fade so the photo blends seamlessly into the banner shape */}
            <Box 
              sx={{ 
                display: { xs: 'none', md: 'block' },
                position: 'absolute',
                inset: 0,
                background: (t) => `linear-gradient(90deg, ${alpha(t.palette.success.light, 0.28)} 0%, transparent 28%)`,
                pointerEvents: 'none'
              }} 
            />
          </Grid>
        </Grid>
      </Card>

      {/* Row 0: Top Stat Cards (4 equal columns on desktop) */}
      <Grid container spacing={3} sx={{ mb: 3.5 }}>
        {[
          { label: 'Total Plants', val: stats.totalPlants, note: 'Active indoor collection', icon: <Spa />, color: 'primary.main' },
          { label: 'Healthy Plants', val: stats.healthyPlants, note: 'Thriving with steady care', icon: <LocalFlorist />, color: 'success.main' },
          { label: 'Completion Rate', val: `${stats.completionRate}%`, note: `${stats.completedTasks} of ${stats.totalTasks} tasks done`, icon: <CheckCircle />, color: 'info.main' },
          { label: 'Pending Tasks', val: stats.pendingTasks, note: 'Scheduled & upcoming care', icon: <WarningAmber />, color: 'warning.main' },
        ].map((stat, i) => (
          <Grid item xs={12} sm={6} lg={3} key={i} sx={{ minWidth: 0 }}>
            <Card 
              elevation={0} 
              sx={{ 
                borderRadius: 4, 
                p: 2.5, 
                height: '100%',
                display: 'flex', 
                alignItems: 'center', 
                gap: 2, 
                border: '1px solid', 
                borderColor: 'divider',
                bgcolor: 'background.paper',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                '&:hover': { transform: 'translateY(-3px)', boxShadow: '0 10px 24px rgba(36,75,56,0.06)' }
              }}
            >
              <Avatar sx={{ bgcolor: `${stat.color}15`, color: stat.color, width: 54, height: 54, borderRadius: 3, flexShrink: 0 }}>
                {stat.icon}
              </Avatar>
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="body2" color="text.secondary" fontWeight={500} noWrap>{stat.label}</Typography>
                <Typography variant="h4" fontWeight={700} sx={{ lineHeight: 1.2, my: 0.25 }}>{stat.val}</Typography>
                <Typography variant="caption" color="text.secondary" noWrap display="block">{stat.note}</Typography>
              </Box>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Row 1: Plant Categories | Care Task Distribution | Trends (3 equal columns) */}
      <Grid container spacing={3} sx={{ mb: 3.5 }} alignItems="stretch">
        <Grid item xs={12} md={4} sx={{ minWidth: 0 }}>
          <Card elevation={0} sx={{ borderRadius: 4, p: 3, height: '100%', border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', display: 'flex', flexDirection: 'column' }}>
            <Box sx={{ mb: 2 }}>
              <Typography variant="h6" fontWeight={700}>Plant Categories</Typography>
              <Typography variant="caption" color="text.secondary">
                Breakdown by botanical group — led by <strong>{stats.topCategory}</strong>.
              </Typography>
            </Box>
            {stats.categoryData.length === 0 ? (
              <Typography color="text.secondary">No plants added yet.</Typography>
            ) : (
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, justifyContent: 'space-between', gap: 2.5 }}>
                <Box sx={{ width: 165, height: 165, my: 'auto' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={stats.categoryData} dataKey="count" nameKey="label" cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={4} stroke="none">
                        {stats.categoryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={categoryColors[index % categoryColors.length]} />
                        ))}
                      </Pie>
                      <RechartsTooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </Box>
                <Box sx={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 1 }}>
                  {stats.categoryData.map((cat, i) => (
                    <Box key={i} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: categoryColors[i % categoryColors.length], flexShrink: 0 }} />
                        <Typography variant="body2" fontWeight={500}>{cat.label}</Typography>
                      </Box>
                      <Typography variant="body2" color="text.secondary">{cat.count} ({cat.percent}%)</Typography>
                    </Box>
                  ))}
                </Box>
              </Box>
            )}
          </Card>
        </Grid>

        <Grid item xs={12} md={4} sx={{ minWidth: 0 }}>
          <Card elevation={0} sx={{ borderRadius: 4, p: 3, height: '100%', border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', display: 'flex', flexDirection: 'column' }}>
            <Box sx={{ mb: 2 }}>
              <Typography variant="h6" fontWeight={700}>Care Task Distribution</Typography>
              <Typography variant="caption" color="text.secondary">
                Most frequent care routine: <strong>{stats.topTask}</strong>.
              </Typography>
            </Box>
            {stats.taskData.length === 0 ? (
              <Typography color="text.secondary">No tasks data yet.</Typography>
            ) : (
              <Box sx={{ height: 265, width: '100%', mt: 'auto' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.taskData} margin={{ top: 10, right: 8, left: -20, bottom: 16 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E4E9DF" />
                    <XAxis 
                      dataKey="label" 
                      interval={0}
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: '#788579', fontSize: 11 }} 
                    />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#788579', fontSize: 12 }} allowDecimals={false} />
                    <RechartsTooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                    <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={36}>
                      {stats.taskData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={barColors[index % barColors.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            )}
          </Card>
        </Grid>

        <Grid item xs={12} md={4} sx={{ minWidth: 0 }}>
          <Card elevation={0} sx={{ borderRadius: 4, p: 3, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', height: '100%', display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Box>
              <Typography variant="h6" fontWeight={700}>Trends</Typography>
              <Typography variant="caption" color="text.secondary">Cumulative care activity & execution volume.</Typography>
            </Box>
            
            <Box sx={{ p: 2.25, bgcolor: 'primary.light', borderRadius: 3, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="subtitle2" fontWeight={600} color="primary.dark">Total Activities</Typography>
                <Typography variant="h4" fontWeight={700} color="primary.dark">{stats.totalTasks}</Typography>
              </Box>
              <Typography variant="caption" color="primary.dark" sx={{ opacity: 0.85 }}>Total tasks ever created.</Typography>
            </Box>
            
            <Box sx={{ p: 2.25, bgcolor: 'success.light', borderRadius: 3, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="subtitle2" fontWeight={600} color="success.dark">Completed Tasks</Typography>
                <Typography variant="h4" fontWeight={700} color="success.dark">{stats.completedTasks}</Typography>
              </Box>
              <Typography variant="caption" color="success.dark" sx={{ opacity: 0.85 }}>Successfully finished care tasks.</Typography>
            </Box>
          </Card>
        </Grid>
      </Grid>

      {/* Row 2: Health Insights (4 cols) + Care Tasks Activity Line Chart (8 cols) */}
      <Grid container spacing={3} sx={{ mb: 3.5 }} alignItems="stretch">
        <Grid item xs={12} md={4} sx={{ minWidth: 0 }}>
          <Card elevation={0} sx={{ borderRadius: 4, p: 3, height: '100%', border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Box>
              <Typography variant="h6" fontWeight={700}>Health Insights</Typography>
              <Typography variant="caption" color="text.secondary">Current health status across your collection.</Typography>
            </Box>
            
            <Box sx={{ p: 2.25, bgcolor: 'success.light', borderRadius: 3, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="subtitle2" fontWeight={600} color="success.dark">Healthy Plants</Typography>
                <Typography variant="h4" fontWeight={700} color="success.dark">{stats.healthyPlants}</Typography>
              </Box>
              <Typography variant="caption" color="success.dark" sx={{ opacity: 0.85 }}>These plants are thriving perfectly.</Typography>
            </Box>
            
            <Box sx={{ p: 2.25, bgcolor: 'warning.light', borderRadius: 3, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="subtitle2" fontWeight={600} color="warning.dark">Needs Attention</Typography>
                <Typography variant="h4" fontWeight={700} color="warning.dark">{stats.needsAttention}</Typography>
              </Box>
              <Typography variant="caption" color="warning.dark" sx={{ opacity: 0.85 }}>Check symptoms and log health records.</Typography>
            </Box>
          </Card>
        </Grid>

        <Grid item xs={12} md={8} sx={{ minWidth: 0 }}>
          <Card elevation={0} sx={{ borderRadius: 4, p: 3, height: '100%', border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', display: 'flex', flexDirection: 'column' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 1, mb: 2.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <TrendingUp color="primary" />
                <Box>
                  <Typography variant="h6" fontWeight={700}>Care Tasks Activity (Last 30 Days)</Typography>
                  <Typography variant="caption" color="text.secondary">Daily due-task workload over the past month.</Typography>
                </Box>
              </Box>
              <Typography variant="caption" fontWeight={600} color="primary.main" sx={{ bgcolor: (t) => alpha(t.palette.primary.main, 0.08), px: 1.5, py: 0.5, borderRadius: 2 }}>
                {stats.recent30DayTasks} tasks in 30d window
              </Typography>
            </Box>
            <Box sx={{ height: 255, width: '100%', mt: 'auto' }}>
              {stats.dailyTaskData.length === 0 ? (
                <Typography color="text.secondary">Not enough task data to display.</Typography>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={stats.dailyTaskData} margin={{ top: 10, right: 12, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E4E9DF" />
                    <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#788579', fontSize: 12 }} minTickGap={30} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#788579', fontSize: 12 }} allowDecimals={false} />
                    <RechartsTooltip contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                    <Line 
                      type="monotone" 
                      dataKey="tasks" 
                      stroke="#477653" 
                      strokeWidth={3} 
                      dot={{ r: 4, fill: '#244B38', strokeWidth: 2, stroke: '#FFF' }} 
                      activeDot={{ r: 7 }} 
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </Box>
          </Card>
        </Grid>
      </Grid>

      {/* Row 3: Care Notes & Observations (Full width) */}
      <Grid container spacing={3}>
        <Grid item xs={12} sx={{ minWidth: 0 }}>
          <Card elevation={0} sx={{ borderRadius: 4, p: { xs: 2.5, md: 3.5 }, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
            <Grid container spacing={3} alignItems="center">
              <Grid item xs={12} md={4}>
                <Box 
                  component="img" 
                  src={SPOTLIGHT_IMAGE} 
                  alt="Lush foliage houseplant leaves" 
                  sx={{ width: '100%', height: 210, objectFit: 'cover', borderRadius: 3, display: 'block' }} 
                />
              </Grid>
              <Grid item xs={12} md={8}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                  <NotesIcon color="primary" fontSize="small" />
                  <Typography variant="h6" fontWeight={700}>Care Notes & Observations</Typography>
                </Box>
                <Stack spacing={1.5}>
                  <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.75 }}>
                    <strong style={{ color: '#244B38' }}>Consistency over volume:</strong> Steady task completion ({stats.completionRate}%) helps prevent underwatering stress and sudden leaf drop. Review pending tasks regularly so seasonal adjustments in light and humidity don&apos;t catch plants off guard.
                  </Typography>
                  <Divider />
                  <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.75 }}>
                    <strong style={{ color: '#244B38' }}>Health & category balance:</strong> You currently have <strong>{stats.healthyPlants}</strong> healthy plant(s) and <strong>{stats.needsAttention}</strong> requiring closer attention. Whenever a plant moves to <em>Needs Attention</em> or <em>Under Observation</em>, log symptoms and soil checks early before root or leaf issues spread.
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, pt: 0.5 }}>
                    <AutoGraph fontSize="small" color="success" />
                    <Typography variant="caption" color="text.secondary" fontWeight={500}>
                      Tip: Pair your 30-day care activity trend with your plant growth journal to spot how routine care translates into new foliage.
                    </Typography>
                  </Box>
                </Stack>
              </Grid>
            </Grid>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}