
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import Overview from './Overview';
import JobDiscovery from './JobDiscovery';
import MyInterviews from './MyInterviews';
import InterviewResults from './InterviewResults';
import AICareerAssistant from './AICareerAssistant';
import Settings from './Settings';

interface Props {
  toggleTheme: () => void;
  theme: 'dark' | 'light';
}

const CandidateDashboard: React.FC<Props> = ({ toggleTheme, theme }) => {
  return (
    <div className="flex bg-dark-bg min-h-screen text-gray-200">
      <Sidebar type="candidate" theme={theme} toggleTheme={toggleTheme} />
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto p-8">
          <Routes>
            <Route path="overview" element={<Overview />} />
            <Route path="jobs" element={<JobDiscovery />} />
            <Route path="interviews" element={<MyInterviews />} />
            <Route path="results" element={<InterviewResults />} />
            <Route path="assistant" element={<AICareerAssistant />} />
            <Route path="settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="overview" replace />} />
          </Routes>
        </div>
      </main>
    </div>
  );
};

export default CandidateDashboard;
