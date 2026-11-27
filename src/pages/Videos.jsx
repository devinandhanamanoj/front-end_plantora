import { useState } from 'react';
import {
  Box, Typography, Card, CardContent, CardMedia, Chip, Avatar, 
  Divider, Stack, Link, alpha, useTheme
} from '@mui/material';
import { PlayArrow, OndemandVideo, AccessTime, LiveTv, OpenInNew } from '@mui/icons-material';

/* ---------- Palette (matching your other pages) ---------- */
const moss = '#1F3A2E';
const sun = '#F0C84B';

// Real YouTube videos. `channel` and `duration` are optional: add them
// (e.g. channel: 'Name', duration: '12:45') once verified on YouTube.
const VIDEO_DATA = [
  {
    id: 'v1',
    title: 'The Complete Beginner’s Guide to Healthy Houseplants',
    youtubeId: 'FiQ1ijUc1ck',
    category: 'Beginner',
    desc: 'A Memphis Botanic Garden walkthrough of watering, repotting and everyday indoor plant care.'
  },
  {
    id: 'v2',
    title: 'How to Water Houseplants Correctly: A Beginner’s Guide',
    youtubeId: 'L0ESDdkQwbs',
    category: 'Watering',
    desc: 'Six dos and don’ts for watering, since overwatering is the number one killer of indoor plants.'
  },
  {
    id: 'v3',
    title: 'How to Grow a Monstera Plant from a Cutting',
    youtubeId: 'hWlS52cjNlk',
    category: 'Propagation',
    desc: 'Root a cutting in water, then move it to soil, with simple step-by-step instructions.'
  },
  {
    id: 'v4',
    title: 'How to Prune a Fiddle Leaf Fig',
    youtubeId: '6zb3PJLTzE4',
    category: 'Care',
    desc: 'Two pruning methods and the very different results each one gives.'
  },
  {
    id: 'v5',
    title: '10 Best Low Light Indoor Plants',
    youtubeId: 'CGW96rN6CM0',
    category: 'Beginner',
    desc: 'Houseplants that cope with dark apartments and rooms without much sun.'
  },
  {
    id: 'v6',
    title: 'DIY Soil Mix for Indoor Plants',
    youtubeId: 'xyasIDQuJvg',
    category: 'Care',
    desc: 'An easy general-purpose potting mix, with tweaks for philodendron, monstera and succulents.'
  }
];

const CATEGORIES = ['All', 'Beginner', 'Watering', 'Propagation', 'Care'];

