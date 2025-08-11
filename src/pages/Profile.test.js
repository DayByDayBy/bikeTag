import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import Profile from './Profile';

// Mock the necessary hooks and services
jest.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    currentUser: {
      uid: 'test-user-id',
      username: 'Test User',
      email: 'test@example.com',
      createdAt: { seconds: 1609459200 },
      stats: {
        gamesPlayed: 5,
        tagsFound: 10,
        successRate: 80
      }
    }
  })
}));

jest.mock('../services/friendService', () => ({
  getFriends: jest.fn(),
  getSentFriendRequests: jest.fn()
}));

jest.mock('../components/user/FriendSearch', () => {
  return function MockFriendSearch() {
    return <div data-testid="friend-search">Friend Search Component</div>;
  };
});

jest.mock('../components/user/FriendRequests', () => {
  return function MockFriendRequests() {
    return <div data-testid="friend-requests">Friend Requests Component</div>;
  };
});

describe('Profile', () => {
  const mockFriends = [
    { id: 'friend1', username: 'Friend One', email: 'friend1@example.com' },
    { id: 'friend2', username: 'Friend Two', email: 'friend2@example.com' }
  ];

  const mockSentRequests = [
    { 
      id: 'request1', 
      toUser: { 
        id: 'user1', 
        username: 'User One', 
        email: 'user1@example.com' 
      } 
    }
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Mock the friendService functions
    const friendService = require('../services/friendService');
    friendService.getFriends.mockResolvedValue({
      success: true,
      friends: mockFriends
    });
    
    friendService.getSentFriendRequests.mockResolvedValue({
      success: true,
      requests: mockSentRequests
    });
  });

  test('renders profile page with user information', async () => {
    render(<Profile />);
    
    // Check that user information is displayed
    expect(screen.getByText('Test User')).toBeInTheDocument();
    expect(screen.getByText('test@example.com')).toBeInTheDocument();
    expect(screen.getByText('test-user-id')).toBeInTheDocument();
    
    // Check that statistics are displayed
    expect(screen.getByText('5')).toBeInTheDocument();
    expect(screen.getByText('10')).toBeInTheDocument();
    expect(screen.getByText('80%')).toBeInTheDocument();
    
    // Wait for friends to load and be displayed
    await waitFor(() => {
      expect(screen.getByText('Friend One')).toBeInTheDocument();
      expect(screen.getByText('Friend Two')).toBeInTheDocument();
    });
  });

  test('displays friend search and friend requests components', async () => {
    render(<Profile />);
    
    // Check that the friend search component is rendered
    await waitFor(() => {
      expect(screen.getByTestId('friend-search')).toBeInTheDocument();
    });
    
    // Check that the friend requests component is rendered
    expect(screen.getByTestId('friend-requests')).toBeInTheDocument();
  });

  test('displays sent friend requests', async () => {
    render(<Profile />);
    
    // Click on the "Sent Requests" tab
    const sentRequestsTab = screen.getByText('Sent Requests');
    sentRequestsTab.click();
    
    // Wait for sent requests to be displayed
    await waitFor(() => {
      expect(screen.getByText('User One')).toBeInTheDocument();
      expect(screen.getByText('user1@example.com')).toBeInTheDocument();
    });
  });

  test('handles error when fetching friends', async () => {
    // Mock the friendService to return an error
    const friendService = require('../services/friendService');
    friendService.getFriends.mockResolvedValue({
      success: false,
      message: 'Failed to fetch friends'
    });
    
    render(<Profile />);
    
    // Wait for error message to be displayed
    await waitFor(() => {
      expect(screen.getByText('Failed to fetch friends')).toBeInTheDocument();
    });
  });

  test('displays message when no friends', async () => {
    // Mock the friendService to return no friends
    const friendService = require('../services/friendService');
    friendService.getFriends.mockResolvedValue({
      success: true,
      friends: []
    });
    
    render(<Profile />);
    
    // Wait for the message to be displayed
    await waitFor(() => {
      expect(screen.getByText('You haven\'t added any friends yet')).toBeInTheDocument();
    });
  });
});