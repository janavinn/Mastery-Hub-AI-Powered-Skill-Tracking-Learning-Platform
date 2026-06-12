# Mastery Hub 🚀
### AI-Powered Skill Tracking & Gamified Learning Platform

Mastery Hub is a professional, full-stack learning platform designed to help developers master technical skills through **AI-generated roadmaps**, **interview-ready quizzes**, and **gamified progress tracking**.

---

## 🌟 Key Features

### 🤖 AI Roadmap Generator
Instead of searching for what to learn, just enter your goal (e.g., "Become a Java Developer"). Our integration with **Google Gemini AI** instantly generates a structured, 10-step learning path from beginner to advanced topics.

### 🎯 Sequential Mastery (Topic Locking)
Learning is structured. Advanced topics remain **🔒 Locked** until you pass the mastery challenge for foundational concepts. This ensures a solid understanding before moving forward.

### 📝 AI-Generated Mastery Tests
Every topic comes with unique, AI-generated multiple-choice questions. You don't just "check a box"—you must prove your knowledge through a quiz to earn progress.

### 🎮 Gamification Engine
- **Mastery Ranks**: Level up from **Intern** to **Tech Lead** based on your total XP.
- **Experience Points (XP)**: Earn +50 XP for on-time completions and maintain your score.
- **Learning Streak 🔥**: Stay motivated by tracking how many days in a row you've mastered a new topic.
- **Digital Badges 🏅**: Reach 100% mastery in any roadmap to earn a permanent achievement badge.

### 🔒 Secure Architecture
Built with industry-standard security using **Spring Security** and **stateless JWT Authentication**, ensuring your learning data and profile are protected.

---

## 🛠 Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React.js, CSS3 (Modern UI/UX), React Router |
| **Backend** | Spring Boot 3, Java 17, Spring Data JPA |
| **Security** | Spring Security, JSON Web Tokens (JWT), BCrypt |
| **AI Engine** | Google Gemini 1.5 Flash API |
| **Database** | MySQL |

---

## 🚀 Getting Started

### 1. Prerequisites
- Java 17 or higher
- Node.js (v18+)
- MySQL Server
- Google Gemini API Key

### 2. Installation & Setup
1. Clone the repository.
2. Update `src/main/resources/application.properties` with your database credentials and Gemini API Key.
3. Run the Spring Boot backend.
4. Navigate to the `learningtracker-frontend` folder, run `npm install`, then `npm start`.

---

## 📝 Technical Highlights (For Resume)
- **Generative AI Parsing**: Implemented robust prompt engineering to force AI responses into structured JSON format for automated database population.
- **Custom UI System**: Built a completely custom CSS design system featuring shimmering loading skeletons, floating stats animations, and a responsive layout.
- **Stateless Security**: Designed a secure authentication flow that manages user sessions via cryptographically signed JWTs.

---

## 📸 Screenshots
*(Add your screenshots here!)*
