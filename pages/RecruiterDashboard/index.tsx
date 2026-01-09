import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import Overview from './Overview';
import JobManagement from './JobManagement';
import CandidateManagement from './CandidateManagement';
import InterviewRequests from './InterviewRequests';
import Settings from './Settings';

interface Props {
  toggleTheme: () => void;
  theme: 'dark' | 'light';
}

const RecruiterDashboard: React.FC<Props> = ({ toggleTheme, theme }) => {
  return (
    <div className="flex bg-dark-bg min-h-screen text-gray-200">
      <Sidebar type="recruiter" theme={theme} toggleTheme={toggleTheme} />
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto p-8">
          <Routes>
            <Route path="overview" element={<Overview />} />
            <Route path="jobs" element={<JobManagement />} />
            <Route path="candidates" element={<CandidateManagement />} />
            <Route path="requests" element={<InterviewRequests />} />
            <Route path="settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="overview" replace />} />
          </Routes>
        </div>
      </main>
    </div>
  );
};

export default RecruiterDashboard;