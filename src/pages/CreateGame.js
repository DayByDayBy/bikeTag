import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { createGame } from '../services/gameService';
import {
  Container,
  Typography,
  TextField,
  Button,
  Box,
  Paper,
  Alert
} from '@mui/material';

const CreateGame = () => {
  const [gameName, setGameName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!gameName.trim()) {
      setError('Please enter a game name');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const gameData = {
        name: gameName.trim(),
        createdBy: currentUser.uid,
        players: [currentUser.uid],
        currentTagId: null,
        status: 'active'
      };

      const result = await createGame(gameData);
      
      if (result.success) {
        navigate(`/game/${result.gameId}`);
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError('Failed to create game. Please try again.');
      console.error('Create game error:', err);
    }

    setLoading(false);
  };

  return (
    <Container component="main" maxWidth="xs">
      <Paper elevation={3} sx={{ p: 4, mt: 8 }}>
        <Typography component="h1" variant="h5" align="center" gutterBottom>
          Create New Game
        </Typography>
        
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        
        <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1 }}>
          <TextField
            margin="normal"
            required
            fullWidth
            id="gameName"
            label="Game Name"
            name="gameName"
            autoFocus
            value={gameName}
            onChange={(e) => setGameName(e.target.value)}
          />
          <Button
            type="submit"
            fullWidth
            variant="contained"
            sx={{ mt: 3, mb: 2 }}
            disabled={loading}
          >
            {loading ? 'Creating...' : 'Create Game'}
          </Button>
        </Box>
      </Paper>
    </Container>
  );
};

export default CreateGame;