import { 
  collection, 
  query, 
  where, 
  orderBy, 
  getDocs 
} from "firebase/firestore";
import { db } from "../firebase/config";

// Get game history (all tags for a game)
export const getGameHistory = async (gameId) => {
  try {
    // Create query for all tags in the game, ordered by creation date
    const historyQuery = query(
      collection(db, "tags"),
      where("gameId", "==", gameId),
      orderBy("createdAt", "desc")
    );
    
    const historySnapshot = await getDocs(historyQuery);
    const history = historySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    
    return { success: true, history };
  } catch (error) {
    console.error("Error fetching game history:", error);
    return { success: false, error: error.message };
  }
};