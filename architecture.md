# BikeTag Application Architecture

## High-Level Architecture Diagram

```mermaid
graph TD
    A[React Frontend] --> B[Firebase API]
    B --> C[Firebase Authentication]
    B --> D[Firebase Firestore Database]
    B --> E[Firebase Storage]
    
    F[Web Browser] --> A
    G[Mobile Device] --> A
    
    subgraph Frontend
        A
    end
    
    subgraph Backend
        B
        C
        D
        E
    end
    
    subgraph Users
        F
        G
    end
```

## Component Details

### Frontend (React + Material-UI)
- User Interface Components
- State Management
- Camera API Integration
- PWA Functionality

### Backend Services (Firebase)
- **Authentication**: Email/password user management
- **Database**: Firestore for storing game data, users, tags, votes
- **Storage**: Firebase Storage for photo uploads

## Data Flow

```mermaid
sequenceDiagram
    participant User
    participant ReactApp
    participant Firebase
    
    User->>ReactApp: Register/Login
    ReactApp->>Firebase: Authentication Request
    Firebase-->>ReactApp: Auth Token
    
    User->>ReactApp: Create Game
    ReactApp->>Firebase: Store Game Data
    Firebase-->>ReactApp: Confirmation
    
    User->>ReactApp: Upload Photo Tag
    ReactApp->>Firebase: Store Photo in Storage
    Firebase-->>ReactApp: Photo URL
    ReactApp->>Firebase: Store Tag Data with URL
    Firebase-->>ReactApp: Confirmation
    
    User->>ReactApp: Vote on Tag
    ReactApp->>Firebase: Store Vote Data
    Firebase-->>ReactApp: Confirmation
    
    User->>ReactApp: View Game State
    ReactApp->>Firebase: Query Game Data
    Firebase-->>ReactApp: Game Data
    ReactApp-->>User: Display Game State
```

## Database Schema

### Users Collection
```
users: {
  uid: string (Firebase Auth UID),
  username: string,
  email: string,
  created_at: timestamp,
  friends: array of user IDs,
  stats: {
    games_played: number,
    tags_found: number,
    success_rate: number
  }
}
```

### Games Collection
```
games: {
  id: string,
  name: string,
  players: array of user IDs,
  current_tag_id: string,
  status: string (active, completed, stalled),
  created_by: user ID,
  created_at: timestamp
}
```

### Tags Collection
```
tags: {
  id: string,
  game_id: string,
  posted_by: user ID,
  image_url: string,
  description: string,
  created_at: timestamp,
  status: string (active, verified, disputed),
  location: {
    latitude: number,
    longitude: number,
    accuracy: number (in meters),
    timestamp: timestamp
  }
}
```

### Votes Collection
```
votes: {
  id: string,
  tag_id: string,
  user_id: user ID,
  vote_type: boolean (true = match, false = not match),
  created_at: timestamp
}
```

### Submissions Collection
```
submissions: {
  id: string,
  tag_id: string,
  submitted_by: user ID,
  image_url: string,
  created_at: timestamp
}
```

### FriendRequests Collection
```
friendRequests: {
    fromUserId: string,
    toUserId: string,
    status: string ('pending', 'accepted', 'rejected'),
    createdAt: timestamp,
    updatedAt: timestamp
}
# BikeTag Application Architecture

## High-Level Architecture Diagram

```mermaid
graph TD
    A[React Frontend] --> B[Firebase API]
    B --> C[Firebase Authentication]
    B --> D[Firebase Firestore Database]
    B --> E[Firebase Storage]
    
    F[Web Browser] --> A
    G[Mobile Device] --> A
    
    subgraph Frontend
        A
    end
    
    subgraph Backend
        B
        C
        D
        E
    end
    
    subgraph Users
        F
        G
    end
```

## Component Details

### Frontend (React + Material-UI)
- User Interface Components
- State Management
- Camera API Integration
- PWA Functionality

### Backend Services (Firebase)
- **Authentication**: Email/password user management
- **Database**: Firestore for storing game data, users, tags, votes
- **Storage**: Firebase Storage for photo uploads

## Data Flow

```mermaid
sequenceDiagram
    participant User
    participant ReactApp
    participant Firebase
    
    User->>ReactApp: Register/Login
    ReactApp->>Firebase: Authentication Request
    Firebase-->>ReactApp: Auth Token
    
    User->>ReactApp: Create Game
    ReactApp->>Firebase: Store Game Data
    Firebase-->>ReactApp: Confirmation
    
    User->>ReactApp: Upload Photo Tag
    ReactApp->>Firebase: Store Photo in Storage
    Firebase-->>ReactApp: Photo URL
    ReactApp->>Firebase: Store Tag Data with URL
    Firebase-->>ReactApp: Confirmation
    
    User->>ReactApp: Vote on Tag
    ReactApp->>Firebase: Store Vote Data
    Firebase-->>ReactApp: Confirmation
    
    User->>ReactApp: View Game State
    ReactApp->>Firebase: Query Game Data
    Firebase-->>ReactApp: Game Data
    ReactApp-->>User: Display Game State
```

## Database Schema

### Users Collection
```
users: {
  uid: string (Firebase Auth UID),
  username: string,
  email: string,
  created_at: timestamp,
  stats: {
    games_played: number,
    tags_found: number,
    success_rate: number
  }
}
```

### Games Collection
```
games: {
  id: string,
  name: string,
  players: array of user IDs,
  current_tag_id: string,
  status: string (active, completed, stalled),
  created_by: user ID,
  created_at: timestamp
}
```

### Tags Collection
```
tags: {
  id: string,
  game_id: string,
  posted_by: user ID,
  image_url: string,
  description: string,
  created_at: timestamp,
  status: string (active, verified, disputed)
}
```

### Votes Collection
```
votes: {
  id: string,
  tag_id: string,
  user_id: user ID,
  vote_type: boolean (true = match, false = not match),
  created_at: timestamp
}
```

### Submissions Collection
```
submissions: {
  id: string,
  tag_id: string,
  submitted_by: user ID,
  image_url: string,
  created_at: timestamp
}