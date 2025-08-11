import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Typography,
  Card,
  CardContent,
  Alert,
  LinearProgress,
  Chip
} from '@mui/material';
import ThumbUpIcon from '@mui/icons-material/ThumbUp';
import ThumbDownIcon from '@mui/icons-material/ThumbDown';
import { useAuth } from '../../context/AuthContext';
import { createVote, calculateVoteResults, getUserVoteForTag } from '../../services/voteService';
import { updateTagStatus } from '../../services/tagService';

const VotingSystem = ({ tag, gameId, onVoteComplete }) => {
  const { currentUser } = useAuth();
  const [userVote, setUserVote] = useState(null);
  const [voteResults, setVoteResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Check if user has already voted
  useEffect(() => {
    const fetchUserVote = async () => {
      if (!tag || !currentUser) return;

      try {
        const result = await getUserVoteForTag(tag.id, currentUser.uid);
        if (result.success && result.vote) {
          setUserVote(result.vote.voteType);
        }
      } catch (err) {
        console.error('Error fetching user vote:', err);
      }
    };

    fetchUserVote();
  }, [tag, currentUser]);

  // Calculate vote results
  useEffect(() => {
    const fetchVoteResults = async () => {
      if (!tag) return;

      try {
        const result = await calculateVoteResults(tag.id, tag.postedBy);
        if (result.success) {
          setVoteResults(result.results);
        }
      } catch (err) {
        console.error('Error calculating vote results:', err);
      }
    };

    fetchVoteResults();
  }, [tag]);

  // Handle voting
  const handleVote = async (voteType) => {
    if (!tag || !currentUser) return;

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const voteData = {
        tagId: tag.id,
        userId: currentUser.uid,
        voteType: voteType
      };

      const result = await createVote(voteData);
      
      if (result.success) {
        setUserVote(voteType);
        setSuccess(result.message);
        
        // Recalculate vote results
        const results = await calculateVoteResults(tag.id, tag.postedBy);
        if (results.success) {
          setVoteResults(results.results);
        }
        
        // Notify parent component
        if (onVoteComplete) {
          onVoteComplete(result.voteId);
        }
      } else {
        throw new Error(result.error);
      }
    } catch (err) {
      setError(err.message || 'Failed to submit vote. Please try again.');
      console.error('Vote error:', err);
    }

    setLoading(false);
  };

  // Check if user is the original poster
  const isOriginalPoster = tag && currentUser && tag.postedBy === currentUser.uid;

  // Render vote results
  const renderVoteResults = () => {
    if (!voteResults) return null;

    return (
      <Box sx={{ mt: 2 }}>
        <Typography variant="body2" sx={{ mb: 1 }}>
          Vote Results: {voteResults.percentage}% approval
        </Typography>
        <LinearProgress 
          variant="determinate" 
          value={voteResults.percentage} 
          sx={{ mb: 1 }}
        />
        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Chip 
            label={`Yes: ${voteResults.yes}`} 
            color="success" 
            size="small" 
          />
          <Chip 
            label={`No: ${voteResults.no}`} 
            color="error" 
            size="small" 
          />
          <Chip 
            label={`Total: ${voteResults.total}`} 
            color="primary" 
            size="small" 
          />
        </Box>
      </Box>
    );
  };

  if (!tag) {
    return (
      <Card sx={{ mt: 3 }}>
        <CardContent>
          <Typography>No tag to vote on</Typography>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card sx={{ mt: 3 }}>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Vote on Tag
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

        <Box sx={{ mb: 2 }}>
          <Typography variant="body1" sx={{ mb: 1 }}>
            <strong>Description:</strong> {tag.description}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Posted by: {isOriginalPoster ? 'You' : 'Another player'}
          </Typography>
        </Box>

        {userVote !== null ? (
          <Box sx={{ textAlign: 'center', py: 2 }}>
            <Typography variant="body1" sx={{ mb: 2 }}>
              You voted: {userVote ? 'Yes' : 'No'}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Thank you for your vote!
            </Typography>
          </Box>
        ) : (
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="body1" sx={{ mb: 2 }}>
              Does this photo match the tag location?
            </Typography>
            <Button
              variant="contained"
              color="success"
              startIcon={<ThumbUpIcon />}
              onClick={() => handleVote(true)}
              disabled={loading}
              sx={{ mr: 2 }}
            >
              Yes, it matches
            </Button>
            <Button
              variant="contained"
              color="error"
              startIcon={<ThumbDownIcon />}
              onClick={() => handleVote(false)}
              disabled={loading}
            >
              No, it doesn't match
            </Button>
          </Box>
        )}

        {renderVoteResults()}

        {isOriginalPoster && (
          <Alert severity="info" sx={{ mt: 2 }}>
            As the original poster, your vote counts as 3 votes.
          </Alert>
        )}
      </CardContent>
    </Card>
  );
};

export default VotingSystem;