# AI Powered Mock Interview Platform

An AI-powered full-stack platform that helps candidates prepare for technical interviews, evaluate their skills, identify improvement areas, and improve their placement readiness through personalized AI recommendations.

The project consists of two major tasks:

- **Task 1 – AI-Powered Mock Interview System**
- **Task 2 – AI Placement Readiness Engine**

---

# Task 1: AI-Powered Mock Interview System

## Overview

The AI-Powered Mock Interview System helps candidates prepare for technical interviews through personalized questions, real-time voice interaction, resume analysis, and AI-based answer evaluation.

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

---

# Task 2: AI Placement Readiness Engine

## Overview

The AI Placement Readiness Engine evaluates a candidate's overall preparation for internships and job opportunities by combining resume analysis, interview performance, and technical skill assessment.

It calculates an overall placement readiness score, identifies weak technical areas, communication gaps, and missing industry skills, and generates a personalized learning roadmap.

The system also supports different recommendations for freshers, internship seekers, and experienced candidates. Historical tracking helps recommendations evolve as candidates complete interviews and improve their performance.

## Features

### 1. Resume-Based Readiness Analysis
- Analyze candidate resume information.
- Evaluate technical skills available in the resume.
- Identify relevant strengths.
- Detect missing industry-relevant skills.
- Use resume analysis as one component of the overall readiness score.

### 2. Interview Performance Analysis
- Analyze previous interview performance.
- Use interview scores and answer-related feedback.
- Identify weak interview topics.
- Detect communication gaps.
- Identify areas that need more interview practice.

### 3. Technical Skill Assessment
- Evaluate technical skill assessment results.
- Identify weak technical skills.
- Highlight skills that need improvement.
- Compare candidate skills with industry-relevant skill profiles.

### 4. Overall Placement Readiness Score

The system combines three assessment components using configurable scoring weights.

**Default scoring configuration:**

| Assessment Component | Weight |
|---|---:|
| Resume Score | 20% |
| Interview Score | 40% |
| Technical Skill Score | 40% |
| **Total** | **100%** |

**Scoring formula:**

```text
Overall Readiness Score =
    (Resume Score × 0.20)
  + (Interview Score × 0.40)
  + (Technical Skill Score × 0.40)
```

The implementation normalizes the weighted score when only some components are available for calculation. However, the final classification remains `Assessment Incomplete` until all three required assessment components are available.

### 5. Candidate Classification

Candidates are classified based on configurable scoring thresholds.

**Default classification rules:**

| Readiness Score | Classification |
|---|---|
| 75–100 | Placement Ready |
| 60–74.99 | High Potential Candidate |
| Below 60 | Needs Improvement |
| Required assessment data unavailable | Assessment Incomplete |

The classification thresholds can be changed through backend environment variables.

### 6. Weak Areas and Missing Skill Identification
- Identify weak technical areas based on skill assessment scores.
- Detect missing industry-relevant technologies.
- Identify communication gaps from interview feedback.
- Highlight topics where interview performance needs improvement.
- Provide a clear view of candidate strengths and weaknesses.

### 7. Candidate-Specific Recommendations

The engine generates different recommendations according to the candidate's category.

| Candidate Type | Recommendation Focus |
|---|---|
| Fresher | Programming fundamentals, OOP, DSA, Git, SQL, practical projects, and basic interview preparation. |
| Internship Seeker | JavaScript, React, Node.js, Express.js, MongoDB, REST APIs, authentication, deployment, and coding interviews. |
| Experienced Candidate | System design, software architecture, database optimization, application security, cloud computing, testing, and advanced interviews. |

### 8. AI-Powered Personalized Learning Roadmap

Based on the candidate's assessment results, the AI generates an improvement roadmap.

The roadmap can recommend:

- Technologies to learn.
- Practical projects to build.
- Industry-relevant certifications.
- Technical interview topics.
- Communication improvement activities.

Each roadmap item contains:
- Category.
- Task title.
- Description.
- Priority.
- Completion status.

Supported roadmap categories:

- Technology
- Project
- Certification
- Interview
- Communication

The system also provides predefined fallback recommendations when AI-generated roadmap content is unavailable or invalid.

### 9. Historical Tracking and Progress Comparison
- Save readiness assessment reports in MongoDB.
- Retrieve previous readiness assessments.
- Compare previous and current readiness scores.
- Track changes in resume, interview, and technical skill scores.
- Identify improving, declining, or stable performance trends.
- Maintain a history of previous assessment reports.

