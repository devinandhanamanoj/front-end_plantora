import { Box, Typography, Card, Button, Avatar, Chip, CircularProgress, Alert, CardMedia, CardContent, IconButton } from '@mui/material';
import {
  Add, WaterDrop, LocalFlorist, WarningAmber, CheckCircle, EventNote, PictureAsPdf,
  Timeline, Insights, CalendarMonth, HealthAndSafety, ArrowBackIos, ArrowForwardIos,
  FormatQuote, WbSunny, Spa, Lightbulb, ArrowForward
} from '@mui/icons-material';
import { usePlants } from '../context/PlantContext';
import { useTasks } from '../context/TaskContext';
import { useReports } from '../context/ReportContext';
import { useNavigate } from 'react-router-dom';
import { useMemo, useRef } from 'react';
import { PieChart, Pie, Cell, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';
import { useTheme } from '@mui/material/styles';               // 🔧
import { TIPS_DATA } from '../data/tipsData';

/* ---------- Design tokens (theme-aware) ---------- */
// 🔧 All text/surface/border colors now come from MUI theme tokens,
// so they flip automatically in dark mode.
const RADIUS = '12px';
const RADIUS_LG = '16px';
const GAP = { xs: 5, md: 7 };

// 🔧 Only colors that are ALWAYS on top of dark photos stay hardcoded.
const C = {
  onImage: '#F3F7F4',
  onImageSoft: 'rgba(243,247,244,0.82)',
};

export default function Dashboard() {
  const theme = useTheme();                                     // 🔧
  const { plants, loading: plantsLoading, error: plantsError } = usePlants();
  const { tasks, loading: tasksLoading, error: tasksError } = useTasks();
  const { reports } = useReports();
  const navigate = useNavigate();
  const carouselRef = useRef(null);

  // 🔧 Theme-aware tokens used throughout the file
  const T = {
    ink: theme.palette.text.primary,
    text: theme.palette.text.secondary,
    subtle: theme.palette.text.disabled,
    surface: theme.palette.background.paper,
    canvas: theme.palette.action.hover,
    border: theme.palette.divider,
    primary: theme.palette.primary.main,
    primaryDark: theme.palette.primary.dark,
    tint: theme.palette.action.selected,
  };

  const card = {
    borderRadius: RADIUS,
    border: `1px solid ${T.border}`,
    bgcolor: T.surface,
    boxShadow: theme.palette.mode === 'dark'
      ? '0 1px 2px rgba(0,0,0,0.4)'
      : '0 1px 2px rgba(16,32,24,0.04)',
  };

  const lift = {
    transition: 'transform .2s ease, box-shadow .2s ease, border-color .2s ease',
    '&:hover': {
      transform: 'translateY(-3px)',
      boxShadow: theme.palette.mode === 'dark'
        ? '0 8px 24px rgba(0,0,0,0.5)'
        : '0 8px 24px rgba(16,32,24,0.10)',
      borderColor: theme.palette.mode === 'dark' ? '#3A4A40' : '#CBD5CF',
    },
  };

  const pillBtn = {
    textTransform: 'none', fontWeight: 600, borderRadius: '999px', boxShadow: 'none',
    '&:hover': { boxShadow: 'none' },
  };

  const stats = useMemo(() => {
    if (!plants || !tasks) return null;

    const totalPlants = plants.length;
    const healthyPlants = plants.filter(p => p.health === 'Healthy').length;
    const needsAttention = plants.filter(p => p.health !== 'Healthy').length;
    const pendingTasksCount = tasks.filter(t => t.status !== 'Completed').length;

    const recentlyAdded = [...plants].reverse().slice(0, 5);
    const recentReports = reports ? reports.slice(0, 5) : [];

    const todayStr = new Date().toISOString().split('T')[0];
    const todaysTasks = tasks.filter(t => t.dueDate === todayStr && t.status !== 'Completed');

    const chartData = [
      { name: 'Pending', value: pendingTasksCount, color: theme.palette.success.main },
      { name: 'Completed', value: tasks.filter(t => t.status === 'Completed').length, color: theme.palette.success.light },
      { name: 'Overdue', value: tasks.filter(t => t.dueDate < todayStr && t.status !== 'Completed').length, color: theme.palette.error.main },
    ];

    return { totalPlants, healthyPlants, needsAttention, pendingTasksCount, recentlyAdded, todaysTasks, chartData, recentReports };
  }, [plants, tasks, reports, theme]);                        // 🔧 added theme dep

  const scrollCarousel = (direction) => {
    if (carouselRef.current) {
      carouselRef.current.scrollBy({ left: direction * 300, behavior: 'smooth' });
    }
  };

  if (plantsLoading || tasksLoading) return <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}><CircularProgress /></Box>;
  if (plantsError || tasksError || !stats) return <Alert severity="error">Failed to load dashboard.</Alert>;

  const totalTasks = stats.chartData.reduce((sum, d) => sum + d.value, 0);

  /* ---------- Section header: always left aligned ---------- */
  function SectionHeader({ title, subtitle, action }) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 2, mb: 3, flexWrap: 'wrap' }}>
        <Box sx={{ maxWidth: 620 }}>
          <Typography component="h2" sx={{ fontSize: { xs: '1.3rem', md: '1.5rem' }, fontWeight: 700, color: T.ink, letterSpacing: '-0.01em', lineHeight: 1.25 }}>
            {title}
          </Typography>
          {subtitle && (
            <Typography sx={{ mt: 0.5, fontSize: '0.9rem', color: T.text, lineHeight: 1.6 }}>
              {subtitle}
            </Typography>
          )}
        </Box>
        {action}
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1160, mx: 'auto', width: '100%' }} data-aos="fade-up">

      {/* 1. HERO BANNER */}
      <Box sx={{
        position: 'relative', borderRadius: RADIUS_LG, overflow: 'hidden', mb: GAP,
        minHeight: { xs: 300, md: 360 },
        display: 'flex', alignItems: 'flex-end',
        backgroundImage: 'url("https://images.unsplash.com/photo-1542273917363-3b1817f69a2d?q=80&w=2074&auto=format&fit=crop")',
        backgroundSize: 'cover', backgroundPosition: 'center',
      }}>
        <Box sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(10,28,18,0.88) 0%, rgba(10,28,18,0.55) 50%, rgba(10,28,18,0.25) 100%)' }} />

        <Box sx={{
          position: 'relative', width: '100%', p: { xs: 3, md: 5 },
          display: 'flex', flexDirection: { xs: 'column', md: 'row' },
          alignItems: { xs: 'flex-start', md: 'flex-end' }, justifyContent: 'space-between', gap: 3,
        }}>
          <Box sx={{ maxWidth: 640 }}>
            <FormatQuote sx={{ fontSize: 36, color: C.onImageSoft, mb: 0.5, transform: 'scaleX(-1)' }} />
            <Typography component="h1" sx={{ color: C.onImage, fontWeight: 700, lineHeight: 1.25, letterSpacing: '-0.015em', fontSize: { xs: '1.5rem', md: '2rem' } }}>
              "To plant a garden is to believe in tomorrow."
            </Typography>
            <Typography sx={{ mt: 1, color: C.onImageSoft, fontSize: '0.95rem' }}>
              — Audrey Hepburn
            </Typography>
          </Box>
          <Button
            variant="contained" startIcon={<Add />} onClick={() => navigate('/plants/add')}
            sx={{ ...pillBtn, flexShrink: 0, px: 3, py: 1.1, fontSize: '0.9rem', bgcolor: C.onImage, color: T.primaryDark, '&:hover': { bgcolor: '#FFFFFF', boxShadow: 'none' } }}
          >
            Add New Plant
          </Button>
        </Box>
      </Box>

      {/* 2. ANALYTICS */}
      <Box sx={{ mb: GAP }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 7fr) minmax(0, 5fr)' }, gap: 2, mb: 2, alignItems: 'stretch' }}>
          <Box>
            <SectionHeader title="Your Garden at a Glance" subtitle="A quick summary of your plants and care tasks." />
            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 2 }}>
              {[
                // 🔧 icon bg/color now from theme palette → works in both modes
                { icon: <LocalFlorist />, label: 'Total Plants', val: stats.totalPlants, color: theme.palette.primary.main, bg: theme.palette.primary.light },
                { icon: <CheckCircle />, label: 'Healthy', val: stats.healthyPlants, color: theme.palette.success.dark, bg: theme.palette.success.light },
                { icon: <WaterDrop />, label: 'Pending Tasks', val: stats.pendingTasksCount, color: theme.palette.info.dark, bg: theme.palette.info.light },
                { icon: <WarningAmber />, label: 'Needs Attention', val: stats.needsAttention, color: theme.palette.warning.dark, bg: theme.palette.warning.light },
              ].map((stat) => (
                <Box key={stat.label} sx={{ display: 'flex' }}>
                  <Card elevation={0} sx={{ ...card, width: '100%', px: 2.5, py: 2.25, display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Avatar variant="rounded" sx={{ bgcolor: stat.bg, color: stat.color, width: 44, height: 44, borderRadius: '10px', flexShrink: 0 }}>
                      {stat.icon}
                    </Avatar>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography sx={{ fontSize: '1.6rem', fontWeight: 700, color: T.ink, lineHeight: 1.1 }}>{stat.val}</Typography>
                      <Typography noWrap sx={{ fontSize: '0.8rem', fontWeight: 500, color: T.subtle, mt: 0.25 }}>{stat.label}</Typography>
                    </Box>
                  </Card>
                </Box>
              ))}
            </Box>
          </Box>

          <Box sx={{ minHeight: { xs: 220, md: 0 } }}>
            <Box sx={{ position: 'relative', height: '100%', minHeight: { xs: 220, md: 300 }, borderRadius: RADIUS, overflow: 'hidden', bgcolor: T.tint }}>
              <Box component="img"
                src="https://images.unsplash.com/photo-1416879595882-3373a0480b5b?q=80&w=1200&auto=format&fit=crop"
                alt="Healthy garden plants"
                sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
            </Box>
          </Box>
        </Box>

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' }, gap: 2, alignItems: 'stretch' }}>
          <Box sx={{ display: 'flex' }}>
            <Card elevation={0} sx={{ ...card, width: '100%', minHeight: 300, p: 3, display: 'flex', flexDirection: 'column' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: 32, mb: 2.5 }}>
                <Typography sx={{ fontSize: '1rem', fontWeight: 600, color: T.ink }}>Care Task Overview</Typography>
              </Box>
              <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', gap: 3, flexDirection: { xs: 'column', sm: 'row' } }}>
                <Box sx={{ position: 'relative', width: 176, height: 176, flexShrink: 0 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={stats.chartData} innerRadius={56} outerRadius={80} paddingAngle={3} dataKey="value" stroke="none">
                        {stats.chartData.map((entry, index) => (<Cell key={`cell-${index}`} fill={entry.color} />))}
                      </Pie>
                      <RechartsTooltip
                        contentStyle={{
                          backgroundColor: theme.palette.background.paper,
                          border: `1px solid ${theme.palette.divider}`,
                          borderRadius: 8,
                          color: theme.palette.text.primary,
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <Box sx={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
                    <Typography sx={{ fontSize: '1.4rem', fontWeight: 700, color: T.ink, lineHeight: 1 }}>{totalTasks}</Typography>
                    <Typography sx={{ fontSize: '0.7rem', color: T.subtle, mt: 0.25 }}>Total</Typography>
                  </Box>
                </Box>

                <Box sx={{ flex: 1, width: '100%', display: 'flex', flexDirection: 'column', gap: 1 }}>
                  {stats.chartData.map((entry) => (
                    <Box key={entry.name} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, px: 2, height: 44, bgcolor: T.canvas, borderRadius: '10px' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                        <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: entry.color }} />
                        <Typography sx={{ fontSize: '0.875rem', fontWeight: 500, color: T.text }}>{entry.name}</Typography>
                      </Box>
                      <Typography sx={{ fontSize: '0.95rem', fontWeight: 700, color: T.ink }}>{entry.value}</Typography>
                    </Box>
                  ))}
                </Box>
              </Box>
            </Card>
          </Box>

          <Box sx={{ display: 'flex' }}>
            <Card elevation={0} sx={{ ...card, width: '100%', minHeight: 300, p: 3, display: 'flex', flexDirection: 'column' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: 32, mb: 2.5 }}>
                <Typography sx={{ fontSize: '1rem', fontWeight: 600, color: T.ink }}>Today's Care Tasks</Typography>
                <Button size="small" variant="outlined" onClick={() => navigate('/care/tasks')}
                  sx={{ ...pillBtn, px: 1.75, py: 0.25, fontSize: '0.8rem', borderColor: T.border, color: T.primary, '&:hover': { borderColor: T.primary, bgcolor: T.tint, boxShadow: 'none' } }}>
                  View All
                </Button>
              </Box>

              {stats.todaysTasks.length === 0 ? (
                <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', bgcolor: T.canvas, borderRadius: '10px', px: 2, py: 4 }}>
                  <EventNote sx={{ fontSize: 36, color: T.subtle, mb: 1 }} />
                  <Typography sx={{ fontSize: '0.9rem', color: T.text }}>No tasks scheduled for today. Great job!</Typography>
                </Box>
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  {stats.todaysTasks.slice(0, 4).map((task) => (
                    <Box key={task.id} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 2, height: 56, bgcolor: T.canvas, borderRadius: '10px' }}>
                      <Avatar variant="rounded" sx={{ bgcolor: T.tint, color: T.primary, width: 32, height: 32, borderRadius: '8px' }}>
                        <WaterDrop sx={{ fontSize: 18 }} />
                      </Avatar>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography noWrap sx={{ fontSize: '0.875rem', fontWeight: 600, color: T.ink }}>{task.type}</Typography>
                        <Typography noWrap sx={{ fontSize: '0.75rem', color: T.subtle }}>{task.plantName}</Typography>
                      </Box>
                      <Chip label={task.dueTime || 'Anytime'} size="small" variant="outlined" sx={{ fontWeight: 600, fontSize: '0.72rem', borderColor: T.border, bgcolor: T.surface, color: T.primary }} />
                    </Box>
                  ))}
                </Box>
              )}
            </Card>
          </Box>
        </Box>
      </Box>

      {/* 3. PLANT CAROUSEL */}
      <Box sx={{ mb: GAP }}>
        <SectionHeader
          title="A Glimpse of Your Plants"
          subtitle="Your most recently added plants."
          action={
            <Box sx={{ display: 'flex', gap: 1 }}>
              <IconButton size="small" aria-label="Scroll left" onClick={() => scrollCarousel(-1)} sx={{ width: 36, height: 36, border: `1px solid ${T.border}`, bgcolor: T.surface, color: T.text, '&:hover': { bgcolor: T.tint, color: T.primary } }}>
                <ArrowBackIos sx={{ fontSize: 14, ml: 0.5 }} />
              </IconButton>
              <IconButton size="small" aria-label="Scroll right" onClick={() => scrollCarousel(1)} sx={{ width: 36, height: 36, border: `1px solid ${T.border}`, bgcolor: T.surface, color: T.text, '&:hover': { bgcolor: T.tint, color: T.primary } }}>
                <ArrowForwardIos sx={{ fontSize: 14 }} />
              </IconButton>
            </Box>
          }
        />

        {stats.recentlyAdded.length === 0 ? (
          <Card elevation={0} sx={{ ...card, p: 5, textAlign: 'center', border: `1px dashed ${T.border}`, boxShadow: 'none', bgcolor: T.canvas }}>
            <LocalFlorist sx={{ fontSize: 44, color: T.subtle, mb: 1 }} />
            <Typography sx={{ fontSize: '1rem', color: T.text }}>Your garden is empty.</Typography>
            <Button variant="contained" onClick={() => navigate('/plants/add')}
              sx={{ ...pillBtn, mt: 2, px: 3, bgcolor: T.primary, '&:hover': { bgcolor: T.primaryDark, boxShadow: 'none' } }}>
              Add Your First Plant
            </Button>
          </Card>
        ) : (
          <Box ref={carouselRef} sx={{
            display: 'flex', gap: 2, overflowX: 'auto', pb: 1.5, scrollSnapType: 'x mandatory',
            '&::-webkit-scrollbar': { height: 6 },
            '&::-webkit-scrollbar-track': { bgcolor: T.canvas, borderRadius: 4 },
            '&::-webkit-scrollbar-thumb': { bgcolor: theme.palette.mode === 'dark' ? '#3A4A40' : '#C5D0C9', borderRadius: 4 },
          }}>
            {stats.recentlyAdded.map((plant) => (
              <Card key={plant.id} elevation={0} onClick={() => navigate(`/plants/${plant.id}`)}
                sx={{ ...card, ...lift, width: 256, flexShrink: 0, overflow: 'hidden', cursor: 'pointer', scrollSnapAlign: 'start' }}>
                <Box sx={{ height: 168, overflow: 'hidden', position: 'relative' }}>
                  <CardMedia component="img"
                    image={plant.image || 'https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?q=80&w=1000&auto=format&fit=crop'}
                    alt={plant.name}
                    sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <Chip label={plant.health} size="small"
                    color={plant.health === 'Healthy' ? 'success' : plant.health === 'Needs Attention' ? 'error' : 'warning'}
                    sx={{ position: 'absolute', top: 10, right: 10, fontWeight: 600, fontSize: '0.72rem', height: 24 }} />
                </Box>
                <CardContent sx={{ px: 2, py: 1.75, '&:last-child': { pb: 1.75 } }}>
                  <Typography noWrap sx={{ fontSize: '1rem', fontWeight: 600, color: T.ink }}>{plant.name}</Typography>
                  <Typography noWrap sx={{ fontSize: '0.8rem', color: T.subtle, mt: 0.25 }}>
                    {plant.category} • {plant.location || 'No location'}
                  </Typography>
                </CardContent>
              </Card>
            ))}
          </Box>
        )}
      </Box>

      {/* 4. ABOUT PLANTORA (image as background) — colors OK as-is (always on dark photo) */}
      <Box sx={{
        mb: GAP, position: 'relative', borderRadius: RADIUS_LG, overflow: 'hidden',
        backgroundImage: 'url("https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?q=80&w=2070&auto=format&fit=crop")',
        backgroundSize: 'cover', backgroundPosition: 'center',
      }}>
        <Box sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(10,28,18,0.82) 0%, rgba(10,28,18,0.6) 55%, rgba(10,28,18,0.3) 100%)' }} />
        <Box sx={{ position: 'relative', p: { xs: 3, md: 5 }, maxWidth: 760 }}>
          <Typography component="h2" sx={{ fontSize: { xs: '1.3rem', md: '1.5rem' }, fontWeight: 700, color: C.onImage, letterSpacing: '-0.01em', mb: 1.5 }}>
            Your Complete Gardening Companion
          </Typography>
          <Typography sx={{ mb: 3, fontSize: '0.92rem', lineHeight: 1.7, color: C.onImageSoft, maxWidth: 560 }}>
            Plantora is designed to make plant care effortless. Whether you are a seasoned gardener or just starting out, our tools help you keep your green friends thriving. Here is what you can do:
          </Typography>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))' }, gap: 1.5 }}>
            {[
              { icon: <LocalFlorist />, title: 'Manage Plants', desc: 'Add and track all your plants in one place.' },
              { icon: <CalendarMonth />, title: 'Care Calendar', desc: 'Never miss a watering or fertilizing schedule.' },
              { icon: <Timeline />, title: 'Growth Journal', desc: 'Log milestones and visualize growth.' },
              { icon: <HealthAndSafety />, title: 'Health Records', desc: 'Track health and diagnose issues early.' },
              { icon: <Insights />, title: 'Analytics', desc: 'Get deep insights into your habits.' },
              { icon: <PictureAsPdf />, title: 'PDF Reports', desc: 'Generate detailed reports for any plant.' },
            ].map((feature) => (
              <Box key={feature.title} sx={{ display: 'flex' }}>
                <Box sx={{
                  width: '100%', display: 'flex', gap: 1.5, alignItems: 'flex-start', p: 1.75, borderRadius: '10px',
                  bgcolor: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.18)', backdropFilter: 'blur(6px)',
                }}>
                  <Avatar variant="rounded" sx={{ bgcolor: 'rgba(255,255,255,0.16)', color: C.onImage, width: 34, height: 34, borderRadius: '8px', flexShrink: 0 }}>
                    {feature.icon}
                  </Avatar>
                  <Box>
                    <Typography sx={{ fontSize: '0.875rem', fontWeight: 600, color: C.onImage }}>{feature.title}</Typography>
                    <Typography sx={{ fontSize: '0.8rem', color: C.onImageSoft, mt: 0.25, lineHeight: 1.5 }}>{feature.desc}</Typography>
                  </Box>
                </Box>
              </Box>
            ))}
          </Box>
        </Box>
      </Box>

      {/* 5. EXPERT PLANT CARE TIPS */}
      <Box sx={{ mb: GAP }}>
        <SectionHeader
          title="Expert Plant Care Tips"
          subtitle="Curated advice to help your indoor jungle flourish. Click a card to explore 50+ specific plant guides."
        />
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, minmax(0, 1fr))' }, gap: 2, alignItems: 'stretch' }}>
          {TIPS_DATA.map((tip) => (
            <Box key={tip.id} sx={{ display: 'flex' }}>
              <Card elevation={0} onClick={() => navigate(`/tips/${tip.id}`)}
                sx={{ ...card, ...lift, width: '100%', overflow: 'hidden', cursor: 'pointer', display: 'flex', flexDirection: 'column' }}>
                <CardMedia component="img" image={tip.image} alt={tip.title} sx={{ height: 168, objectFit: 'cover' }} />
                <CardContent sx={{ p: 2.5, flex: 1, display: 'flex', flexDirection: 'column', '&:last-child': { pb: 2.5 } }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 1.25 }}>
                    <Avatar sx={{ bgcolor: `${tip.color}.light`, color: `${tip.color}.dark`, width: 34, height: 34 }}>
                      {tip.icon === 'WaterDrop' ? <WaterDrop sx={{ fontSize: 18 }} /> : tip.icon === 'WbSunny' ? <WbSunny sx={{ fontSize: 18 }} /> : <Spa sx={{ fontSize: 18 }} />}
                    </Avatar>
                    <Typography sx={{ fontSize: '1rem', fontWeight: 600, color: T.ink }}>{tip.title}</Typography>
                  </Box>
                  <Typography sx={{ fontSize: '0.85rem', color: T.text, lineHeight: 1.65, flex: 1 }}>
                    {tip.shortDesc}
                  </Typography>
                  <Button size="small" endIcon={<ArrowForward sx={{ fontSize: 16 }} />}
                    sx={{ mt: 1.5, alignSelf: 'flex-start', px: 0, minWidth: 0, textTransform: 'none', fontWeight: 600, fontSize: '0.85rem', color: T.primary, '&:hover': { bgcolor: 'transparent', color: T.primaryDark } }}>
                    Know More
                  </Button>
                </CardContent>
              </Card>
            </Box>
          ))}
        </Box>
      </Box>

      {/* 6. DID YOU KNOW — colors OK (always on dark photo) */}
      <Box sx={{
        mb: GAP, borderRadius: RADIUS_LG, overflow: 'hidden', position: 'relative',
        backgroundImage: 'url("https://images.unsplash.com/photo-1470058869958-2a77ade41c02?q=80&w=2070&auto=format&fit=crop")',
        backgroundSize: 'cover', backgroundPosition: 'center',
      }}>
        <Box sx={{ position: 'absolute', inset: 0, bgcolor: 'rgba(10,28,18,0.72)' }} />
        <Box sx={{ position: 'relative', p: { xs: 3, md: 5 }, display: 'flex', alignItems: { xs: 'flex-start', md: 'center' }, flexDirection: { xs: 'column', md: 'row' }, gap: { xs: 2, md: 3 } }}>
          <Avatar sx={{ bgcolor: 'rgba(243,247,244,0.14)', color: '#FBD38D', width: 56, height: 56, flexShrink: 0 }}>
            <Lightbulb sx={{ fontSize: 28 }} />
          </Avatar>
          <Box sx={{ maxWidth: 720 }}>
            <Typography component="h2" sx={{ fontSize: '1.25rem', fontWeight: 700, color: C.onImage, mb: 0.75 }}>Did You Know?</Typography>
            <Typography sx={{ fontSize: '0.95rem', lineHeight: 1.7, color: C.onImageSoft }}>
              Talking to your plants might actually help them grow! The carbon dioxide from your breath can aid photosynthesis, and the vibrations of your voice may stimulate growth.
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* 7. CTA — colors OK (always dark green) */}
      <Card elevation={0} sx={{
        borderRadius: RADIUS_LG, bgcolor: T.primaryDark, color: C.onImage, p: { xs: 3, md: 5 }, mb: 2,
        display: 'flex', flexDirection: { xs: 'column', md: 'row' }, alignItems: { xs: 'flex-start', md: 'center' }, justifyContent: 'space-between', gap: 3,
      }}>
        <Box sx={{ maxWidth: 560 }}>
          <Typography component="h2" sx={{ fontSize: { xs: '1.3rem', md: '1.5rem' }, fontWeight: 700, letterSpacing: '-0.01em', mb: 0.75, color: C.onImage }}>
            Ready to grow your jungle?
          </Typography>
          <Typography sx={{ fontSize: '0.92rem', lineHeight: 1.7, color: C.onImageSoft }}>
            Explore our extensive Plant Library to find your next green companion. We have detailed care guides for hundreds of species.
          </Typography>
        </Box>
        <Button variant="contained" endIcon={<ArrowForward sx={{ fontSize: 18 }} />} onClick={() => navigate('/library')}
          sx={{ ...pillBtn, flexShrink: 0, bgcolor: C.onImage, color: T.primaryDark, px: 3, py: 1.1, fontSize: '0.9rem', '&:hover': { bgcolor: '#FFFFFF', boxShadow: 'none' } }}>
          Explore Library
        </Button>
      </Card>

    </Box>
  );
}