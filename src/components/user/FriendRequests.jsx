import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Typography, 
  List, 
  ListItem, 
  ListItemText, 
  ListItemSecondaryAction, 
  Button, 
  Divider,
  CircularProgress,
  Alert,
  Paper
} from '@mui/material';
import { getPendingFriendRequests, acceptFriendRequest, rejectFriendRequest } from '../../services/friendService';

const FriendRequests = ({ userId, onRequestsUpdate }) => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [processing, setProcessing] = useState({});

  useEffect(() => {
    fetchFriendRequests();
  }, [userId]);

  const fetchFriendRequests = async () => {
    if (!userId) return;
    
    try {
      setLoading(true);
      setError(null);
      const result = await getPendingFriendRequests(userId);
      
      if (result.success) {
        setRequests(result.requests);
        if (onRequestsUpdate) {
          onRequestsUpdate(result.requests.length);
        }
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError('Failed to fetch friend requests');
      console.error('Error fetching friend requests:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptRequest = async (fromUserId) => {
    try {
      setProcessing(prev => ({ ...prev, [fromUserId]: 'accepting' }));
      const result = await acceptFriendRequest(fromUserId, userId);
      
      if (result.success) {
        // Remove the accepted request from the list
        setRequests(prev => prev.filter(req => req.fromUserId !== fromUserId));
        if (onRequestsUpdate) {
          onRequestsUpdate(requests.length - 1);
        }
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError('Failed to accept friend request');
      console.error('Error accepting friend request:', err);
    } finally {
      setProcessing(prev => {
        const newProcessing = { ...prev };
        delete newProcessing[fromUserId];
        return newProcessing;
      });
    }
  };

  const handleRejectRequest = async (fromUserId) => {
    try {
      setProcessing(prev => ({ ...prev, [fromUserId]: 'rejecting' }));
      const result = await rejectFriendRequest(fromUserId, userId);
      
      if (result.success) {
        // Remove the rejected request from the list
        setRequests(prev => prev.filter(req => req.fromUserId !== fromUserId));
        if (onRequestsUpdate) {
          onRequestsUpdate(requests.length - 1);
        }
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError('Failed to reject friend request');
      console.error('Error rejecting friend request:', err);
    } finally {
      setProcessing(prev => {
        const newProcessing = { ...prev };
        delete newProcessing[fromUserId];
        return newProcessing;
      });
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" my={2}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ my: 2 }}>
        {error}
      </Alert>
    );
  }

  return (
    <Paper elevation={3} sx={{ p: 2, my: 2 }}>
      <Typography variant="h6" gutterBottom>
        Friend Requests
      </Typography>
      
      {requests.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          No pending friend requests
        </Typography>
      ) : (
        <List>
          {requests.map((request) => (
            <React.Fragment key={request.id}>
              <ListItem alignItems="flex-start">
                <ListItemText
                  primary={request.fromUser.username}
                  secondary={request.fromUser.email}
                />
                <ListItemSecondaryAction>
                  <Box>
                    <Button
                      variant="contained"
                      size="small"
                      onClick={() => handleAcceptRequest(request.fromUserId)}
                      disabled={!!processing[request.fromUserId]}
                      sx={{ mr: 1, minWidth: 80 }}
                    >
                      {processing[request.fromUserId] === 'accepting' ? (
                        <CircularProgress size={20} />
                      ) : (
                        'Accept'
                      )}
                    </Button>
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={() => handleRejectRequest(request.fromUserId)}
                      disabled={!!processing[request.fromUserId]}
                      sx={{ minWidth: 80 }}
                    >
                      {processing[request.fromUserId] === 'rejecting' ? (
                        <CircularProgress size={20} />
                      ) : (
                        'Reject'
                      )}
                    </Button>
                  </Box>
                </ListItemSecondaryAction>
              </ListItem>
              <Divider component="li" />
            </React.Fragment>
          ))}
        </List>
      )}
    </Paper>
  );
};

export default FriendRequests;