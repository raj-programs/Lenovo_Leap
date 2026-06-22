# Learning Path Generator

A production-ready AI-powered learning path generator that helps students create personalized learning journeys based on their skill level, course, and career goals.

## Tech Stack

- **Frontend**: React 18, Vite, TailwindCSS, React Router
- **Backend**: Node.js, Express, SQLite
- **AI Service**: Python, Flask, OpenAI API

## Features

- 🎯 **Personalized Learning Paths**: Generate custom learning paths based on student input
- 🤖 **AI-Powered Recommendations**: Use OpenAI GPT to create intelligent course recommendations
- 📊 **Progress Tracking**: Track learning progress with AI-powered insights
- 🎨 **Modern UI**: Beautiful, responsive interface built with TailwindCSS
- 🔐 **Authentication**: Secure user authentication with JWT tokens
- 📈 **Success Analytics**: AI-driven progress analysis and motivational feedback

## Project Structure

```
learning-path-generator/
├── frontend/              # React frontend
│   ├── src/
│   │   ├── components/   # Reusable components
│   │   ├── pages/        # Page components
│   │   ├── context/      # React context (Auth)
│   │   └── utils/        # Utility functions
│   ├── package.json
│   └── vite.config.js
├── backend/              # Node/Express backend
│   ├── routes/          # API routes
│   ├── database.js      # SQLite database setup
│   ├── server.js        # Express server
│   └── package.json
├── ai-service/          # Python AI service
│   ├── ai_service.py    # Flask API
│   ├── requirements.txt
│   └── .env
└── README.md
```

## Prerequisites

- Node.js (v18 or higher)
- Python (v3.8 or higher)
- OpenAI API Key

## Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd learning-path-generator
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Configure environment variables in `backend/.env`:
```env
PORT=5000
AI_SERVICE_URL=http://localhost:5001
JWT_SECRET=your_jwt_secret_change_this_in_production
NODE_ENV=development
```

### 3. AI Service Setup

```bash
cd ai-service
pip install -r requirements.txt
```

Configure environment variables in `ai-service/.env`:
```env
OPENAI_API_KEY=your_openai_api_key_here
PORT=5001
```

### 4. Frontend Setup

```bash
cd frontend
npm install
```

Configure environment variables in `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000
```

## Running the Application

### Start all services (in separate terminals):

**Terminal 1 - AI Service:**
```bash
cd ai-service
python ai_service.py
```

**Terminal 2 - Backend:**
```bash
cd backend
npm start
```

**Terminal 3 - Frontend:**
```bash
cd frontend
npm run dev
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- AI Service: http://localhost:5001

## API Endpoints

### Backend API

#### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user

#### Learning Paths
- `POST /api/learning-paths/generate` - Generate a new learning path
- `GET /api/learning-paths/user/:userId` - Get user's learning paths
- `GET /api/learning-paths/:id` - Get specific learning path
- `DELETE /api/learning-paths/:id` - Delete learning path

#### Progress
- `GET /api/progress/user/:userId` - Get user progress
- `POST /api/progress/update` - Update progress
- `POST /api/progress/analyze` - Get AI progress analysis

#### Users
- `GET /api/users/:id` - Get user profile
- `PUT /api/users/:id` - Update user profile

### AI Service

- `GET /health` - Health check
- `POST /generate-learning-path` - Generate learning path with AI
- `POST /track-progress` - Analyze progress with AI
- `POST /recommend-courses` - Get course recommendations

## Usage

1. **Sign Up**: Create an account on the auth page
2. **Generate Learning Path**: 
   - Navigate to "Generate Path"
   - Enter your current level (beginner/intermediate/advanced)
   - Specify the course/subject you're learning
   - Enter your career goal
   - Click "Generate Learning Path"
3. **View Dashboard**: 
   - See all your learning paths
   - Track progress with visual indicators
   - Get AI-powered insights and recommendations
4. **Track Progress**: 
   - Mark topics as completed
   - View progress percentage
   - Receive motivational feedback from AI

## Environment Variables

### Backend (.env)
- `PORT`: Backend server port (default: 5000)
- `AI_SERVICE_URL`: URL of the AI service
- `JWT_SECRET`: Secret key for JWT token generation
- `NODE_ENV`: Environment (development/production)

### AI Service (.env)
- `OPENAI_API_KEY`: Your OpenAI API key
- `PORT`: AI service port (default: 5001)

### Frontend (.env)
- `VITE_API_URL`: Backend API URL

## Database

The application uses SQLite for data persistence. The database file (`learning_paths.db`) is automatically created in the backend directory on first run.

## Security Notes

- Change the `JWT_SECRET` in production
- Use environment variables for sensitive data
- Implement rate limiting for API endpoints in production
- Add HTTPS in production
- Validate and sanitize all user inputs

## Production Deployment

### Frontend (Vercel/Netlify)
1. Build the frontend: `npm run build`
2. Deploy the `dist` folder to your hosting platform

### Backend (Heroku/Render)
1. Set environment variables in your hosting platform
2. Deploy the backend code
3. Ensure the AI service URL is accessible

### AI Service (Heroku/Render/PythonAnywhere)
1. Deploy the Flask application
2. Set the OPENAI_API_KEY environment variable
3. Ensure CORS is configured for your frontend domain

## Troubleshooting

### AI Service Not Responding
- Ensure the OpenAI API key is valid
- Check that the AI service is running on port 5001
- Verify the AI_SERVICE_URL in backend .env

### Database Errors
- Delete the `learning_paths.db` file to reset the database
- Ensure write permissions in the backend directory

### Frontend API Errors
- Check that the backend is running on port 5000
- Verify the VITE_API_URL in frontend .env
- Check browser console for CORS errors

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the ISC License.

## Support

For issues and questions, please open an issue on the repository.