export default function Videos() {
  const theme = useTheme();
  const [activeCategory, setActiveCategory] = useState('All');
  const [playingVideo, setPlayingVideo] = useState(null);

  // Filter videos based on selected category
  const filteredVideos = activeCategory === 'All'
    ? VIDEO_DATA
    : VIDEO_DATA.filter(v => v.category === activeCategory);

  const handlePlay = (youtubeId) => {
    setPlayingVideo(youtubeId);
  };

  return (
    <Box sx={{ maxWidth: 1240, mx: 'auto', pb: 8 }} data-aos="fade-up">

      {/* Hero Header */}
      <Box sx={{
        mb: 4,
        p: { xs: 3, md: 5 },
        borderRadius: '32px',
        position: 'relative',
        overflow: 'hidden',
        minHeight: { xs: 220, md: 280 },
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
        backgroundImage: 'linear-gradient(100deg, rgba(18,36,28,0.92) 0%, rgba(18,36,28,0.55) 55%, rgba(18,36,28,0.1) 100%), url("https://images.unsplash.com/photo-1470058869958-2a77ade41c02?q=80&w=2070&auto=format&fit=crop")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        color: 'white',
      }}>
        <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 2 }}>
          <Box sx={{ width: 40, height: 40, borderRadius: '50%', bgcolor: sun, color: moss, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
            <OndemandVideo fontSize="small" />
          </Box>
          <Typography fontWeight={700} variant="h6">Plantora · Curated Tutorials</Typography>
        </Stack>
        <Typography variant="h3" fontWeight={800} sx={{ lineHeight: 1.05, fontSize: { xs: '2rem', md: '2.8rem' }, mb: 1.5 }}>
          Video Guides
        </Typography>
        <Typography variant="body1" sx={{ opacity: 0.85, maxWidth: 600, lineHeight: 1.6 }}>
          Watch the best YouTube tutorials on watering, propagating, and keeping your plants alive.
        </Typography>
      </Box>

      {/* Category Filters & Count */}
      <Box sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 2,
        mb: 4
      }}>
        <Stack direction="row" spacing={1.5} useFlexGap flexWrap="wrap">
          {CATEGORIES.map((cat) => {
            const isSelected = activeCategory === cat;
            return (
              <Chip
                key={cat}
                label={cat}
                clickable
                onClick={() => {
                  setActiveCategory(cat);
                  setPlayingVideo(null); // Stop playing video when changing category
                }}
                sx={{
                  fontWeight: 700,
                  px: 1.5,
                  py: 2.2,
                  fontSize: '0.9rem',
                  borderRadius: '999px',
                  bgcolor: isSelected ? sun : 'background.paper',
                  color: isSelected ? moss : 'text.secondary',
                  border: '1px solid',
                  borderColor: isSelected ? sun : 'divider',
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    bgcolor: isSelected ? '#e6bb35' : 'action.hover'
                  }
                }}
              />
            );
          })}
        </Stack>

        <Typography variant="body2" color="text.secondary" fontWeight={600}>
          Showing {filteredVideos.length} {filteredVideos.length === 1 ? 'guide' : 'guides'}
        </Typography>
      </Box>

      {/* Strict 3-Column Aligned Grid */}
      <Box sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' },
        gap: 3,
        alignItems: 'stretch'
      }}>
        {filteredVideos.map((video) => {
          const isPlaying = playingVideo === video.youtubeId;

          return (
            <Card
              key={video.id}
              elevation={0}
              sx={{
                borderRadius: '28px',
                overflow: 'hidden',
                border: '1px solid',
                borderColor: isPlaying ? 'primary.main' : 'divider',
                bgcolor: 'background.paper',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                transition: 'transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: '0 14px 28px rgba(18,36,28,0.10)',
                  borderColor: 'primary.light',
                  '& .video-thumb-img': { transform: 'scale(1.04)' }
                }
              }}
            >

              {/* Video Player / Thumbnail */}
              <Box sx={{ position: 'relative', height: 210, bgcolor: moss, overflow: 'hidden', flexShrink: 0 }}>
                {isPlaying ? (
                  <Box
                    component="iframe"
                    width="100%"
                    height="100%"
                    src={`https://www.youtube.com/embed/${video.youtubeId}?autoplay=1&rel=0`}
                    title={video.title}
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    sx={{ display: 'block', border: 0 }}
                  />
                ) : (
                  <>
                    <CardMedia
                      component="img"
                      image={`https://i.ytimg.com/vi/${video.youtubeId}/hqdefault.jpg`}
                      alt={video.title}
                      loading="lazy"
                      className="video-thumb-img"
                      sx={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        objectPosition: 'center',
                        transition: 'transform 0.4s ease'
                      }}
                    />
                    {/* Play Button Overlay */}
                    <Box
                      role="button"
                      tabIndex={0}
                      aria-label={`Play ${video.title}`}
                      onClick={() => handlePlay(video.youtubeId)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handlePlay(video.youtubeId);
                        }
                      }}
                      sx={{
                        position: 'absolute',
                        inset: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        bgcolor: 'rgba(0, 0, 0, 0.25)',
                        transition: 'background-color 0.25s ease',
                        '&:hover': { bgcolor: 'rgba(0, 0, 0, 0.45)' }
                      }}
                    >
                      <Avatar
                        sx={{
                          bgcolor: sun,
                          color: moss,
                          width: 60,
                          height: 60,
                          boxShadow: '0 6px 18px rgba(0, 0, 0, 0.4)',
                          transition: 'transform 0.2s ease',
                          '.MuiBox-root:hover &': { transform: 'scale(1.08)' }
                        }}
                      >
                        <PlayArrow sx={{ fontSize: 36, ml: 0.4 }} />
                      </Avatar>
                    </Box>

                    {/* Duration Pill (only if a duration is provided) */}
                    {video.duration && (
                      <Box
                        sx={{
                          position: 'absolute',
                          bottom: 12,
                          right: 12,
                          bgcolor: 'rgba(18,36,28,0.85)',
                          backdropFilter: 'blur(4px)',
                          color: 'white',
                          px: 1.25,
                          py: 0.5,
                          borderRadius: '8px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 0.5
                        }}
                      >
                        <AccessTime sx={{ fontSize: 13, opacity: 0.9 }} />
                        <Typography variant="caption" fontWeight={700} sx={{ lineHeight: 1 }}>
                          {video.duration}
                        </Typography>
                      </Box>
                    )}
                  </>
                )}
              </Box>

              {/* Video Info */}
              <CardContent sx={{ flex: 1, p: 3, display: 'flex', flexDirection: 'column' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, mb: 1.5, minHeight: 24 }}>
                  <Chip
                    label={video.category}
                    size="small"
                    sx={{ 
                      fontWeight: 700, 
                      borderRadius: '8px', 
                      height: 24,
                      bgcolor: alpha(theme.palette.primary.main, 0.1),
                      color: 'primary.main'
                    }}
                  />
                  {isPlaying && (
                    <Typography
                      variant="caption"
                      fontWeight={700}
                      color="primary.main"
                      sx={{
                        bgcolor: alpha(theme.palette.primary.main, 0.1),
                        px: 1,
                        py: 0.4,
                        borderRadius: '6px'
                      }}
                    >
                      Now Playing
                    </Typography>
                  )}
                </Box>

                <Typography
                  variant="h6"
                  fontWeight={700}
                  sx={{ lineHeight: 1.35, mb: 1, color: 'text.primary' }}
                >
                  {video.title}
                </Typography>

                {/* Channel (only if a channel is provided) */}
                {video.channel && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 1.75 }}>
                    <LiveTv sx={{ fontSize: 15, color: 'text.secondary' }} />
                    <Typography variant="caption" color="text.secondary" fontWeight={600}>
                      {video.channel}
                    </Typography>
                  </Box>
                )}

                <Divider sx={{ mb: 2, mt: video.channel ? 0 : 1, borderStyle: 'dashed' }} />

                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ flex: 1, lineHeight: 1.65, fontWeight: 500 }}
                >
                  {video.desc}
                </Typography>

                {/* Fallback in case the uploader has disabled embedding */}
                <Link
                  href={`https://www.youtube.com/watch?v=${video.youtubeId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  underline="hover"
                  variant="caption"
                  fontWeight={700}
                  sx={{ mt: 2, display: 'inline-flex', alignItems: 'center', gap: 0.5, alignSelf: 'flex-start', color: 'primary.main' }}
                >
                  Watch on YouTube
                  <OpenInNew sx={{ fontSize: 14 }} />
                </Link>
              </CardContent>
            </Card>
          );
        })}
      </Box>

    </Box>
  );
}