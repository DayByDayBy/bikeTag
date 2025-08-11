import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  query, 
  where,
  orderBy,
  serverTimestamp
} from "firebase/firestore";
import { db } from "../firebase/config";
import { updateUserStats } from "./userService";

// Calculate user's score based on games played and tags found
export const calculateUserScore = async (userId) => {
  try {
    // Get all games where user is a player
    const gamesQuery = query(
      collection(db, "games"),
      where("players", "array-contains", userId)
    );
    
    const gamesSnapshot = await getDocs(gamesQuery);
    const games = gamesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    
    // Get all tags where user is the poster
    const tagsQuery = query(
      collection(db, "tags"),
      where("postedBy", "==", userId)
    );
    
    const tagsSnapshot = await getDocs(tagsQuery);
    const tags = tagsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    
    // Calculate score
    let score = 0;
    let tagsFound = 0;
    let gamesPlayed = games.length;
    
    // For each tag posted by user, check if it was verified
    for (const tag of tags) {
      if (tag.status === "verified") {
        score += 1;
        tagsFound += 1;
      }
    }
    
    // Calculate success rate
    const successRate = gamesPlayed > 0 ? Math.round((tagsFound / gamesPlayed) * 100) : 0;
    
    // Update user stats
    const stats = {
      gamesPlayed: gamesPlayed,
      tagsFound: tagsFound,
      successRate: successRate
    };
    
    await updateUserStats(userId, stats);
    
    return { 
      success: true, 
      score, 
      stats 
    };
  } catch (error) {
    console.error("Error calculating user score:", error);
    return { success: false, error: error.message };
  }
};

// Get leaderboard for a group of users
export const getLeaderboard = async (userIds) => {
  try {
    // Get user data for all users in the group
    const userPromises = userIds.map(userId => getDoc(doc(db, "users", userId)));
    const userDocs = await Promise.all(userPromises);
    
    // Build leaderboard data
    const leaderboard = userDocs
      .filter(doc => doc.exists())
      .map(doc => {
        const userData = doc.data();
        return {
          id: doc.id,
          username: userData.username,
          email: userData.email,
          score: userData.stats?.tagsFound || 0,
          tagsFound: userData.stats?.tagsFound || 0,
          successRate: userData.stats?.successRate || 0
        };
      })
      .sort((a, b) => b.score - a.score);
    
    return { success: true, leaderboard };
  } catch (error) {
    console.error("Error fetching leaderboard:", error);
    return { success: false, error: error.message };
  }
};

// Update game score
export const updateGameScore = async (gameId, scoreData) => {
  try {
    const gameRef = doc(db, "games", gameId);
    await updateDoc(gameRef, {
      score: scoreData,
      updatedAt: serverTimestamp()
    });
    
    return { success: true, message: "Game score updated" };
  } catch (error) {
    console.error("Error updating game score:", error);
    return { success: false, error: error.message };
  }
};

// Get user's ranking in a group
export const getUserRanking = async (userId, userIds) => {
  try {
    const result = await getLeaderboard(userIds);
    
    if (!result.success) {
      throw new Error(result.error);
    }
    
    const userIndex = result.leaderboard.findIndex(user => user.id === userId);
    
    if (userIndex === -1) {
      return { success: true, rank: null };
    }
    
    return { success: true, rank: userIndex + 1 };
  } catch (error) {
    console.error("Error calculating user ranking:", error);
    return { success: false, error: error.message };
  }
};