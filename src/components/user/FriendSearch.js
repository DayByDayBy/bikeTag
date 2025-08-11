import React, { useState } from 'react';
import {
  Box,
  TextField,
  Button,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Typography,
  Alert,
  CircularProgress,
  Tooltip
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import { searchUsers } from '../../services/userService';
import { sendFriendRequest } from '../../services/friendService';
import { useAuth } from '../../context/AuthContext';

const FriendSearch = ({ onFriendAdded }) => {
  const { currentUser } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [processing, setProcessing] = useState({});
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Handle search
  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      setSearchResults([]);
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const result = await searchUsers(searchTerm.trim());
      
      if (result.success) {
        // Filter out current user from results
        const filteredResults = result.users.filter(user => user.id !== currentUser.uid);
        setSearchResults(filteredResults);
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError('Failed to search users. Please try again.');
      console.error('Search error:', err);
    }

    setLoading(false);
  };

  // Handle send friend request
  const handleSendFriendRequest = async (toUserId, toUserName) => {
    try {
      setProcessing(prev => ({ ...prev, [toUserId]: true }));
      setError('');
      setSuccess('');
      
      const result = await sendFriendRequest(currentUser.uid, toUserId);
      
      if (result.success) {
        setSuccess(`Friend request sent to ${toUserName}!`);
        // Remove the user from search results since we've sent a request
        setSearchResults(prev => prev.filter(user => user.id !== toUserId));
        
        // Notify parent component
        if (onFriendAdded) {
          onFriendAdded(toUserId);
        }
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError('Failed to send friend request. Please try again.');
      console.error('Send friend request error:', err);
    } finally {
      setProcessing(prev => {
        const newProcessing = { ...prev };
        delete newProcessing[toUserId];
        return newProcessing;
      });
    }
  };

  return (
    <Box sx={{ mt: 3 }}>
      <Typography variant="h6" gutterBottom>
        Find Friends
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 2 }}>
          {success}
        </Alert>
      )}

      <Box sx={{ display: 'flex', mb: 2 }}>
        <TextField
          fullWidth
          variant="outlined"
          placeholder="Search by username or email"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
        />
        <Button
          variant="contained"
          sx={{ ml: 1 }}
          onClick={handleSearch}
          disabled={loading}
        >
          <SearchIcon />
        </Button>
      </Box>

      {loading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', my: 2 }}>
          <CircularProgress size={24} />
        </Box>
      )}

      {searchResults.length > 0 && (
        <List>
          {searchResults.map((user) => (
            <ListItem key={user.id} divider>
              <ListItemText
                primary={user.username}
                secondary={user.email}
              />
              <ListItemSecondaryAction>
                <Tooltip title="Send friend request">
                  <IconButton
                    edge="end"
                    aria-label="send friend request"
                    onClick={() => handleSendFriendRequest(user.id, user.username)}
                    disabled={loading || !!processing[user.id]}
                  >
                    {processing[user.id] ? (
                      <CircularProgress size={20} />
                    ) : (
                      <PersonAddIcon />
                    )}
                  </IconButton>
                </Tooltip>
              </ListItemSecondaryAction>
            </ListItem>
          ))}
        </List>
      )}

      {searchResults.length === 0 && searchTerm && !loading && (
        <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 2 }}>
          No users found
        </Typography>
      )}
    </Box>
  );
};

export default FriendSearch;