import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { AuthProvider, useAuth } from './AuthContext';

// Mock Firebase authentication
jest.mock('firebase/auth', () => ({
  getAuth: jest.fn(),
  onAuthStateChanged: jest.fn(),
  signOut: jest.fn()
}));

// Mock Firebase app
jest.mock('../firebase/config', () => ({
  app: {}
}));

// Test component that uses the auth context
const TestComponent = () => {
  const { currentUser, logout } = useAuth();
  
  if (!currentUser) {
    return <div data-testid="no-user">No user logged in</div>;
  }
  
  return (
    <div>
      <div data-testid="user-info">
        <span data-testid="user-email">{currentUser.email}</span>
        <span data-testid="user-uid">{currentUser.uid}</span>
      </div>
      <button onClick={logout} data-testid="logout-button">Logout</button>
    </div>
  );
};

// Mock user data
const mockUser = {
  uid: 'test-user-id',
  email: 'test@example.com',
  username: 'Test User'
};

describe('AuthContext', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('provides initial state with no user', async () => {
    // Mock onAuthStateChanged to call the callback with null (no user)
    const firebaseAuth = require('firebase/auth');
    firebaseAuth.onAuthStateChanged.mockImplementation((auth, callback) => {
      callback(null);
      return jest.fn(); // unsubscribe function
    });

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('no-user')).toBeInTheDocument();
    });
  });

  test('provides user data when user is logged in', async () => {
    // Mock onAuthStateChanged to call the callback with a user
    const firebaseAuth = require('firebase/auth');
    firebaseAuth.onAuthStateChanged.mockImplementation((auth, callback) => {
      callback(mockUser);
      return jest.fn(); // unsubscribe function
    });

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('user-email')).toHaveTextContent('test@example.com');
      expect(screen.getByTestId('user-uid')).toHaveTextContent('test-user-id');
    });
  });

  test('calls signOut when logout is called', async () => {
    // Mock onAuthStateChanged to call the callback with a user
    const firebaseAuth = require('firebase/auth');
    firebaseAuth.onAuthStateChanged.mockImplementation((auth, callback) => {
      callback(mockUser);
      return jest.fn(); // unsubscribe function
    });

    // Mock signOut function
    firebaseAuth.signOut.mockResolvedValue();

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('logout-button')).toBeInTheDocument();
    });

    // Click the logout button
    const logoutButton = screen.getByTestId('logout-button');
    logoutButton.click();

    // Verify that signOut was called
    expect(firebaseAuth.signOut).toHaveBeenCalled();
  });

  test('handles logout errors gracefully', async () => {
    // Mock onAuthStateChanged to call the callback with a user
    const firebaseAuth = require('firebase/auth');
    firebaseAuth.onAuthStateChanged.mockImplementation((auth, callback) => {
      callback(mockUser);
      return jest.fn(); // unsubscribe function
    });

    // Mock signOut function to throw an error
    firebaseAuth.signOut.mockRejectedValue(new Error('Logout failed'));

    // Mock console.error to prevent error messages from appearing in test output
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('logout-button')).toBeInTheDocument();
    });

    // Click the logout button
    const logoutButton = screen.getByTestId('logout-button');
    logoutButton.click();

    // Verify that signOut was called
    expect(firebaseAuth.signOut).toHaveBeenCalled();

    // Restore console.error
    consoleErrorSpy.mockRestore();
  });

  test('handles auth state changes properly', async () => {
    // Create a mock callback function to capture the onAuthStateChanged callback
    let authStateChangeCallback;
    
    // Mock onAuthStateChanged to capture the callback
    const firebaseAuth = require('firebase/auth');
    firebaseAuth.onAuthStateChanged.mockImplementation((auth, callback) => {
      authStateChangeCallback = callback;
      // Initially call with no user
      callback(null);
      return jest.fn(); // unsubscribe function
    });

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    // Wait for initial state (no user)
    await waitFor(() => {
      expect(screen.getByTestId('no-user')).toBeInTheDocument();
    });

    // Simulate user login by calling the auth state change callback
    authStateChangeCallback(mockUser);

    // Wait for updated state (user logged in)
    await waitFor(() => {
      expect(screen.getByTestId('user-email')).toHaveTextContent('test@example.com');
    });
  });
});