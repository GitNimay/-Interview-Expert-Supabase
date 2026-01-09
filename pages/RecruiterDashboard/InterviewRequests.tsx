import React, { useEffect, useState } from 'react';
import { Calendar, User, Briefcase, ChevronRight, CheckCircle, XCircle, FileText, Loader2, X, Clock } from 'lucide-react';
import { supabase } from '../../services/supabaseClient';
import { useAuth } from '../../context/AuthContext';
import { Application } from '../../types';

const InterviewRequests: React.FC = () => {
  const { user } = useAuth();
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Modal States
  const [viewingApp, setViewingApp] = useState<Application | null>(null);
  const [schedulingApp, setSchedulingApp] = useState<Application | null>(null);
  
  // Schedule Form
  const [scheduleData, setScheduleData] = useState({
    date: '',
    startTime: '',
    endTime: ''
  });
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchApplications();
  }, [user]);

  const fetchApplications = async () => {
    if (!user) return;
    try {
      // Fetch applications where the job belongs to this recruiter
      // Explicit FK usage
      const { data, error } = await supabase
        .from('applications')
        .select(`
          *,
          jobs:jobs!fk_applications_job (title, recruiter_id)
        `)
        .eq('status', 'pending')
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Filter locally to ensure ownership (double check due to complex join policy)
      // Note: With alias 'jobs', we access it as app.jobs
      const myApps = data?.filter((app: any) => app.jobs.recruiter_id === user.id) || [];
      setApplications(myApps);
    } catch (error) {
      console.error('Error fetching requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async (appId: string) => {
    if(!confirm("Are you sure you want to reject this candidate?")) return;
    
    try {
      await supabase.from('applications').update({ status: 'rejected' }).eq('id', appId);
      setApplications(prev => prev.filter(app => app.id !== appId));
    } catch (e) {
      console.error(e);
    }
  };

  const handleScheduleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!schedulingApp || !user) return;
    setProcessing(true);

    try {
      const startDateTime = new Date(`${scheduleData.date}T${scheduleData.startTime}`).toISOString();
      const endDateTime = new Date(`${scheduleData.date}T${scheduleData.endTime}`).toISOString();

      if (new Date(endDateTime) <= new Date(startDateTime)) {
        alert("End time must be after start time");
        setProcessing(false);
        return;
      }

      // 1. Update Application Status
      await supabase.from('applications').update({ status: 'accepted' }).eq('id', schedulingApp.id);

      // 2. Create Interview
      await supabase.from('interviews').insert({
        application_id: schedulingApp.id,
        recruiter_id: user.id,
        candidate_id: schedulingApp.candidate_id,
        scheduled_at: startDateTime,
        end_time: endDateTime,
        status: 'scheduled'
      });

      setSchedulingApp(null);
      fetchApplications(); // Refresh list
    } catch (error) {
      console.error('Scheduling failed', error);
      alert('Failed to schedule interview');
    } finally {
      setProcessing(false);
    }
  };

  const openScheduleModal = (app: Application) => {
    setSchedulingApp(app);
    // Set default date to tomorrow
    const tmr = new Date();
    tmr.setDate(tmr.getDate() + 1);
    setScheduleData({
      date: tmr.toISOString().split('T')[0],
      startTime: '10:00',
      endTime: '11:00'
    });
  };

  return (
    <div className="space-y-6">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-white">Interview Inbox</h2>
        <p className="text-sm text-gray-500">Candidate-initiated applications pending your review.</p>
      </div>

      {loading ? (
        <div className="flex justify-center p-12"><Loader2 className="animate-spin text-emerald-500"/></div>
      ) : applications.length === 0 ? (
        <div className="text-center p-12 bg-white/5 rounded-3xl border border-dark-border border-dashed">
          <p className="text-gray-400">No pending applications.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {applications.map((app: any) => (
            <div key={app.id} className="bg-dark-surface p-6 rounded-2xl border border-dark-border hover:border-blue-500/30 transition-all flex items-center justify-between group">
              <div className="flex gap-4">
                <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center text-gray-400">
                  <User size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-white">{app.full_name}</h3>
                  <div className="flex gap-3 mt-1">
                    <span className="flex items-center gap-1 text-[10px] text-gray-500 font-bold uppercase tracking-wider">
                      <Briefcase size={12}/> {app.jobs.title}
                    </span>
                    <span className="flex items-center gap-1 text-[10px] text-gray-500 font-bold uppercase tracking-wider">
                      <Clock size={12}/> {new Date(app.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                 <button 
                  onClick={() => setViewingApp(app)}
                  className="px-4 py-2 bg-white/5 text-gray-300 text-xs font-bold rounded-lg hover:bg-white/10 transition-all"
                 >
                   View App
                 </button>
                 <button 
                  onClick={() => handleReject(app.id)}
                  className="p-2 bg-red-500/10 text-red-500 rounded-lg hover:bg-red-500/20 transition-all"
                 >
                   <XCircle size={18} />
                 </button>
                 <button 
                   onClick={() => openScheduleModal(app)}
                   className="px-4 py-2 bg-emerald-600 text-white text-xs font-bold rounded-lg hover:bg-emerald-700 transition-all flex items-center gap-2"
                 >
                   Accept <ChevronRight size={14} />
                 </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* View Application Modal */}
      {viewingApp && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
           <div className="bg-[#121212] border border-[#2a2a2a] w-full max-w-md rounded-3xl p-6 relative shadow-2xl transform transition-all">
             <button 
               onClick={() => setViewingApp(null)}
               className="absolute top-5 right-5 text-gray-500 hover:text-white transition-colors"
             >
               <X size={20} />
             </button>
             
             <h3 className="text-xl font-bold text-white mb-6">Candidate Application</h3>
             
             <div className="space-y-4">
               {/* Candidate Card */}
               <div className="flex items-center gap-4 p-5 bg-[#1a1a1a] rounded-2xl border border-[#2a2a2a]">
                  <div className="w-12 h-12 bg-emerald-900/50 text-emerald-400 rounded-full flex items-center justify-center font-bold text-lg border border-emerald-500/20 shrink-0">
                    {viewingApp.full_name[0]}
                  </div>
                  <div className="overflow-hidden">
                    <h4 className="font-bold text-white text-lg leading-tight truncate">{viewingApp.full_name}</h4>
                    <p className="text-sm text-gray-500 mt-1 truncate">{viewingApp.phone}</p>
                  </div>
               </div>

               {/* Details Grid */}
               <div className="grid grid-cols-2 gap-4">
                 <div className="p-4 bg-[#0a0a0a] rounded-2xl border border-[#222]">
                   <div className="text-[10px] uppercase text-gray-500 font-bold tracking-wider mb-1">Experience</div>
                   <div className="text-white text-base font-bold">{viewingApp.years_experience} Years</div>
                 </div>
                 <div className="p-4 bg-[#0a0a0a] rounded-2xl border border-[#222]">
                    <div className="text-[10px] uppercase text-gray-500 font-bold tracking-wider mb-1">Links</div>
                    <div className="flex gap-3 text-sm font-medium">
                      {viewingApp.linkedin_url ? (
                        <a href={viewingApp.linkedin_url} target="_blank" className="text-blue-500 hover:text-blue-400 transition-colors">LinkedIn</a>
                      ) : <span className="text-gray-700 text-xs">No LinkedIn</span>}
                      {viewingApp.portfolio_url && (
                        <a href={viewingApp.portfolio_url} target="_blank" className="text-emerald-500 hover:text-emerald-400 transition-colors">Portfolio</a>
                      )}
                    </div>
                 </div>
               </div>

               {/* Resume Button */}
               <div className="pt-2">
                 <a 
                   href={viewingApp.resume_url} 
                   target="_blank" 
                   rel="noreferrer"
                   className="flex items-center justify-center gap-2 w-full py-4 bg-[#1e293b]/50 border border-blue-900/30 text-blue-400 font-bold rounded-2xl hover:bg-blue-900/20 hover:border-blue-700/50 transition-all group"
                 >
                   <FileText size={18} className="group-hover:scale-110 transition-transform"/> View Resume PDF
                 </a>
               </div>
             </div>
           </div>
        </div>
      )}

      {/* Schedule Interview Modal */}
      {schedulingApp && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
           <div className="bg-dark-surface border border-dark-border w-full max-w-md rounded-3xl p-8 relative shadow-2xl">
             <button 
               onClick={() => setSchedulingApp(null)}
               className="absolute top-6 right-6 text-gray-500 hover:text-white"
             >
               <X size={20} />
             </button>
             
             <h3 className="text-xl font-bold text-white mb-2">Schedule Interview</h3>
             <p className="text-gray-400 text-sm mb-6">Set a time for {schedulingApp.full_name}. This link will expire if the time passes.</p>
             
             <form onSubmit={handleScheduleSubmit} className="space-y-4">
                <div>
                   <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Date</label>
                   <input 
                     type="date"
                     required
                     className="w-full bg-dark-bg border border-dark-border rounded-xl p-3 text-white focus:outline-none focus:border-emerald-500"
                     value={scheduleData.date}
                     onChange={e => setScheduleData({...scheduleData, date: e.target.value})}
                   />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                     <label className="block text-xs font-bold text-gray-400 uppercase mb-2">From</label>
                     <input 
                       type="time"
                       required
                       className="w-full bg-dark-bg border border-dark-border rounded-xl p-3 text-white focus:outline-none focus:border-emerald-500"
                       value={scheduleData.startTime}
                       onChange={e => setScheduleData({...scheduleData, startTime: e.target.value})}
                     />
                  </div>
                  <div>
                     <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Till</label>
                     <input 
                       type="time"
                       required
                       className="w-full bg-dark-bg border border-dark-border rounded-xl p-3 text-white focus:outline-none focus:border-emerald-500"
                       value={scheduleData.endTime}
                       onChange={e => setScheduleData({...scheduleData, endTime: e.target.value})}
                     />
                  </div>
                </div>

                <button 
                  type="submit"
                  disabled={processing}
                  className="w-full py-4 bg-emerald-600 text-white font-bold rounded-2xl hover:bg-emerald-700 mt-4 flex items-center justify-center gap-2"
                >
                  {processing ? <Loader2 className="animate-spin" /> : 'Confirm & Schedule'}
                </button>
             </form>
           </div>
        </div>
      )}
    </div>
  );
};

export default InterviewRequests;