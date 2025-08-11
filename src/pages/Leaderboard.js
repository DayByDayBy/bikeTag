import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getLeaderboard } from '../services/scoringService';
import {
  Container,
  Typography,
  Paper,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress,
  Alert
} from '@mui/material';

const Leaderboard = () => {
  const { currentUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [leaderboardData, setLeaderboardData] = useState([]);

  useEffect(() => {
    // Fetch leaderboard data
    const fetchLeaderboardData = async () => {
      if (!currentUser) {
        setError('Please log in to view the leaderboard');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError('');

        // For now, we'll use a mock list of user IDs
        // In a real implementation, this would come from the current game or user's friend list
        const mockUserIds = [
          'user1',
          'user2',
          'user3',
          currentUser.uid,
          'user4',
          'user5'
        ];

        const result = await getLeaderboard(mockUserIds);
        
        if (result.success) {
          setLeaderboardData(result.leaderboard);
        } else {
          setError(result.error);
        }
      } catch (err) {
        setError('Failed to fetch leaderboard data');
        console.error('Leaderboard error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboardData();
  }, [currentUser]);

  if (loading) {
    return (
      <Container sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Container>
    );
  }

  if (error) {
    return (
      <Container sx={{ mt: 4 }}>
        <Alert severity="error">{error}</Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ mt: 4 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Leaderboard
        </Typography>
        
        <Typography variant="body1" sx={{ mb: 3 }}>
          Rankings within your friend group
        </Typography>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Rank</TableCell>
                <TableCell>Player</TableCell>
                <TableCell align="right">Points</TableCell>
                <TableCell align="right">Tags Found</TableCell>
                <TableCell align="right">Success Rate</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {leaderboardData.map((player, index) => (
                <TableRow 
                  key={player.id}
                  sx={{ 
                    '&:last-child td, &:last-child th': { border: 0 },
                    backgroundColor: player.id === currentUser.uid ? 'action.selected' : 'inherit'
                  }}
                >
                  <TableCell component="th" scope="row">
                    {index + 1}
                  </TableCell>
                  <TableCell>
                    {player.username} {player.id === currentUser.uid ? '(You)' : ''}
                  </TableCell>
                  <TableCell align="right">{player.score}</TableCell>
                  <TableCell align="right">{player.tagsFound}</TableCell>
                  <TableCell align="right">{player.successRate}%</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Container>
  );
};

export default Leaderboard;