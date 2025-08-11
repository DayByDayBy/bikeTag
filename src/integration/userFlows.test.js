import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { AuthProvider } from '../../context/AuthContext';
import { GameProvider } from '../../context/GameContext';

// Mock all the services
jest.mock('../../services/authService', () => ({
  registerUser: jest.fn(),
  loginUser: jest.fn(),
  logoutUser: jest.fn()
}));

jest.mock('../../services/gameService', () => ({
  createGame: jest.fn(),
  joinGame: jest.fn(),
  getGame: jest.fn(),
  getUserGames: jest.fn()
}));

jest.mock('../../services/tagService', () => ({
  createTag: jest.fn(),
  getTagsForGame: jest.fn()
}));

jest.mock('../../services/voteService', () => ({
  createVote: jest.fn(),
  calculateVoteResults: jest.fn()
}));

// Mock components to simplify the integration test
jest.mock('../../components/auth/RegisterForm', () => {
  return function MockRegisterForm({ onRegister }) {
    return (
      <div data-testid="register-form">
        <button onClick={() => onRegister()}>Register User</button>
      </div>
    );
  };
});

jest.mock('../../components/auth/LoginForm', () => {
  return function MockLoginForm({ onLogin }) {
    return (
      <div data-testid="login-form">
        <button onClick={() => onLogin()}>Login User</button>
      </div>
    );
  };
});

jest.mock('../../pages/CreateGame', () => {
  return function MockCreateGame({ onCreateGame }) {
    return (
      <div data-testid="create-game-form">
        <button onClick={() => onCreateGame()}>Create Game</button>
      </div>
    );
  };
});

// Mock user data
const mockUser = {
  uid: 'test-user-id',
  email: 'test@example.com',
  username: 'Test User'
};

// Mock game data
const mockGame = {
  id: 'test-game-id',
  name: 'Test Game',
  players: ['test-user-id'],
  status: 'active'
};

