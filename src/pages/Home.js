import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Button,
  Box,
  Paper,
  Grid
} from '@mui/material';
import PedalBikeIcon from '@mui/icons-material/PedalBike';

const Home = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const handleGetStarted = () => {
    if (currentUser) {
      navigate('/games');
    } else {
      navigate('/login');
    }
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4 }}>
      <Paper elevation={3} sx={{ p: 4, textAlign: 'center' }}>
        <Box sx={{ mb: 3 }}>
          <PedalBikeIcon sx={{ fontSize: 80, color: 'primary.main' }} />
        </Box>
        <Typography variant="h2" component="h1" gutterBottom>
          BikeTag
        </Typography>
        <Typography variant="h5" gutterBottom>
          The digital version of the classic bike tag game
        </Typography>
        <Typography variant="body1" sx={{ mb: 4 }}>
          Explore your city on two wheels! Find hidden locations, take photos, 
          and challenge your friends to discover the same spots. 
          It's cycling, exploration, and friendly competition all rolled into one.
        </Typography>
        
        <Box sx={{ mt: 4 }}>
          <Button 
            variant="contained" 
            size="large" 
            onClick={handleGetStarted}
            sx={{ mr: 2 }}
          >
            {currentUser ? 'View Your Games' : 'Get Started'}
          </Button>
        </Box>
        
        <Grid container spacing={4} sx={{ mt: 4 }}>
          <Grid item xs={12} md={4}>
            <Typography variant="h6" gutterBottom>
              Explore
            </Typography>
            <Typography variant="body2">
              Discover new locations in your city and challenge yourself to find 
              interesting spots on your bike.
            </Typography>
          </Grid>
          <Grid item xs={12} md={4}>
            <Typography variant="h6" gutterBottom>
              Capture
            </Typography>
            <Typography variant="body2">
              Take photos of your bike at hidden locations and share them with 
              your friends in the BikeTag community.
            </Typography>
          </Grid>
          <Grid item xs={12} md={4}>
            <Typography variant="h6" gutterBottom>
              Compete
            </Typography>
            <Typography variant="body2">
              Challenge friends to find the same locations and see who can 
              complete the most tags in the shortest time.
            </Typography>
          </Grid>
        </Grid>
      </Paper>
    </Container>
  );
};

export default Home;