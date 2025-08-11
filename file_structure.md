# BikeTag File Structure

## Project Root
```
bikeTag/
├── public/
│   ├── index.html
│   ├── manifest.json
│   └── icons/
├── src/
│   ├── components/
│   ├── pages/
│   ├── services/
│   ├── hooks/
│   ├── utils/
│   ├── context/
│   ├── assets/
│   ├── styles/
│   ├── App.js
│   └── index.js
├── firebase/
│   └── config.js
├── .gitignore
├── package.json
├── README.md
└── architecture.md
└── development_plan.md
```

## Detailed Structure

### Public Directory
```
public/
├── index.html          # Main HTML file
├── manifest.json       # PWA manifest
├── icons/              # App icons for PWA
│   ├── icon-192.png
│   └── icon-512.png
└── favicon.ico         # Favicon
```

### Source Directory
```
src/
├── components/         # Reusable UI components
│   ├── auth/
│   │   ├── LoginForm.js
│   │   └── RegisterForm.js
│   ├── game/
│   │   ├── GameCard.js
│   │   ├── TagCard.js
│   │   └── VoteButton.js
│   ├── navigation/
│   │   ├── Navbar.js
│   │   └── Sidebar.js
│   └── ui/
│       ├── Button.js
│       ├── Input.js
│       └── Modal.js
├── pages/              # Page components
│   ├── Home.js
│   ├── Login.js
│   ├── Register.js
│   ├── GameList.js
│   ├── GameDetail.js
│   ├── CreateGame.js
│   ├── Profile.js
│   └── Leaderboard.js
├── services/           # Business logic and API calls
│   ├── authService.js
│   ├── gameService.js
│   ├── tagService.js
│   ├── voteService.js
│   └── storageService.js
├── hooks/              # Custom React hooks
│   ├── useAuth.js
│   ├── useGame.js
│   └── useTags.js
├── utils/              # Utility functions
│   ├── helpers.js
│   └── constants.js
├── context/            # React context providers
│   ├── AuthContext.js
│   └── GameContext.js
├── assets/             # Static assets
│   ├── images/
│   └── logos/
├── styles/             # Global styles
│   ├── main.css
│   └── variables.css
├── App.js              # Main App component
└── index.js            # Entry point
```

### Firebase Configuration
```
firebase/
├── config.js           # Firebase configuration
├── auth.js             # Authentication functions
├── db.js               # Database functions
└── storage.js          # Storage functions
```

## Component Architecture

### Authentication Flow
```
Login Page
  └── LoginForm Component
      └── AuthService
          └── Firebase Auth

Register Page
  └── RegisterForm Component
      └── AuthService
          └── Firebase Auth
```

### Game Flow
```
Game List Page
  └── GameCard Component
      └── GameService
          └── Firebase Firestore

Game Detail Page
  ├── Tag Submission
  │   └── TagService
  │       └── Firebase Storage + Firestore
  └── Voting System
      └── VoteService
          └── Firebase Firestore
```

### Data Flow Pattern
```
React Component
  └── Custom Hook (useData)
      └── Service Layer (dataService.js)
          └── Firebase SDK
              └── Firebase Services
```

## Key Files

### src/App.js
Main application component with routing and context providers

### src/index.js
Entry point that renders the App component

### firebase/config.js
Firebase configuration and initialization

### src/context/AuthContext.js
Authentication state management

### src/context/GameContext.js
Game state management

### src/services/authService.js
Authentication related business logic

### src/services/gameService.js
Game related business logic

### src/services/tagService.js
Tag related business logic

### src/services/voteService.js
Voting related business logic

### src/services/storageService.js
Photo storage related business logic

### src/hooks/useAuth.js
Custom hook for authentication state

### src/hooks/useGame.js
Custom hook for game data

### src/hooks/useTags.js
Custom hook for tag data

### src/components/auth/LoginForm.js
Login form UI component

### src/components/auth/RegisterForm.js
Registration form UI component

### src/pages/GameDetail.js
Main game interface page

### src/pages/CreateGame.js
Game creation interface

### src/components/game/TagCard.js
Component for displaying tag information

### src/components/game/VoteButton.js
Component for voting on tags