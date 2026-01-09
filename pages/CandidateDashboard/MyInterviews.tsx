import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, Video, ChevronRight, AlertCircle, CheckCircle2, Loader2, Building2, BarChart2 } from 'lucide-react';
import { supabase } from '../../services/supabaseClient';
import { useAuth } from '../../context/AuthContext';
import { Interview } from '../../types';
import InterviewResultModal from '../../components/InterviewResultModal';
import InterviewSessionModal from '../../components/InterviewSessionModal';
import { createSession } from '../../services/sessionService';

interface ExtendedInterview extends Interview {
  job_title: string;
  company_name: string;
  description: string;
}

const MyInterviews: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [interviews, setInterviews] = useState<ExtendedInterview[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedInterview, setSelectedInterview] = useState<ExtendedInterview | null>(null);
  const [isResultModalOpen, setIsResultModalOpen] = useState(false);
  const [isSessionModalOpen, setIsSessionModalOpen] = useState(false);
  const [sessionData, setSessionData] = useState<{ userId: string; password?: string; visitLink?: string } | null>(null);
  const [sessionLoading, setSessionLoading] = useState(false);

  useEffect(() => {
    if (user) {
      fetchInterviews();
    }
  }, [user]);

  const fetchInterviews = async () => {
    try {
      // Fetch interviews joined with applications -> jobs
      // We use explicit constraint names (!fk_...) to disambiguate relationships
      const { data, error } = await supabase
        .from('interviews')
        .select(`
          *,
          applications!fk_interviews_application (
            jobs!fk_applications_job (
              title,
              description,
              recruiter_id
            )
          )
        `)
        .eq('candidate_id', user?.id)
        .order('scheduled_at', { ascending: true });

      if (error) throw error;

      // Extract unique recruiter IDs to fetch company names
      const recruiterIds = Array.from(new Set(
        data?.map((item: any) => item.applications?.jobs?.recruiter_id).filter(Boolean)
      ));

      const companyMap: Record<string, string> = {};
      if (recruiterIds.length > 0) {
        const { data: profiles } = await supabase
          .from('profiles')
          .select('id, company_name')
          .in('id', recruiterIds);

        profiles?.forEach((p: any) => {
          companyMap[p.id] = p.company_name || 'Unknown Company';
        });
      }

      // Transform data
      const formattedInterviews: ExtendedInterview[] = data.map((item: any) => ({
        ...item,
        job_title: item.applications?.jobs?.title || 'Unknown Role',
        description: item.applications?.jobs?.description || '',
        company_name: companyMap[item.applications?.jobs?.recruiter_id] || 'Unknown Company'
      }));

      setInterviews(formattedInterviews);
    } catch (err: any) {
      console.error('Error fetching interviews:', err.message || err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTimeRange = (start: string, end?: string) => {
    const startTime = new Date(start).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    const endTime = end
      ? new Date(end).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
      : '...';
    return `${startTime} - ${endTime}`;
  };

  const handleJoinRoom = async (interview: ExtendedInterview) => {
    setSessionLoading(true);
    setIsSessionModalOpen(true);
    setSessionData(null); // Clear previous data

    if (!user) return;

    try {
      // Generate credentials and create session in DB
      const session = await createSession(
        user.id,
        interview.id,
        interview.job_title,
        interview.description
      );

      if (session) {
        setSessionData({
          userId: session.temp_user_id,
          password: session.temp_password,
          visitLink: 'https://placeholder-interview-portal.com' // TODO: Replace with the actual portal URL when available
        });
      }
    } catch (error) {
      console.error("Error generating session:", error);
    } finally {
      setSessionLoading(false);
    }
  };

  const handleViewResults = (interview: ExtendedInterview) => {
    setSelectedInterview(interview);
    setIsResultModalOpen(true);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="animate-spin text-blue-500" size={32} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-white">My Interviews</h2>
        <p className="text-sm text-gray-500">Track your interview schedule and join upcoming sessions.</p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {interviews.map((interview) => (
          <div
            key={interview.id}
            className={`bg-dark-surface p-6 rounded-2xl border transition-all ${interview.status === 'scheduled'
              ? 'border-blue-500/30 bg-blue-500/[0.02]'
              : 'border-dark-border'
              }`}
          >
            <div className="flex flex-col md:flex-row justify-between md:items-center gap-6">
              <div className="flex items-start gap-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-xl ${interview.status === 'scheduled' ? 'bg-blue-600 text-white' : 'bg-dark-bg text-gray-500'
                  }`}>
                  {interview.company_name[0]}
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-bold text-white text-lg">{interview.job_title}</h3>
                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${interview.status === 'scheduled' ? 'bg-blue-500/10 text-blue-500' :
                      interview.status === 'pending' ? 'bg-amber-500/10 text-amber-500' :
                        'bg-emerald-500/10 text-emerald-500'
                      }`}>
                      {interview.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-400 mb-3">
                    <Building2 size={14} /> {interview.company_name}
                  </div>

                  <div className="flex flex-wrap gap-4">
                    <div className="flex items-center gap-1.5 text-xs text-gray-300 bg-white/5 px-3 py-1.5 rounded-lg border border-white/10">
                      <Calendar size={14} className="text-blue-500" /> {formatDate(interview.scheduled_at)}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-gray-300 bg-white/5 px-3 py-1.5 rounded-lg border border-white/10">
                      <Clock size={14} className="text-blue-500" /> {formatTimeRange(interview.scheduled_at, interview.end_time)}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {interview.status === 'scheduled' && (
                  <button
                    onClick={() => handleJoinRoom(interview)}
                    className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white text-sm font-bold rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/20"
                  >
                    <Video size={18} /> Join Interview
                  </button>
                )}
                {interview.status === 'pending' && (
                  <div className="flex items-center gap-2 text-xs text-amber-500 font-medium px-4 py-2 bg-amber-500/10 rounded-xl border border-amber-500/20">
                    <AlertCircle size={14} /> Awaiting Recruiter Confirmation
                  </div>
                )}
                {interview.status === 'completed' && (
                  <>
                    <div className="flex items-center gap-2 text-xs text-emerald-500 font-medium px-4 py-2 bg-emerald-500/10 rounded-xl border border-emerald-500/20">
                      <CheckCircle2 size={14} /> Completed
                    </div>
                    <button
                      onClick={() => handleViewResults(interview)}
                      className="flex items-center gap-2 px-6 py-2.5 bg-dark-bg border border-dark-border text-white text-sm font-bold rounded-xl hover:bg-white/5 transition-all"
                    >
                      <BarChart2 size={18} className="text-blue-500" /> View Results
                    </button>
                  </>
                )}
              </div>
            </div>

            {interview.status === 'scheduled' && (
              <div className="mt-6 pt-4 border-t border-dark-border flex items-center gap-2 text-[11px] text-gray-500 italic">
                <CheckCircle2 size={12} className="text-emerald-500" /> This interview is confirmed. Please join 5 minutes early to test your equipment.
              </div>
            )}
          </div>
        ))}
      </div>

      {interviews.length === 0 && (
        <div className="bg-dark-surface p-12 rounded-3xl border border-dark-border text-center">
          <div className="bg-dark-bg w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-600">
            <Calendar size={32} />
          </div>
          <h3 className="text-lg font-bold text-white mb-2">No interviews scheduled</h3>
          <p className="text-gray-500 text-sm max-w-xs mx-auto mb-6">
            Once a recruiter accepts your application and schedules a time, it will appear here.
          </p>
          <button
            onClick={() => navigate('/candidate/jobs')}
            className="text-blue-500 font-bold text-sm hover:underline"
          >
            Browse Openings
          </button>
        </div>
      )}

      {/* Result Modal */}
      <InterviewResultModal
        isOpen={isResultModalOpen}
        onClose={() => setIsResultModalOpen(false)}
        interview={selectedInterview}
      />

      {/* Session Modal */}
      <InterviewSessionModal
        isOpen={isSessionModalOpen}
        onClose={() => setIsSessionModalOpen(false)}
        sessionData={sessionData}
        loading={sessionLoading}
      />
    </div>
  );
};

export default MyInterviews;