import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card,
  CardContent,
  CardActions,
  Typography,
  Button,
  Chip,
  useMediaQuery,
  Box
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import PedalBikeIcon from '@mui/icons-material/PedalBike';

const GameCard = ({ game }) => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const handleViewGame = () => {
    navigate(`/game/${game.id}`);
  };

  // Format date
  const formatDate = (timestamp) => {
    if (!timestamp) return 'Unknown date';
    
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString();
  };

  // Get status color
  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'completed':
        return 'primary';
      case 'stalled':
        return 'warning';
      default:
        return 'default';
    }
  };

  return (
    <Card 
      sx={{ 
        height: '100%', 
        display: 'flex', 
        flexDirection: 'column',
        minHeight: isMobile ? '180px' : '200px'
      }}
    >
      <CardContent sx={{ flexGrow: 1 }}>
        <Box sx={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'flex-start', 
          mb: 1,
          flexDirection: isMobile ? 'column' : 'row'
        }}>
          <Typography 
            variant={isMobile ? "subtitle1" : "h6"} 
            component="div" 
            sx={{ 
              fontWeight: 'bold',
              mb: isMobile ? 1 : 0
            }}
          >
            {game.name}
          </Typography>
          <Chip 
            label={game.status} 
            color={getStatusColor(game.status)}
            size={isMobile ? "small" : "medium"}
          />
        </Box>
        
        <Box sx={{ 
          display: 'flex', 
          alignItems: 'center', 
          mb: 2,
          flexDirection: isMobile ? 'column' : 'row',
          alignItems: isMobile ? 'flex-start' : 'center'
        }}>
          <PedalBikeIcon sx={{ 
            mr: isMobile ? 0 : 1, 
            fontSize: isMobile ? 16 : 20,
            mb: isMobile ? 0.5 : 0
          }} />
          <Typography 
            variant="body2" 
            color="text.secondary"
            sx={{ textAlign: isMobile ? 'center' : 'left' }}
          >
            {game.players ? game.players.length : 0} players
          </Typography>
        </Box>
        
        <Typography 
          variant="body2" 
          color="text.secondary"
          sx={{ fontSize: isMobile ? '0.75rem' : '0.875rem' }}
        >
          Created: {game.createdAt ? formatDate(game.createdAt) : 'Unknown date'}
        </Typography>
      </CardContent>
      
      <CardActions sx={{ 
        justifyContent: isMobile ? 'center' : 'flex-start',
        padding: isMobile ? '8px 16px 16px' : '16px'
      }}>
        <Button 
          size={isMobile ? "small" : "medium"} 
          onClick={handleViewGame}
          fullWidth={isMobile}
        >
          View Game
        </Button>
      </CardActions>
    </Card>
  );
};

export default GameCard;