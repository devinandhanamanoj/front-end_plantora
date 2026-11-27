import { useMemo } from 'react';
import {
  Box, Typography, Card, CircularProgress, Alert, Stack, 
  alpha, Chip, useTheme, Divider
} from '@mui/material';
import {
  Spa, LocalFlorist, CheckCircle, WarningAmber,
  Insights, Notes as NotesIcon, AutoGraph, TrendingUp, HealthAndSafety
} from '@mui/icons-material';
import { usePlants } from '../../context/PlantContext';
import { useTasks } from '../../context/TaskContext';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip,
  ResponsiveContainer, Cell, PieChart, Pie, LineChart, Line,
} from 'recharts';

/* ---------- Photos ---------- */
const IMG = {
  hero: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=1600&q=80',
  categories: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=800&q=80',
  tasks: 'https://images.unsplash.com/photo-1466781783364-36c955e42a7f?auto=format&fit=crop&w=800&q=80',
  trends: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQvvDG4dfG6Elpl93p6Wd3rKhse3Cn_u_aWIMLDAI-UThMnBdrFk2IHSc4&s=10',
  health: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSsxPrtX-2ubewirt_BPTEjJVtmifpkZ2ObhqdMhkvY5G0H6jVEGY5OwKE&s=10',
  activity: 'https://images.unsplash.com/photo-1497250681960-ef046c08a56e?auto=format&fit=crop&w=800&q=80',
  notes: 'https://static.vecteezy.com/system/resources/thumbnails/051/266/736/small/a-green-wall-with-many-leaves-and-flowers-photo.jpg',
  // Thumbnails for Care Task Distribution
  watering: 'https://media.istockphoto.com/id/915680272/photo/sprout-watered-from-a-watering-can-on-nature-background.jpg?s=612x612&w=0&k=20&c=Cz2is5xCGyCg30o2bcLl-802Ltbio3apLRVmhGyWpw4=',
  fertilizing: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRT4xWvhIkkd9bd4aB92-_Kdf-JmuK1AVptCgfvxLKa-4qz5B8EPaiHKU-g&s=10',
  pruning: 'https://www.ugaoo.com/cdn/shop/articles/shutterstock_170189024.jpg?v=1661857099',
  repotting: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSyIXQNLWsolmf0OuC3vaglKev9SjWrmvbg3uCGLE4KoSWMz-7pCgo5woAj&s=10',
};

/* ---------- Palette ---------- */
const moss = '#1F3A2E';
const fern = '#4F7A4A';
const lichen = '#CFE0BB';
const sun = '#F0C84B';

/* ---------- Helper Components ---------- */
function Photo({ src, sx, children }) {
  return (
    <Box
      sx={{
        position: 'relative', overflow: 'hidden',
        background: `linear-gradient(135deg, ${fern}, ${moss})`,
        ...sx,
      }}
    >
      <Box
        component="img" src={src} alt="" loading="lazy"
        sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
      />
      {children}
    </Box>
  );
}

function Section({ title, subtitle, image, children, sx, action }) {
  return (
    <Box
      sx={{
        borderRadius: '28px', overflow: 'hidden',
        bgcolor: 'background.paper',
        border: '1px solid', borderColor: 'divider',
        display: 'flex', flexDirection: 'column',
        ...sx,
      }}
    >
      <Photo src={image} sx={{ height: 120 }}>
        <Box sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(18,36,28,0.85), rgba(18,36,28,0.05))' }} />
        <Box sx={{ position: 'absolute', left: 24, right: 24, bottom: 14, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 2, color: '#fff' }}>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="h6" fontWeight={700} lineHeight={1.15} noWrap>{title}</Typography>
            {subtitle && <Typography variant="body2" sx={{ opacity: 0.85 }} noWrap>{subtitle}</Typography>}
          </Box>
          {action}
        </Box>
      </Photo>
      <Box sx={{ px: 3, py: 2.5, flex: 1, display: 'flex', flexDirection: 'column' }}>{children}</Box>
    </Box>
  );
}

