import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { getUserGames } from '../services/gameService';

// Create the context
const GameContext = createContext();

// Custom hook to use the game context
export const useGame = () => {
  return useContext(GameContext);
};

// Game provider component
export const GameProvider = ({ children }) => {
  const [games, setGames] = useState([]);
  const [currentGame, setCurrentGame] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { currentUser } = useAuth();

  // Fetch user's games
  const fetchUserGames = async () => {
    if (!currentUser) {
      setGames([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError('');
      
      const result = await getUserGames(currentUser.uid);
      
      if (result.success) {
        setGames(result.games);
      } else {
        setError(result.error);
      }
    } catch (err) {
      console.error('Error fetching games:', err);
      setError('Failed to fetch games');
    } finally {
      setLoading(false);
    }
  };

  // Refresh games
  const refreshGames = async () => {
    await fetchUserGames();
  };

  // Set current game
  const selectGame = (game) => {
    setCurrentGame(game);
  };

  // Clear current game
  const clearCurrentGame = () => {
    setCurrentGame(null);
  };

  // Fetch games when user changes
  useEffect(() => {
    fetchUserGames();
  }, [currentUser]);

  const value = {
    games,
    currentGame,
    loading,
    error,
    fetchUserGames,
    refreshGames,
    selectGame,
    clearCurrentGame
  };

  return (
    <GameContext.Provider value={value}>
      {children}
    </GameContext.Provider>
  );
};