
export interface Education {
  id: string;
  degree: string;
  college: string;
  year: string;
}

export interface Experience {
  id: string;
  role: string;
  company: string;
  duration: string;
  type: 'Job' | 'Internship';
  description: string;
  location?: string;
}

export interface Project {
  id: string;
  title: string;
  link?: string;
  duration: string;
  description: string;
}

export interface Training {
  id: string;
  program: string;
  organization: string;
  duration: string;
  description?: string;
}

export interface Activity {
  id: string;
  title: string;
  description: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'candidate' | 'recruiter';
  avatar?: string;
  // Extended Profile Fields
  phone?: string;
  linkedin_url?: string;
  location?: string;
  career_objective?: string;
  portfolio_link?: string;

  // Structured Data (Stored as JSONB in DB, parsed in frontend)
  education?: Education[];
  work_experience?: Experience[];
  projects?: string; // Legacy text field, keeping for compatibility if needed, but UI uses personal_projects
  personal_projects?: Project[];
  trainings?: Training[];
  extra_curricular?: Activity[];

  // Legacy/Simple fields
  tech_stack?: string;
  skills?: string; // We will parse this as list in UI
  experience_details?: string;
  certifications?: string;
  achievements?: string;
  volunteering?: string;
}

export interface Job {
  id: string;
  recruiter_id: string;
  title: string;
  description: string;
  salary: string;
  experience_level: 'Internship' | 'Fresher' | 'Experienced' | 'Custom';
  custom_experience_years?: number;
  status: 'active' | 'closed' | 'draft';
  visibility: 'global' | 'private';
  target_candidate_email?: string;
  created_at: string;
  company_name?: string; // Joined from profile
}

export interface Application {
  id: string;
  job_id: string;
  candidate_id: string;
  full_name: string;
  phone: string;
  years_experience: string;
  resume_url: string;
  linkedin_url?: string;
  portfolio_url?: string;
  status: 'pending' | 'accepted' | 'rejected';
  created_at: string;
  job?: Job; // For joining
}

export interface Interview {
  id: string;
  application_id: string;
  recruiter_id: string;
  candidate_id: string;
  scheduled_at: string;
  end_time?: string;
  status: 'scheduled' | 'completed' | 'pending' | 'expired';
  technical_score?: number;
  communication_score?: number;
  behavioral_score?: number;
  overall_score?: number;
  // New fields
  questions?: string[];
  recording_url?: string;
  transcript?: Record<string, string>; // question_index -> text
  ai_analysis?: {
    summary: string;
    strengths: string[];
    improvements: string[];
    confidence_score: number;
    keywords: string[];
    question_feedback: Array<{
      question: string;
      feedback: string;
      rating: number;
    }>;
  };
  tab_switches?: number;
}

export interface Resume {
  personal: {
    fullName: string;
    email: string;
    phone: string;
    location: string;
  };
  summary: string;
  experience: Array<{
    company: string;
    role: string;
    period: string;
    description: string;
  }>;
  education: Array<{
    school: string;
    degree: string;
    year: string;
  }>;
}

export interface InterviewSession {
  id: string;
  candidate_id: string;
  interview_id: string;
  temp_user_id: string;
  temp_password: string;
  job_title?: string;
  job_description?: string;
  expires_at?: string;
  status: 'active' | 'completed' | 'expired';
  recording_url?: string;
  transcript?: Record<string, string>; // question_index -> text
  ai_analysis?: {
    summary: string;
    strengths: string[];
    improvements: string[];
    confidence_score: number;
    keywords: string[];
    question_feedback: Array<{
      question: string;
      feedback: string;
      rating: number;
    }>;
  };
  created_at: string;
}
