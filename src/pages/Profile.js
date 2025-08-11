import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getFriends, getSentFriendRequests } from '../services/friendService';
import FriendSearch from '../components/user/FriendSearch';
import FriendRequests from '../components/user/FriendRequests';
import {
  Container,
  Typography,
  Paper,
  Box,
  Avatar,
  Divider,
  List,
  ListItem,
  ListItemText,
  CircularProgress,
  Alert,
  Tabs,
  Tab
} from '@mui/material';
import PersonIcon from '@mui/icons-material/Person';

const Profile = () => {
  const { currentUser } = useAuth();
  const [friends, setFriends] = useState([]);
  const [sentRequests, setSentRequests] = useState([]);
  const [pendingRequestsCount, setPendingRequestsCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState(0);

  // Fetch user's friends
  useEffect(() => {
    const fetchFriends = async () => {
      if (!currentUser) return;

      try {
        setLoading(true);
        setError('');

        const friendsResult = await getFriends(currentUser.uid);
        const sentRequestsResult = await getSentFriendRequests(currentUser.uid);
        
        if (friendsResult.success) {
          setFriends(friendsResult.friends);
        } else {
          setError(friendsResult.message);
        }
        
        if (sentRequestsResult.success) {
          setSentRequests(sentRequestsResult.requests);
        }
      } catch (err) {
        setError('Failed to fetch friends data');
        console.error('Fetch friends error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchFriends();
  }, [currentUser]);

  // Handle friend added
  const handleFriendAdded = () => {
    // Refresh friends list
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
    }
  };

  const handleRequestsUpdate = (count) => {
    setPendingRequestsCount(count);
  };

  if (!currentUser) {
    return (
      <Container sx={{ mt: 4 }}>
        <Typography variant="h6">Please log in to view your profile</Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ mt: 4 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <Avatar sx={{ width: 56, height: 56, mr: 2 }}>
            <PersonIcon />
          </Avatar>
          <Box>
            <Typography variant="h5" component="h1">
              {currentUser.username || currentUser.email}
            </Typography>
            <Typography variant="body1" color="text.secondary">
              {currentUser.email}
            </Typography>
          </Box>
        </Box>

        <Divider sx={{ my: 3 }} />

        <Box>
          <Typography variant="h6" gutterBottom>
            Account Information
          </Typography>
          <Typography variant="body1" sx={{ mb: 1 }}>
            <strong>User ID:</strong> {currentUser.uid}
          </Typography>
          <Typography variant="body1" sx={{ mb: 1 }}>
            <strong>Member since:</strong> {currentUser.createdAt ? 
              new Date(currentUser.createdAt.seconds * 1000).toLocaleDateString() : 
              'Unknown date'}
          </Typography>
        </Box>

        <Divider sx={{ my: 3 }} />

        <Box>
          <Typography variant="h6" gutterBottom>
            Statistics
          </Typography>
          <Typography variant="body1" sx={{ mb: 1 }}>
            <strong>Games Played:</strong> {currentUser.stats?.gamesPlayed || 0}
          </Typography>
          <Typography variant="body1" sx={{ mb: 1 }}>
            <strong>Tags Found:</strong> {currentUser.stats?.tagsFound || 0}
          </Typography>
          <Typography variant="body1">
            <strong>Success Rate:</strong> {currentUser.stats?.successRate || 0}%
          </Typography>
        </Box>

        <Divider sx={{ my: 3 }} />

        <Tabs 
          value={activeTab} 
          onChange={(e, newValue) => setActiveTab(newValue)}
          sx={{ mb: 2 }}
        >
          <Tab label="Friends" />
          <Tab label={`Friend Requests ${pendingRequestsCount > 0 ? `(${pendingRequestsCount})` : ''}`} />
          <Tab label="Sent Requests" />
        </Tabs>

        {activeTab === 0 && (
          <Box>
            <Typography variant="h6" gutterBottom>
              Friends ({friends.length})
            </Typography>

            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
                <CircularProgress size={24} />
              </Box>
            ) : error ? (
              <Alert severity="error">{error}</Alert>
            ) : friends.length > 0 ? (
              <List>
                {friends.map((friend) => (
                  <ListItem key={friend.id} divider>
                    <ListItemText
                      primary={friend.username}
                      secondary={friend.email}
                    />
                  </ListItem>
                ))}
              </List>
            ) : (
              <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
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
                  <ListItem key={request.id} divider>
                    <ListItemText
                      primary={request.toUser.username}
                      secondary={request.toUser.email}
                    />
                    <Typography variant="body2" color="text.secondary">
                      Pending
                    </Typography>
                  </ListItem>
                ))}
              </List>
            ) : (
              <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
                You haven't sent any friend requests
              </Typography>
            )}
          </Box>
        )}

        <FriendSearch onFriendAdded={handleFriendAdded} />
      </Paper>
    </Container>
  );
};

export default Profile;