
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { UserCircle, Building2, Cpu } from 'lucide-react';

const LandingPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-gradient-to-b from-dark-bg to-black overflow-hidden relative">
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-20">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500 rounded-full filter blur-[100px]"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-500 rounded-full filter blur-[100px]"></div>
      </div>

      <div className="z-10 text-center mb-12">
        <div className="flex items-center justify-center mb-4">
          <div className="bg-brand-primary p-3 rounded-2xl shadow-lg shadow-blue-500/20">
            <Cpu size={40} className="text-white" />
          </div>
        </div>
        <h1 className="text-5xl font-extrabold tracking-tight mb-2 text-white">HireAI</h1>
        <p className="text-gray-400 text-lg max-w-md mx-auto">
          The next-generation, AI-driven recruitment ecosystem for candidates and companies.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8 w-full max-w-4xl z-10">
        <button
          onClick={() => navigate('/candidate')}
          className="group relative flex flex-col items-center p-10 bg-dark-surface border border-dark-border rounded-3xl hover:border-blue-500/50 hover:bg-dark-surface/80 transition-all duration-300 transform hover:-translate-y-2"
        >
          <div className="bg-blue-500/10 p-5 rounded-2xl mb-6 group-hover:bg-blue-500/20 transition-colors">
            <UserCircle size={64} className="text-blue-500" />
          </div>
          <h3 className="text-2xl font-bold mb-2 text-white">Candidate</h3>
          <p className="text-gray-400 text-sm text-center">
            Find your dream job, optimize your resume, and master interviews with AI.
          </p>
          <div className="mt-8 flex items-center text-blue-500 font-semibold text-sm group-hover:translate-x-1 transition-transform">
            Enter Dashboard →
          </div>
        </button>

        <button
          onClick={() => navigate('/recruiter')}
          className="group relative flex flex-col items-center p-10 bg-dark-surface border border-dark-border rounded-3xl hover:border-emerald-500/50 hover:bg-dark-surface/80 transition-all duration-300 transform hover:-translate-y-2"
        >
          <div className="bg-emerald-500/10 p-5 rounded-2xl mb-6 group-hover:bg-emerald-500/20 transition-colors">
            <Building2 size={64} className="text-emerald-500" />
          </div>
          <h3 className="text-2xl font-bold mb-2 text-white">Recruiter</h3>
          <p className="text-gray-400 text-sm text-center">
            Scale your hiring with AI insights, automated screenings, and live analytics.
          </p>
          <div className="mt-8 flex items-center text-emerald-500 font-semibold text-sm group-hover:translate-x-1 transition-transform">
            Enter Dashboard →
          </div>
        </button>
      </div>

      <footer className="absolute bottom-8 text-gray-500 text-sm z-10">
        Professional AI Interview Platform © 2024
      </footer>
    </div>
  );
};

// Lucide Icons Mock (assuming library availability)
const LucidePlaceholder = ({ size, className }: any) => <div className={className} style={{ width: size, height: size, background: 'currentColor', borderRadius: '4px' }}></div>;

export default LandingPage;
