import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  getFriends, 
  getPendingFriendRequests, 
  getSentFriendRequests 
} from '../services/friendService';
import FriendSearch from '../components/user/FriendSearch';
import FriendRequests from '../components/user/FriendRequests';
import {
  Container,
  Typography,
  Paper,
  Box,
  CircularProgress,
  Alert,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemText,
  Divider
} from '@mui/material';

const Friends = () => {
  const { currentUser } = useAuth();
  const [friends, setFriends] = useState([]);
  const [sentRequests, setSentRequests] = useState([]);
  const [pendingRequestsCount, setPendingRequestsCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState(0);

  // Fetch all friend-related data
  useEffect(() => {
    const fetchData = async () => {
      if (!currentUser) return;

      try {
        setLoading(true);
        setError('');

        // Fetch all data in parallel
        const [friendsResult, pendingRequestsResult, sentRequestsResult] = await Promise.all([
          getFriends(currentUser.uid),
          getPendingFriendRequests(currentUser.uid),
          getSentFriendRequests(currentUser.uid)
        ]);

        if (friendsResult.success) {
          setFriends(friendsResult.friends);
        } else {
          setError(friendsResult.message || 'Failed to fetch friends');
        }

        if (pendingRequestsResult.success) {
          setPendingRequestsCount(pendingRequestsResult.requests.length);
        }

        if (sentRequestsResult.success) {
          setSentRequests(sentRequestsResult.requests);
        }
      } catch (err) {
        setError('Failed to fetch friend data');
        console.error('Fetch friend data error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [currentUser]);

  const handleRequestsUpdate = (count) => {
    setPendingRequestsCount(count);
  };

  const handleFriendAdded = () => {
    // Refresh all data
    if (currentUser) {
      getFriends(currentUser.uid).then(result => {
        if (result.success) {
          setFriends(result.friends);
        }
      });
      
      getSentFriendRequests(currentUser.uid).then(result => {
        if (result.success) {
          setSentRequests(result.requests);
        }
      });
      
      getPendingFriendRequests(currentUser.uid).then(result => {
        if (result.success) {
          setPendingRequestsCount(result.requests.length);
        }
      });
    }
  };

  if (!currentUser) {
    return (
      <Container sx={{ mt: 4 }}>
        <Alert severity="info">
          Please log in to manage your friends
        </Alert>
      </Container>
    );
  }

  if (loading) {
    return (
      <Container sx={{ mt: 4, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress />
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ mt: 4 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Friends
        </Typography>
        
        <Tabs 
          value={activeTab} 
          onChange={(e, newValue) => setActiveTab(newValue)}
          sx={{ mb: 3 }}
          variant="fullWidth"
        >
          <Tab label="My Friends" />
          <Tab label={`Friend Requests ${pendingRequestsCount > 0 ? `(${pendingRequestsCount})` : ''}`} />
          <Tab label="Sent Requests" />
          <Tab label="Find Friends" />
        </Tabs>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {activeTab === 0 && (
          <Box>
            <Typography variant="h6" gutterBottom>
              My Friends ({friends.length})
            </Typography>

            {friends.length > 0 ? (
              <List>
                {friends.map((friend) => (
                  <React.Fragment key={friend.id}>
                    <ListItem divider>
                      <ListItemText
                        primary={friend.username}
                        secondary={friend.email}
                      />
                    </ListItem>
                    <Divider component="li" />
                  </React.Fragment>
                ))}
              </List>
            ) : (
              <Typography variant="body2" color="text.secondary" sx={{ py: 2, textAlign: 'center' }}>
                You haven't added any friends yet
              </Typography>
            )}
          </Box>
        )}

        {activeTab === 1 && (
          <FriendRequests userId={currentUser.uid} onRequestsUpdate={handleRequestsUpdate} />
        )}

        {activeTab === 2 && (
          <Box>
            <Typography variant="h6" gutterBottom>
              Sent Friend Requests ({sentRequests.length})
            </Typography>

            {sentRequests.length > 0 ? (
              <List>
                {sentRequests.map((request) => (
                  <React.Fragment key={request.id}>
                    <ListItem divider>
                      <ListItemText
                        primary={request.toUser.username}
                        secondary={request.toUser.email}
                      />
                      <Typography variant="body2" color="text.secondary">
                        Pending
                      </Typography>
                    </ListItem>
                    <Divider component="li" />
                  </React.Fragment>
                ))}
              </List>
            ) : (
              <Typography variant="body2" color="text.secondary" sx={{ py: 2, textAlign: 'center' }}>
                You haven't sent any friend requests
              </Typography>
            )}
          </Box>
        )}

        {activeTab === 3 && (
          <Box>
            <Typography variant="h6" gutterBottom>
              Find New Friends
            </Typography>
            <FriendSearch onFriendAdded={handleFriendAdded} />
          </Box>
        )}
      </Paper>
    </Container>
  );
};

export default Friends;