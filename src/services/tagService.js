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
  serverTimestamp
} from "firebase/firestore";
import { ref, uploadString, getDownloadURL } from "firebase/storage";
import { db, storage } from "../firebase/config";

// Create a new tag
export const createTag = async (tagData) => {
  try {
    const tagRef = await addDoc(collection(db, "tags"), {
      ...tagData,
      createdAt: serverTimestamp(),
      status: "active"
    });
    
    return { success: true, tagId: tagRef.id };
  } catch (error) {
    console.error("Error creating tag:", error);
    return { success: false, error: error.message };
  }
};

// Get a tag by ID
export const getTag = async (tagId) => {
  try {
    const tagDoc = await getDoc(doc(db, "tags", tagId));
    
    if (tagDoc.exists()) {
      return { success: true, tag: { id: tagDoc.id, ...tagDoc.data() } };
    } else {
      return { success: false, error: "Tag not found" };
    }
  } catch (error) {
    console.error("Error fetching tag:", error);
    return { success: false, error: error.message };
  }
};

// Get all tags for a game
export const getGameTags = async (gameId) => {
  try {
    const tagsQuery = query(
      collection(db, "tags"),
      where("gameId", "==", gameId),
      orderBy("createdAt", "desc")
    );
    
    const tagsSnapshot = await getDocs(tagsQuery);
    const tags = tagsSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    
    return { success: true, tags };
  } catch (error) {
    console.error("Error fetching game tags:", error);
    return { success: false, error: error.message };
  }
};

// Upload tag image to Firebase Storage
export const uploadTagImage = async (imageData, tagId) => {
  try {
    // Create a reference to the image file
    const imageRef = ref(storage, `tags/${tagId}/image.jpg`);
    
    // Upload the image
    await uploadString(imageRef, imageData, 'data_url');
    
    // Get the download URL
    const downloadURL = await getDownloadURL(imageRef);
    
    return { success: true, imageUrl: downloadURL };
  } catch (error) {
    console.error("Error uploading tag image:", error);
    return { success: false, error: error.message };
  }
};

// Update tag status
export const updateTagStatus = async (tagId, status) => {
  try {
    const tagRef = doc(db, "tags", tagId);
    await updateDoc(tagRef, {
      status: status,
      updatedAt: serverTimestamp()
    });
    
    return { success: true, message: "Tag status updated" };
  } catch (error) {
    console.error("Error updating tag status:", error);
    return { success: false, error: error.message };
  }
};

// Get active tag for a game
export const getActiveTag = async (gameId) => {
  try {
    const tagsQuery = query(
      collection(db, "tags"),
      where("gameId", "==", gameId),
      where("status", "==", "active"),
      orderBy("createdAt", "desc"),
      limit(1)
    );
    
    const tagsSnapshot = await getDocs(tagsQuery);
    
    if (!tagsSnapshot.empty) {
      const tagDoc = tagsSnapshot.docs[0];
      return { success: true, tag: { id: tagDoc.id, ...tagDoc.data() } };
    } else {
      return { success: false, error: "No active tag found" };
    }
  } catch (error) {
    console.error("Error fetching active tag:", error);
    return { success: false, error: error.message };
  }
};