function StatTile({ icon, label, value, note, accent }) {
  return (
    <Card
      elevation={0}
      sx={{
        borderRadius: '28px', p: 2.5, height: '100%',
        display: 'flex', alignItems: 'center', gap: 2,
        border: '1px solid', borderColor: 'divider',
        bgcolor: 'background.paper',
        transition: 'transform .2s ease, box-shadow .2s ease',
        '&:hover': { transform: 'translateY(-3px)', boxShadow: '0 12px 24px rgba(18,36,28,0.10)' },
      }}
    >
      <Box
        sx={{
          width: 52, height: 52, borderRadius: '16px', flexShrink: 0,
          display: 'grid', placeItems: 'center',
          bgcolor: (t) => (t.palette.mode === 'dark' ? 'rgba(207,224,187,0.12)' : lichen),
          color: (t) => (t.palette.mode === 'dark' ? lichen : moss),
        }}
      >
        {icon}
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="body2" color="text.secondary" fontWeight={500} noWrap>{label}</Typography>
        <Typography variant="h4" fontWeight={800} sx={{ lineHeight: 1.15, my: 0.25 }}>{value}</Typography>
        <Typography variant="caption" color="text.secondary" noWrap display="block">{note}</Typography>
      </Box>
      <Box sx={{ ml: 'auto', width: 6, alignSelf: 'stretch', borderRadius: 4, bgcolor: accent }} />
    </Card>
  );
}

