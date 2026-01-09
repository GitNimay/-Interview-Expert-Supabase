# 🎯 HireAI - AI-Powered Interview Platform

> An intelligent interview platform that leverages cutting-edge AI technologies to revolutionize the hiring process for both recruiters and candidates.

---

## 📋 Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Features](#features)
- [Database Schema](#database-schema)
- [Service Integrations](#service-integrations)
- [User Flows](#user-flows)
- [Setup Guide](#setup-guide)

---

## 🌟 Overview

HireAI is a comprehensive AI-powered interview platform built with **React**, **TypeScript**, and **Vite**. It provides role-based dashboards for both **candidates** and **recruiters**, enabling streamlined job posting, application management, AI-driven interview experiences, and detailed performance analytics.

### Key Highlights

| Feature | Description |
|---------|-------------|
| 🤖 AI Interview Questions | Gemini AI generates personalized interview questions |
| 🎙️ Real-time Transcription | AssemblyAI powers live speech-to-text during interviews |
| 📹 Video Recording | Cloudinary handles secure video storage |
| 🔐 Role-Based Access | Separate workflows for candidates and recruiters |
| 📊 Performance Analytics | Comprehensive scoring and feedback system |

---

## 🛠️ Tech Stack

```mermaid
graph LR
    subgraph Frontend
        A[React 19] --> B[TypeScript]
        B --> C[Vite]
        C --> D[React Router 7]
        D --> E[Lucide Icons]
        E --> F[Recharts]
    end

    subgraph Backend Services
        G[Supabase] --> H[Authentication]
        G --> I[PostgreSQL Database]
        G --> J[Row Level Security]
    end

    subgraph AI Services
        K[Google Gemini AI] --> L[Question Generation]
        K --> M[Interview Analysis]
        N[AssemblyAI] --> O[Real-time STT]
        P[Cloudinary] --> Q[Video Storage]
    end

    Frontend --> Backend Services
    Frontend --> AI Services
```

### Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| `react` | ^19.2.3 | UI Framework |
| `typescript` | ~5.8.2 | Type Safety |
| `vite` | ^6.2.0 | Build Tool |
| `@supabase/supabase-js` | 2.39.3 | Backend & Auth |
| `@google/genai` | ^1.34.0 | AI Services |
| `react-router-dom` | ^7.12.0 | Routing |
| `recharts` | ^3.6.0 | Charts & Analytics |
| `lucide-react` | ^0.562.0 | Icons |

---

## 🏗️ Architecture

```mermaid
graph TB
    subgraph Client["🖥️ Client Layer"]
        UI[React Application]
        Router[React Router]
        Context[Auth Context]
    end

    subgraph Pages["📄 Page Components"]
        Auth[Auth Pages]
        Candidate[Candidate Dashboard]
        Recruiter[Recruiter Dashboard]
    end

    subgraph Services["⚙️ Service Layer"]
        SupabaseClient[Supabase Client]
        GeminiService[Gemini AI Service]
        AssemblyService[AssemblyAI Service]
        CloudinaryService[Cloudinary Service]
    end

    subgraph External["☁️ External APIs"]
        Supabase[(Supabase)]
        Gemini[Google Gemini]
        AssemblyAI[AssemblyAI]
        Cloudinary[Cloudinary CDN]
    end

    UI --> Router
    Router --> Auth
    Router --> Candidate
    Router --> Recruiter
    
    Auth --> Context
    Candidate --> Context
    Recruiter --> Context
    
    Context --> SupabaseClient
    Candidate --> GeminiService
    Candidate --> AssemblyService
    Candidate --> CloudinaryService
    
    SupabaseClient --> Supabase
    GeminiService --> Gemini
    AssemblyService --> AssemblyAI
    CloudinaryService --> Cloudinary
```

---

## 📁 Project Structure

```
copy-of-hireai---ai-powered-interview-platform/
├── 📄 index.html              # Entry HTML
├── 📄 index.tsx               # React entry point
├── 📄 App.tsx                 # Main app with routing
├── 📄 types.ts                # TypeScript interfaces
├── 📄 vite.config.ts          # Vite configuration
├── 📄 tsconfig.json           # TypeScript config
├── 📄 package.json            # Dependencies
│
├── 📂 components/
│   └── Sidebar.tsx            # Navigation sidebar component
│
├── 📂 context/
│   └── AuthContext.tsx        # Authentication context provider
│
├── 📂 services/
│   ├── supabaseClient.ts      # Supabase initialization
│   ├── geminiService.ts       # Gemini AI integration
│   ├── assemblyAiService.ts   # Real-time transcription
│   └── cloudinaryService.ts   # Video upload handler
│
└── 📂 pages/
    ├── LandingPage.tsx        # Public landing page
    │
    ├── 📂 Auth/
    │   ├── Login.tsx          # User login
    │   └── Signup.tsx         # User registration
    │
    ├── 📂 CandidateDashboard/
    │   ├── index.tsx          # Dashboard router
    │   ├── Overview.tsx       # Dashboard home
    │   ├── JobDiscovery.tsx   # Browse & apply to jobs
    │   ├── MyInterviews.tsx   # View scheduled interviews
    │   ├── InterviewPrep.tsx  # Pre-interview preparation
    │   ├── LiveInterview.tsx  # AI-powered interview room
    │   ├── PostInterviewReport.tsx  # Results & feedback
    │   ├── CandidateResults.tsx     # Historical results
    │   ├── AICareerAssistant.tsx    # AI career coach
    │   ├── MockInterview.tsx  # Practice interviews
    │   ├── ResumeManagement.tsx     # Resume builder
    │   └── Settings.tsx       # User settings
    │
    └── 📂 RecruiterDashboard/
        ├── index.tsx          # Dashboard router
        ├── Overview.tsx       # Dashboard home
        ├── JobManagement.tsx  # Create & manage jobs
        ├── CandidateManagement.tsx  # Review applicants
        ├── InterviewRequests.tsx    # Schedule interviews
        └── Settings.tsx       # User settings
```

---

## ✨ Features

### 👤 Candidate Features

```mermaid
graph LR
    A[🔐 Sign Up] --> B[📋 Complete Profile]
    B --> C[🔍 Discover Jobs]
    C --> D[📝 Apply]
    D --> E[📅 Schedule Interview]
    E --> F[🎥 Live Interview]
    F --> G[📊 View Results]
    
    B --> H[📄 Manage Resume]
    B --> I[🤖 AI Career Assistant]
    B --> J[🎯 Mock Interview]
```

| Feature | Description |
|---------|-------------|
| **Job Discovery** | Browse and filter available positions |
| **Resume Management** | Build and update professional resumes |
| **Interview Scheduling** | View and prepare for scheduled interviews |
| **Live AI Interview** | Real-time interview with AI-generated questions |
| **Performance Reports** | Detailed feedback with scores and improvements |
| **AI Career Assistant** | Chat-based career guidance powered by Gemini |
| **Mock Interviews** | Practice interviews for preparation |

### 👔 Recruiter Features

```mermaid
graph LR
    A[🔐 Sign Up] --> B[📝 Create Job]
    B --> C[👥 Review Applications]
    C --> D[✅ Accept/Reject]
    D --> E[📅 Schedule Interview]
    E --> F[📊 View Results]
    F --> G[💼 Make Decision]
```

| Feature | Description |
|---------|-------------|
| **Job Management** | Create, edit, and close job postings |
| **Candidate Pipeline** | View and manage all applicants |
| **Interview Scheduling** | Schedule AI-powered interviews |
| **Performance Analytics** | Review detailed candidate assessments |
| **Team Collaboration** | Share reports and coordinate hiring |

---

## 🗄️ Database Schema

```mermaid
erDiagram
    PROFILES {
        uuid id PK
        string full_name
        string email
        string role
        string company_name
        json education
        json work_experience
        json personal_projects
        string skills
        string tech_stack
    }
    
    JOBS {
        uuid id PK
        uuid recruiter_id FK
        string title
        text description
        string salary
        string experience_level
        string status
        string visibility
        timestamp created_at
    }
    
    APPLICATIONS {
        uuid id PK
        uuid job_id FK
        uuid candidate_id FK
        string full_name
        string phone
        string resume_url
        string status
        timestamp created_at
    }
    
    INTERVIEWS {
        uuid id PK
        uuid application_id FK
        uuid recruiter_id FK
        uuid candidate_id FK
        timestamp scheduled_at
        string status
        int technical_score
        int communication_score
        int behavioral_score
        int overall_score
        json questions
        string recording_url
        json transcript
        json ai_analysis
    }
    
    PROFILES ||--o{ JOBS : "creates"
    PROFILES ||--o{ APPLICATIONS : "submits"
    JOBS ||--o{ APPLICATIONS : "receives"
    APPLICATIONS ||--o| INTERVIEWS : "leads_to"
```

### Data Types

| Entity | Key Fields | Description |
|--------|------------|-------------|
| **Profiles** | `id`, `role`, `company_name` | User accounts with role-based data |
| **Jobs** | `recruiter_id`, `title`, `status` | Job postings with visibility controls |
| **Applications** | `job_id`, `candidate_id`, `status` | Job applications with tracking |
| **Interviews** | `questions`, `transcript`, `ai_analysis` | Complete interview data with AI results |

---

## 🔌 Service Integrations

### 1. Supabase (Backend & Auth)

```typescript
// services/supabaseClient.ts
- Authentication (signIn, signUp, signOut)
- Database operations (profiles, jobs, applications, interviews)
- Row Level Security for data protection
```

### 2. Google Gemini AI

```typescript
// services/geminiService.ts
├── getResumeSuggestions()     // Resume improvement tips
├── getCareerAdvice()          // AI career coaching
├── generateInterviewQuestions() // Personalized questions
└── analyzeInterviewPerformance() // Comprehensive scoring
```

**AI Analysis Output:**
- Technical Score (0-100)
- Communication Score (0-100)
- Behavioral Score (0-100)
- Overall Score (0-100)
- Strengths & Improvements
- Per-question Feedback

### 3. AssemblyAI (Speech-to-Text)

```typescript
// services/assemblyAiService.ts
└── AssemblyAIRealtime class
    ├── start()              // Begin transcription
    ├── setupAudioProcessor() // Process audio stream
    └── stop()               // End session
```

**Features:**
- Real-time WebSocket connection
- 16kHz audio processing
- Partial and final transcript callbacks

### 4. Cloudinary (Video Storage)

```typescript
// services/cloudinaryService.ts
└── uploadToCloudinary()    // Upload interview recordings
```

---

## 🔄 User Flows

### Complete Interview Flow

```mermaid
sequenceDiagram
    participant C as Candidate
    participant App as HireAI
    participant Gemini as Gemini AI
    participant AAI as AssemblyAI
    participant Cloud as Cloudinary
    participant DB as Supabase

    C->>App: Enter Interview Room
    App->>App: Initialize Camera/Mic
    App->>AAI: Start Real-time Transcription
    
    App->>Gemini: Generate Interview Questions
    Gemini-->>App: 5 Personalized Questions
    
    loop For Each Question
        App->>C: Display Question
        C->>App: Speak Response
        AAI-->>App: Real-time Transcript
        App->>App: Record Video
    end
    
    C->>App: Complete Interview
    App->>Cloud: Upload Video Recording
    Cloud-->>App: Video URL
    
    App->>Gemini: Analyze Performance
    Gemini-->>App: Scores & Feedback
    
    App->>DB: Save Interview Results
    DB-->>App: Confirmation
    
    App->>C: Display Results
```

### Authentication Flow

```mermaid
sequenceDiagram
    participant U as User
    participant App as HireAI
    participant Auth as Supabase Auth
    participant DB as Database

    U->>App: Enter Credentials
    App->>Auth: signUp/signIn
    Auth-->>App: Session Token
    
    App->>DB: Fetch/Create Profile
    DB-->>App: User Profile
    
    App->>App: Set Auth Context
    
    alt Candidate Role
        App->>U: Redirect to /candidate
    else Recruiter Role
        App->>U: Redirect to /recruiter
    end
```

---

## 🚀 Setup Guide

### Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account
- API keys for Gemini, AssemblyAI, Cloudinary

### Environment Variables

Create a `.env.local` file:

```env
# Supabase
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_key

# Google Gemini
API_KEY=your_gemini_api_key

# AssemblyAI
REACT_APP_ASSEMBLY_API_KEY=your_assemblyai_key

# Cloudinary
REACT_APP_CLOUDINARY_CLOUD_NAME=your_cloud_name
REACT_APP_CLOUDINARY_UPLOAD_PRESET=your_upload_preset
```

### Installation

```bash
# Clone the repository
git clone <repository-url>

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

---

## 📊 Application Metrics

| Metric | Value |
|--------|-------|
| Total Pages | 21 |
| Service Integrations | 4 |
| TypeScript Interfaces | 10+ |
| React Components | 20+ |
| API Endpoints Used | 15+ |

---

## 🔐 Security Features

- **Authentication**: Supabase Auth with email/password
- **Authorization**: Role-based access control (RBAC)
- **Data Protection**: Row Level Security (RLS) policies
- **Interview Integrity**: Tab switch detection & monitoring
- **Secure Storage**: Encrypted video storage via Cloudinary

---

## 📈 Future Enhancements

- [ ] OAuth integration (Google, LinkedIn)
- [ ] Video interview playback for recruiters
- [ ] Advanced analytics dashboard
- [ ] Email notifications
- [ ] Calendar integration
- [ ] Multi-language support

---

<p align="center">
  <strong>Built with ❤️ using React, TypeScript, and AI</strong>
</p>
