import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Chip,
  Alert,
  Box
} from '@mui/material';

const GameInfoCard = ({ game, isPlayer, isGameActive }) => {
  return (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h5" component="h2">
            {game.name}
          </Typography>
          <Chip 
            label={game.status} 
            color={game.status === 'active' ? 'success' : 'default'} 
          />
        </Box>
        
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Players: {game.players ? game.players.length : 0}
        </Typography>
        
        {!isPlayer && (
          <Alert severity="warning" sx={{ mb: 2 }}>
            You are not currently a player in this game.
          </Alert>
        )}
        
        {!isGameActive && (
          <Alert severity="info" sx={{ mb: 2 }}>
            This game is {game.status}.
          </Alert>
        )}
      </CardContent>
    </Card>
  );
};

export default GameInfoCard;