import React, { useState, useRef } from 'react';
import {
  Box,
  Button,
  TextField,
  Typography,
  Card,
  CardContent,
  Alert,
  CircularProgress
} from '@mui/material';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';
import { useAuth } from '../../context/AuthContext';
import { createTag } from '../../services/tagService';
import { compressAndUploadImage } from '../../services/storageService';
import { updateGameStatus } from '../../services/gameService';

const TagSubmission = ({ gameId, onTagSubmitted }) => {
  const { currentUser } = useAuth();
  const [image, setImage] = useState(null);
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  // Start camera
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      setError('Failed to access camera. Please check permissions.');
      console.error('Camera error:', err);
    }
  };

  // Stop camera
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  };

  // Capture photo
  const capturePhoto = () => {
    if (!videoRef.current) return;

    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Convert to data URL
    const dataUrl = canvas.toDataURL('image/jpeg');
    setImage(dataUrl);
    
    // Stop camera after capture
    stopCamera();
  };

  // Handle file upload
  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setImage(event.target.result);
    };
    reader.readAsDataURL(file);
  };

  // Submit tag
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!image) {
      setError('Please capture or upload a photo');
      return;
    }

    if (!description.trim()) {
      setError('Please enter a description');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      // Upload image to Firebase Storage
      const imagePath = `tags/${gameId}/${Date.now()}.jpg`;
      const uploadResult = await compressAndUploadImage(image, imagePath);
      
      if (!uploadResult.success) {
        throw new Error(uploadResult.error);
      }

      // Create tag in Firestore
      const tagData = {
        gameId: gameId,
        postedBy: currentUser.uid,
        imageUrl: uploadResult.url,
        description: description.trim(),
        status: 'active'
      };

      const tagResult = await createTag(tagData);
      
      if (tagResult.success) {
        setSuccess(true);
        setDescription('');
        setImage(null);
        
        // Notify parent component
        if (onTagSubmitted) {
          onTagSubmitted(tagResult.tagId);
        }
      } else {
        throw new Error(tagResult.error);
      }
    } catch (err) {
      setError(err.message || 'Failed to submit tag. Please try again.');
      console.error('Tag submission error:', err);
    }

    setLoading(false);
  };

  // Cleanup camera stream on unmount
  React.useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  return (
    <Card sx={{ mt: 3 }}>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Post New Tag
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 2 }}>
            Tag submitted successfully!
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit}>
          {!image ? (
            <Box sx={{ textAlign: 'center', mb: 2 }}>
              <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                style={{ width: '100%', maxHeight: '300px', marginBottom: '10px' }}
              />
              <Button 
                variant="contained" 
                startIcon={<PhotoCameraIcon />} 
                onClick={startCamera}
                sx={{ mr: 2 }}
              >
                Start Camera
              </Button>
              <Button 
                variant="outlined" 
                onClick={capturePhoto}
                disabled={!streamRef.current}
              >
                Capture Photo
              </Button>
              <input
                accept="image/*"
                type="file"
                onChange={handleFileUpload}
                style={{ display: 'none' }}
                id="upload-button"
              />
              <label htmlFor="upload-button">
                <Button variant="outlined" component="span" sx={{ ml: 2 }}>
                  Upload Photo
                </Button>
              </label>
            </Box>
          ) : (
            <Box sx={{ textAlign: 'center', mb: 2 }}>
              <img 
                src={image} 
                alt="Tag submission" 
                style={{ width: '100%', maxHeight: '300px', marginBottom: '10px' }}
              />
              <Button 
                variant="outlined" 
                onClick={() => setImage(null)}
              >
                Retake Photo
              </Button>
            </Box>
          )}

          <TextField
            fullWidth
            multiline
            rows={3}
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={loading}
            sx={{ mb: 2 }}
          />

          <Button
            type="submit"
            variant="contained"
            disabled={loading || !image}
            fullWidth
          >
            {loading ? (
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <CircularProgress size={24} sx={{ mr: 1 }} />
                Submitting...
              </Box>
            ) : (
              'Submit Tag'
            )}
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};

export default TagSubmission;