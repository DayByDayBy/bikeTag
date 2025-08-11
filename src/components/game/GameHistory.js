import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Chip,
  CircularProgress,
  Alert
} from '@mui/material';
import { getGameHistory } from '../../services/historyService';
import { getUser } from '../../services/userService';

const GameHistory = ({ gameId }) => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch game history
  useEffect(() => {
    const fetchHistory = async () => {
      if (!gameId) return;

      try {
        setLoading(true);
        setError('');

        const result = await getGameHistory(gameId);
        
        if (result.success) {
          // Enrich history with user data
          const enrichedHistory = await Promise.all(
            result.history.map(async (item) => {
              const userResult = await getUser(item.postedBy);
              return {
                ...item,
                user: userResult.success ? userResult.user : null
              };
            })
          );
          
          setHistory(enrichedHistory);
        } else {
          setError(result.error);
        }
      } catch (err) {
        setError('Failed to fetch game history');
        console.error('Fetch history error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [gameId]);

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

  if (history.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
        No game history yet
      </Typography>
    );
  }

  return (
    <Box sx={{ mt: 3 }}>
      <Typography variant="h6" gutterBottom>
        Game History
      </Typography>
      
      <List>
        {history.map((item) => (
          <ListItem key={item.id} divider>
            <ListItemAvatar>
              <Avatar 
                src={item.imageUrl} 
                alt="Tag"
                variant="rounded"
                sx={{ width: 60, height: 60 }}
              />
            </ListItemAvatar>
            <ListItemText
              primary={item.user ? item.user.username : 'Unknown user'}
              secondary={
                <>
                  <Typography component="span" variant="body2" color="text.primary">
                    {item.description}
                  </Typography>
                  <br />
                  {item.status === 'verified' && (
                    <Chip 
                      label="Verified" 
                      size="small" 
                      color="success" 
                      sx={{ mr: 1 }}
                    />
                  )}
                  {item.status === 'disputed' && (
                    <Chip 
                      label="Disputed" 
                      size="small" 
                      color="error" 
                      sx={{ mr: 1 }}
                    />
                  )}
                  {item.createdAt?.toDate().toLocaleDateString()}
                </>
              }
            />
          </ListItem>
        ))}
      </List>
    </Box>
  );
};

export default GameHistory;