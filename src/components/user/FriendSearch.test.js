import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import FriendSearch from './FriendSearch';

// Mock the necessary hooks and services
jest.mock('../../../context/AuthContext', () => ({
  useAuth: () => ({
    currentUser: { uid: 'test-user-id' }
  })
}));

jest.mock('../../../services/userService', () => ({
  searchUsers: jest.fn()
}));

jest.mock('../../../services/friendService', () => ({
  sendFriendRequest: jest.fn()
}));

describe('FriendSearch', () => {
  const mockOnFriendAdded = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders without crashing', () => {
    render(<FriendSearch onFriendAdded={mockOnFriendAdded} />);
    
    expect(screen.getByText('Find Friends')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Search by username or email')).toBeInTheDocument();
  });

  test('displays search results when users are found', async () => {
    const mockUsers = [
      { id: 'user1', username: 'User One', email: 'user1@example.com' },
      { id: 'user2', username: 'User Two', email: 'user2@example.com' }
    ];

    // Mock the searchUsers function to return mock data
    const userService = require('../../../services/userService');
    userService.searchUsers.mockResolvedValue({
      success: true,
      users: mockUsers
    });

    render(<FriendSearch onFriendAdded={mockOnFriendAdded} />);

    const searchInput = screen.getByPlaceholderText('Search by username or email');
    const searchButton = screen.getByRole('button');

    fireEvent.change(searchInput, { target: { value: 'User' } });
    fireEvent.click(searchButton);

    // Wait for the results to be displayed
    await waitFor(() => {
      expect(screen.getByText('User One')).toBeInTheDocument();
      expect(screen.getByText('user1@example.com')).toBeInTheDocument();
      expect(screen.getByText('User Two')).toBeInTheDocument();
      expect(screen.getByText('user2@example.com')).toBeInTheDocument();
    });
  });

  test('displays error message when search fails', async () => {
    // Mock the searchUsers function to return an error
    const userService = require('../../../services/userService');
    userService.searchUsers.mockResolvedValue({
      success: false,
      error: 'Failed to search users'
    });

    render(<FriendSearch onFriendAdded={mockOnFriendAdded} />);

    const searchInput = screen.getByPlaceholderText('Search by username or email');
    const searchButton = screen.getByRole('button');

    fireEvent.change(searchInput, { target: { value: 'User' } });
    fireEvent.click(searchButton);

    // Wait for the error message to be displayed
    await waitFor(() => {
      expect(screen.getByText('Failed to search users. Please try again.')).toBeInTheDocument();
    });
  });

  test('sends friend request when button is clicked', async () => {
    const mockUsers = [
      { id: 'user1', username: 'User One', email: 'user1@example.com' }
    ];

    // Mock the searchUsers function to return mock data
    const userService = require('../../../services/userService');
    userService.searchUsers.mockResolvedValue({
      success: true,
      users: mockUsers
    });

    // Mock the sendFriendRequest function
    const friendService = require('../../../services/friendService');
    friendService.sendFriendRequest.mockResolvedValue({
      success: true,
      message: 'Friend request sent to User One!'
    });

    render(<FriendSearch onFriendAdded={mockOnFriendAdded} />);

    const searchInput = screen.getByPlaceholderText('Search by username or email');
    const searchButton = screen.getByRole('button');

    fireEvent.change(searchInput, { target: { value: 'User' } });
    fireEvent.click(searchButton);

    // Wait for the user to appear in the results
    await waitFor(() => {
      expect(screen.getByText('User One')).toBeInTheDocument();
    });

    // Click the send friend request button
    const sendRequestButton = screen.getByLabelText('send friend request');
    fireEvent.click(sendRequestButton);

    // Wait for the success message
    await waitFor(() => {
      expect(screen.getByText('Friend request sent to User One!')).toBeInTheDocument();
    });

    // Verify that sendFriendRequest was called
    expect(friendService.sendFriendRequest).toHaveBeenCalledWith('test-user-id', 'user1');
  });
});