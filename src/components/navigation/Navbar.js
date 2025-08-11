import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { logoutUser } from '../../services/authService';
import { getPendingFriendRequests } from '../../services/friendService';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  IconButton,
  Menu,
  MenuItem,
  useMediaQuery,
  Badge
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import PedalBikeIcon from '@mui/icons-material/PedalBike';
import MenuIcon from '@mui/icons-material/Menu';
import NotificationsIcon from '@mui/icons-material/Notifications';

const Navbar = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [anchorEl, setAnchorEl] = useState(null);
  const [pendingRequestsCount, setPendingRequestsCount] = useState(0);

  // Fetch pending friend requests count
  useEffect(() => {
    const fetchPendingRequestsCount = async () => {
      if (currentUser) {
        try {
          const result = await getPendingFriendRequests(currentUser.uid);
          if (result.success) {
            setPendingRequestsCount(result.requests.length);
          }
        } catch (error) {
          console.error('Error fetching pending requests count:', error);
        }
      }
    };

    fetchPendingRequestsCount();
    
    // Set up interval to periodically check for new requests
    const interval = setInterval(fetchPendingRequestsCount, 30000); // Every 30 seconds
    
    return () => clearInterval(interval);
  }, [currentUser]);

  const handleLogout = async () => {
    try {
      await logoutUser();
      navigate('/');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleNotificationsClick = () => {
    navigate('/friends?tab=1');
    handleMenuClose();
  };

  const navItems = [
    { label: 'Games', path: '/games', auth: true },
    { label: 'Create Game', path: '/create-game', auth: true },
    { label: 'Profile', path: '/profile', auth: true },
    { label: 'Friends', path: '/friends', auth: true },
    { label: 'Leaderboard', path: '/leaderboard', auth: true },
    { label: 'Login', path: '/login', auth: false },
    { label: 'Register', path: '/register', auth: false }
  ];

  const filteredNavItems = navItems.filter(item => 
    currentUser ? item.auth : !item.auth
  );

  return (
    <AppBar position="static">
      <Toolbar>
        <IconButton 
          edge="start" 
          color="inherit" 
          component={Link} 
          to="/"
          sx={{ mr: 2 }}
        >
          <PedalBikeIcon />
        </IconButton>
        <Typography 
          variant="h6" 
          component={Link} 
          to="/"
          sx={{ 
            flexGrow: 1, 
            textDecoration: 'none', 
            color: 'inherit',
            fontWeight: 'bold'
          }}
        >
          BikeTag
        </Typography>
        
        {isMobile ? (
          <>
            <IconButton
              edge="end"
              color="inherit"
              onClick={handleMenuOpen}
            >
              <MenuIcon />
            </IconButton>
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleMenuClose}
            >
              {filteredNavItems.map((item) => (
                <MenuItem 
                  key={item.path}
                  component={Link} 
                  to={item.path}
                  onClick={handleMenuClose}
                >
                  {item.label}
                </MenuItem>
              ))}
              {currentUser && (
                <MenuItem onClick={handleNotificationsClick}>
                  <Badge badgeContent={pendingRequestsCount} color="error">
                    <NotificationsIcon />
                  </Badge>
                  <span style={{ marginLeft: 8 }}>Notifications</span>
                </MenuItem>
              )}
              {currentUser && (
                <MenuItem onClick={() => {
                  handleLogout();
                  handleMenuClose();
                }}>
                  Logout
                </MenuItem>
              )}
            </Menu>
          </>
        ) : (
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            {filteredNavItems.map((item) => (
              <Button 
                key={item.path}
                color="inherit" 
                component={Link} 
                to={item.path}
                sx={{ ml: 1 }}
              >
                {item.label}
              </Button>
            ))}
            {currentUser && (
              <IconButton 
                color="inherit" 
                onClick={handleNotificationsClick}
                sx={{ ml: 1 }}
              >
                <Badge badgeContent={pendingRequestsCount} color="error">
                  <NotificationsIcon />
                </Badge>
              </IconButton>
            )}
            {currentUser && (
              <Button 
                color="inherit" 
                onClick={handleLogout}
                sx={{ ml: 1 }}
              >
                Logout
              </Button>
            )}
          </Box>
        )}
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;