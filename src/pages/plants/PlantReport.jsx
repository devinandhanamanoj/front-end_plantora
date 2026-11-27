import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Box, Typography, Button, Divider, 
  CircularProgress, Alert, Chip, Stack, Avatar,
  ThemeProvider, createTheme, CssBaseline, alpha, useTheme
} from '@mui/material';
import { 
  ArrowBack, PictureAsPdf, Spa, WbSunny, WaterDrop, 
  LocationOn, Terrain, Timeline
} from '@mui/icons-material';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { usePlants } from '../../context/PlantContext';
import { useGrowth } from '../../context/GrowthContext';
import { useReports } from '../../context/ReportContext';

/* ---------- Palette ---------- */
const moss = '#1F3A2E';
const sun = '#F0C84B';

const previewTheme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#1F3A2E', dark: '#142A1F' },
    background: { default: '#F5F7F6', paper: '#FFFFFF' },
    text: { primary: '#16211B', secondary: '#4A5750' },
    divider: '#E3E8E5',
  },
  typography: { fontFamily: '"Poppins", sans-serif' },
});

export default function PlantReport() {
  const theme = useTheme();
  const { id } = useParams();
  const navigate = useNavigate();
  const { getPlantById } = usePlants();
  const { entries } = useGrowth();
  const { saveReport } = useReports();
  
  const [plant, setPlant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPlant = async () => {
      try {
        const data = await getPlantById(id);
        setPlant(data);
      } catch (err) {
        setError('Plant not found.');
      } finally {
        setLoading(false);
      }
    };
    fetchPlant();
  }, [id]);

  const plantGrowth = useMemo(() => {
    return entries
      .filter(e => e.plantId === id)
      .sort((a, b) => new Date(a.date) - new Date(b.date));
  }, [entries, id]);

  const handleDownload = () => {
    try {
      const doc = new jsPDF();
      
      // Header Banner
      doc.setFillColor(31, 58, 46); // moss
      doc.rect(0, 0, 210, 35, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(24);
      doc.setFont("helvetica", "bold");
      doc.text("Plantora", 14, 22);
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.text("Plant Health & Growth Report", 150, 22);

      // Plant Info
      doc.setTextColor(38, 53, 43);
      doc.setFontSize(28);
      doc.setFont("helvetica", "bold");
      doc.text(plant.name, 14, 50);
      doc.setFontSize(14);
      doc.setFont("helvetica", "italic");
      doc.setTextColor(120, 133, 121);
      doc.text(plant.scientific || 'Unknown species', 14, 58);
      
      doc.setFontSize(11);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(200, 50, 50);
      doc.text(`Status: ${plant.health}`, 14, 66);

      // Notes
      doc.setFontSize(12);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(38, 53, 43);
      doc.text("Notes", 14, 78);
      doc.setFontSize(11);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(80, 80, 80);
      const splitNotes = doc.splitTextToSize(plant.notes || 'No notes provided.', 180);
      doc.text(splitNotes, 14, 84);

      // Specs Table
      autoTable(doc, {
        startY: 100,
        head: [['Specification', 'Details']],
        body: [
          ['Category', plant.category],
          ['Location', plant.location || 'Not set'],
          ['Sunlight', plant.sunlight],
          ['Watering', plant.water],
          ['Soil', plant.soil || 'Not set'],
        ],
        theme: 'grid',
        headStyles: { fillColor: [31, 58, 46], textColor: [255, 255, 255] },
        alternateRowStyles: { fillColor: [245, 247, 246] },
        styles: { font: 'helvetica', fontSize: 11 },
      });

      // Growth Table
      const finalY = (doc.lastAutoTable?.finalY || 140) + 15;
      doc.setFontSize(12);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(38, 53, 43);
      doc.text("Growth Journal", 14, finalY);

      if (plantGrowth.length === 0) {
        doc.setFontSize(11);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(80, 80, 80);
        doc.text("No growth entries found for this plant yet.", 14, finalY + 8);
      } else {
        autoTable(doc, {
          startY: finalY + 5,
          head: [['Date', 'Stage', 'Height', 'Leaves']],
          body: plantGrowth.map(entry => [
            entry.date,
            entry.stage,
            entry.height ? `${entry.height} cm` : '—',
            entry.leaves || '—'
          ]),
          theme: 'striped',
          headStyles: { fillColor: [240, 200, 75], textColor: [31, 58, 46] },
          styles: { font: 'helvetica', fontSize: 10 },
        });
      }

      const fileName = `${plant.name.replace(/\s+/g, '_')}_Report.pdf`;
      doc.save(fileName);

      const dataUrl = doc.output('dataurlstring');
      saveReport({
        id: Date.now().toString(),
        plantName: plant.name,
        plantImage: plant.image,
        fileName,
        dataUrl,
        date: new Date().toISOString(),
      });
      
    } catch (err) {
      console.error('Error generating PDF:', err);
      alert('Failed to generate PDF.');
    }
  };

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}><CircularProgress /></Box>;
  if (error || !plant) return <Alert severity="error" sx={{ borderRadius: '12px' }}>{error}</Alert>;

  return (
    <Box sx={{ maxWidth: 960, mx: 'auto', pb: 8 }} data-aos="fade-up">
      
      {/* Top Action Bar */}
      <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={2} sx={{ mb: 4 }}>
        <Button 
          variant="outlined" 
          color="inherit" 
          onClick={() => navigate(`/plants/${id}`)} 
          sx={{ 
            minWidth: 0, 
            px: 2, 
            py: 1, 
            borderRadius: '14px', 
            borderColor: 'divider',
            bgcolor: 'background.paper',
            '&:hover': { bgcolor: 'action.hover' }
          }}
        >
          <ArrowBack fontSize="small" sx={{ mr: 1 }} /> Back
        </Button>
        
        <Button 
          variant="contained" 
          startIcon={<PictureAsPdf />} 
          onClick={handleDownload} 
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
          Download PDF
        </Button>
      </Stack>

      {/* A4 Document Preview Area */}
      <ThemeProvider theme={previewTheme}>
        <CssBaseline />
        <Box sx={{ 
          bgcolor: (t) => t.palette.mode === 'dark' ? 'rgba(0,0,0,0.4)' : '#E5E7EB', 
          p: { xs: 1.5, sm: 3, md: 5 }, 
          borderRadius: '32px',
          display: 'flex',
          justifyContent: 'center'
        }}>
          <Box sx={{ 
            width: '100%', 
            maxWidth: '794px', 
            minHeight: { xs: 'auto', md: '1050px' },
            bgcolor: 'white', 
            borderRadius: '24px',
            boxShadow: '0 12px 36px rgba(0,0,0,0.16)',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
          }}>
            
            {/* Document Banner Header */}
            <Box sx={{ 
              bgcolor: moss, 
              color: 'white', 
              px: { xs: 3, md: 5 }, 
              py: { xs: 3, md: 4 }, 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center' 
            }}>
              <Box>
                <Typography variant="h4" fontWeight={800} sx={{ letterSpacing: '-0.5px' }}>Plantora</Typography>
                <Typography variant="body2" sx={{ opacity: 0.85, mt: 0.5, fontWeight: 500 }}>Plant Health & Growth Report</Typography>
              </Box>
              <Box sx={{ width: 48, height: 48, borderRadius: '50%', bgcolor: sun, color: moss, display: 'grid', placeItems: 'center' }}>
                <Spa sx={{ fontSize: 28 }} />
              </Box>
            </Box>

            {/* Document Body */}
            <Box sx={{ p: { xs: 3, md: 5 }, flex: 1, bgcolor: 'white', color: 'text.primary' }}>
              
              {/* Plant Profile Summary */}
              <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 3, alignItems: { xs: 'flex-start', sm: 'center' }, mb: 4 }}>
                <Avatar 
                  src={plant.image} 
                  variant="rounded" 
                  sx={{ width: 96, height: 96, borderRadius: '20px', border: '2px solid', borderColor: '#E3E8E5' }} 
                />
                <Box>
                  <Typography variant="h4" fontWeight={800} color={moss} sx={{ lineHeight: 1.2 }}>
                    {plant.name}
                  </Typography>
                  <Typography variant="subtitle1" color="text.secondary" fontStyle="italic" sx={{ mt: 0.5, fontWeight: 500 }}>
                    {plant.scientific || 'Unknown species'}
                  </Typography>
                  <Chip 
                    label={plant.health} 
                    size="small"
                    color={plant.health === 'Healthy' ? 'success' : plant.health === 'Needs Attention' ? 'error' : 'warning'} 
                    sx={{ mt: 1.5, fontWeight: 700, borderRadius: '8px' }} 
                  />
                </Box>
              </Box>

              <Divider sx={{ my: 4, borderStyle: 'dashed' }} />

              {/* Notes Section */}
              <Box sx={{ mb: 4 }}>
                <Typography variant="subtitle1" fontWeight={800} mb={1.5} color="#16211B">
                  Notes & Observations
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.8, fontWeight: 500 }}>
                  {plant.notes || 'No notes provided for this plant.'}
                </Typography>
              </Box>

              {/* Specifications Section */}
              <Typography variant="subtitle1" fontWeight={800} mb={2.5} color="#16211B">
                Plant Specifications
              </Typography>
              
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2, mb: 5 }}>
                {[
                  { label: 'Category', val: plant.category, icon: <Spa />, color: moss },
                  { label: 'Location', val: plant.location || 'Not set', icon: <LocationOn />, color: '#4A5750' },
                  { label: 'Sunlight', val: plant.sunlight, icon: <WbSunny />, color: '#d97706' }, // warning
                  { label: 'Watering', val: plant.water, icon: <WaterDrop />, color: '#0288d1' }, // info
                ].map((spec, i) => (
                  <Box key={i} sx={{ p: 2, bgcolor: '#F5F7F6', borderRadius: '16px', display: 'flex', gap: 2, alignItems: 'center', border: '1px solid #E3E8E5' }}>
                    <Box sx={{ width: 36, height: 36, borderRadius: '10px', bgcolor: alpha(spec.color, 0.1), color: spec.color, display: 'grid', placeItems: 'center' }}>
                      {spec.icon}
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary" fontWeight={600} display="block">{spec.label}</Typography>
                      <Typography variant="body2" fontWeight={700}>{spec.val}</Typography>
                    </Box>
                  </Box>
                ))}
                
                <Box sx={{ gridColumn: '1 / -1', p: 2, bgcolor: '#F5F7F6', borderRadius: '16px', display: 'flex', gap: 2, alignItems: 'center', border: '1px solid #E3E8E5' }}>
                  <Box sx={{ width: 36, height: 36, borderRadius: '10px', bgcolor: alpha('#2e7d32', 0.1), color: '#2e7d32', display: 'grid', placeItems: 'center' }}>
                    <Terrain />
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary" fontWeight={600} display="block">Soil</Typography>
                    <Typography variant="body2" fontWeight={700}>{plant.soil || 'Not set'}</Typography>
                  </Box>
                </Box>
              </Box>

              <Divider sx={{ my: 4, borderStyle: 'dashed' }} />

              {/* Growth Journal Section */}
              <Typography variant="subtitle1" fontWeight={800} mb={2.5} color="#16211B">
                Growth Journal
              </Typography>
              
              {plantGrowth.length === 0 ? (
                <Box sx={{ p: 4, textAlign: 'center', bgcolor: '#F5F7F6', borderRadius: '16px', border: '1px dashed #E3E8E5' }}>
                  <Timeline sx={{ color: 'text.disabled', mb: 1, fontSize: 32 }} />
                  <Typography variant="body2" color="text.secondary" fontWeight={500}>
                    No growth entries found for this plant yet.
                  </Typography>
                </Box>
              ) : (
                <Stack spacing={2}>
                  {plantGrowth.map((entry) => (
                    <Box 
                      key={entry.id} 
                      sx={{ 
                        p: 2.5, 
                        border: '1px solid #E3E8E5', 
                        borderRadius: '16px', 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 2,
                        bgcolor: '#FFFFFF'
                      }}
                    >
                      <Box>
                        <Typography variant="subtitle2" fontWeight={800}>{entry.stage} Stage</Typography>
                        <Typography variant="caption" color="text.secondary" fontWeight={600}>{entry.date}</Typography>
                      </Box>
                      <Stack direction="row" spacing={3}>
                        <Typography variant="body2" color="text.secondary"><strong>Height:</strong> <span style={{ color: '#16211B' }}>{entry.height || '—'} cm</span></Typography>
                        <Typography variant="body2" color="text.secondary"><strong>Leaves:</strong> <span style={{ color: '#16211B' }}>{entry.leaves || '—'}</span></Typography>
                      </Stack>
                    </Box>
                  ))}
                </Stack>
              )}
            </Box>
          </Box>
        </Box>
      </ThemeProvider>
    </Box>
  );
}