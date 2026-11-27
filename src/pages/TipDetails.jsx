import { useParams, useNavigate } from 'react-router-dom';
import { TIPS_DATA } from '../data/tipsData';
import { 
  Box, Typography, Card, Button, Avatar, Chip, CardMedia, CardContent, 
  Stack, alpha, useTheme 
} from '@mui/material';
import { ArrowBack, WaterDrop, WbSunny, Spa } from '@mui/icons-material';

/* ---------- Palette ---------- */
const moss = '#1F3A2E';
const sun = '#F0C84B';

const IconMap = {
  WaterDrop: <WaterDrop />,
  WbSunny: <WbSunny />,
  Spa: <Spa />,
};

export default function TipDetails() {
  const theme = useTheme();
  const { id } = useParams();
  const navigate = useNavigate();

  const tip = TIPS_DATA.find(t => t.id === id);

  if (!tip) {
    return (
      <Box sx={{ maxWidth: 480, mx: 'auto', textAlign: 'center', py: 10 }}>
        <Typography variant="h4" fontWeight={800} color="text.primary" gutterBottom>
          Tip not found
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          The tip you are looking for does not exist or has been removed.
        </Typography>
        <Button
          variant="contained" 
          onClick={() => navigate('/')}
          sx={{ 
            borderRadius: '999px', 
            px: 4, 
            py: 1.2, 
            fontWeight: 700,
            bgcolor: sun,
            color: moss,
            boxShadow: 'none',
            '&:hover': { bgcolor: '#e6bb35', boxShadow: 'none' }
          }}
        >
          Back to Dashboard
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1160, mx: 'auto', width: '100%', pb: 8 }} data-aos="fade-in">

      {/* Back Button */}
      <Button
        startIcon={<ArrowBack sx={{ fontSize: 18 }} />}
        onClick={() => navigate('/')}
        sx={{ 
          mb: 3, 
          px: 2, 
          py: 1, 
          textTransform: 'none', 
          fontWeight: 600, 
          fontSize: '0.9rem', 
          color: 'text.secondary', 
          borderRadius: '999px', 
          '&:hover': { bgcolor: 'action.hover', color: 'primary.main' } 
        }}
      >
        Back to Dashboard
      </Button>

      {/* Hero Banner */}
      <Box sx={{
        position: 'relative', 
        borderRadius: '28px', 
        overflow: 'hidden', 
        mb: 5,
        minHeight: { xs: 300, md: 360 }, 
        display: 'flex', 
        alignItems: 'flex-end',
        backgroundImage: `url("${tip.image}")`, 
        backgroundSize: 'cover', 
        backgroundPosition: 'center',
        bgcolor: moss,
      }}>
        <Box sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(18,36,28,0.92) 0%, rgba(18,36,28,0.6) 55%, rgba(18,36,28,0.2) 100%)' }} />
        
        <Box sx={{ position: 'relative', width: '100%', p: { xs: 3, md: 5 } }}>
          <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 2 }}>
            <Box sx={{ width: 48, height: 48, borderRadius: '14px', bgcolor: sun, color: moss, display: 'grid', placeItems: 'center' }}>
              {IconMap[tip.icon]}
            </Box>
            <Typography component="h1" sx={{ color: '#fff', fontWeight: 800, letterSpacing: '-0.015em', lineHeight: 1.15, fontSize: { xs: '1.8rem', md: '2.4rem' } }}>
              {tip.title}
            </Typography>
          </Stack>
          <Typography sx={{ maxWidth: 720, color: 'rgba(255,255,255,0.85)', fontSize: { xs: '0.95rem', md: '1.05rem' }, lineHeight: 1.7, fontWeight: 500 }}>
            {tip.longDesc}
          </Typography>
        </Box>
      </Box>

      {/* Section Header */}
      <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={2} sx={{ mb: 4 }}>
        <Box>
          <Typography component="h2" sx={{ fontSize: { xs: '1.3rem', md: '1.6rem' }, fontWeight: 800, color: 'text.primary', letterSpacing: '-0.5px' }}>
            50+ Plant Profiles
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, fontWeight: 500 }}>
            Care guidance for each plant in this category.
          </Typography>
        </Box>
        <Chip
          label={`${tip.plants.length} plants`}
          size="small"
          sx={{ 
            fontWeight: 700, 
            fontSize: '0.8rem', 
            bgcolor: alpha(theme.palette.primary.main, 0.1), 
            color: 'primary.main', 
            borderRadius: '8px',
            px: 1
          }}
        />
      </Stack>

      {/* Plant Grid */}
      <Box sx={{
        display: 'grid',
        gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(3, minmax(0, 1fr))', lg: 'repeat(4, minmax(0, 1fr))' },
        gap: 3,
        alignItems: 'stretch',
      }}>
        {tip.plants.map((plant, index) => (
          <Card
            key={index}
            elevation={0}
            sx={{
              display: 'flex', 
              flexDirection: 'column', 
              height: '100%', 
              overflow: 'hidden',
              borderRadius: '24px', 
              border: '1px solid', 
              borderColor: 'divider', 
              bgcolor: 'background.paper',
              transition: 'transform .25s ease, box-shadow .25s ease, border-color .25s ease',
              '&:hover': { 
                transform: 'translateY(-4px)', 
                boxShadow: '0 14px 28px rgba(18,36,28,0.10)', 
                borderColor: 'primary.light',
                '& .plant-thumb': { transform: 'scale(1.05)' }
              },
            }}
          >
            <Box sx={{ overflow: 'hidden', height: 180 }}>
              <CardMedia
                component="img"
                image={plant.image}
                alt={plant.name}
                className="plant-thumb"
                sx={{ 
                  height: '100%', 
                  width: '100%',
                  objectFit: 'cover', 
                  bgcolor: 'action.hover',
                  transition: 'transform 0.4s ease'
                }}
              />
            </Box>
            <CardContent sx={{ p: 2.5, flex: 1, display: 'flex', flexDirection: 'column', '&:last-child': { pb: 2.5 } }}>
              <Typography sx={{ fontSize: '1.05rem', fontWeight: 700, color: 'text.primary', mb: 1 }}>
                {plant.name}
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.65, fontWeight: 500 }}>
                {plant.rule}
              </Typography>
            </CardContent>
          </Card>
        ))}
      </Box>
    </Box>
  );
}