# MockInterview: AI Interview and Placement Practice

Live: https://ai-assistant-eight-flame.vercel.app

**Stack:** Next.js (`client/`), Express (`server/`), MongoDB, Groq AI, deployed on Vercel.

## Features and how to test them

Register, verify your email and log in first.

### 1. Adaptive Interview Engine (`/adaptive`)
Difficulty changes with your answers, with follow-ups, skips and repeat detection.
Test: start an interview, answer some questions well and others poorly, skip one, then read the final report.

### 2. Placement Readiness Engine (`/readiness`)
Combines interviews (50%), resume analysis (25%) and a skill test (25%) by default.
Test: upload a PDF resume on the Dashboard, finish an interview, take the skill test, choose your candidate type and calculate. Check the category, weak areas, roadmap and history. An admin can change the scoring rules.

### 3. AI Recruiter Simulator (`/company`)
Company-style interviews for Google, Amazon, Microsoft, TCS, Infosys and Startup. The profiles are practice estimates, not official company standards.
Test: finish all 6 questions and check the result and feedback.

### 4. Peer Challenge Arena (`/arena`)
Daily and weekly HR, Technical, Aptitude and Domain-Specific challenges, with leaderboard, badges, streaks and ranking history.
Test: submit a challenge, then try it again. The second attempt is not allowed.

### 5. Authentication Security
Email verification, password rules and history, password reset and change, account lockout, a 2-device limit, login history, new-device alerts, request limits and CORS restriction.
Test: log in from 3 devices (the oldest is signed out) and open Devices to see sessions and history.

### 6. Role-Based Access Control
Student, Mentor and Admin roles. Mentors send feedback (`/mentor`), students read it (`/feedback`), and admins manage the system (`/admin`).
Test: as a student, open `/admin` or `/mentor`. Access is refused.

## Run locally

Create the environment settings first. Never commit their values.

Server: `MONGO_URI`, `JWT_SECRET`, `GROQ_API_KEY`, `EMAIL_USER`, `EMAIL_PASS`, `ADMIN_EMAIL`, `APP_URL`, `PORT`

Client: `NEXT_PUBLIC_API_URL`

```
cd server
npm install
node src/index.js

cd client
npm install
npm run dev
```
