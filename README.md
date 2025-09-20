# Sports Scheduler

A comprehensive sports scheduling application that allows administrators to manage sports and players to create, join, and manage sports sessions.

## Features

### For Administrators
- **Sport Management**: Create, edit, and manage available sports
- **User Management**: View user statistics and participation data
- **Reports & Analytics**: Comprehensive reporting system with session analytics
- **Session Oversight**: View and manage all sessions across the platform

### For Players
- **Session Creation**: Create sports sessions with date, time, location, and participant limits
- **Session Discovery**: Browse and search for sessions by sport, date, skill level
- **Session Participation**: Join and leave sessions
- **Session Management**: Edit and cancel sessions you've created
- **Profile Management**: Manage personal information and skill level

### General Features
- **User Authentication**: Secure sign-up and sign-in with email/password
- **Role-based Access**: Different permissions for administrators and players
- **Responsive Design**: Modern, mobile-friendly interface
- **Real-time Updates**: Live participant tracking and session status updates
- **Search & Filtering**: Advanced filtering by sport, date, status, and skill level

## Technology Stack

### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose ODM
- **JWT** for authentication
- **bcryptjs** for password hashing
- **Express Validator** for input validation

### Frontend
- **React** with functional components and hooks
- **React Router** for navigation
- **Axios** for API calls
- **React Hot Toast** for notifications
- **Lucide React** for icons
- **date-fns** for date manipulation

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn

### Backend Setup

1. **Navigate to the server directory**:
   ```bash
   cd server
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Create environment file**:
   Create a `.env` file in the server directory with the following variables:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/sports-scheduler
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   NODE_ENV=development
   ```

4. **Start the server**:
   ```bash
   npm run dev
   ```
   The server will start on `http://localhost:5000`

### Frontend Setup

1. **Navigate to the client directory**:
   ```bash
   cd client
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npm start
   ```
   The client will start on `http://localhost:3000`

### Quick Start (Both Backend and Frontend)

From the root directory, you can install all dependencies and start both servers:

```bash
# Install all dependencies
npm run install-all

# Start both backend and frontend
npm run dev
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Sports
- `GET /api/sports` - Get all sports
- `GET /api/sports/:id` - Get single sport
- `POST /api/sports` - Create sport (Admin only)
- `PUT /api/sports/:id` - Update sport (Admin only)
- `DELETE /api/sports/:id` - Delete sport (Admin only)

### Sessions
- `GET /api/sessions` - Get all sessions with filters
- `GET /api/sessions/:id` - Get single session
- `POST /api/sessions` - Create session
- `PUT /api/sessions/:id` - Update session (Creator/Admin)
- `POST /api/sessions/:id/join` - Join session
- `POST /api/sessions/:id/leave` - Leave session
- `DELETE /api/sessions/:id` - Cancel session (Creator/Admin)

### Reports (Admin only)
- `GET /api/reports/sessions` - Get session reports
- `GET /api/reports/users` - Get user reports
- `GET /api/reports/sports` - Get sports reports

## Database Schema

### User Model
- `name`: String (required)
- `email`: String (required, unique)
- `password`: String (required, hashed)
- `role`: String (enum: 'admin', 'player')
- `phone`: String (optional)
- `dateOfBirth`: Date (optional)
- `skillLevel`: String (enum: 'beginner', 'intermediate', 'advanced')

### Sport Model
- `name`: String (required, unique)
- `description`: String (required)
- `category`: String (enum: 'indoor', 'outdoor', 'water', 'winter', 'combat', 'other')
- `equipment`: Array of Strings
- `minPlayers`: Number (required)
- `maxPlayers`: Number (required)
- `duration`: Number (required, in minutes)
- `isActive`: Boolean (default: true)
- `createdBy`: ObjectId (ref: User)

### Session Model
- `sport`: ObjectId (ref: Sport)
- `title`: String (required)
- `description`: String (optional)
- `date`: Date (required)
- `startTime`: String (required)
- `endTime`: String (required)
- `location`: String (required)
- `maxParticipants`: Number (required)
- `currentParticipants`: Number (default: 0)
- `participants`: Array of Objects with user and joinedAt
- `createdBy`: ObjectId (ref: User)
- `status`: String (enum: 'upcoming', 'ongoing', 'completed', 'cancelled')
- `skillLevel`: String (enum: 'beginner', 'intermediate', 'advanced', 'all')
- `cost`: Number (default: 0)
- `notes`: String (optional)

## Usage Guide

### For Administrators

1. **Register as Admin**: During registration, select "Administrator" as your role
2. **Manage Sports**: Navigate to "Manage Sports" to add, edit, or remove sports
3. **View Reports**: Access the "Reports" section to view comprehensive analytics
4. **Oversee Sessions**: Monitor all sessions and user activity

### For Players

1. **Register as Player**: Create an account with "Player" role
2. **Browse Sports**: View available sports and their details
3. **Create Sessions**: Organize sports sessions for others to join
4. **Join Sessions**: Find and participate in sessions that interest you
5. **Manage Profile**: Update your personal information and skill level

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

If you encounter any issues or have questions, please open an issue on GitHub or contact the development team.

## Future Enhancements

- Real-time notifications
- Payment integration for paid sessions
- Mobile app development
- Advanced analytics and insights
- Social features and user connections
- Integration with external calendar systems
- Weather integration for outdoor sports
- Equipment rental system
