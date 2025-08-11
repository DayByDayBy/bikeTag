# BikeTag Application - Next Steps

## Overview
This document outlines the next steps for the BikeTag application, broken down into LLM-friendly chunks. These steps are based on the priority recommendations from the SUGGESTIONS.md document and the current state of the application.

## 1. Implement Friend Request System

### 1.1. Data Model Updates
- Add `friendRequests` collection to Firestore with fields:
  - `fromUserId`: ID of user sending request
  - `toUserId`: ID of user receiving request
  - `status`: pending, accepted, rejected
  - `createdAt`: timestamp
  - `updatedAt`: timestamp

### 1.2. Backend Services
- Create `friendService.js` with functions:
  - `sendFriendRequest(fromUserId, toUserId)`: Create new friend request
  - `acceptFriendRequest(requestId)`: Accept friend request and update both users' friend lists
  - `rejectFriendRequest(requestId)`: Reject friend request
  - `getPendingFriendRequests(userId)`: Get all pending requests for a user
  - `getFriends(userId)`: Get all friends for a user

### 1.3. Frontend Components
- Create `FriendRequests.jsx` component:
  - Display pending friend requests
  - Provide accept/reject buttons
- Update `Profile.jsx` component:
  - Add friend request functionality
  - Display friend list
- Update `FriendSearch.jsx` component:
  - Change from direct friend addition to friend request system

### 1.4. UI/UX Considerations
- Add notifications for new friend requests
- Add friend requests count to navbar
- Create dedicated friend management page

## 2. Add Comprehensive Testing

### 2.1. Unit Testing Setup
- Install testing libraries (Jest, React Testing Library)
- Configure test environment
- Set up continuous integration for running tests

### 2.2. Component Testing
- Create tests for all React components:
  - `Home.jsx`
  - `Login.jsx`/`Register.jsx`
  - `GameList.jsx`
  - `GameStateDashboard.jsx`
  - `TagSubmission.jsx`
  - `VotingSystem.jsx`
- Test user interactions and state changes

### 2.3. Service Testing
- Create tests for all service functions:
  - `authService.js`
  - `gameService.js`
  - `tagService.js`
  - `voteService.js`
- Mock Firebase services for testing

### 2.4. Integration Testing
- Test complete user flows:
  - User registration and login
  - Game creation and joining
  - Tag submission and voting
  - Friend management

## 3. Enhance Mobile Experience

### 3.1. Performance Optimization
- Implement image lazy loading
- Optimize bundle size
- Add service worker caching
- Implement code splitting for routes

### 3.2. Mobile-Specific Features
- Add PWA installation prompt
- Implement push notifications for game updates
- Add offline support for core functionality
- Improve camera integration for mobile devices

### 3.3. UI/UX Improvements
- Optimize touch targets for mobile
- Implement mobile-specific navigation (bottom navigation bar)
- Add pull-to-refresh functionality
- Improve form handling for mobile keyboards

## 4. Implement Tag Location Verification

### 4.1. Geolocation Integration
- Add geolocation data to tag submissions
- Implement map view for tag locations
- Add location accuracy indicators

### 4.2. Location Verification System
- Create algorithm to compare submitted locations
- Implement location-based voting hints
- Add distance tolerance settings

### 4.3. UI Components
- Add map component to tag display
- Show location accuracy to voters
- Implement location-based filtering

## 5. Add In-Game Notifications

### 5.1. Notification System
- Design notification data model
- Implement real-time notification updates
- Add notification preferences

### 5.2. Notification Types
- Game start/end notifications
- New tag posted notifications
- Voting results notifications
- Friend request notifications

### 5.3. UI Implementation
- Create notification center component
- Add notification badge to navbar
- Implement push notifications for web and mobile

## Implementation Approach

### Phase 1: Core Functionality (2-3 weeks)
1. Implement friend request system
2. Add basic unit tests for critical components
3. Enhance mobile performance

### Phase 2: Advanced Features (2-3 weeks)
1. Implement tag location verification
2. Add comprehensive testing
3. Implement in-game notifications

### Phase 3: Polish and Optimization (1-2 weeks)
1. Complete testing implementation
2. Optimize mobile experience
3. Add remaining UI/UX improvements

## Success Metrics

- Friend request system: 90% of users understand and use the feature
- Testing coverage: 80% code coverage
- Mobile performance: 90% of users rate mobile experience as good or excellent
- Location verification: 95% of tags have accurate location data
- Notifications: 70% of users enable notifications