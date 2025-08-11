# BikeTag

A digital version of the classic bike tag game where players cycle to locations, take photos, and challenge others to find those same spots.

## Features

- Simple tag system with one active tag per game
- Photo submission with in-browser camera capture
- Community verification through voting
- Weighted voting system (original poster gets 3 votes, others get 1)
- User management with email/password authentication
- Friend system to play with selected friends
- Multiple concurrent games support
- Leaderboards for tracking performance

## Tech Stack

- **Frontend**: React with Material-UI
- **Backend**: Firebase (Authentication, Firestore, Storage)
- **Deployment**: Firebase Hosting

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Firebase account

## Getting Started

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd biketag
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a Firebase project at https://console.firebase.google.com/

4. Copy the Firebase configuration and add it to `.env`:
   ```env
   REACT_APP_FIREBASE_API_KEY=your-api-key
   REACT_APP_FIREBASE_AUTH_DOMAIN=your-auth-domain
   REACT_APP_FIREBASE_PROJECT_ID=your-project-id
   REACT_APP_FIREBASE_STORAGE_BUCKET=your-storage-bucket
   REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your-messaging-sender-id
   REACT_APP_FIREBASE_APP_ID=your-app-id
   ```

5. Start the development server:
   ```bash
   npm start
   ```

## Project Structure

```
biketag/
├── public/                 # Static assets
├── src/
│   ├── components/         # Reusable UI components
│   ├── pages/              # Page components
│   ├── services/           # Business logic and API calls
│   ├── context/            # React context providers
│   ├── firebase/           # Firebase configuration
│   ├── App.js              # Main app component
│   └── index.js            # Entry point
├── .env                    # Environment variables
├── package.json            # Project dependencies
└── README.md               # This file
```

## Development

### Available Scripts

- `npm start` - Runs the app in development mode
- `npm test` - Launches the test runner
- `npm run build` - Builds the app for production
- `npm run eject` - Ejects from Create React App (irreversible)

### Firebase Setup

1. Enable Authentication with Email/Password
2. Create Firestore database
3. Set up Storage with appropriate rules
4. Configure Hosting if deploying

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a pull request

## License

This project is licensed under the MIT License.