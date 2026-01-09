import React, { useEffect, useState } from 'react';
import { BarChart2, Calendar, Building2, CheckCircle2, ChevronRight, Loader2, Trophy } from 'lucide-react';
import { supabase } from '../../services/supabaseClient';
import { useAuth } from '../../context/AuthContext';
import { Interview } from '../../types';
import InterviewResultModal from '../../components/InterviewResultModal';

interface ExtendedInterview extends Interview {
    job_title: string;
    company_name: string;
}

const InterviewResults: React.FC = () => {
    const { user } = useAuth();
    const [interviews, setInterviews] = useState<ExtendedInterview[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedInterview, setSelectedInterview] = useState<ExtendedInterview | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        if (user) {
            fetchCompletedInterviews();
        }
    }, [user]);

    const fetchCompletedInterviews = async () => {
        try {
            const { data, error } = await supabase
                .from('interviews')
                .select(`
          *,
          applications!fk_interviews_application (
            jobs!fk_applications_job (
              title,
              recruiter_id
            )
          )
        `)
                .eq('candidate_id', user?.id)
                .eq('status', 'completed')
                .order('scheduled_at', { ascending: false });

            if (error) throw error;

            // Extract unique recruiter IDs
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

            const formatted: ExtendedInterview[] = data.map((item: any) => ({
                ...item,
                job_title: item.applications?.jobs?.title || 'Unknown Role',
                company_name: companyMap[item.applications?.jobs?.recruiter_id] || 'Unknown Company'
            }));

            setInterviews(formatted);
        } catch (err) {
            console.error('Error fetching results:', err);
        } finally {
            setLoading(false);
        }
    };

    const getScoreColor = (score?: number) => {
        if (!score) return 'text-gray-400';
        if (score >= 80) return 'text-emerald-500';
        if (score >= 60) return 'text-amber-500';
        return 'text-red-500';
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <Loader2 className="animate-spin text-blue-500" size={32} />
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div>
                <h2 className="text-2xl font-bold text-white mb-2">My Performance & Results</h2>
                <p className="text-gray-500">Detailed AI analysis and scores from your completed interviews.</p>
            </div>

            {interviews.length === 0 ? (
                <div className="bg-dark-surface border border-dark-border rounded-3xl p-12 text-center">
                    <div className="bg-dark-bg w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-600">
                        <BarChart2 size={32} />
                    </div>
                    <h3 className="text-lg font-bold text-white mb-2">No results yet</h3>
                    <p className="text-gray-500 text-sm max-w-xs mx-auto">
                        Complete an interview to see your performance analysis here.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4">
                    {interviews.map((interview) => (
                        <div
                            key={interview.id}
                            className="bg-dark-surface p-6 rounded-2xl border border-dark-border hover:border-blue-500/30 transition-all group"
                        >
                            <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                                <div className="flex items-center gap-4 w-full md:w-auto">
                                    <div className="w-16 h-16 rounded-2xl bg-dark-bg flex items-center justify-center font-bold text-2xl text-white border border-dark-border">
                                        {interview.overall_score ? (
                                            <span className={getScoreColor(interview.overall_score)}>{interview.overall_score}%</span>
                                        ) : (
                                            <span className="text-gray-600">-</span>
                                        )}
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-white text-lg">{interview.job_title}</h3>
                                        <div className="flex items-center gap-2 text-sm text-gray-400">
                                            <Building2 size={14} /> {interview.company_name}
                                            <span className="w-1 h-1 bg-gray-600 rounded-full" />
                                            <Calendar size={14} /> {new Date(interview.scheduled_at).toLocaleDateString()}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-6 w-full md:w-auto justify-between md:justify-end">
                                    <div className="hidden md:flex gap-8 text-center">
                                        <div>
                                            <div className={`font-bold ${getScoreColor(interview.technical_score)}`}>{interview.technical_score || 0}%</div>
                                            <div className="text-[10px] uppercase text-gray-500 font-bold tracking-wider">Technical</div>
                                        </div>
                                        <div>
                                            <div className={`font-bold ${getScoreColor(interview.communication_score)}`}>{interview.communication_score || 0}%</div>
                                            <div className="text-[10px] uppercase text-gray-500 font-bold tracking-wider">Communication</div>
                                        </div>
                                        <div>
                                            <div className={`font-bold ${getScoreColor(interview.behavioral_score)}`}>{interview.behavioral_score || 0}%</div>
                                            <div className="text-[10px] uppercase text-gray-500 font-bold tracking-wider">Behavioral</div>
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => {
                                            setSelectedInterview(interview);
                                            setIsModalOpen(true);
                                        }}
                                        className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl transition-colors shadow-lg shadow-blue-500/20"
                                    >
                                        View Report <ChevronRight size={16} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <InterviewResultModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                interview={selectedInterview}
            />
        </div>
    );
};

export default InterviewResults;
