import { useState } from 'react';
import { 
  Box, Typography, Card, CardContent, CardMedia, Chip, Avatar, Divider, Stack, alpha 
} from '@mui/material';
import { PlayArrow, OndemandVideo, AccessTime, LiveTv } from '@mui/icons-material';

// Data for the videos
const VIDEO_DATA = [
  {
    id: 'v1',
    title: 'How to Care for Beginner Houseplants',
    channel: 'Epic Gardening',
    youtubeId: '9w2M5zS65q8', // Real YouTube Video ID
    category: 'Beginner',
    duration: '12:45',
    thumbnail: 'https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?q=80&w=800&auto=format&fit=crop',
    desc: 'The ultimate guide to keeping your first houseplants alive and thriving.'
  },
  {
    id: 'v2',
    title: 'The Truth About Watering Plants',
    channel: 'Planterina',
    youtubeId: 'm0X4dY6z9Qk',
    category: 'Watering',
    duration: '08:20',
    thumbnail: 'https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?q=80&w=800&auto=format&fit=crop',
    desc: 'Stop overwatering! Learn how to check soil moisture and water like a pro.'
  },
  {
    id: 'v3',
    title: 'How to Propagate Monstera & Pothos',
    channel: 'Plants with Krystal',
    youtubeId: 'w6HqT0jO2w8',
    category: 'Propagation',
    duration: '15:10',
    thumbnail: 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?q=80&w=800&auto=format&fit=crop',
    desc: 'Multiply your plant collection for free by propagating cuttings in water.'
  },
  {
    id: 'v4',
    title: 'Fiddle Leaf Fig Care & Pruning',
    channel: 'Planterina',
    youtubeId: 'V4p6fX3gZ9M',
    category: 'Care',
    duration: '10:05',
    thumbnail: 'https://images.unsplash.com/photo-1545241047-6083a3684587?q=80&w=800&auto=format&fit=crop',
    desc: 'How to keep your Fiddle Leaf Fig from dropping leaves and encourage new growth.'
  },
  {
    id: 'v5',
    title: '5 Low Light Plants That Thrive',
    channel: 'Epic Gardening',
    youtubeId: 'B5c6dE7fG8h',
    category: 'Beginner',
    duration: '06:30',
    thumbnail: 'https://images.unsplash.com/photo-1509423350716-97f2360af2e4?q=80&w=800&auto=format&fit=crop',
    desc: 'Beautiful plants that don\'t need a bright, sunny window to survive.'
  },
  {
    id: 'v6',
    title: 'How to Make Your Own Potting Soil',
    channel: 'Garden Answer',
    youtubeId: 'K7j8hG9fD6s',
    category: 'Care',
    duration: '14:15',
    thumbnail: 'https://images.unsplash.com/photo-1416879598555-220b45283af4?q=80&w=800&auto=format&fit=crop',
    desc: 'The perfect soil mix for indoor plants to prevent root rot and retain moisture.'
  }
];

const CATEGORIES = ['All', 'Beginner', 'Watering', 'Propagation', 'Care'];

