import { NavLink, useNavigate } from 'react-router-dom';
import {
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  IconButton,
  Box,
  Typography,
  Divider,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import {
  Dashboard,
  Spa,
  EventNote,
  CalendarMonth,
  LocalFlorist,
  Timeline,
  HealthAndSafety,
  Insights,
  Settings,
  MenuOpen,
  ChevronLeft,
  PictureAsPdf,
  Logout,
  OndemandVideo,
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: <Dashboard />, end: true },
  { to: '/plants', label: 'My Plants', icon: <Spa /> },
  { to: '/care/tasks', label: 'Care Tasks', icon: <EventNote /> },
  { to: '/care/calendar', label: 'Care Calendar', icon: <CalendarMonth /> },
  { to: '/library', label: 'Plant Library', icon: <LocalFlorist /> },
  { to: '/videos', label: 'Video Guides', icon: <OndemandVideo /> },
  { to: '/growth', label: 'Growth Journal', icon: <Timeline /> },
  { to: '/health', label: 'Plant Health', icon: <HealthAndSafety /> },
  { to: '/analytics', label: 'Analytics', icon: <Insights /> },
  { to: '/reports', label: 'My Reports', icon: <PictureAsPdf /> },
  { to: '/settings', label: 'Settings', icon: <Settings /> },
];

export const DRAWER_WIDTH = 260;

export default function Sidebar({ collapsed, onToggle, mobileOpen, onMobileClose }) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const width = collapsed ? 80 : DRAWER_WIDTH;

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const content = (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Toolbar
        sx={{
          justifyContent: collapsed ? 'center' : 'space-between',
          px: 2,
          minHeight: '64px !important',
        }}
      >
        {!collapsed && (
          <Typography
            variant="h6"
            fontWeight={700}
            color="primary.dark"
            sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
          >
            <Spa color="primary" /> Plantora
          </Typography>
        )}
        {!isMobile && (
          <IconButton onClick={onToggle} size="small" sx={{ bgcolor: 'action.hover' }}>
            {collapsed ? <MenuOpen fontSize="small" /> : <ChevronLeft fontSize="small" />}
          </IconButton>
        )}
      </Toolbar>

      <Divider />

      <List sx={{ px: 1.5, py: 2, flex: 1 }}>
        {NAV_ITEMS.map((item) => (
          <ListItemButton
            key={item.to}
            component={NavLink}
            to={item.to}
            end={item.end}
            onClick={isMobile ? onMobileClose : undefined}
            sx={{
              borderRadius: 2,
              mb: 0.5,
              justifyContent: collapsed ? 'center' : 'flex-start',
              transition: 'all 0.2s',
              '&:hover': {
                bgcolor: 'action.hover',
              },
              '&.active': {
                bgcolor: 'secondary.light',
                '& .MuiListItemIcon-root, & .MuiListItemText-primary': {
                  color: 'primary.dark',
                  fontWeight: 600,
                },
              },
            }}
          >
            <ListItemIcon
              sx={{
                minWidth: collapsed ? 0 : 40,
                justifyContent: 'center',
                color: 'text.secondary',
              }}
            >
              {item.icon}
            </ListItemIcon>
            {!collapsed && (
              <ListItemText
                primary={item.label}
                primaryTypographyProps={{ fontSize: 14, fontWeight: 500 }}
              />
            )}
          </ListItemButton>
        ))}
      </List>

      <Divider />
      <Box sx={{ p: 1.5 }}>
        {!collapsed && user && (
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ px: 2, display: 'block', mb: 1, noWrap: true }}
          >
            Logged in as <strong>{user.name}</strong>
          </Typography>
        )}
        <ListItemButton
          onClick={handleLogout}
          sx={{
            borderRadius: 2,
            justifyContent: collapsed ? 'center' : 'flex-start',
            color: 'error.main',
            '&:hover': { bgcolor: 'error.lighter' },
          }}
        >
          <ListItemIcon
            sx={{
              minWidth: collapsed ? 0 : 40,
              justifyContent: 'center',
              color: 'error.main',
            }}
          >
            <Logout fontSize="small" />
          </ListItemIcon>
          {!collapsed && (
            <ListItemText
              primary="Logout"
              primaryTypographyProps={{ fontSize: 14, fontWeight: 600 }}
            />
          )}
        </ListItemButton>
      </Box>
    </Box>
  );

  return (
    <>
      <Drawer
        variant="permanent"
        open
        sx={{
          display: { xs: 'none', md: 'block' },
          width,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width,
            boxSizing: 'border-box',
            borderRight: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.paper',
            transition: 'width 0.25s ease-in-out',
            overflowX: 'hidden',
          },
        }}
      >
        {content}
      </Drawer>

      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onMobileClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': { width: DRAWER_WIDTH, bgcolor: 'background.paper' },
        }}
      >
        {content}
      </Drawer>
    </>
  );
}