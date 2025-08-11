import { 
  createGame, 
  joinGame, 
  getGame, 
  getUserGames, 
  updateGameStatus,
  getActiveGames
} from './gameService';

// Mock Firebase functions
jest.mock('../firebase/config', () => ({
  db: {}
}));

jest.mock('firebase/firestore', () => ({
  collection: jest.fn(),
  doc: jest.fn(),
  setDoc: jest.fn(),
  updateDoc: jest.fn(),
  getDoc: jest.fn(),
  getDocs: jest.fn(),
  query: jest.fn(),
  where: jest.fn(),
  orderBy: jest.fn(),
  serverTimestamp: jest.fn()
}));

// Mock userService functions
jest.mock('./userService', () => ({
  getUserById: jest.fn()
}));

describe('gameService', () => {
  const mockUserId = 'test-user-id';
  const mockGameId = 'test-game-id';

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('createGame', () => {
    test('successfully creates a new game', async () => {
      const gameData = {
        name: 'Test Game',
        createdBy: mockUserId
      };

      // Mock Firestore functions
      const firestore = require('firebase/firestore');
      firestore.doc.mockReturnValue({ id: mockGameId });
      firestore.setDoc.mockResolvedValue();

      const result = await createGame(gameData);

      expect(result.success).toBe(true);
      expect(result.gameId).toBe(mockGameId);
      expect(firestore.setDoc).toHaveBeenCalled();
    });

    test('fails when game creation encounters an error', async () => {
      const gameData = {
        name: 'Test Game',
        createdBy: mockUserId
      };

      // Mock Firestore functions to throw an error
      const firestore = require('firebase/firestore');
      firestore.setDoc.mockRejectedValue(new Error('Failed to create game'));

      const result = await createGame(gameData);

      expect(result.success).toBe(false);
      expect(result.error).toBe('Failed to create game');
    });
  });

  describe('joinGame', () => {
    test('successfully adds user to game', async () => {
      // Mock Firestore functions
      const firestore = require('firebase/firestore');
      firestore.updateDoc.mockResolvedValue();

      const result = await joinGame(mockGameId, mockUserId);

      expect(result.success).toBe(true);
      expect(result.message).toBe('Joined game successfully');
      expect(firestore.updateDoc).toHaveBeenCalled();
    });

    test('fails when joining game encounters an error', async () => {
      // Mock Firestore functions to throw an error
      const firestore = require('firebase/firestore');
      firestore.updateDoc.mockRejectedValue(new Error('Failed to join game'));

      const result = await joinGame(mockGameId, mockUserId);

      expect(result.success).toBe(false);
      expect(result.error).toBe('Failed to join game');
    });
  });

  describe('getGame', () => {
    test('successfully retrieves game data', async () => {
      const mockGame = {
        id: mockGameId,
        name: 'Test Game',
        players: [mockUserId],
        status: 'active'
      };

      // Mock Firestore functions
      const firestore = require('firebase/firestore');
      firestore.getDoc.mockResolvedValue({
        exists: () => true,
        data: () => mockGame
      });

      const result = await getGame(mockGameId);

      expect(result.success).toBe(true);
      expect(result.game).toEqual(mockGame);
      expect(firestore.getDoc).toHaveBeenCalled();
    });

    test('returns error when game does not exist', async () => {
      // Mock Firestore functions
      const firestore = require('firebase/firestore');
      firestore.getDoc.mockResolvedValue({
        exists: () => false
      });

      const result = await getGame(mockGameId);

      expect(result.success).toBe(false);
      expect(result.error).toBe('Game not found');
    });
  });

  describe('getUserGames', () => {
    test('successfully retrieves user games', async () => {
      const mockGames = [
        {
          id: 'game1',
          name: 'Game 1',
          players: [mockUserId],
          status: 'active'
        },
        {
          id: 'game2',
          name: 'Game 2',
          players: [mockUserId],
          status: 'completed'
        }
      ];

      // Mock Firestore functions
      const firestore = require('firebase/firestore');
      firestore.getDocs.mockResolvedValue({
        docs: mockGames.map(game => ({
          id: game.id,
          data: () => game
        }))
      });

      const result = await getUserGames(mockUserId);

      expect(result.success).toBe(true);
      expect(result.games).toHaveLength(2);
      expect(result.games[0].name).toBe('Game 1');
      expect(firestore.getDocs).toHaveBeenCalled();
    });

    test('handles error when retrieving user games', async () => {
      // Mock Firestore functions to throw an error
      const firestore = require('firebase/firestore');
      firestore.getDocs.mockRejectedValue(new Error('Failed to fetch games'));

      const result = await getUserGames(mockUserId);

      expect(result.success).toBe(false);
      expect(result.error).toBe('Failed to fetch games');
    });
  });

  describe('updateGameStatus', () => {
    test('successfully updates game status', async () => {
      // Mock Firestore functions
      const firestore = require('firebase/firestore');
      firestore.updateDoc.mockResolvedValue();

      const result = await updateGameStatus(mockGameId, 'completed');

      expect(result.success).toBe(true);
      expect(result.message).toBe('Game status updated');
      expect(firestore.updateDoc).toHaveBeenCalled();
    });

    test('fails when updating game status encounters an error', async () => {
      // Mock Firestore functions to throw an error
      const firestore = require('firebase/firestore');
      firestore.updateDoc.mockRejectedValue(new Error('Failed to update game status'));

      const result = await updateGameStatus(mockGameId, 'completed');

      expect(result.success).toBe(false);
      expect(result.error).toBe('Failed to update game status');
    });
  });

  describe('getActiveGames', () => {
    test('successfully retrieves active games', async () => {
      const mockGames = [
        {
          id: 'game1',
          name: 'Game 1',
          status: 'active'
        },
        {
          id: 'game2',
          name: 'Game 2',
          status: 'active'
        }
      ];

      // Mock Firestore functions
      const firestore = require('firebase/firestore');
      firestore.getDocs.mockResolvedValue({
        docs: mockGames.map(game => ({
          id: game.id,
          data: () => game
        }))
      });

      const result = await getActiveGames();

      expect(result.success).toBe(true);
      expect(result.games).toHaveLength(2);
      expect(result.games[0].name).toBe('Game 1');
      expect(firestore.getDocs).toHaveBeenCalled();
    });

    test('handles error when retrieving active games', async () => {
      // Mock Firestore functions to throw an error
      const firestore = require('firebase/firestore');
      firestore.getDocs.mockRejectedValue(new Error('Failed to fetch active games'));

      const result = await getActiveGames();

      expect(result.success).toBe(false);
      expect(result.error).toBe('Failed to fetch active games');
    });
  });
});