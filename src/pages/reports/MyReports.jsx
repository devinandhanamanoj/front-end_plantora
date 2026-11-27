import { useState } from 'react';
import { 
  Box, Typography, Card, CardContent, CardMedia, Button, 
  IconButton, Dialog, DialogTitle, DialogContent, 
  DialogActions, Tooltip, Divider, alpha, useTheme
} from '@mui/material';
import { 
  PictureAsPdf, Delete, Download, Spa, EventNote, Visibility 
} from '@mui/icons-material';
import { useReports } from '../../context/ReportContext';
import { useNavigate } from 'react-router-dom';

/* ---------- Palette (matching your other pages) ---------- */
const moss = '#1F3A2E';
const sun = '#F0C84B';

export default function MyReports() {
  const theme = useTheme();
  const { reports, deleteReport } = useReports();
  const navigate = useNavigate();
  const [deleteId, setDeleteId] = useState(null);

  const handleRedownload = (report) => {
    const link = document.createElement('a');
    link.href = report.dataUrl;
    link.download = report.fileName;
    link.click();
  };

  const handleDelete = () => {
    deleteReport(deleteId);
    setDeleteId(null);
  };

  return (
    <Box data-aos="fade-up" sx={{ maxWidth: 1400, mx: 'auto', pb: 8 }}>
      
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight={800} color="text.primary" sx={{ letterSpacing: '-0.5px' }}>
          My Reports
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          All your generated plant reports ({reports.length} total).
        </Typography>
      </Box>

      {reports.length === 0 ? (
        <Card elevation={0} sx={{ 
          p: 6, 
          textAlign: 'center', 
          border: '1px dashed', 
          borderColor: 'divider', 
          borderRadius: '28px',
          bgcolor: 'background.paper'
        }}>
          <Box sx={{ width: 64, height: 64, borderRadius: '50%', bgcolor: alpha(sun, 0.15), color: moss, display: 'grid', placeItems: 'center', mx: 'auto', mb: 2 }}>
            <PictureAsPdf sx={{ fontSize: 32 }} />
          </Box>
          <Typography variant="h6" fontWeight={700} color="text.primary" gutterBottom>
            No reports generated yet
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Generate a report from any plant's details page.
          </Typography>
          <Button 
            variant="contained" 
            startIcon={<EventNote />} 
            onClick={() => navigate('/plants')} 
            sx={{ 
              borderRadius: '999px', 
              px: 3, 
              py: 1.1, 
              fontWeight: 700,
              bgcolor: sun,
              color: moss,
              boxShadow: 'none',
              '&:hover': { bgcolor: '#e6bb35', boxShadow: 'none' }
            }}
          >
            Go to My Plants
          </Button>
        </Card>
      ) : (
        <Box sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(2, 1fr)',
            md: 'repeat(3, 1fr)',
            lg: 'repeat(4, 1fr)',
          },
          gap: 3,
          alignItems: 'stretch',
        }}>
          {reports.map((report) => (
            <Card 
              key={report.id} 
              elevation={0} 
              sx={{ 
                height: '100%', 
                display: 'flex', 
                flexDirection: 'column',
                borderRadius: '28px', 
                border: '1px solid', 
                borderColor: 'divider',
                bgcolor: 'background.paper',
                overflow: 'hidden',
                transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                '&:hover': { 
                  transform: 'translateY(-6px)', 
                  boxShadow: '0 14px 28px rgba(18,36,28,0.10)',
                  borderColor: 'primary.light',
                  '& .report-thumb': { transform: 'scale(1.05)' }
                }
              }}
            >
              
              {/* Thumbnail Header */}
              <Box sx={{ position: 'relative', height: 180, bgcolor: 'action.hover', overflow: 'hidden' }}>
                {report.plantImage ? (
                  <CardMedia
                    component="img"
                    image={report.plantImage}
                    alt={report.plantName}
                    className="report-thumb"
                    sx={{ 
                      height: '100%', 
                      width: '100%', 
                      objectFit: 'cover',
                      transition: 'transform 0.4s ease'
                    }}
                  />
                ) : (
                  <Box sx={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Spa sx={{ fontSize: 60, color: 'text.disabled' }} />
                  </Box>
                )}
                
                {/* PDF Badge */}
                <Box sx={{
                  position: 'absolute', top: 12, right: 12,
                  bgcolor: 'rgba(18,36,28,0.85)', color: 'white',
                  px: 1.25, py: 0.5, borderRadius: '8px',
                  display: 'flex', alignItems: 'center', gap: 0.5,
                  fontSize: '0.7rem', fontWeight: 700,
                  backdropFilter: 'blur(4px)'
                }}>
                  <PictureAsPdf sx={{ fontSize: 14, color: sun }} /> PDF
                </Box>
              </Box>

              {/* Card Body */}
              <CardContent sx={{ p: 2.5, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                <Typography variant="h6" fontWeight={700} noWrap title={report.plantName} sx={{ mb: 0.5 }}>
                  {report.plantName}
                </Typography>
                <Typography variant="caption" color="text.secondary" fontWeight={500} display="block">
                  {new Date(report.date).toLocaleDateString('en-US', { 
                    month: 'short', day: 'numeric', year: 'numeric',
                    hour: '2-digit', minute: '2-digit'
                  })}
                </Typography>
                
                <Divider sx={{ my: 2, borderStyle: 'dashed' }} />

                {/* Actions */}
                <Box sx={{ display: 'flex', gap: 1, mt: 'auto' }}>
                  <Button 
                    variant="contained" 
                    size="small" 
                    fullWidth
                    startIcon={<Visibility />}
                    onClick={() => navigate(`/reports/${report.id}`)}
                    sx={{ 
                      borderRadius: '999px', 
                      fontWeight: 700,
                      bgcolor: sun,
                      color: moss,
                      boxShadow: 'none',
                      '&:hover': { bgcolor: '#e6bb35', boxShadow: 'none' }
                    }}
                  >
                    View
                  </Button>
                  <Tooltip title="Download Again">
                    <IconButton 
                      size="small" 
                      onClick={() => handleRedownload(report)}
                      sx={{ bgcolor: 'action.hover', borderRadius: '10px', color: 'text.secondary', '&:hover': { color: 'primary.main' } }}
                    >
                      <Download fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Delete Report">
                    <IconButton 
                      size="small" 
                      onClick={() => setDeleteId(report.id)}
                      sx={{ bgcolor: 'action.hover', borderRadius: '10px', color: 'text.secondary', '&:hover': { color: 'error.main' } }}
                    >
                      <Delete fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </Box>
              </CardContent>
            </Card>
          ))}
        </Box>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog 
        open={!!deleteId} 
        onClose={() => setDeleteId(null)} 
        PaperProps={{ sx: { borderRadius: '24px', p: 1 } }}
      >
        <DialogTitle sx={{ fontWeight: 800 }}>Delete Report?</DialogTitle>
        <DialogContent>
          <Typography color="text.secondary">
            Are you sure you want to delete this report from your gallery? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button 
            onClick={() => setDeleteId(null)} 
            sx={{ borderRadius: '999px', textTransform: 'none', fontWeight: 600, color: 'text.secondary' }}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleDelete} 
            color="error" 
            variant="contained" 
            sx={{ borderRadius: '999px', textTransform: 'none', fontWeight: 700 }}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}