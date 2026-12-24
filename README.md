<div align="center">

# 🎯 MockInterview

**AI-powered interview and placement practice platform**

![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-404D59?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Groq](https://img.shields.io/badge/Groq_AI-F55036?style=for-the-badge)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

### [🚀 View Live Demo](https://ai-assistant-eight-flame.vercel.app)

</div>

---

## 📖 Overview

MockInterview helps students practise adaptive and company-style interviews, measure placement readiness and compete with peers.

## ✨ Features

| Feature | Highlights | Route |
| --- | --- | --- |
| 🧠 **Adaptive Interview** | Difficulty changes with each answer; follow-ups, skips, repeat detection, progress report | `/adaptive` |
| 📈 **Placement Readiness** | Combined score, category, skill gaps, personalised roadmap, history | `/readiness` |
| 🏢 **Recruiter Simulator** | Google, Amazon, Microsoft, TCS, Infosys and Startup practice profiles | `/company` |
| 🏆 **Challenge Arena** | Daily and weekly challenges, leaderboard, badges, streaks | `/arena` |
| 🔐 **Account Security** | Email verification, lockout, 2-device limit, login history, alerts, rate limits | `/sessions` |
| 👥 **Role-Based Access** | Student, Mentor and Admin permissions | `/mentor`, `/admin` |

> Company profiles are practice estimates, not official company standards.

## 🏗️ Architecture

```mermaid
flowchart LR
    A[Next.js client] --> B[Express API]
    B --> C[(MongoDB)]
    B --> D[Groq AI]
    B --> E[Email service]
```

## 📊 Readiness Scoring

| Component | Default weight |
| --- | --- |
| Interview performance | 50% |
| Resume analysis | 25% |
| Skill test | 25% |

Results are **Placement Ready**, **Needs Improvement** or **High Potential**. Admins can change the scoring rules.

## 🧪 How to Test

Register, verify your email and log in first.

1. **Adaptive:** answer some questions well and others poorly, skip one, then read the report.
2. **Readiness:** upload a PDF resume, finish an interview, take the skill test and calculate.
3. **Recruiter:** finish all 6 questions for any company.
4. **Arena:** submit a challenge, then try it again. A second attempt is not allowed.
5. **Security:** log in from 3 devices. The oldest session is signed out.
6. **Roles:** as a student, open `/admin` or `/mentor`. Access is refused.

## ⚙️ Run Locally

**Environment variables** (never commit their values)

- **Server:** `MONGO_URI`, `JWT_SECRET`, `GROQ_API_KEY`, `EMAIL_USER`, `EMAIL_PASS`, `ADMIN_EMAIL`, `APP_URL`, `PORT`
- **Client:** `NEXT_PUBLIC_API_URL`

```bash
# Terminal 1
cd server
npm install
node src/index.js

# Terminal 2
cd client
npm install
npm run dev
```

---

<div align="center">

Built by **Mansi Jagtap** · ElevanceSkills Full Stack Web Development Internship

</div>
