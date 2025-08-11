import { 
  sendFriendRequest, 
  acceptFriendRequest, 
  rejectFriendRequest, 
  getPendingFriendRequests, 
  getFriends,
  getSentFriendRequests,
  cancelFriendRequest
} from './friendService';

// Mock Firebase functions
jest.mock('../firebase/config', () => ({
  db: {}
}));

jest.mock('firebase/firestore', () => ({
  collection: jest.fn(),
  doc: jest.fn(),
  setDoc: jest.fn(),
  updateDoc: jest.fn(),
  getDocs: jest.fn(),
  query: jest.fn(),
  where: jest.fn(),
  deleteDoc: jest.fn(),
  serverTimestamp: jest.fn()
}));

// Mock userService functions
jest.mock('./userService', () => ({
  getUserById: jest.fn(),
  updateUser: jest.fn()
}));

describe('friendService', () => {
  const mockUserId = 'test-user-id';
  const mockFriendId = 'friend-id';

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('sendFriendRequest', () => {
    test('successfully sends a friend request', async () => {
      // Mock getUserById to return a user without existing friendship
      const userService = require('./userService');
      userService.getUserById.mockResolvedValue({
        id: mockUserId,
        friends: []
      });

      // Mock Firestore functions
      const firestore = require('firebase/firestore');
      firestore.getDocs.mockResolvedValue({
        empty: true,
        docs: []
      });

      firestore.setDoc.mockResolvedValue();

      const result = await sendFriendRequest(mockUserId, mockFriendId);

      expect(result.success).toBe(true);
      expect(result.message).toBe('Friend request sent successfully');
      expect(firestore.setDoc).toHaveBeenCalled();
    });

    test('fails when users are already friends', async () => {
      // Mock getUserById to return a user with existing friendship
      const userService = require('./userService');
      userService.getUserById.mockResolvedValue({
        id: mockUserId,
        friends: [mockFriendId]
      });

      const result = await sendFriendRequest(mockUserId, mockFriendId);

      expect(result.success).toBe(false);
      expect(result.message).toBe('Users are already friends');
    });
  });

  describe('acceptFriendRequest', () => {
    test('successfully accepts a friend request', async () => {
      // Mock Firestore functions
      const firestore = require('firebase/firestore');
      firestore.updateDoc.mockResolvedValue();

      // Mock getUserById to return users
      const userService = require('./userService');
      userService.getUserById.mockImplementation((userId) => {
        if (userId === mockUserId) {
          return Promise.resolve({
            id: mockUserId,
            friends: []
          });
        } else {
          return Promise.resolve({
            id: mockFriendId,
            friends: []
          });
        }
      });

      // Mock updateUser to succeed
      userService.updateUser.mockResolvedValue({
        success: true,
        message: 'User updated successfully'
      });

      const result = await acceptFriendRequest(mockUserId, mockFriendId);

      expect(result.success).toBe(true);
      expect(result.message).toBe('Friend request accepted');
      expect(firestore.updateDoc).toHaveBeenCalled();
      expect(userService.updateUser).toHaveBeenCalledTimes(2);
    });
  });

  describe('rejectFriendRequest', () => {
    test('successfully rejects a friend request', async () => {
      // Mock Firestore functions
      const firestore = require('firebase/firestore');
      firestore.updateDoc.mockResolvedValue();

      const result = await rejectFriendRequest(mockUserId, mockFriendId);

      expect(result.success).toBe(true);
      expect(result.message).toBe('Friend request rejected');
      expect(firestore.updateDoc).toHaveBeenCalled();
    });
  });

  describe('getPendingFriendRequests', () => {
    test('successfully retrieves pending friend requests', async () => {
      // Mock Firestore functions
      const firestore = require('firebase/firestore');
      firestore.getDocs.mockResolvedValue({
        docs: [
          {
            id: 'request1',
            data: () => ({
              fromUserId: mockFriendId,
              toUserId: mockUserId,
              status: 'pending'
            })
          }
        ]
      });

      // Mock getUserById to return user data
      const userService = require('./userService');
      userService.getUserById.mockResolvedValue({
        id: mockFriendId,
        username: 'Test User',
        email: 'test@example.com'
      });

      const result = await getPendingFriendRequests(mockUserId);

      expect(result.success).toBe(true);
      expect(result.requests).toHaveLength(1);
      expect(result.requests[0].fromUser.username).toBe('Test User');
    });
  });

  describe('getFriends', () => {
    test('successfully retrieves friends list', async () => {
      // Mock getUserById to return user with friends
      const userService = require('./userService');
      userService.getUserById.mockImplementation((userId) => {
        if (userId === mockUserId) {
          return Promise.resolve({
            id: mockUserId,
            friends: [mockFriendId]
          });
        } else {
          return Promise.resolve({
            id: mockFriendId,
            username: 'Friend User',
            email: 'friend@example.com'
          });
        }
      });

      const result = await getFriends(mockUserId);

      expect(result.success).toBe(true);
      expect(result.friends).toHaveLength(1);
      expect(result.friends[0].username).toBe('Friend User');
    });
  });

  describe('getSentFriendRequests', () => {
    test('successfully retrieves sent friend requests', async () => {
      // Mock Firestore functions
      const firestore = require('firebase/firestore');
      firestore.getDocs.mockResolvedValue({
        docs: [
          {
            id: 'request1',
            data: () => ({
              fromUserId: mockUserId,
              toUserId: mockFriendId,
              status: 'pending'
            })
          }
        ]
      });

      // Mock getUserById to return user data
      const userService = require('./userService');
      userService.getUserById.mockResolvedValue({
        id: mockFriendId,
        username: 'Test User',
        email: 'test@example.com'
      });

      const result = await getSentFriendRequests(mockUserId);

      expect(result.success).toBe(true);
      expect(result.requests).toHaveLength(1);
      expect(result.requests[0].toUser.username).toBe('Test User');
    });
  });

  describe('cancelFriendRequest', () => {
    test('successfully cancels a sent friend request', async () => {
      // Mock Firestore functions
      const firestore = require('firebase/firestore');
      firestore.deleteDoc.mockResolvedValue();

      const result = await cancelFriendRequest(mockUserId, mockFriendId);

      expect(result.success).toBe(true);
      expect(result.message).toBe('Friend request cancelled');
      expect(firestore.deleteDoc).toHaveBeenCalled();
    });
  });
});