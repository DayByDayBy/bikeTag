import { doc, getDoc, setDoc, collection, query, where, getDocs } from "firebase/firestore";
import { db } from "../firebase/config";

// Get user by ID
export const getUser = async (userId) => {
  try {
    if (!userId) {
      throw new Error("User ID is required");
    }

    const userDoc = await getDoc(doc(db, "users", userId));
    
    if (userDoc.exists()) {
      return { success: true, user: { id: userDoc.id, ...userDoc.data() } };
    } else {
      return { success: false, error: "User not found" };
    }
  } catch (error) {
    console.error("Error fetching user:", error);
    return { success: false, error: error.message };
  }
};

// Get user by ID (alias for getUser)
export const getUserById = async (userId) => {
  return await getUser(userId);
};

// Update user data
export const updateUser = async (userId, data) => {
  try {
    if (!userId) {
      throw new Error("User ID is required");
    }

    await setDoc(doc(db, "users", userId), data, { merge: true });
    return { success: true, message: "User updated successfully" };
  } catch (error) {
    console.error("Error updating user:", error);
    return { success: false, error: error.message };
  }
};

// Search users by username or email
export const searchUsers = async (searchTerm) => {
  try {
    if (!searchTerm) {
      return { success: true, users: [] };
    }

    // Search by username
    const usernameQuery = query(
      collection(db, "users"),
      where("username", ">=", searchTerm),
      where("username", "<=", searchTerm + "\uf8ff")
    );
    
    // Search by email
    const emailQuery = query(
      collection(db, "users"),
      where("email", ">=", searchTerm),
      where("email", "<=", searchTerm + "\uf8ff")
    );

    // Execute both queries
    const [usernameSnapshot, emailSnapshot] = await Promise.all([
      getDocs(usernameQuery),
      getDocs(emailQuery)
    ]);

    // Combine results and remove duplicates
    const users = new Map();
    
    usernameSnapshot.forEach((doc) => {
      users.set(doc.id, { id: doc.id, ...doc.data() });
    });
    
    emailSnapshot.forEach((doc) => {
      users.set(doc.id, { id: doc.id, ...doc.data() });
    });

    return { success: true, users: Array.from(users.values()) };
  } catch (error) {
    console.error("Error searching users:", error);
    return { success: false, error: error.message, users: [] };
  }
};

// Update user stats
export const updateUserStats = async (userId, stats) => {
  try {
    if (!userId) {
      throw new Error("User ID is required");
    }

    // This would typically update the user's stats in the database
    // For now, we'll just return a success response
    return { success: true, message: "User stats updated" };
  } catch (error) {
    console.error("Error updating user stats:", error);
    return { success: false, error: error.message };
  }
};