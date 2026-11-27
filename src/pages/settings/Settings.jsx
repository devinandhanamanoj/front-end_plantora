import {
  Box, Typography, Switch, Button, Snackbar, Alert, Stack,
  ToggleButton, ToggleButtonGroup, ButtonBase, Chip, useTheme
} from '@mui/material';
import {
  LightMode, DarkMode, WaterDrop, LocalHospital,
  Straighten, Schedule, AutoAwesome, Spa, CheckCircle, RestartAlt
} from '@mui/icons-material';
import { useState } from 'react';
import { useThemeMode } from '../../context/ThemeContext';
import { useSettings } from '../../context/SettingsContext';

/* ---------- Photos (Unsplash). Each has a gradient fallback if it fails to load ---------- */
const IMG = {
  hero: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQuYo0P2AV5MR70gTgNT-idA9iCkqcMG-oAqF2vvnW6aVnOBz09CCS7AlzA&s=100',
  look: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRmoLnB7J6wHi0NlGuFA_SY2deS_dGtUCseq-zWiW3cbGBagJ9A_V2-LcY&s=10',
  alerts: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSZYeIsC44iqhkpRSqMcvHnU5VOtGxiEofxyShXHhS5skqWH0ktV9JRWZ0&s=10',
  prefs: 'https://images.pexels.com/photos/17019160/pexels-photo-17019160/free-photo-of-green-leaves-of-potted-plants.jpeg',
};

/* ---------- Palette ---------- */
const moss = '#1F3A2E';
const fern = '#4F7A4A';
const lichen = '#CFE0BB';
const sun = '#F0C84B';

/* Photo with graceful fallback */
function Photo({ src, sx, children }) {
  const [failed, setFailed] = useState(false);
  return (
    <Box
      sx={{
        position: 'relative', overflow: 'hidden',
        background: `linear-gradient(135deg, ${fern}, ${moss})`,
        ...sx,
      }}
    >
      {!failed && (
        <Box
          component="img" src={src} alt="" loading="lazy"
          onError={() => setFailed(true)}
          sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
        />
      )}
      {children}
    </Box>
  );
}

/* One settings row: label + helper on the left, control on the right */
function Row({ icon, title, hint, children }) {
  return (
    <Box
      sx={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        gap: 2, py: 2,
        '&:not(:last-of-type)': { borderBottom: '1px dashed', borderColor: 'divider' },
      }}
    >
      <Stack direction="row" spacing={1.5} alignItems="center" sx={{ minWidth: 0 }}>
        <Box
          sx={{
            width: 38, height: 38, borderRadius: '12px', flexShrink: 0,
            display: 'grid', placeItems: 'center',
            bgcolor: (t) => (t.palette.mode === 'dark' ? 'rgba(207,224,187,0.12)' : lichen),
            color: (t) => (t.palette.mode === 'dark' ? lichen : moss),
          }}
        >
          {icon}
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography fontWeight={600} lineHeight={1.25}>{title}</Typography>
          <Typography variant="body2" color="text.secondary">{hint}</Typography>
        </Box>
      </Stack>
      <Box sx={{ flexShrink: 0 }}>{children}</Box>
    </Box>
  );
}

/* A section: photo strip on top, controls below */
function Section({ title, subtitle, image, children, sx }) {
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
        <Box sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(18,36,28,0.82), rgba(18,36,28,0.05))' }} />
        <Box sx={{ position: 'absolute', left: 24, bottom: 16, color: '#fff' }}>
          <Typography variant="h6" fontWeight={700} lineHeight={1.1}>{title}</Typography>
          <Typography variant="body2" sx={{ opacity: 0.85 }}>{subtitle}</Typography>
        </Box>
      </Photo>
      <Box sx={{ px: 3, py: 1, flex: 1 }}>{children}</Box>
    </Box>
  );
}

/* Light / Dark picker with a tiny preview of each theme */
function ThemeChoice({ active, label, icon, onClick, dark }) {
  return (
    <ButtonBase
      onClick={onClick}
      aria-pressed={active}
      sx={{
        flex: 1, display: 'block', textAlign: 'left', borderRadius: '18px', p: 1.25,
        border: '2px solid', borderColor: active ? fern : 'divider',
        bgcolor: active ? (t) => (t.palette.mode === 'dark' ? 'rgba(79,122,74,0.18)' : 'rgba(207,224,187,0.35)') : 'transparent',
        transition: 'border-color .2s, background-color .2s',
      }}
    >
      <Box
        sx={{
          height: 64, borderRadius: '12px', mb: 1, p: 1,
          bgcolor: dark ? '#14221B' : '#F3F5EE',
          display: 'flex', flexDirection: 'column', gap: 0.75,
        }}
      >
        <Box sx={{ height: 8, width: '55%', borderRadius: 4, bgcolor: dark ? '#CFE0BB' : moss }} />
        <Box sx={{ height: 6, width: '80%', borderRadius: 4, bgcolor: dark ? '#2C4538' : '#D8DFCB' }} />
        <Box sx={{ height: 6, width: '35%', borderRadius: 4, bgcolor: sun }} />
      </Box>
      <Stack direction="row" alignItems="center" spacing={0.75}>
        {icon}
        <Typography variant="body2" fontWeight={600}>{label}</Typography>
        {active && <CheckCircle sx={{ fontSize: 16, color: fern, ml: 'auto !important' }} />}
      </Stack>
    </ButtonBase>
  );
}

