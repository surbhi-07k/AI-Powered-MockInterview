# AI Powered Mock Interview Platform

An AI-powered mock interview platform that helps candidates prepare for technical interviews through personalized questions, real-time voice interaction, resume analysis, and AI-based answer evaluation.

The platform analyzes a candidate's resume, identifies technical skills, recommends interview topics, and conducts an adaptive mock interview based on the selected topic and performance.

## Features

### 1. User Authentication
- User registration and login.
- JWT-based authentication.
- Protected application routes.

### 2. AI Resume Analysis
- Upload resumes in PDF format.
- Extract technical skills from uploaded resumes.
- Analyze candidate profiles.
- Generate personalized interview topic recommendations.
- Support for PDF files up to 10 MB.

### 3. Personalized Interview Setup
- Select interview topics based on resume analysis.
- Configure interview difficulty.
- Start an interview after completing resume analysis and required camera/microphone checks.

### 4. AI-Powered Adaptive Interview
- Generate technical interview questions using Groq AI.
- Customize questions according to the selected topic and candidate profile.
- Avoid repeating previously asked questions.
- Adjust interview difficulty based on candidate performance.
- Support skipping questions and ending interviews.

### 5. AI Answer Evaluation
- Evaluate candidate answers using AI.
- Generate scores on a 0–10 scale.
- Provide feedback on candidate responses.
- Track interview progress and performance.

### 6. Voice-Based Interview
- AI greeting and interview introduction.
- AI reads interview questions aloud.
- Speech-to-text answer recognition.
- Candidates can speak their answers instead of typing.
- Recognized speech is placed in the answer field for review and editing.

### 7. Video Interview
- Webcam and microphone integration.
- Live camera preview.
- Video interview interface with an animated AI interviewer.
- Browser-based interview recording.
- Recording can be downloaded locally by the candidate.

**Privacy note:** Interview video recording is handled in the browser and is not uploaded to MongoDB or the backend server.

### 8. Interview Progress and Results
- Track question progress.
- Display difficulty changes.
- Submit answers and receive feedback.
- Skip questions.
- End interviews.
- View interview completion and evaluation information.

## Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend user interface |
| Vite | Frontend development and build tool |
| JavaScript (ES6+) | Application development |
| HTML5 | Application structure |
| CSS3 | Styling and animations |
| Node.js | Backend runtime |
| Express.js | Backend REST API |
| MongoDB Atlas | Cloud database |
| Mongoose | MongoDB object modeling |
| Groq AI | AI-powered question generation and answer evaluation |
| JWT | Authentication |
| Axios | Frontend API communication |
| React Router | Frontend navigation |
| React Dropzone | Resume PDF upload |
| React Toastify | Notifications |
| Web Speech API | Speech recognition and speech synthesis |
| MediaDevices API | Webcam and microphone access |

## Project Structure

```text
AI-powered-Mock-Interview/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   └── ...
│   ├── .env
│   ├── .gitignore
│   ├── package.json
│   └── package-lock.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── utils/
│   │   └── ...
│   ├── .env
│   ├── .gitignore
│   ├── package.json
│   └── package-lock.json
│
├── .gitignore
└── README.md
```

*Note: The structure above is a representative overview. Keep your actual folder and file names when documenting the final repository.*

## Prerequisites

Install the following before running the project:

- Node.js (LTS version recommended)
- npm
- MongoDB Atlas account
- Groq API key
- Git
- A modern browser such as Google Chrome or Microsoft Edge

## Installation and Setup

### Step 1: Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### Step 2: Open the project

```bash
cd AI-powered-Mock-Interview
```

### Step 3: Install backend dependencies

```bash
cd backend
npm install
```

### Step 4: Configure backend environment variables

Create a `.env` file inside the `backend` directory.

```env
PORT=5000
CLIENT_URL=http://localhost:5173
MONGO_URI=YOUR_MONGODB_CONNECTION_STRING
JWT_SECRET=YOUR_SECRET_KEY
GROQ_API_KEY=YOUR_GROQ_API_KEY
```

Use the MongoDB environment variable name expected by your backend configuration (`MONGO_URI` or `MONGODB_URI`).

Do not upload your actual `.env` file to GitHub.

### Step 5: Start the backend

```bash
npm run dev
```

The backend should start on:

```text
http://localhost:5000
```

### Step 6: Install frontend dependencies

Open another terminal:

```bash
cd frontend
npm install
```

### Step 7: Configure frontend API URL

Configure the frontend API base URL using the environment variable name supported by your existing API configuration.

For example, if your frontend uses `VITE_API_URL`, configure:

```env
VITE_API_URL=http://localhost:5000
```

Do not change the variable name unless your frontend API code is configured to use it.

### Step 8: Start the frontend

```bash
npm run dev
```

Open:

```text
http://localhost:5173
```

## Environment Variables

### Backend

| Variable | Description |
|---|---|
| `PORT` | Backend server port |
| `CLIENT_URL` | Allowed frontend origin for CORS |
| `MONGO_URI` / `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used for JWT authentication |
| `GROQ_API_KEY` | API key for Groq AI |

### Frontend

| Variable | Description |
|---|---|
| `VITE_API_URL` | Example name for the deployed backend API URL; use the actual variable name in your API configuration |

**Security:** Never expose MongoDB credentials, JWT secrets, or Groq API keys in frontend environment variables.

## Application Workflow

1. Register or log in to the platform.
2. Upload a PDF resume.
3. Let the AI analyze the resume and extract skills.
4. Review the recommended interview topics.
5. Select an interview topic and difficulty.
6. Complete camera and microphone verification.
7. Start the mock interview.
8. Listen to the AI introduction and questions.
9. Answer by typing or using voice recognition.
10. Submit answers for AI evaluation.
11. Receive scores and feedback.
12. Continue through the adaptive interview.
13. Complete the interview and review the results.

## Deployment

The application can be deployed using:

- **GitHub:** Source code management.
- **Render:** Node.js backend hosting.
- **MongoDB Atlas:** Cloud database.
- **Vercel:** React/Vite frontend hosting.

The frontend must use the public Render backend URL in its production API configuration.

The backend must allow requests from the deployed Vercel frontend through its CORS configuration.

Never commit production secrets to GitHub.

## Future Enhancements

- Detailed interview performance analytics.
- More programming languages and interview categories.
- Additional AI feedback and improvement suggestions.
- Interview history and progress tracking.
- More advanced resume-based question generation.

## Author

Developed as an AI-powered mock interview preparation project.

## License

This project is available for educational and learning purposes. Add a license file if you intend to distribute it under a specific open-source license.
