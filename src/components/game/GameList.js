import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Chip,
  CircularProgress,
  Alert
} from '@mui/material';
import { useAuth } from '../../context/AuthContext';
import { getUserGames } from '../../services/gameService';
import { useGame } from '../../context/GameContext';

const GameList = ({ onGameSelect }) => {
  const { currentUser } = useAuth();
  const { setCurrentGame } = useGame();
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch user's games
  useEffect(() => {
    const fetchGames = async () => {
      if (!currentUser) return;

      try {
        setLoading(true);
        setError('');

        const result = await getUserGames(currentUser.uid);
        
        if (result.success) {
          setGames(result.games);
        } else {
          setError(result.error);
        }
      } catch (err) {
        setError('Failed to fetch games');
        console.error('Fetch games error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchGames();
  }, [currentUser]);

  // Handle game selection
  const handleGameSelect = (game) => {
    setCurrentGame(game);
    if (onGameSelect) {
      onGameSelect(game);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
        <CircularProgress size={24} />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error">{error}</Alert>
    );
  }

  if (games.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
        You haven't joined any games yet
      </Typography>
    );
  }

  return (
    <List>
      {games.map((game) => (
        <ListItem 
          key={game.id} 
          divider
          onClick={() => handleGameSelect(game)}
          sx={{ cursor: 'pointer', '&:hover': { backgroundColor: 'action.hover' } }}
        >
          <ListItemText
            primary={game.name}
            secondary={`Players: ${game.players ? game.players.length : 0}`}
          />
          <ListItemSecondaryAction>
            <Chip 
              label={game.status} 
              size="small"
              color={game.status === 'active' ? 'success' : 'default'}
            />
          </ListItemSecondaryAction>
        </ListItem>
      ))}
    </List>
  );
};

export default GameList;