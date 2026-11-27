import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Box, Typography, Button, CircularProgress, Alert, IconButton, Tooltip, 
  alpha, useTheme
} from '@mui/material';
import { ArrowBack, Download, PictureAsPdf } from '@mui/icons-material';
import { useReports } from '../../context/ReportContext';

/* ---------- Palette (matching your other pages) ---------- */
const moss = '#1F3A2E';
const sun = '#F0C84B';

export default function ReportViewer() {
  const theme = useTheme();
  const { id } = useParams();
  const navigate = useNavigate();
  const { reports } = useReports();
  
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const found = reports.find(r => r.id === id);
    if (found) {
      setReport(found);
    }
    setLoading(false);
  }, [reports, id]);

  const handleDownload = () => {
    if (!report) return;
    const link = document.createElement('a');
    link.href = report.dataUrl;
    link.download = report.fileName;
    link.click();
  };

  if (loading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}><CircularProgress /></Box>;
  }

  if (!report) {
    return (
      <Box sx={{ maxWidth: 600, mx: 'auto', mt: 4 }}>
        <Alert 
          severity="error" 
          sx={{ borderRadius: '12px' }} 
          action={<Button color="inherit" onClick={() => navigate('/reports')}>Go Back</Button>}
        >
          Report not found.
        </Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ height: 'calc(100vh - 100px)', display: 'flex', flexDirection: 'column', mx: { xs: -2, md: -4 }, mt: { xs: -2, md: -4} }}>
      
      {/* Top Bar */}
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        px: { xs: 2, md: 3 },
        py: 2, 
        bgcolor: 'background.paper', 
        borderBottom: '1px solid',
        borderColor: 'divider'
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Tooltip title="Back to Reports">
            <IconButton 
              onClick={() => navigate('/reports')} 
              sx={{ 
                bgcolor: 'action.hover', 
                borderRadius: '12px',
                '&:hover': { bgcolor: 'action.selected' }
              }}
            >
              <ArrowBack fontSize="small" />
            </IconButton>
          </Tooltip>
          
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box sx={{ width: 36, height: 36, borderRadius: '10px', bgcolor: alpha(theme.palette.error.main, 0.1), color: 'error.main', display: 'grid', placeItems: 'center' }}>
              <PictureAsPdf fontSize="small" />
            </Box>
            <Box>
              <Typography variant="subtitle1" fontWeight={800} lineHeight={1.2}>
                {report.plantName}
              </Typography>
              <Typography variant="caption" color="text.secondary" fontWeight={500}>
                {report.fileName}
              </Typography>
            </Box>
          </Box>
        </Box>
        
        <Button 
          variant="contained" 
          startIcon={<Download />} 
          onClick={handleDownload}
          sx={{ 
            borderRadius: '999px', 
            px: 3, 
            py: 1, 
            fontWeight: 700,
            bgcolor: sun,
            color: moss,
            boxShadow: 'none',
            '&:hover': { bgcolor: '#e6bb35', boxShadow: 'none' }
          }}
        >
          Download
        </Button>
      </Box>

      {/* PDF Viewer Area */}
      <Box sx={{ 
        flex: 1, 
        bgcolor: (t) => t.palette.mode === 'dark' ? 'rgba(0,0,0,0.4)' : '#E5E7EB',
        p: { xs: 1, sm: 2, md: 3 },
        overflow: 'hidden'
      }}>
        <Box sx={{
          width: '100%',
          height: '100%',
          borderRadius: '24px',
          overflow: 'hidden',
          bgcolor: 'background.paper',
          boxShadow: theme.palette.mode === 'dark' ? '0 8px 24px rgba(0,0,0,0.4)' : '0 8px 24px rgba(0,0,0,0.08)',
          border: '1px solid',
          borderColor: 'divider'
        }}>
          <iframe 
            src={`${report.dataUrl}#toolbar=0&navpanes=0&scrollbar=0&view=FitH`} 
            width="100%" 
            height="100%" 
            style={{ border: 'none' }}
            title="PDF Viewer"
          />
        </Box>
      </Box>
    </Box>
  );
}