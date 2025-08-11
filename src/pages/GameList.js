import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Button,
  Box,
  Paper,
  Alert,
  Tabs,
  Tab
} from '@mui/material';
import GameList from '../components/game/GameList';
import { useGame } from '../context/GameContext';

const GameListPage = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const { currentGame } = useGame();
  const [tabValue, setTabValue] = useState(0);

  const handleCreateGame = () => {
    navigate('/create-game');
  };

  const handleGameSelect = (game) => {
    navigate(`/game/${game.id}`);
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">Your Games</Typography>
        <Button 
          variant="contained" 
          onClick={handleCreateGame}
        >
          Create New Game
        </Button>
      </Box>

      <Paper elevation={3} sx={{ p: 2 }}>
        <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)} sx={{ mb: 2 }}>
          <Tab label="Active Games" />
          <Tab label="Completed Games" />
          <Tab label="All Games" />
        </Tabs>

        {tabValue === 0 && (
          <Box>
            <Typography variant="h6" sx={{ mb: 2 }}>Active Games</Typography>
            <GameList onGameSelect={handleGameSelect} />
          </Box>
        )}

        {tabValue === 1 && (
          <Box>
            <Typography variant="h6" sx={{ mb: 2 }}>Completed Games</Typography>
            <GameList onGameSelect={handleGameSelect} />
          </Box>
        )}

        {tabValue === 2 && (
          <Box>
            <Typography variant="h6" sx={{ mb: 2 }}>All Games</Typography>
            <GameList onGameSelect={handleGameSelect} />
          </Box>
        )}
      </Paper>
    </Container>
  );
};

export default GameListPage;