### 10. Adaptive Learning Recommendations
- Consider previous assessment results when generating a new roadmap.
- Consider previously completed roadmap tasks.
- Generate updated recommendations based on current performance.
- Avoid repeating previously completed learning tasks where applicable.
- Help candidates focus on their next improvement areas.

### 11. Roadmap Progress Tracking
- Mark learning roadmap tasks as completed.
- Save task completion status in MongoDB.
- Display completed tasks and overall progress.
- Preserve completion status after refreshing the application.

---

## How Task 2 Works – Complete Workflow

The AI Placement Readiness Engine follows a step-by-step assessment and recommendation process.

### Step 1: Select Candidate Type

The candidate selects their profile category:

- Fresher
- Internship Seeker
- Experienced Candidate

This selection helps the system choose the appropriate industry skill profile and recommendation strategy.

### Step 2: Collect Assessment Data

The system uses three major assessment components:

1. Resume analysis.
2. Interview performance.
3. Technical skill assessment.

Each component contributes to the overall readiness calculation.

### Step 3: Calculate Readiness Score

The backend calculates the overall readiness score using the configured scoring weights.

The default weights are:

- Resume: 20%.
- Interview: 40%.
- Technical Skills: 40%.

If assessment components are missing, the available components can be normalized for a provisional score, but the final classification remains incomplete until all required components are present.

### Step 4: Classify the Candidate

The system compares the calculated score with the configured thresholds.

The candidate receives one of the following classifications:

- Placement Ready.
- High Potential Candidate.
- Needs Improvement.
- Assessment Incomplete.

### Step 5: Identify Improvement Areas

The readiness analysis identifies:

- Weak technical skills.
- Missing industry skills.
- Poor interview performance areas.
- Communication gaps.
- Skills requiring additional practice.

### Step 6: Generate AI Recommendations

The backend sends the candidate's assessment information and candidate type to the AI service.

The AI analyzes the available information and generates personalized recommendations based on the candidate's current strengths and weaknesses.

### Step 7: Generate Learning Roadmap

The roadmap service generates actionable learning tasks across technologies, projects, certifications, interviews, and communication.

The roadmap is saved with the readiness assessment in MongoDB.

### Step 8: Track Historical Performance

When the candidate generates another readiness assessment, the system retrieves previous reports and compares performance.

It calculates:

- Previous readiness score.
- Current readiness score.
- Score difference.
- Performance trend.
- Previously completed roadmap tasks.

### Step 9: Update Recommendations

The roadmap service uses historical assessment information to generate updated recommendations.

For example, if a candidate improves their technical skill score, the next roadmap can focus on more advanced topics instead of repeatedly recommending the same beginner-level learning activities.

### Step 10: Track Learning Progress

The candidate marks roadmap tasks as completed.

The backend saves the completion status, and the frontend displays updated roadmap progress.

This creates a continuous improvement cycle:

```text
Candidate Assessment
        |
        v
Resume + Interview + Skill Analysis
        |
        v
Overall Readiness Score
        |
        v
Candidate Classification
        |
        v
Identify Weak Areas and Missing Skills
        |
        v
AI-Powered Recommendations
        |
        v
Personalized Learning Roadmap
        |
        v
Complete Learning Tasks and More Interviews
        |
        v
Historical Performance Comparison
        |
        v
Updated Readiness Assessment
        |
        v
Adaptive Learning Roadmap
```

---

# Technology Stack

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
| Groq AI | AI-powered question generation, answer evaluation, and readiness recommendations |
| JWT | Authentication |
| Axios | Frontend API communication |
| React Router | Frontend navigation |
| React Dropzone | Resume PDF upload |
| React Toastify | Notifications |
| Web Speech API | Speech recognition and speech synthesis |
| MediaDevices API | Webcam and microphone access |

---

# Project Structure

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

---

# Prerequisites

Install the following before running the project:

- Node.js (LTS version recommended).
- npm.
- MongoDB Atlas account.
- Groq API key.
- Git.
- A modern browser such as Google Chrome or Microsoft Edge.

---

# Installation and Setup

### Step 1: Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### Step 2: Open the Project

```bash
cd AI-powered-Mock-Interview
```

### Step 3: Install Backend Dependencies

```bash
cd backend
npm install
```

### Step 4: Configure Backend Environment Variables

Create a `.env` file inside the `backend` directory.

