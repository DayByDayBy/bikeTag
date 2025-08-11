import React from 'react';
import { useParams } from 'react-router-dom';
import { Container } from '@mui/material';
import GameStateDashboard from '../components/game/GameStateDashboard';

const GameDetail = () => {
  const { id: gameId } = useParams();

  if (!gameId) {
    return (
      <Container sx={{ mt: 4 }}>
        <div>Game not found</div>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <GameStateDashboard gameId={gameId} />
    </Container>
  );
};

export default GameDetail;