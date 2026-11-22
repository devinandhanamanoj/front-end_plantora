import { useParams, useNavigate } from 'react-router-dom';
import { TIPS_DATA } from '../data/tipsData';
import { Box, Typography, Card, Button, Avatar, Chip, CardMedia, CardContent } from '@mui/material';
import { ArrowBack, WaterDrop, WbSunny, Spa } from '@mui/icons-material';

/* ---------- Design tokens (same as Dashboard) ---------- */
const C = {
  primary: '#1E5A3C',
  primaryDark: '#143D29',
  tint: '#EAF3EE',
  surface: '#FFFFFF',
  canvas: '#F5F7F6',
  border: '#E3E8E5',
  ink: '#16211B',
  text: '#4A5750',
  subtle: '#7B8780',
  onImage: '#F3F7F4',
  onImageSoft: 'rgba(243,247,244,0.85)',
};
const RADIUS = '12px';
const RADIUS_LG = '16px';
const SHADOW = '0 1px 2px rgba(16,32,24,0.04)';
const SHADOW_HOVER = '0 8px 24px rgba(16,32,24,0.10)';

const IconMap = {
  WaterDrop: <WaterDrop />,
  WbSunny: <WbSunny />,
  Spa: <Spa />,
};

export default function TipDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const tip = TIPS_DATA.find(t => t.id === id);

  if (!tip) {
    return (
      <Box sx={{ maxWidth: 480, mx: 'auto', textAlign: 'center', py: 10 }}>
        <Typography component="h1" sx={{ fontSize: '1.5rem', fontWeight: 700, color: C.ink }}>Tip not found</Typography>
        <Typography sx={{ mt: 1, fontSize: '0.9rem', color: C.text }}>The tip you are looking for does not exist or has been removed.</Typography>
        <Button
          variant="contained" onClick={() => navigate('/')}
          sx={{ mt: 3, px: 3, textTransform: 'none', fontWeight: 600, borderRadius: '999px', boxShadow: 'none', bgcolor: C.primary, '&:hover': { bgcolor: C.primaryDark, boxShadow: 'none' } }}
        >
          Back to Dashboard
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1160, mx: 'auto', width: '100%', pb: 8 }}>

      {/* Back link */}
      <Button
        startIcon={<ArrowBack sx={{ fontSize: 18 }} />}
        onClick={() => navigate('/')}
        sx={{ mb: 2.5, px: 1.5, py: 0.5, textTransform: 'none', fontWeight: 600, fontSize: '0.875rem', color: C.text, borderRadius: '999px', '&:hover': { bgcolor: C.tint, color: C.primary } }}
      >
        Back to Dashboard
      </Button>

      {/* Header banner */}
      <Box sx={{
        position: 'relative', borderRadius: RADIUS_LG, overflow: 'hidden', mb: { xs: 5, md: 6 },
        minHeight: { xs: 300, md: 340 }, display: 'flex', alignItems: 'flex-end',
        backgroundImage: `url("${tip.image}")`, backgroundSize: 'cover', backgroundPosition: 'center',
        bgcolor: C.primaryDark,
      }}>
        <Box sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(10,28,18,0.9) 0%, rgba(10,28,18,0.6) 55%, rgba(10,28,18,0.3) 100%)' }} />
        <Box sx={{ position: 'relative', width: '100%', p: { xs: 3, md: 5 } }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.75, mb: 1.5 }}>
            <Avatar sx={{ bgcolor: `${tip.color}.main`, color: '#fff', width: 44, height: 44 }}>
              {IconMap[tip.icon]}
            </Avatar>
            <Typography component="h1" sx={{ color: C.onImage, fontWeight: 700, letterSpacing: '-0.015em', lineHeight: 1.2, fontSize: { xs: '1.6rem', md: '2.1rem' } }}>
              {tip.title}
            </Typography>
          </Box>
          <Typography sx={{ maxWidth: 720, color: C.onImageSoft, fontSize: { xs: '0.92rem', md: '1rem' }, lineHeight: 1.7 }}>
            {tip.longDesc}
          </Typography>
        </Box>
      </Box>

      {/* Section header */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap', mb: 3 }}>
        <Box>
          <Typography component="h2" sx={{ fontSize: { xs: '1.3rem', md: '1.5rem' }, fontWeight: 700, color: C.ink, letterSpacing: '-0.01em', lineHeight: 1.25 }}>
            50+ Plant Profiles
          </Typography>
          <Typography sx={{ mt: 0.5, fontSize: '0.9rem', color: C.text }}>
            Care guidance for each plant in this category.
          </Typography>
        </Box>
        <Chip
          label={`${tip.plants.length} plants`}
          size="small"
          sx={{ fontWeight: 600, fontSize: '0.78rem', bgcolor: C.tint, color: C.primary, border: `1px solid ${C.border}` }}
        />
      </Box>

      {/* Plant grid: responsive, equal-height cards */}
      <Box sx={{
        display: 'grid',
        gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(3, minmax(0, 1fr))', lg: 'repeat(4, minmax(0, 1fr))' },
        gap: 2.5,
        alignItems: 'stretch',
      }}>
        {tip.plants.map((plant, index) => (
          <Card
            key={index}
            elevation={0}
            sx={{
              display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden',
              borderRadius: RADIUS, border: `1px solid ${C.border}`, bgcolor: C.surface, boxShadow: SHADOW,
              transition: 'transform .2s ease, box-shadow .2s ease, border-color .2s ease',
              '&:hover': { transform: 'translateY(-3px)', boxShadow: SHADOW_HOVER, borderColor: '#CBD5CF' },
            }}
          >
            <CardMedia
              component="img"
              image={plant.image}
              alt={plant.name}
              sx={{ height: 168, objectFit: 'cover', bgcolor: C.tint }}
            />
            <CardContent sx={{ p: 2.25, flex: 1, '&:last-child': { pb: 2.25 } }}>
              <Typography sx={{ fontSize: '1rem', fontWeight: 600, color: C.ink, mb: 0.75 }}>
                {plant.name}
              </Typography>
              <Typography sx={{ fontSize: '0.85rem', color: C.text, lineHeight: 1.65 }}>
                {plant.rule}
              </Typography>
            </CardContent>
          </Card>
        ))}
      </Box>
    </Box>
  );
}
