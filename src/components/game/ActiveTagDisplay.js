import React from 'react';
import {
  Card,
  CardContent,
  CardMedia,
  Typography
} from '@mui/material';

const ActiveTagDisplay = ({ tag, currentUser }) => {
  return (
    <Card sx={{ mt: 3 }}>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Current Tag
        </Typography>
        <CardMedia
          component="img"
          height="300"
          image={tag.imageUrl}
          alt="Tag location"
          sx={{ mb: 2 }}
        />
        <Typography variant="body1" sx={{ mb: 1 }}>
          <strong>Description:</strong> {tag.description}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Posted by: {tag.postedBy === currentUser.uid ? 'You' : 'Another player'} on{' '}
          {tag.createdAt?.toDate().toLocaleDateString()}
        </Typography>
      </CardContent>
    </Card>
  );
};

export default ActiveTagDisplay;