```env
PORT=5000
CLIENT_URL=http://localhost:5173
MONGO_URI=YOUR_MONGODB_CONNECTION_STRING
JWT_SECRET=YOUR_SECRET_KEY
GROQ_API_KEY=YOUR_GROQ_API_KEY

READINESS_RESUME_WEIGHT=20
READINESS_INTERVIEW_WEIGHT=40
READINESS_SKILLS_WEIGHT=40

READINESS_PLACEMENT_READY_THRESHOLD=75
READINESS_HIGH_POTENTIAL_THRESHOLD=60
```

Use the MongoDB environment variable name expected by your backend configuration (`MONGO_URI` or `MONGODB_URI`).

The readiness variables are optional because the system has default scoring weights and thresholds.

Do not upload your actual `.env` file to GitHub.

### Step 5: Start the Backend

```bash
npm run dev
```

The backend should start on:

```text
http://localhost:5000
```

### Step 6: Install Frontend Dependencies

Open another terminal:

```bash
cd frontend
npm install
```

### Step 7: Configure Frontend API URL

Configure the frontend API base URL using the environment variable supported by your API configuration.

For example, if your frontend uses `VITE_API_URL`, configure:

```env
VITE_API_URL=http://localhost:5000/api
```

Do not change the variable name unless your frontend API code is configured to use it.

### Step 8: Start the Frontend

```bash
npm run dev
```

Open:

```text
http://localhost:5173
```

---

# Environment Variables

## Backend

| Variable | Description |
|---|---|
| `PORT` | Backend server port |
| `CLIENT_URL` | Allowed frontend origin for CORS |
| `MONGO_URI` / `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used for JWT authentication |
| `GROQ_API_KEY` | API key for Groq AI |
| `READINESS_RESUME_WEIGHT` | Resume scoring weight |
| `READINESS_INTERVIEW_WEIGHT` | Interview scoring weight |
| `READINESS_SKILLS_WEIGHT` | Technical skill scoring weight |
| `READINESS_PLACEMENT_READY_THRESHOLD` | Minimum score for Placement Ready |
| `READINESS_HIGH_POTENTIAL_THRESHOLD` | Minimum score for High Potential Candidate |

The three scoring weights must total 100. Invalid configurations use the default weights.

## Frontend

| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend API base URL, for example `http://localhost:5000/api` |

**Security:** Never expose MongoDB credentials, JWT secrets, or Groq API keys in frontend environment variables.

---

# Important Placement Readiness API Endpoints