export default function Videos() {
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
    <Box sx={{ maxWidth: 1240, mx: 'auto', px: { xs: 1, sm: 2 }, pb: 8 }} data-aos="fade-up">
      
      {/* Page Header */}
      <Box sx={{ 
        mb: 3.5, 
        p: { xs: 3, md: 4.5 }, 
        borderRadius: 4, 
        backgroundImage: 'linear-gradient(95deg, rgba(20, 42, 31, 0.92) 0%, rgba(20, 42, 31, 0.65) 55%, rgba(20, 42, 31, 0.35) 100%), url("https://images.unsplash.com/photo-1470058869958-2a77ade41c02?q=80&w=2070&auto=format&fit=crop")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        color: 'white',
        border: '1px solid',
        borderColor: 'divider'
      }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ xs: 'flex-start', sm: 'center' }} spacing={2} sx={{ mb: 1.5 }}>
          <Avatar 
            sx={{ 
              bgcolor: 'error.main', 
              width: 52, 
              height: 52, 
              borderRadius: 3,
              boxShadow: '0 6px 18px rgba(0,0,0,0.3)'
            }}
          >
            <OndemandVideo fontSize="medium" />
          </Avatar>
          <Box>
            <Typography variant="overline" sx={{ letterSpacing: 1.2, fontWeight: 700, opacity: 0.85, display: 'block', lineHeight: 1.2 }}>
              Curated Tutorials
            </Typography>
            <Typography variant="h4" fontWeight={700} sx={{ letterSpacing: '-0.4px', lineHeight: 1.2 }}>
              Video Guides
            </Typography>
          </Box>
        </Stack>
        <Typography variant="body2" sx={{ opacity: 0.9, maxWidth: 600, lineHeight: 1.65 }}>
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
        mb: 3.5 
      }}>
        <Stack direction="row" spacing={1.25} useFlexGap flexWrap="wrap">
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
                color={isSelected ? 'primary' : 'default'}
                variant={isSelected ? 'filled' : 'outlined'}
                sx={{ 
                  fontWeight: 600, 
                  px: 1.5, 
                  py: 2.1, 
                  fontSize: '0.875rem', 
                  borderRadius: 2.5,
                  borderColor: isSelected ? 'primary.main' : 'divider',
                  bgcolor: isSelected ? 'primary.main' : 'background.paper',
                  transition: 'all 0.2s ease'
                }}
              />
            );
          })}
        </Stack>

        <Typography variant="body2" color="text.secondary" fontWeight={500}>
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
                borderRadius: 4, 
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
                  boxShadow: '0 14px 28px rgba(36, 75, 56, 0.08)',
                  borderColor: 'primary.light',
                  '& .video-thumb-img': { transform: 'scale(1.04)' }
                }
              }}
            >
              
              {/* Video Player / Thumbnail */}
              <Box sx={{ position: 'relative', height: 210, bgcolor: '#142A1F', overflow: 'hidden', flexShrink: 0 }}>
                {isPlaying ? (
                  <Box
                    component="iframe"
                    width="100%"
                    height="100%"
                    src={`https://www.youtube.com/embed/${video.youtubeId}?autoplay=1`}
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
                      image={video.thumbnail}
                      alt={video.title}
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
                        bgcolor: 'rgba(0, 0, 0, 0.28)',
                        transition: 'background-color 0.25s ease',
                        '&:hover': { bgcolor: 'rgba(0, 0, 0, 0.44)' }
                      }}
                    >
                      <Avatar 
                        sx={{ 
                          bgcolor: 'error.main', 
                          width: 58, 
                          height: 58, 
                          boxShadow: '0 6px 18px rgba(0, 0, 0, 0.35)',
                          transition: 'transform 0.2s ease',
                          '.MuiBox-root:hover &': { transform: 'scale(1.08)' }
                        }}
                      >
                        <PlayArrow sx={{ fontSize: 36, ml: 0.4 }} />
                      </Avatar>
                    </Box>

                    {/* Duration Pill */}
                    <Box 
                      sx={{ 
                        position: 'absolute', 
                        bottom: 12, 
                        right: 12, 
                        bgcolor: 'rgba(15, 23, 19, 0.85)', 
                        backdropFilter: 'blur(4px)',
                        color: 'white', 
                        px: 1.1, 
                        py: 0.4, 
                        borderRadius: 1.5,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.5
                      }}
                    >
                      <AccessTime sx={{ fontSize: 13, opacity: 0.9 }} />
                      <Typography variant="caption" fontWeight={600} sx={{ lineHeight: 1 }}>
                        {video.duration}
                      </Typography>
                    </Box>
                  </>
                )}
              </Box>

              {/* Video Info */}
              <CardContent sx={{ flex: 1, p: 2.75, display: 'flex', flexDirection: 'column' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, mb: 1.25, minHeight: 24 }}>
                  <Chip 
                    label={video.category} 
                    size="small" 
                    color="primary" 
                    variant="outlined" 
                    sx={{ fontWeight: 600, borderRadius: 1.5, height: 24 }} 
                  />
                  {isPlaying && (
                    <Typography 
                      variant="caption" 
                      fontWeight={700} 
                      color="primary.main"
                      sx={{ 
                        bgcolor: (t) => alpha(t.palette.primary.main, 0.1), 
                        px: 1, 
                        py: 0.25, 
                        borderRadius: 1 
                      }}
                    >
                      Now Playing
                    </Typography>
                  )}
                </Box>

                <Typography 
                  variant="h6" 
                  fontWeight={700} 
                  sx={{ lineHeight: 1.35, mb: 0.75, color: 'text.primary' }}
                >
                  {video.title}
                </Typography>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 1.75 }}>
                  <LiveTv sx={{ fontSize: 15, color: 'text.secondary' }} />
                  <Typography variant="caption" color="text.secondary" fontWeight={600}>
                    {video.channel}
                  </Typography>
                </Box>

                <Divider sx={{ mb: 1.5 }} />

                <Typography 
                  variant="body2" 
                  color="text.secondary" 
                  sx={{ flex: 1, lineHeight: 1.65 }}
                >
                  {video.desc}
                </Typography>
              </CardContent>
            </Card>
          );
        })}
      </Box>

    </Box>
  );
}