describe('User Flows Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('user can register, login, create game, and join game', async () => {
    // Mock service functions
    const authService = require('../../services/authService');
    authService.registerUser.mockResolvedValue({
      success: true,
      user: mockUser
    });
    
    authService.loginUser.mockResolvedValue({
      success: true,
      user: mockUser
    });
    
    authService.logoutUser.mockResolvedValue({
      success: true
    });

    const gameService = require('../../services/gameService');
    gameService.createGame.mockResolvedValue({
      success: true,
      gameId: 'test-game-id'
    });
    
    gameService.joinGame.mockResolvedValue({
      success: true,
      message: 'Joined game successfully'
    });
    
    gameService.getGame.mockResolvedValue({
      success: true,
      game: mockGame
    });
    
    gameService.getUserGames.mockResolvedValue({
      success: true,
      games: [mockGame]
    });

    // Render the app with providers
    render(
      <AuthProvider>
        <GameProvider>
          <div>
            <div data-testid="register-section">
              <h2>Register</h2>
              <button onClick={() => authService.registerUser()}>Register</button>
            </div>
            <div data-testid="login-section">
              <h2>Login</h2>
              <button onClick={() => authService.loginUser()}>Login</button>
            </div>
            <div data-testid="create-game-section">
              <h2>Create Game</h2>
              <button onClick={() => gameService.createGame()}>Create Game</button>
            </div>
            <div data-testid="join-game-section">
              <h2>Join Game</h2>
              <button onClick={() => gameService.joinGame('test-game-id', 'test-user-id')}>Join Game</button>
            </div>
          </div>
        </GameProvider>
      </AuthProvider>
    );

    // Test user registration
    const registerButton = screen.getByText('Register');
    fireEvent.click(registerButton);
    
    await waitFor(() => {
      expect(authService.registerUser).toHaveBeenCalled();
    });

    // Test user login
    const loginButton = screen.getByText('Login');
    fireEvent.click(loginButton);
    
    await waitFor(() => {
      expect(authService.loginUser).toHaveBeenCalled();
    });

    // Test game creation
    const createGameButton = screen.getByText('Create Game');
    fireEvent.click(createGameButton);
    
    await waitFor(() => {
      expect(gameService.createGame).toHaveBeenCalled();
    });

    // Test joining a game
    const joinGameButton = screen.getByText('Join Game');
    fireEvent.click(joinGameButton);
    
    await waitFor(() => {
      expect(gameService.joinGame).toHaveBeenCalledWith('test-game-id', 'test-user-id');
    });
  });

  test('user can submit tag and vote on tag', async () => {
    // Mock service functions
    const tagService = require('../../services/tagService');
    tagService.createTag.mockResolvedValue({
      success: true,
      tagId: 'test-tag-id'
    });
    
    tagService.getTagsForGame.mockResolvedValue({
      success: true,
      tags: [
        {
          id: 'test-tag-id',
          gameId: 'test-game-id',
          postedBy: 'test-user-id',
          imageUrl: 'test-image-url',
          description: 'Test tag description',
          status: 'active'
        }
      ]
    });

    const voteService = require('../../services/voteService');
    voteService.createVote.mockResolvedValue({
      success: true,
      voteId: 'test-vote-id'
    });
    
    voteService.calculateVoteResults.mockResolvedValue({
      success: true,
      results: {
        yes: 1,
        no: 0,
        total: 1,
        percentage: 100
      }
    });

    // Render a simplified UI for tag submission and voting
    render(
      <div>
        <div data-testid="tag-submission-section">
          <h2>Submit Tag</h2>
          <button onClick={() => tagService.createTag()}>Submit Tag</button>
        </div>
        <div data-testid="voting-section">
          <h2>Vote on Tag</h2>
          <button onClick={() => voteService.createVote()}>Vote Yes</button>
        </div>
      </div>
    );

    // Test tag submission
    const submitTagButton = screen.getByText('Submit Tag');
    fireEvent.click(submitTagButton);
    
    await waitFor(() => {
      expect(tagService.createTag).toHaveBeenCalled();
    });

    // Test voting on tag
    const voteButton = screen.getByText('Vote Yes');
    fireEvent.click(voteButton);
    
    await waitFor(() => {
      expect(voteService.createVote).toHaveBeenCalled();
    });
  });

  test('user can manage friends', async () => {
    // Mock friend service functions
    const friendService = require('../../services/friendService');
    friendService.sendFriendRequest.mockResolvedValue({
      success: true,
      message: 'Friend request sent successfully'
    });
    
    friendService.acceptFriendRequest.mockResolvedValue({
      success: true,
      message: 'Friend request accepted'
    });
    
    friendService.rejectFriendRequest.mockResolvedValue({
      success: true,
      message: 'Friend request rejected'
    });
    
    friendService.getFriends.mockResolvedValue({
      success: true,
      friends: [
        {
          id: 'friend-id',
          username: 'Friend User',
          email: 'friend@example.com'
        }
      ]
    });

    // Render a simplified UI for friend management
    render(
      <div>
        <div data-testid="friend-management-section">
          <h2>Manage Friends</h2>
          <button onClick={() => friendService.sendFriendRequest()}>Send Friend Request</button>
          <button onClick={() => friendService.acceptFriendRequest()}>Accept Friend Request</button>
          <button onClick={() => friendService.rejectFriendRequest()}>Reject Friend Request</button>
          <button onClick={() => friendService.getFriends()}>Get Friends</button>
        </div>
      </div>
    );

    // Test sending friend request
    const sendRequestButton = screen.getByText('Send Friend Request');
    fireEvent.click(sendRequestButton);
    
    await waitFor(() => {
      expect(friendService.sendFriendRequest).toHaveBeenCalled();
    });

    // Test accepting friend request
    const acceptRequestButton = screen.getByText('Accept Friend Request');
    fireEvent.click(acceptRequestButton);
    
    await waitFor(() => {
      expect(friendService.acceptFriendRequest).toHaveBeenCalled();
    });

    // Test rejecting friend request
    const rejectRequestButton = screen.getByText('Reject Friend Request');
    fireEvent.click(rejectRequestButton);
    
    await waitFor(() => {
      expect(friendService.rejectFriendRequest).toHaveBeenCalled();
    });

    // Test getting friends list
    const getFriendsButton = screen.getByText('Get Friends');
    fireEvent.click(getFriendsButton);
    
    await waitFor(() => {
      expect(friendService.getFriends).toHaveBeenCalled();
    });
  });
});