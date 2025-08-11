import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  query, 
  where,
  orderBy,
  limit,
  addDoc,
  deleteDoc,
  serverTimestamp
} from "firebase/firestore";
import { db } from "../firebase/config";

// Create a new game
export const createGame = async (gameData) => {
  try {
    const gameRef = await addDoc(collection(db, "games"), {
      ...gameData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      status: "active"
    });
    
    return { success: true, gameId: gameRef.id };
  } catch (error) {
    console.error("Error creating game:", error);
    return { success: false, error: error.message };
  }
};

// Get a game by ID
export const getGame = async (gameId) => {
  try {
    const gameDoc = await getDoc(doc(db, "games", gameId));
    
    if (gameDoc.exists()) {
      return { success: true, game: { id: gameDoc.id, ...gameDoc.data() } };
    } else {
      return { success: false, error: "Game not found" };
    }
  } catch (error) {
    console.error("Error fetching game:", error);
    return { success: false, error: error.message };
  }
};

// Get all games for a user
export const getUserGames = async (userId) => {
  try {
    // Get games where user is a player
    const gamesQuery = query(
      collection(db, "games"),
      where("players", "array-contains", userId),
      orderBy("createdAt", "desc")
    );
    
    const gamesSnapshot = await getDocs(gamesQuery);
    const games = gamesSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    
    return { success: true, games };
  } catch (error) {
    console.error("Error fetching user games:", error);
    return { success: false, error: error.message };
  }
};

// Join a game
export const joinGame = async (gameId, userId) => {
  try {
    const gameRef = doc(db, "games", gameId);
    const gameDoc = await getDoc(gameRef);
    
    if (gameDoc.exists()) {
      const gameData = gameDoc.data();
      const players = gameData.players || [];
      
      // Check if user is already in the game
      if (players.includes(userId)) {
        return { success: true, message: "User already in game" };
      }
      
      // Add user to players array
      players.push(userId);
      
      await updateDoc(gameRef, {
        players: players,
        updatedAt: serverTimestamp()
      });
      
      return { success: true, message: "Joined game successfully" };
    } else {
      return { success: false, error: "Game not found" };
    }
  } catch (error) {
    console.error("Error joining game:", error);
    return { success: false, error: error.message };
  }
};

// Leave a game
export const leaveGame = async (gameId, userId) => {
  try {
    const gameRef = doc(db, "games", gameId);
    const gameDoc = await getDoc(gameRef);
    
    if (gameDoc.exists()) {
      const gameData = gameDoc.data();
      const players = gameData.players || [];
      
      // Remove user from players array
      const updatedPlayers = players.filter(playerId => playerId !== userId);
      
      await updateDoc(gameRef, {
        players: updatedPlayers,
        updatedAt: serverTimestamp()
      });
      
      return { success: true, message: "Left game successfully" };
    } else {
      return { success: false, error: "Game not found" };
    }
  } catch (error) {
    console.error("Error leaving game:", error);
    return { success: false, error: error.message };
  }
};

// Update game status
export const updateGameStatus = async (gameId, status) => {
  try {
    const gameRef = doc(db, "games", gameId);
    await updateDoc(gameRef, {
      status: status,
      updatedAt: serverTimestamp()
    });
    
    return { success: true, message: "Game status updated" };
  } catch (error) {
    console.error("Error updating game status:", error);
    return { success: false, error: error.message };
  }
};