The Placement Readiness Engine provides authenticated API endpoints.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/readiness` | Retrieve the latest readiness report |
| POST | `/api/readiness/analyze` | Generate a new readiness assessment |
| GET | `/api/readiness/history` | Retrieve previous readiness assessments |
| GET | `/api/readiness/roadmap` | Retrieve the personalized learning roadmap |
| PATCH | `/api/readiness/roadmap/:itemId` | Update roadmap task completion status |

These endpoints require authentication through the application's JWT middleware.

---

# Application Workflow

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
14. Open the Placement Readiness dashboard.
15. Select the candidate type.
16. Generate a placement readiness assessment.
17. Review the overall score and candidate classification.
18. Identify weak technical areas and missing skills.
19. Follow the personalized learning roadmap.
20. Mark completed roadmap tasks.
21. Generate new assessments to track improvement and receive updated recommendations.

---

# Deployment

The application uses the following deployment services:

- **GitHub:** Source code management.
- **Render:** Node.js backend hosting.
- **MongoDB Atlas:** Cloud database.
- **Vercel:** React/Vite frontend hosting.

### Production URLs

**Frontend:**

https://ai-powered-mockinterview-frontend.vercel.app

**Backend API:**

https://ai-mock-interview-backend-w0o9.onrender.com/api

The frontend uses the public Render backend URL in its production API configuration.

The backend must allow requests from the deployed Vercel frontend through its CORS configuration.

The frontend also includes Vercel rewrite configuration to support direct navigation and page refreshes for React Router routes.

Never commit production secrets to GitHub.

---

# Testing and Validation

The following areas should be tested:

### Task 1 – Mock Interview
- User registration and login.
- Resume upload and processing.
- AI resume analysis.
- Interview topic selection.
- AI question generation.
- Prevention of repeated questions.
- Camera and microphone permissions.
- Speech-to-text and text-to-speech.
- AI answer evaluation.
- Interview results and history.

### Task 2 – Placement Readiness Engine
- Resume score calculation.
- Interview performance analysis.
- Technical skill assessment.
- Overall readiness score calculation.
- Configurable scoring weights.
- Candidate classification.
- Identification of weak technical skills.
- Identification of missing industry skills.
- Candidate-specific recommendations.
- Personalized roadmap generation.
- Historical assessment tracking.
- Previous and current score comparison.
- Adaptive roadmap generation.
- Roadmap task completion persistence.

### Deployment and Integration
- Frontend and backend connectivity.
- MongoDB connection.
- Groq AI integration.
- Production API authentication.
- Direct browser refresh of application routes.
- Successful Render and Vercel deployments.

---

# Future Enhancements

- Detailed interview performance analytics.
- More programming languages and interview categories.
- Additional AI feedback and improvement suggestions.
- Advanced role-specific readiness assessments.
- More technical skill assessment categories.
- Additional industry-relevant certification recommendations.
- More detailed historical performance charts.
- Improved multilingual AI interview support.
- Advanced personalized learning recommendations.

---

# Author

Developed as an AI-powered interview preparation and placement readiness project.



---

# Tasks 3–6: Recruiter Simulator, Peer Arena, Enterprise Security and RBAC

The original interview and Placement Readiness Engine modules remain in place. The following modules extend the existing Express/Mongoose API and React application.

## Task 3 — AI Recruiter Simulator
- Frontend: `/recruiter-simulator`
- API: `GET /api/company/profiles`, `POST /api/company/start`, `POST /api/company/:id/answer/:index`, `POST /api/company/:id/finish`, `GET /api/company/history`
- Company profiles include Google, Amazon, Microsoft, TCS, Infosys, Wipro, Accenture and a startup profile. Product, service and startup profiles use different interview emphasis. Groq generates question sets and answer feedback; deterministic fallback content keeps the feature usable when the AI provider is unavailable.
- Interview answers, per-question scores, criteria, overall score and company benchmark verdict are stored per user in MongoDB.

## Task 4 — Peer Challenge Arena
- Frontend: `/challenge-arena`
- API: `GET /api/challenges`, `POST /api/challenges/:id/submit`, `GET /api/challenges/leaderboard`, `GET /api/challenges/stats`
- Daily and weekly challenges are created for HR, Technical, Aptitude and Domain-Specific categories. Attempts are evaluated, one attempt per user per challenge is accepted, and score totals drive leaderboard rank and achievement labels. User stats include average score, completion history, category totals, streak and rank snapshots.

## Task 5 — Enterprise Authentication
- Registration requires a 10-character password containing uppercase, lowercase, number and symbol. Verification and password-reset tokens are random, time-limited and stored as SHA-256 hashes.
- Email delivery uses Resend when configured. Configure `RESEND_API_KEY` and `EMAIL_FROM`. In local development without email configuration, registration/reset responses expose a development-only token so the flow can be tested. Never expose those tokens in production.
- Five failed password attempts trigger a 15-minute account lock. Successful logins record timestamp, IP and user-agent. New-IP sign-ins and lockouts trigger email alerts when email delivery is configured.
- A single active session ID is embedded in the signed JWT. A new login invalidates the previous session. The Security Center lists the current session, login history, supports revocation and password updates. Password age is configurable with `PASSWORD_MAX_AGE_DAYS` (default 90; applies to accounts with a recorded password-change date).
- Existing legacy JWTs must be replaced by signing in again after upgrading because secure session IDs are now required.

## Task 6 — Role-Based Access Control
- Roles: `Student`, `Mentor`, `Administrator`. New registrations are always Students, except the address configured as `ADMIN_EMAIL` before registration, which receives the initial Administrator role.
- `allowRoles()` protects role-specific backend routes. Students retain access to their interview and personal reports; Mentors can review student readiness and challenge/interview activity and send private feedback that students can view at `/mentor-feedback`; Administrators can view platform metrics, users and activity and assign roles.
- Frontend workspace navigation is rendered according to the authenticated role. Backend role checks remain authoritative.
- API: `GET /api/mentor/students`, `POST /api/mentor/students/:id/feedback`, `GET /api/mentor/feedback/mine`, `GET /api/admin/overview`, `GET /api/admin/users`, `PATCH /api/admin/users/:id/role`, `GET /api/admin/activity`.

## Environment setup
Copy `backend/.env.example` to `backend/.env` and fill in your own MongoDB Atlas URI, JWT secret, Groq key, client URL, administrator email and (for email delivery) Resend credentials. The real `.env`, `node_modules`, and build artifacts are intentionally excluded from shared archives. Never commit API keys or database credentials.

## Run locally
1. `cd backend && npm install && npm run dev`
2. In another terminal: `cd frontend && npm install && npm run dev`
3. Register the `ADMIN_EMAIL` account first to create the initial administrator. Configure Resend for production email verification and password-reset delivery.