const segSx = {
  '& .MuiToggleButton-root': {
    textTransform: 'none', fontWeight: 600, px: 2, py: 0.6,
    borderRadius: '999px !important', border: '1px solid', borderColor: 'divider', mx: 0.25,
    '&.Mui-selected': { bgcolor: moss, color: '#fff', borderColor: moss },
    '&.Mui-selected:hover': { bgcolor: fern },
  },
  '& .MuiToggleButtonGroup-grouped:not(:first-of-type)': { ml: 0.5 },
};

const switchSx = {
  '& .MuiSwitch-switchBase.Mui-checked': { color: sun },
  '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { bgcolor: fern, opacity: 1 },
};

export default function Settings() {
  const theme = useTheme();
  const { mode, toggleMode } = useThemeMode();
  const {
    unit, setUnit,
    timeFormat, setTimeFormat,
    notifications, setNotifications,
    animations, setAnimations,
  } = useSettings();

  const [snack, setSnack] = useState({ open: false, message: '', severity: 'success' });

  const handleSave = () =>
    setSnack({ open: true, message: 'Preferences saved.', severity: 'success' });

  const handleReset = () => {
    setUnit('metric');
    setTimeFormat('12h');
    setAnimations(true);
    setNotifications({ taskReminders: true, healthAlerts: true });
    setSnack({ open: true, message: 'Preferences reset to default.', severity: 'info' });
  };

  const pickMode = (target) => { if (mode !== target) toggleMode(); };

  return (
    <Box sx={{ maxWidth: 1040, mx: 'auto', pb: 12 }}>
      {/* ---------- Hero ---------- */}
      <Photo src={IMG.hero} sx={{ borderRadius: '32px', minHeight: { xs: 220, md: 280 }, mb: 3 }}>
        <Box
          sx={{
            position: 'absolute', inset: 0,
            background: 'linear-gradient(100deg, rgba(18,36,28,0.92) 0%, rgba(18,36,28,0.55) 55%, rgba(18,36,28,0.1) 100%)',
          }}
        />
        <Box
          sx={{
            position: 'relative', color: '#fff', p: { xs: 3, md: 5 },
            display: 'flex', flexDirection: 'column', justifyContent: 'flex-end',
            minHeight: { xs: 220, md: 280 }, maxWidth: 560,
          }}
        >
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
            <Box sx={{ width: 34, height: 34, borderRadius: '50%', bgcolor: sun, color: moss, display: 'grid', placeItems: 'center' }}>
              <Spa fontSize="small" />
            </Box>
            <Typography fontWeight={700}>Plantora</Typography>
          </Stack>
          <Typography variant="h3" fontWeight={800} sx={{ lineHeight: 1.05, fontSize: { xs: '2rem', md: '2.8rem' } }}>
            Make Plantora<br />feel like your garden.
          </Typography>
          <Typography sx={{ opacity: 0.85, mt: 1.5 }}>
            Choose how the app looks, when it reminds you, and which units it uses.
          </Typography>
        </Box>
      </Photo>

      {/* ---------- Sections ---------- */}
      <Box
        sx={{
          display: 'grid', gap: 3,
          gridTemplateColumns: { xs: '1fr', md: '1.1fr 1fr' },
          alignItems: 'stretch',
        }}
      >
        <Section title="Appearance" subtitle="Colors and motion" image={IMG.look}>
          <Box sx={{ display: 'flex', gap: 1.5, py: 2 }}>
            <ThemeChoice
              label="Light" dark={false} active={mode === 'light'}
              icon={<LightMode sx={{ fontSize: 18, color: sun }} />}
              onClick={() => pickMode('light')}
            />
            <ThemeChoice
              label="Dark" dark active={mode === 'dark'}
              icon={<DarkMode sx={{ fontSize: 18, color: theme.palette.text.secondary }} />}
              onClick={() => pickMode('dark')}
            />
          </Box>
          <Row icon={<AutoAwesome fontSize="small" />} title="Animations" hint="Smooth transitions between screens.">
            <Switch sx={switchSx} checked={animations} onChange={(e) => setAnimations(e.target.checked)} />
          </Row>
        </Section>

        <Section title="Notifications" subtitle="Stay ahead of your plants" image={IMG.alerts}>
          <Row icon={<WaterDrop fontSize="small" />} title="Care reminders" hint="Watering and fertilizing alerts.">
            <Switch
              sx={switchSx}
              checked={notifications.taskReminders}
              onChange={(e) => setNotifications({ ...notifications, taskReminders: e.target.checked })}
            />
          </Row>
          <Row icon={<LocalHospital fontSize="small" />} title="Health alerts" hint="Know when a plant needs attention.">
            <Switch
              sx={switchSx}
              checked={notifications.healthAlerts}
              onChange={(e) => setNotifications({ ...notifications, healthAlerts: e.target.checked })}
            />
          </Row>
        </Section>

        <Section
          title="Units and time" subtitle="Measurements and clock" image={IMG.prefs}
          sx={{ gridColumn: { md: '1 / -1' } }}
        >
          <Box sx={{ display: { md: 'grid' }, gridTemplateColumns: { md: '1fr 1fr' }, columnGap: 6 }}>
            <Row icon={<Straighten fontSize="small" />} title="Measurement unit" hint={unit === 'metric' ? 'cm, ml, °C' : 'in, oz, °F'}>
              <ToggleButtonGroup exclusive size="small" value={unit} onChange={(_, v) => v && setUnit(v)} sx={segSx}>
                <ToggleButton value="metric">Metric</ToggleButton>
                <ToggleButton value="imperial">Imperial</ToggleButton>
              </ToggleButtonGroup>
            </Row>
            <Row icon={<Schedule fontSize="small" />} title="Time format" hint={timeFormat === '12h' ? '7:30 PM' : '19:30'}>
              <ToggleButtonGroup exclusive size="small" value={timeFormat} onChange={(_, v) => v && setTimeFormat(v)} sx={segSx}>
                <ToggleButton value="12h">12-hour</ToggleButton>
                <ToggleButton value="24h">24-hour</ToggleButton>
              </ToggleButtonGroup>
            </Row>
          </Box>
        </Section>
      </Box>

      {/* ---------- About ---------- */}
      <Box
        sx={{
          mt: 3, p: 3, borderRadius: '28px', bgcolor: moss, color: '#fff',
          display: 'flex', flexDirection: { xs: 'column', sm: 'row' },
          alignItems: { xs: 'flex-start', sm: 'center' }, gap: 2,
        }}
      >
        <Box sx={{ flex: 1 }}>
          <Typography variant="h6" fontWeight={700}>Plantora</Typography>
          <Typography variant="body2" sx={{ opacity: 0.8 }}>Nurture every leaf, grow every day.</Typography>
        </Box>
        <Stack direction="row" spacing={1}>
          <Chip label="Version 1.0.0" size="small" sx={{ bgcolor: 'rgba(255,255,255,0.14)', color: '#fff' }} />
          <Chip
            icon={<CheckCircle sx={{ color: `${sun} !important` }} />}
            label="All systems operational" size="small"
            sx={{ bgcolor: 'rgba(255,255,255,0.14)', color: '#fff' }}
          />
        </Stack>
      </Box>

      {/* ---------- Sticky action bar ---------- */}
      <Box
        sx={{
          position: 'fixed', left: '50%', bottom: 20, transform: 'translateX(-50%)', zIndex: 10,
          display: 'flex', gap: 1, p: 1, borderRadius: '999px',
          bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider',
          boxShadow: '0 12px 32px rgba(18,36,28,0.22)',
        }}
      >
        <Button startIcon={<RestartAlt />} color="inherit" onClick={handleReset} sx={{ borderRadius: '999px', px: 2.5, textTransform: 'none', fontWeight: 600 }}>
          Reset
        </Button>
        <Button
          variant="contained" onClick={handleSave}
          sx={{ borderRadius: '999px', px: 3.5, textTransform: 'none', fontWeight: 700, bgcolor: sun, color: moss, boxShadow: 'none', '&:hover': { bgcolor: '#e6bb35', boxShadow: 'none' } }}
        >
          Save preferences
        </Button>
      </Box>

      <Snackbar
        open={snack.open}
        autoHideDuration={3000}
        onClose={() => setSnack({ ...snack, open: false })}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert severity={snack.severity} variant="filled" sx={{ borderRadius: '999px' }}>{snack.message}</Alert>
      </Snackbar>
    </Box>
  );
}
