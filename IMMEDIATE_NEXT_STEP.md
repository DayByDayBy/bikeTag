# BikeTag Application - Immediate Next Step

## Overview
Based on the priority recommendations in SUGGESTIONS.md, the immediate next step for the BikeTag application is to implement the friend request system. This is a fundamental social feature that would greatly improve the user experience.

## Implementation Plan

### 1. Data Model
Add a `friendRequests` collection to Firestore with the following fields:
- `fromUserId`: ID of user sending request
- `toUserId`: ID of user receiving request
- `status`: pending, accepted, rejected
- `createdAt`: timestamp
- `updatedAt`: timestamp

### 2. Backend Services
Create `friendService.js` with the following functions:
1. `sendFriendRequest(fromUserId, toUserId)`: Create new friend request
2. `acceptFriendRequest(requestId)`: Accept friend request and update both users' friend lists
3. `rejectFriendRequest(requestId)`: Reject friend request
4. `getPendingFriendRequests(userId)`: Get all pending requests for a user
5. `getFriends(userId)`: Get all friends for a user

### 3. Frontend Components
1. Create `FriendRequests.jsx` component:
   - Display pending friend requests
   - Provide accept/reject buttons
2. Update `Profile.jsx` component:
   - Add friend request functionality
   - Display friend list
3. Update `FriendSearch.jsx` component:
   - Change from direct friend addition to friend request system

### 4. UI/UX Considerations
1. Add notifications for new friend requests
2. Add friend requests count to navbar
3. Create dedicated friend management page

## Implementation Steps

### Step 1: Update Firebase Data Model
- Add `friendRequests` collection to Firestore
- Update user documents to include `friends` array

### Step 2: Create Backend Services
- Create `src/services/friendService.js`
- Implement all required functions
- Add error handling and validation

### Step 3: Create Frontend Components
- Create `src/components/user/FriendRequests.jsx`
- Update `src/pages/Profile.jsx`
- Update `src/components/user/FriendSearch.jsx`

### Step 4: Integrate with Existing Code
- Update routes in `App.js` if needed
- Add friend requests count to `Navbar.jsx`
- Implement real-time updates for friend requests

## Success Criteria
- Users can send friend requests to other users
- Users can accept or reject friend requests
- Friend lists are updated correctly
- UI provides clear feedback for all actions
- System handles error cases gracefully