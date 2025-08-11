import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import FriendRequests from './FriendRequests';

// Mock the necessary services
jest.mock('../../../services/friendService', () => ({
  getPendingFriendRequests: jest.fn(),
  acceptFriendRequest: jest.fn(),
  rejectFriendRequest: jest.fn()
}));

describe('FriendRequests', () => {
  const mockOnRequestsUpdate = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders without crashing', () => {
    render(<FriendRequests userId="test-user-id" onRequestsUpdate={mockOnRequestsUpdate} />);
    
    expect(screen.getByText('Friend Requests')).toBeInTheDocument();
  });

  test('displays pending friend requests', async () => {
    const mockRequests = [
      {
        id: 'request1',
        fromUserId: 'user1',
        fromUser: {
          id: 'user1',
          username: 'User One',
          email: 'user1@example.com'
        }
      },
      {
        id: 'request2',
        fromUserId: 'user2',
        fromUser: {
          id: 'user2',
          username: 'User Two',
          email: 'user2@example.com'
        }
      }
    ];

    // Mock the getPendingFriendRequests function to return mock data
    const friendService = require('../../../services/friendService');
    friendService.getPendingFriendRequests.mockResolvedValue({
      success: true,
      requests: mockRequests
    });

    render(<FriendRequests userId="test-user-id" onRequestsUpdate={mockOnRequestsUpdate} />);

    // Wait for the requests to be displayed
    await waitFor(() => {
      expect(screen.getByText('User One')).toBeInTheDocument();
      expect(screen.getByText('user1@example.com')).toBeInTheDocument();
      expect(screen.getByText('User Two')).toBeInTheDocument();
      expect(screen.getByText('user2@example.com')).toBeInTheDocument();
    });
  });

  test('displays message when no pending requests', async () => {
    // Mock the getPendingFriendRequests function to return no requests
    const friendService = require('../../../services/friendService');
    friendService.getPendingFriendRequests.mockResolvedValue({
      success: true,
      requests: []
    });

    render(<FriendRequests userId="test-user-id" onRequestsUpdate={mockOnRequestsUpdate} />);

    // Wait for the message to be displayed
    await waitFor(() => {
      expect(screen.getByText('No pending friend requests')).toBeInTheDocument();
    });
  });

  test('accepts friend request when accept button is clicked', async () => {
    const mockRequests = [
      {
        id: 'request1',
        fromUserId: 'user1',
        fromUser: {
          id: 'user1',
          username: 'User One',
          email: 'user1@example.com'
        }
      }
    ];

    // Mock the getPendingFriendRequests function to return mock data
    const friendService = require('../../../services/friendService');
    friendService.getPendingFriendRequests.mockResolvedValue({
      success: true,
      requests: mockRequests
    });

    // Mock the acceptFriendRequest function
    friendService.acceptFriendRequest.mockResolvedValue({
      success: true,
      message: 'Friend request accepted'
    });

    render(<FriendRequests userId="test-user-id" onRequestsUpdate={mockOnRequestsUpdate} />);

    // Wait for the request to be displayed
    await waitFor(() => {
      expect(screen.getByText('User One')).toBeInTheDocument();
    });

    // Click the accept button
    const acceptButton = screen.getByText('Accept');
    fireEvent.click(acceptButton);

    // Wait for the request to be removed
    await waitFor(() => {
      expect(screen.queryByText('User One')).not.toBeInTheDocument();
    });

    // Verify that acceptFriendRequest was called
    expect(friendService.acceptFriendRequest).toHaveBeenCalledWith('user1', 'test-user-id');
  });

  test('rejects friend request when reject button is clicked', async () => {
    const mockRequests = [
      {
        id: 'request1',
        fromUserId: 'user1',
        fromUser: {
          id: 'user1',
          username: 'User One',
          email: 'user1@example.com'
        }
      }
    ];

    // Mock the getPendingFriendRequests function to return mock data
    const friendService = require('../../../services/friendService');
    friendService.getPendingFriendRequests.mockResolvedValue({
      success: true,
      requests: mockRequests
    });

    // Mock the rejectFriendRequest function
    friendService.rejectFriendRequest.mockResolvedValue({
      success: true,
      message: 'Friend request rejected'
    });

    render(<FriendRequests userId="test-user-id" onRequestsUpdate={mockOnRequestsUpdate} />);

    // Wait for the request to be displayed
    await waitFor(() => {
      expect(screen.getByText('User One')).toBeInTheDocument();
    });

    // Click the reject button
    const rejectButton = screen.getByText('Reject');
    fireEvent.click(rejectButton);

    // Wait for the request to be removed
    await waitFor(() => {
      expect(screen.queryByText('User One')).not.toBeInTheDocument();
    });

    // Verify that rejectFriendRequest was called
    expect(friendService.rejectFriendRequest).toHaveBeenCalledWith('user1', 'test-user-id');
  });

  test('displays error message when fetching requests fails', async () => {
    // Mock the getPendingFriendRequests function to return an error
    const friendService = require('../../../services/friendService');
    friendService.getPendingFriendRequests.mockResolvedValue({
      success: false,
      message: 'Failed to fetch friend requests'
    });

    render(<FriendRequests userId="test-user-id" onRequestsUpdate={mockOnRequestsUpdate} />);

    // Wait for the error message to be displayed
    await waitFor(() => {
      expect(screen.getByText('Failed to fetch friend requests')).toBeInTheDocument();
    });
  });
});