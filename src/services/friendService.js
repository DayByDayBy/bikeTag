import { db } from '../firebase/config';
import { 
  collection, 
  doc, 
  setDoc, 
  updateDoc, 
  getDocs, 
  query, 
  where, 
  deleteDoc,
  serverTimestamp
} from 'firebase/firestore';
import { getUserById, updateUser } from './userService';

// Send a friend request
export const sendFriendRequest = async (fromUserId, toUserId) => {
  try {
    // Check if users are already friends
    const fromUser = await getUserById(fromUserId);
    if (fromUser.friends && fromUser.friends.includes(toUserId)) {
      throw new Error('Users are already friends');
    }

    // Check if a friend request already exists between these users
    const existingRequestsQuery = query(
      collection(db, 'friendRequests'),
      where('fromUserId', 'in', [fromUserId, toUserId]),
      where('toUserId', 'in', [fromUserId, toUserId])
    );
    
    const existingRequestsSnapshot = await getDocs(existingRequestsQuery);
    
    if (!existingRequestsSnapshot.empty) {
      // Check if any existing request is pending
      const pendingRequest = existingRequestsSnapshot.docs.find(doc => 
        doc.data().status === 'pending'
      );
      
      if (pendingRequest) {
        throw new Error('A friend request already exists between these users');
      }
    }

    // Create new friend request
    const friendRequestId = `${fromUserId}_${toUserId}`;
    const friendRequestRef = doc(db, 'friendRequests', friendRequestId);
    
    await setDoc(friendRequestRef, {
      fromUserId,
      toUserId,
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });

    return { success: true, message: 'Friend request sent successfully' };
  } catch (error) {
    console.error('Error sending friend request:', error);
    return { success: false, message: error.message };
  }
};

// Accept a friend request
export const acceptFriendRequest = async (fromUserId, toUserId) => {
  try {
    // Update friend request status
    const friendRequestId = `${fromUserId}_${toUserId}`;
    const friendRequestRef = doc(db, 'friendRequests', friendRequestId);
    
    await updateDoc(friendRequestRef, {
      status: 'accepted',
      updatedAt: serverTimestamp()
    });

    // Add each user to the other's friends list
    const fromUser = await getUserById(fromUserId);
    const toUser = await getUserById(toUserId);
    
    // Update fromUser's friends list
    const fromUserFriends = fromUser.friends || [];
    if (!fromUserFriends.includes(toUserId)) {
      fromUserFriends.push(toUserId);
      await updateUser(fromUserId, { friends: fromUserFriends });
    }
    
    // Update toUser's friends list
    const toUserFriends = toUser.friends || [];
    if (!toUserFriends.includes(fromUserId)) {
      toUserFriends.push(fromUserId);
      await updateUser(toUserId, { friends: toUserFriends });
    }

    return { success: true, message: 'Friend request accepted' };
  } catch (error) {
    console.error('Error accepting friend request:', error);
    return { success: false, message: error.message };
  }
};

// Reject a friend request
export const rejectFriendRequest = async (fromUserId, toUserId) => {
  try {
    const friendRequestId = `${fromUserId}_${toUserId}`;
    const friendRequestRef = doc(db, 'friendRequests', friendRequestId);
    
    await updateDoc(friendRequestRef, {
      status: 'rejected',
      updatedAt: serverTimestamp()
    });

    return { success: true, message: 'Friend request rejected' };
  } catch (error) {
    console.error('Error rejecting friend request:', error);
    return { success: false, message: error.message };
  }
};

// Get pending friend requests for a user
export const getPendingFriendRequests = async (userId) => {
  try {
    const q = query(
      collection(db, 'friendRequests'),
      where('toUserId', '==', userId),
      where('status', '==', 'pending')
    );
    
    const querySnapshot = await getDocs(q);
    const requests = [];
    
    for (const doc of querySnapshot.docs) {
      const requestData = doc.data();
      const fromUser = await getUserById(requestData.fromUserId);
      requests.push({
        id: doc.id,
        ...requestData,
        fromUser: {
          id: fromUser.id,
          username: fromUser.username,
          email: fromUser.email
        }
      });
    }
    
    return { success: true, requests };
  } catch (error) {
    console.error('Error fetching pending friend requests:', error);
    return { success: false, message: error.message, requests: [] };
  }
};

// Get all friends for a user
export const getFriends = async (userId) => {
  try {
    const user = await getUserById(userId);
    const friendIds = user.friends || [];
    
    const friends = [];
    for (const friendId of friendIds) {
      const friend = await getUserById(friendId);
      friends.push({
        id: friend.id,
        username: friend.username,
        email: friend.email
      });
    }
    
    return { success: true, friends };
  } catch (error) {
    console.error('Error fetching friends:', error);
    return { success: false, message: error.message, friends: [] };
  }
};

// Get sent friend requests for a user
export const getSentFriendRequests = async (userId) => {
  try {
    const q = query(
      collection(db, 'friendRequests'),
      where('fromUserId', '==', userId),
      where('status', '==', 'pending')
    );
    
    const querySnapshot = await getDocs(q);
    const requests = [];
    
    for (const doc of querySnapshot.docs) {
      const requestData = doc.data();
      const toUser = await getUserById(requestData.toUserId);
      requests.push({
        id: doc.id,
        ...requestData,
        toUser: {
          id: toUser.id,
          username: toUser.username,
          email: toUser.email
        }
      });
    }
    
    return { success: true, requests };
  } catch (error) {
    console.error('Error fetching sent friend requests:', error);
    return { success: false, message: error.message, requests: [] };
  }
};

// Cancel a sent friend request
export const cancelFriendRequest = async (fromUserId, toUserId) => {
  try {
    const friendRequestId = `${fromUserId}_${toUserId}`;
    const friendRequestRef = doc(db, 'friendRequests', friendRequestId);
    
    await deleteDoc(friendRequestRef);

    return { success: true, message: 'Friend request cancelled' };
  } catch (error) {
    console.error('Error cancelling friend request:', error);
    return { success: false, message: error.message };
  }
};

export default {
  sendFriendRequest,
  acceptFriendRequest,
  rejectFriendRequest,
  getPendingFriendRequests,
  getFriends,
  getSentFriendRequests,
  cancelFriendRequest
};