/* ---------- Main Component ---------- */
export default function Analytics() {
  const theme = useTheme();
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

    const plantCategories = plants.reduce((acc, plant) => {
      acc[plant.category] = (acc[plant.category] || 0) + 1;
      return acc;
    }, {});
    const categoryData = Object.entries(plantCategories)
      .map(([label, count]) => ({ label, percent: Math.round((count / totalPlants) * 100), count }))
      .sort((a, b) => b.count - a.count);

    const taskDistribution = tasks.reduce((acc, task) => {
      acc[task.type] = (acc[task.type] || 0) + 1;
      return acc;
    }, {});
    const taskData = Object.entries(taskDistribution)
      .map(([label, count]) => ({ label, percent: Math.round((count / totalTasks) * 100), count }))
      .sort((a, b) => b.count - a.count);

    const dailyTaskData = [];
    const today = new Date();
    for (let i = 29; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const displayDate = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const taskCount = tasks.filter(t => t.dueDate === dateStr).length;
      dailyTaskData.push({ date: displayDate, tasks: taskCount });
    }

    const topCategory = categoryData[0]?.label || 'Foliage';
    const topTask = taskData[0]?.label || 'Watering';
    const recent30DayTasks = dailyTaskData.reduce((sum, item) => sum + item.tasks, 0);

    return {
      totalPlants, healthyPlants, needsAttention, totalTasks, completedTasks, pendingTasks, completionRate,
      categoryData, taskData, dailyTaskData, topCategory, topTask, recent30DayTasks,
    };
  }, [plants, tasks, plantsLoading, tasksLoading]);

  if (plantsLoading || tasksLoading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}><CircularProgress /></Box>;
  }
  if (!stats) {
    return <Alert severity="error" sx={{ borderRadius: '999px' }}>Failed to load analytics data.</Alert>;
  }

  const categoryColors = [moss, fern, '#A8BE9B', lichen, '#788579'];
  const barColors = [moss, fern, '#A8BE9B', '#788579', lichen];
  const axisTick = { fill: theme.palette.text.secondary, fontSize: 11 };
  const gridStroke = theme.palette.divider;
  const lineStroke = theme.palette.mode === 'dark' ? lichen : fern;
  const lineDot = theme.palette.mode === 'dark' ? sun : moss;
  const tooltipStyle = {
    borderRadius: 12,
    border: '1px solid ' + theme.palette.divider,
    backgroundColor: theme.palette.background.paper,
    color: theme.palette.text.primary,
    boxShadow: '0 8px 24px rgba(18,36,28,0.18)',
  };

  const taskThumbs = [
    { key: 'Watering',   img: IMG.watering },
    { key: 'Fertilizing', img: IMG.fertilizing },
    { key: 'Pruning',    img: IMG.pruning },
    { key: 'Repotting',  img: IMG.repotting },
  ];

  return (
    <Box sx={{ maxWidth: 1160, mx: 'auto', pb: 8 }} data-aos="fade-up">

      {/* HERO */}
      <Photo src={IMG.hero} sx={{ borderRadius: '32px', minHeight: { xs: 220, md: 280 }, mb: 3 }}>
        <Box sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(100deg, rgba(18,36,28,0.92) 0%, rgba(18,36,28,0.55) 55%, rgba(18,36,28,0.1) 100%)' }} />
        <Box sx={{ position: 'relative', color: '#fff', p: { xs: 3, md: 5 }, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', minHeight: { xs: 220, md: 280 }, maxWidth: 620 }}>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
            <Box sx={{ width: 34, height: 34, borderRadius: '50%', bgcolor: sun, color: moss, display: 'grid', placeItems: 'center' }}>
              <Insights fontSize="small" />
            </Box>
            <Typography fontWeight={700}>Plantora · Collection Telemetry</Typography>
          </Stack>
          <Typography variant="h3" fontWeight={800} sx={{ lineHeight: 1.05, fontSize: { xs: '2rem', md: '2.8rem' } }}>
            See what your<br />garden is telling you.
          </Typography>
          <Typography sx={{ opacity: 0.85, mt: 1.5 }}>
            Insights into plant care, task consistency, and overall vitality across your indoor space.
          </Typography>
        </Box>
      </Photo>

      {/* STAT TILES (CSS Grid) */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', lg: 'repeat(4, 1fr)' }, gap: 3, mb: 3.5 }}>
        {[
          { label: 'Total Plants',    val: stats.totalPlants,       note: 'Active indoor collection',          icon: <Spa fontSize="small" />,          accent: moss  },
          { label: 'Healthy Plants',  val: stats.healthyPlants,     note: 'Thriving with steady care',         icon: <LocalFlorist fontSize="small" />, accent: fern  },
          { label: 'Completion Rate', val: `${stats.completionRate}%`, note: `${stats.completedTasks} of ${stats.totalTasks} tasks done`, icon: <CheckCircle fontSize="small" />, accent: sun   },
          { label: 'Pending Tasks',   val: stats.pendingTasks,      note: 'Scheduled & upcoming care',         icon: <WarningAmber fontSize="small" />, accent: '#788579' },
        ].map((s, i) => <StatTile key={i} {...s} />)}
      </Box>

      {/* ROW 1: Categories · Task distribution · Trends (CSS Grid) */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1.66fr 1.33fr' }, gap: 3, mb: 3.5, alignItems: 'stretch' }}>
        
        {/* Categories */}
        <Section
          title="Plant Categories"
          subtitle={`Led by ${stats.topCategory}`}
          image={IMG.categories}
          sx={{ height: '100%' }}
          action={<Chip label={`${stats.categoryData.length} groups`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff', fontWeight: 700 }} />}
        >
          {stats.categoryData.length === 0 ? (
            <Typography color="text.secondary">No plants added yet.</Typography>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2.5, flex: 1, justifyContent: 'space-between' }}>
              <Box sx={{ width: 168, height: 168, my: 'auto' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={stats.categoryData} dataKey="count" nameKey="label" cx="50%" cy="50%" innerRadius={52} outerRadius={78} paddingAngle={4} stroke="none">
                      {stats.categoryData.map((_, i) => (
                        <Cell key={i} fill={categoryColors[i % categoryColors.length]} />
                      ))}
                    </Pie>
                    <RechartsTooltip contentStyle={tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
              </Box>
              <Stack spacing={1} sx={{ width: '100%' }}>
                {stats.categoryData.map((cat, i) => (
                  <Stack key={i} direction="row" justifyContent="space-between" alignItems="center">
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: categoryColors[i % categoryColors.length] }} />
                      <Typography variant="body2" fontWeight={600}>{cat.label}</Typography>
                    </Stack>
                    <Typography variant="body2" color="text.secondary">{cat.count} ({cat.percent}%)</Typography>
                  </Stack>
                ))}
              </Stack>
            </Box>
          )}
        </Section>

        {/* Task Distribution */}
        <Section
          title="Care Task Distribution"
          subtitle={`Most frequent: ${stats.topTask}`}
          image={IMG.tasks}
          sx={{ height: '100%' }}
          action={<Chip label={`${stats.totalTasks} total`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff', fontWeight: 700 }} />}
        >
          {stats.taskData.length === 0 ? (
            <Typography color="text.secondary">No tasks data yet.</Typography>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, flex: 1 }}>
              <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 1 }}>
                {taskThumbs.map(({ key, img }) => {
                  const found = stats.taskData.find(t => t.label?.toLowerCase().includes(key.toLowerCase()));
                  return (
                    <Box key={key} sx={{ position: 'relative', borderRadius: '14px', overflow: 'hidden', aspectRatio: '1 / 1', bgcolor: 'divider', border: '1px solid', borderColor: 'divider' }}>
                      <Box component="img" src={img} alt={key} loading="lazy" sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
                      <Box sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(18,36,28,0.85), rgba(18,36,28,0) 60%)' }} />
                      <Box sx={{ position: 'absolute', left: 8, right: 8, bottom: 6, color: '#fff' }}>
                        <Typography sx={{ fontSize: '0.65rem', fontWeight: 700, lineHeight: 1.1, textTransform: 'uppercase', letterSpacing: 0.4, opacity: 0.85 }} noWrap>{key}</Typography>
                        <Typography sx={{ fontSize: '0.95rem', fontWeight: 800, lineHeight: 1.1 }} noWrap>{found ? found.count : 0}</Typography>
                      </Box>
                    </Box>
                  );
                })}
              </Box>

              <Box sx={{ height: 265, width: '100%', mt: 'auto' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.taskData} margin={{ top: 10, right: 8, left: -20, bottom: 16 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridStroke} />
                    <XAxis dataKey="label" interval={0} axisLine={false} tickLine={false} tick={axisTick} />
                    <YAxis axisLine={false} tickLine={false} tick={axisTick} allowDecimals={false} />
                    <RechartsTooltip cursor={{ fill: 'transparent' }} contentStyle={tooltipStyle} />
                    <Bar dataKey="count" radius={[8, 8, 0, 0]} maxBarSize={44}>
                      {stats.taskData.map((_, i) => <Cell key={i} fill={barColors[i % barColors.length]} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </Box>
          )}
        </Section>

        {/* Trends (Redesigned for better vertical spacing) */}
        <Section
          title="Trends"
          subtitle="Cumulative care activity"
          image={IMG.trends}
          sx={{ height: '100%' }}
        >
          <Stack spacing={2} sx={{ flex: 1, justifyContent: 'flex-start', pt: 1 }}>
            <Box sx={{ p: 2.5, borderRadius: '18px', bgcolor: (t) => alpha(t.palette.primary.main, t.palette.mode === 'dark' ? 0.18 : 0.10) }}>
              <Stack direction="row" justifyContent="space-between" alignItems="flex-end">
                <Box>
                  <Typography variant="caption" fontWeight={600} color="primary.main" sx={{ display: 'block', mb: 0.5, opacity: 0.9 }}>Total Activities</Typography>
                  <Typography variant="h3" fontWeight={800} color="primary.main" sx={{ lineHeight: 1 }}>{stats.totalTasks}</Typography>
                </Box>
                <TrendingUp sx={{ color: 'primary.main', opacity: 0.5 }} />
              </Stack>
              <Typography variant="caption" color="primary.main" sx={{ opacity: 0.75, mt: 1, display: 'block' }}>Total tasks ever created.</Typography>
            </Box>

            <Box sx={{ p: 2.5, borderRadius: '18px', bgcolor: (t) => alpha(t.palette.success.main, t.palette.mode === 'dark' ? 0.18 : 0.10) }}>
              <Stack direction="row" justifyContent="space-between" alignItems="flex-end">
                <Box>
                  <Typography variant="caption" fontWeight={600} color="success.main" sx={{ display: 'block', mb: 0.5, opacity: 0.9 }}>Completed Tasks</Typography>
                  <Typography variant="h3" fontWeight={800} color="success.main" sx={{ lineHeight: 1 }}>{stats.completedTasks}</Typography>
                </Box>
                <CheckCircle sx={{ color: 'success.main', opacity: 0.5 }} />
              </Stack>
              <Typography variant="caption" color="success.main" sx={{ opacity: 0.75, mt: 1, display: 'block' }}>Successfully finished care tasks.</Typography>
            </Box>

            <Box sx={{ mt: 'auto', pt: 2 }}>
               <Divider sx={{ borderStyle: 'dashed', mb: 1.5 }} />
               <Typography variant="caption" color="text.secondary" fontWeight={500} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                 <Insights fontSize="small" /> Your completion rate is {stats.completionRate}%.
               </Typography>
            </Box>
          </Stack>
        </Section>
      </Box>

      {/* ROW 2: Health insights · Activity (CSS Grid) */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 2fr' }, gap: 3, mb: 3.5, alignItems: 'stretch' }}>
        
        {/* Health Insights (Redesigned for better vertical spacing) */}
        <Section
          title="Health Insights"
          subtitle="Current health across your collection"
          image={IMG.health}
          sx={{ height: '100%' }}
        >
          <Stack spacing={2} sx={{ flex: 1, justifyContent: 'flex-start', pt: 1 }}>
            <Box sx={{ p: 2.5, borderRadius: '18px', bgcolor: (t) => alpha(t.palette.success.main, t.palette.mode === 'dark' ? 0.18 : 0.10) }}>
              <Stack direction="row" justifyContent="space-between" alignItems="flex-end">
                <Box>
                  <Typography variant="caption" fontWeight={600} color="success.main" sx={{ display: 'block', mb: 0.5, opacity: 0.9 }}>Healthy Plants</Typography>
                  <Typography variant="h3" fontWeight={800} color="success.main" sx={{ lineHeight: 1 }}>{stats.healthyPlants}</Typography>
                </Box>
                <LocalFlorist sx={{ color: 'success.main', opacity: 0.5 }} />
              </Stack>
              <Typography variant="caption" color="success.main" sx={{ opacity: 0.75, mt: 1, display: 'block' }}>Thriving perfectly.</Typography>
            </Box>

            <Box sx={{ p: 2.5, borderRadius: '18px', bgcolor: (t) => alpha(t.palette.warning.main, t.palette.mode === 'dark' ? 0.18 : 0.10) }}>
              <Stack direction="row" justifyContent="space-between" alignItems="flex-end">
                <Box>
                  <Typography variant="caption" fontWeight={600} color="warning.main" sx={{ display: 'block', mb: 0.5, opacity: 0.9 }}>Needs Attention</Typography>
                  <Typography variant="h3" fontWeight={800} color="warning.main" sx={{ lineHeight: 1 }}>{stats.needsAttention}</Typography>
                </Box>
                <WarningAmber sx={{ color: 'warning.main', opacity: 0.5 }} />
              </Stack>
              <Typography variant="caption" color="warning.main" sx={{ opacity: 0.75, mt: 1, display: 'block' }}>Check symptoms and log health records.</Typography>
            </Box>

            <Box sx={{ mt: 'auto', pt: 2 }}>
               <Divider sx={{ borderStyle: 'dashed', mb: 1.5 }} />
               <Typography variant="caption" color="text.secondary" fontWeight={500} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                 <HealthAndSafety fontSize="small" /> Monitor these plants closely.
               </Typography>
            </Box>
          </Stack>
        </Section>

        {/* Activity */}
        <Section
          title="Care Tasks Activity"
          subtitle="Daily due-task workload · last 30 days"
          image={IMG.activity}
          sx={{ height: '100%' }}
          action={<Chip label={`${stats.recent30DayTasks} in 30d`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff', fontWeight: 700 }} />}
        >
          <Box sx={{ height: 260, width: '100%', mt: 'auto' }}>
            {stats.dailyTaskData.length === 0 ? (
              <Typography color="text.secondary">Not enough task data to display.</Typography>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stats.dailyTaskData} margin={{ top: 10, right: 12, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridStroke} />
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={axisTick} minTickGap={30} />
                  <YAxis axisLine={false} tickLine={false} tick={axisTick} allowDecimals={false} />
                  <RechartsTooltip contentStyle={tooltipStyle} />
                  <Line type="monotone" dataKey="tasks" stroke={lineStroke} strokeWidth={3} dot={{ r: 4, fill: lineDot, strokeWidth: 2, stroke: theme.palette.background.paper }} activeDot={{ r: 7, fill: sun }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </Box>
        </Section>
      </Box>

      {/* ROW 3: Care Notes */}
      <Section
        title="Care Notes & Observations"
        subtitle="What your data is saying"
        image={IMG.notes}
        action={<NotesIcon sx={{ color: '#fff', opacity: 0.85 }} fontSize="small" />}
      >
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 2fr' }, gap: 3, alignItems: 'center' }}>
          <Photo src={IMG.notes} sx={{ width: '100%', height: 210, borderRadius: '20px' }} />
          <Stack spacing={1.75}>
            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.75 }}>
              <Box component="strong" sx={{ color: 'primary.main' }}>Consistency over volume:</Box>{' '}
              Steady task completion ({stats.completionRate}%) helps prevent underwatering stress and sudden leaf drop. Review pending tasks regularly so seasonal adjustments in light and humidity don&apos;t catch plants off guard.
            </Typography>
            <Divider sx={{ borderStyle: 'dashed' }} />
            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.75 }}>
              <Box component="strong" sx={{ color: 'primary.main' }}>Health &amp; category balance:</Box>{' '}
              You currently have <strong>{stats.healthyPlants}</strong> healthy plant(s) and <strong>{stats.needsAttention}</strong> requiring closer attention. Whenever a plant moves to <em>Needs Attention</em> or <em>Under Observation</em>, log symptoms and soil checks early before root or leaf issues spread.
            </Typography>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ pt: 0.5 }}>
              <Box sx={{ width: 28, height: 28, borderRadius: '50%', bgcolor: sun, color: moss, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                <AutoGraph sx={{ fontSize: 16 }} />
              </Box>
              <Typography variant="caption" color="text.secondary" fontWeight={500}>
                Tip: Pair your 30-day care activity trend with your growth journal to spot how routine care translates into new foliage.
              </Typography>
            </Stack>
          </Stack>
        </Box>
      </Section>
    </Box>
  );
}