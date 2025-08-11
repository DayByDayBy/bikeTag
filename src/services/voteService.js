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
  addDoc,
  serverTimestamp,
  deleteDoc
} from "firebase/firestore";
import { db } from "../firebase/config";

// Create a new vote
export const createVote = async (voteData) => {
  try {
    // Check if user has already voted on this tag
    const existingVote = await getUserVoteForTag(voteData.tagId, voteData.userId);
    
    if (existingVote.success && existingVote.vote) {
      // Update existing vote
      const voteRef = doc(db, "votes", existingVote.vote.id);
      await updateDoc(voteRef, {
        voteType: voteData.voteType,
        updatedAt: serverTimestamp()
      });
      
      return { success: true, voteId: existingVote.vote.id, message: "Vote updated" };
    } else {
      // Create new vote
      const voteRef = await addDoc(collection(db, "votes"), {
        ...voteData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      
      return { success: true, voteId: voteRef.id, message: "Vote created" };
    }
  } catch (error) {
    console.error("Error creating vote:", error);
    return { success: false, error: error.message };
  }
};

// Get a vote by ID
export const getVote = async (voteId) => {
  try {
    const voteDoc = await getDoc(doc(db, "votes", voteId));
    
    if (voteDoc.exists()) {
      return { success: true, vote: { id: voteDoc.id, ...voteDoc.data() } };
    } else {
      return { success: false, error: "Vote not found" };
    }
  } catch (error) {
    console.error("Error fetching vote:", error);
    return { success: false, error: error.message };
  }
};

// Get all votes for a tag
export const getTagVotes = async (tagId) => {
  try {
    const votesQuery = query(
      collection(db, "votes"),
      where("tagId", "==", tagId),
      orderBy("createdAt", "desc")
    );
    
    const votesSnapshot = await getDocs(votesQuery);
    const votes = votesSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    
    return { success: true, votes };
  } catch (error) {
    console.error("Error fetching tag votes:", error);
    return { success: false, error: error.message };
  }
};

// Get user's vote for a specific tag
export const getUserVoteForTag = async (tagId, userId) => {
  try {
    const votesQuery = query(
      collection(db, "votes"),
      where("tagId", "==", tagId),
      where("userId", "==", userId)
    );
    
    const votesSnapshot = await getDocs(votesQuery);
    
    if (!votesSnapshot.empty) {
      const voteDoc = votesSnapshot.docs[0];
      return { success: true, vote: { id: voteDoc.id, ...voteDoc.data() } };
    } else {
      return { success: true, vote: null };
    }
  } catch (error) {
    console.error("Error fetching user vote for tag:", error);
    return { success: false, error: error.message };
  }
};

// Calculate vote results for a tag
export const calculateVoteResults = async (tagId, originalPosterId) => {
  try {
    const result = await getTagVotes(tagId);
    
    if (!result.success) {
      return { success: false, error: result.error };
    }
    
    const votes = result.votes;
    
    if (votes.length === 0) {
      return { success: true, results: { yes: 0, no: 0, total: 0, percentage: 0 } };
    }
    
    let yesVotes = 0;
    let noVotes = 0;
    
    votes.forEach(vote => {
      // Original poster gets 3 votes
      const voteWeight = vote.userId === originalPosterId ? 3 : 1;
      
      if (vote.voteType) {
        yesVotes += voteWeight;
      } else {
        noVotes += voteWeight;
      }
    });
    
    const totalVotes = yesVotes + noVotes;
    const percentage = totalVotes > 0 ? Math.round((yesVotes / totalVotes) * 100) : 0;
    
    return { 
      success: true, 
      results: { 
        yes: yesVotes, 
        no: noVotes, 
        total: totalVotes, 
        percentage 
      } 
    };
  } catch (error) {
    console.error("Error calculating vote results:", error);
    return { success: false, error: error.message };
  }
};

// Delete a vote
export const deleteVote = async (voteId) => {
  try {
    await deleteDoc(doc(db, "votes", voteId));
    return { success: true, message: "Vote deleted" };
  } catch (error) {
    console.error("Error deleting vote:", error);
    return { success: false, error: error.message };
  }
};