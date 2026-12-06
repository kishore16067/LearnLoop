# LEARNLOOP — Peer-to-Peer Learning Platform

**Tagline:** *Every student is both a learner and a teacher.*

LEARNLOOP is an interactive frontend prototype for a student-to-student peer learning network aligned with **UN SDG 4 (Quality Education)** and **SDG 8 (Decent Work and Economic Growth)**. Students trade skills using a built-in learning credit economy, join community study circles, schedule 1-on-1 mentorship sessions, and message peers—all persisted locally in browser `localStorage` with zero backend setup required.

---

## Main Features

- **5 Demo Student Personas:** Switch between five preloaded students (Aanya Sharma, Rohan Mehta, Meera Nair, Arjun Rao, Kabir Khan), each with independent credit balances, teaching/learning skills, schedules, notifications, and conversations.
- **Peer Discovery & Skill Matching:** Search peers by name, bio, or skill, filter by skill category, and view recommended tutors matched to your learning goals.
- **Interactive Sessions & Weekly Calendar:**
  - Dynamic weekly calendar navigation with real weekday calculations and session indicators.
  - Book 1-on-1 mentorship sessions with future date/time validation and tutor/learner conflict detection.
  - Join open peer learning slots, host and complete teaching sessions, cancel upcoming bookings with automatic credit refunds, and rate completed sessions (1–5 stars).
- **Free Study Circles:** Browse predefined study groups, join or leave without credit deductions, prevent duplicate memberships, and view upcoming group meeting schedules.
- **Simulated Peer Messaging:** View existing threads or start new conversations with any peer, with instant persistence and message validation.
- **Credit Ledger & Session History:** Track every earned, spent, and refunded credit transaction alongside completed and cancelled session history.
- **Safe Local Persistence & Demo Reset:** Resists corrupted `localStorage` data and includes a one-click **Reset Data** button to restore factory demo defaults.

---

## Technology Stack

- **React 19** (`react`, `react-dom`)
- **Vite 8** (development server & production bundler)
- **React Router DOM 7** (`BrowserRouter`, nested `Layout` routes)
- **Tailwind CSS v4** (`@tailwindcss/vite`, dark-mode startup UI)
- **Lucide React** (iconography)
- **Browser `localStorage`** (client-side state persistence)

---

## Installation Instructions

1. Ensure **Node.js** (v18+ recommended) and **npm** are installed.
2. Navigate to the project directory:
   ```bash
   cd Learnloop
   ```
3. Install dependencies:
   ```bash
   npm install
   ```

---

## How to Run the Application

- **Start the development server:**
  ```bash
  npm run dev
  ```
  Open the local URL displayed in the terminal (typically `http://localhost:5173`).

- **Build for production:**
  ```bash
  npm run build
  ```

- **Preview the production build:**
  ```bash
  npm run preview
  ```

- **Run ESLint:**
  ```bash
  npm run lint
  ```

---

## Credit System Explained

LEARNLOOP uses a balanced, fixed-rate learning credit economy:

| Action | Credit Impact | Rules & Safeguards |
| --- | --- | --- |
| **Book / Join a Learning Session** | **-10 Credits** | Requires at least 10 credits. Negative balances and duplicate bookings/deductions are blocked. |
| **Complete a Teaching Session** | **+20 Credits** | Awarded once to the tutor when an upcoming booked session is completed. Duplicate completion rewards are prevented. |
| **Cancel an Upcoming Booking** | **+10 Credits (Refund)** | Only the learner who booked an upcoming session can cancel it. Refunds the 10-credit fee exactly once. |
| **Join / Leave a Study Circle** | **0 Credits (Free)** | Community study circles are always free to join or leave. |
