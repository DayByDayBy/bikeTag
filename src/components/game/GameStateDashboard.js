import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Alert,
  CircularProgress,
  Chip,
  Divider,
  Button,
  Collapse
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { useAuth } from '../../context/AuthContext';
import { getActiveTag } from '../../services/tagService';
import { getGame } from '../../services/gameService';
import TagSubmission from './TagSubmission';
import VotingSystem from './VotingSystem';
import GameHistory from './GameHistory';
import GameInfoCard from './GameInfoCard';
import ActiveTagDisplay from './ActiveTagDisplay';

const GameStateDashboard = ({ gameId }) => {
  const { currentUser } = useAuth();
  const [game, setGame] = useState(null);
  const [activeTag, setActiveTag] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showHistory, setShowHistory] = useState(false);

  // Fetch game and active tag
  useEffect(() => {
    const fetchData = async () => {
      if (!gameId || !currentUser) return;

      try {
        setLoading(true);
        setError('');

        // Fetch game data
        const gameResult = await getGame(gameId);
        if (gameResult.success) {
          setGame(gameResult.game);
        } else {
          throw new Error(gameResult.error);
        }

        // Fetch active tag
        const tagResult = await getActiveTag(gameId);
        if (tagResult.success) {
          setActiveTag(tagResult.tag);
        } else {
          // No active tag is not an error, just means no tag has been posted yet
          setActiveTag(null);
        }
      } catch (err) {
        setError(err.message || 'Failed to fetch game data');
        console.error('Fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [gameId, currentUser]);

  // Handle tag submission
  const handleTagSubmitted = (tagId) => {
    // Refresh the active tag
    getActiveTag(gameId).then(result => {
      if (result.success) {
        setActiveTag(result.tag);
      }
    });
  };

  // Handle vote completion
  const handleVoteComplete = (voteId) => {
    // Refresh the active tag to update vote results
    getActiveTag(gameId).then(result => {
      if (result.success) {
        setActiveTag(result.tag);
      }
    });
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ mt: 4 }}>
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }

  if (!game) {
    return (
      <Box sx={{ mt: 4 }}>
        <Alert severity="warning">Game not found</Alert>
      </Box>
    );
  }

  // Check if current user is in the game
  const isPlayer = game.players && game.players.includes(currentUser.uid);
  const isGameActive = game.status === 'active';

  return (
    <Box sx={{ mt: 3 }}>
      <GameInfoCard 
        game={game} 
        isPlayer={isPlayer} 
        isGameActive={isGameActive} 
      />

      {isPlayer && isGameActive && (
        <>
          {activeTag ? (
            <ActiveTagDisplay 
              tag={activeTag} 
              currentUser={currentUser} 
            />
          ) : (
            <Alert severity="info" sx={{ mt: 3 }}>
              No tag has been posted yet. Be the first to post a tag!
            </Alert>
          )}

          <Divider sx={{ my: 3 }} />

          {activeTag ? (
            activeTag.postedBy !== currentUser.uid ? (
              <VotingSystem 
                tag={activeTag} 
                gameId={gameId} 
                onVoteComplete={handleVoteComplete} 
              />
            ) : (
              <Alert severity="info" sx={{ mt: 3 }}>
                You posted this tag. Other players will vote on whether it matches the location.
              </Alert>
            )
          ) : (
            <TagSubmission 
              gameId={gameId} 
              onTagSubmitted={handleTagSubmitted} 
            />
          )}
        </>
      )}

      <Box sx={{ mt: 3, textAlign: 'center' }}>
        <Button
          onClick={() => setShowHistory(!showHistory)}
          endIcon={<ExpandMoreIcon />}
        >
          {showHistory ? 'Hide History' : 'Show History'}
        </Button>
      </Box>

      <Collapse in={showHistory}>
        <GameHistory gameId={gameId} />
      </Collapse>
    </Box>
  );
};

export default GameStateDashboard;