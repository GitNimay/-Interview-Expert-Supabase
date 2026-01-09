import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../services/supabaseClient';
import { Loader2, Briefcase, Building2, LogOut, FileText, CheckCircle2 } from 'lucide-react';

interface SessionData {
    sessionId: string;
    interviewId: string;
    tempUserId: string;
    tempPassword: string; // Added for re-verification/fetching
    jobTitle: string;
}

interface InterviewDetails {
    job_title: string;
    job_description: string;
    status: string;
    candidate_id: string;
    expires_at: string;
}

const InterviewRoom: React.FC = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [session, setSession] = useState<SessionData | null>(null);
    const [details, setDetails] = useState<InterviewDetails | null>(null);

    useEffect(() => {
        // validate session
        const storedSession = sessionStorage.getItem('interview_session_token');
        if (!storedSession) {
            navigate('/interview/login');
            return;
        }

        try {
            const parsedSession: SessionData = JSON.parse(storedSession);
            setSession(parsedSession);
            if (parsedSession.tempUserId && parsedSession.tempPassword) {
                fetchSessionDetails(parsedSession.tempUserId, parsedSession.tempPassword);
            } else {
                navigate('/interview/login');
            }
        } catch (e) {
            console.error('Invalid session token');
            navigate('/interview/login');
        }
    }, [navigate]);

    const fetchSessionDetails = async (userId: string, password: string) => {
        try {
            const { data, error } = await supabase
                .rpc('verify_interview_session', {
                    p_user_id: userId,
                    p_password: password
                });

            if (error) throw error;
            if (!data) throw new Error('Session not found');

            // Check expiry again just in case
            if (new Date(data.expires_at) < new Date()) {
                alert('Session expired');
                handleLogout();
                return;
            }

            setDetails(data);
        } catch (error) {
            console.error('Error fetching session details:', error);
            navigate('/interview/login');
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        sessionStorage.removeItem('interview_session_token');
        navigate('/interview/login');
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#0F1117] flex items-center justify-center text-blue-500">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="animate-spin" size={48} />
                    <p className="text-gray-400 animate-pulse">Initializing Secure Environment...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0F1117] text-white">
            {/* Header */}
            <header className="border-b border-white/10 bg-[#1E1E2E]/50 backdrop-blur-md sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center font-bold">
                            HAI
                        </div>
                        <span className="font-bold text-lg tracking-tight">HireAI Interview</span>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="hidden md:flex flex-col items-end mr-2">
                            <span className="text-xs text-gray-400">Logged in as</span>
                            <span className="text-sm font-mono text-blue-400">{session?.tempUserId}</span>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-sm text-gray-300 transition-colors"
                        >
                            <LogOut size={16} />
                            <span>Exit Session</span>
                        </button>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Panel: Context */}
                    <div className="lg:col-span-1 space-y-6">
                        <div className="bg-[#1E1E2E] border border-white/10 rounded-2xl p-6 shadow-xl">
                            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                                <Briefcase className="text-blue-500" size={20} />
                                Interview Context
                            </h2>

                            <div className="space-y-6">
                                <div>
                                    <h3 className="text-sm font-medium text-gray-500 mb-2 uppercase tracking-wide">Role</h3>
                                    <div className="text-lg font-semibold text-white">{details?.job_title}</div>
                                </div>

                                <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl">
                                    <div className="flex gap-3">
                                        <CheckCircle2 className="text-blue-400 shrink-0" size={20} />
                                        <div>
                                            <h4 className="font-medium text-blue-200 text-sm mb-1">Session Active</h4>
                                            <p className="text-xs text-blue-300/70">
                                                You are connected to the secure interview environment.
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <h3 className="text-sm font-medium text-gray-500 mb-2 uppercase tracking-wide flex items-center gap-2">
                                        <FileText size={14} /> Description
                                    </h3>
                                    <div className="text-sm text-gray-300 leading-relaxed max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                                        {details?.job_description || "No description provided."}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Panel: Placeholder for future modules */}
                    <div className="lg:col-span-2">
                        <div className="bg-[#1E1E2E] border border-white/10 rounded-2xl p-8 shadow-xl flex flex-col items-center justify-center min-h-[400px] text-center">
                            <div className="w-20 h-20 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center mb-6 shadow-2xl shadow-blue-500/20">
                                <VideoCameraIcon />
                            </div>
                            <h2 className="text-2xl font-bold text-white mb-2">Interview Room Ready</h2>
                            <p className="text-gray-400 max-w-md mx-auto mb-8">
                                The environment is set up. In the next phase, we will integrate the AI Interviewer, camera stream, and question logic here.
                            </p>
                            <div className="flex gap-4">
                                <button className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-medium transition-colors">
                                    Start Camera Check
                                </button>
                                <button className="px-6 py-3 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-xl font-medium transition-colors">
                                    Test Microphone
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

// Simple Icon component
const VideoCameraIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white">
        <path d="m22 8-6 4 6 4V8Z" /><rect width="14" height="12" x="2" y="6" rx="2" ry="2" />
    </svg>
);

export default InterviewRoom;
