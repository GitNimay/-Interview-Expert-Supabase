import React, { useState, useEffect } from 'react';
import { Search, Filter, ExternalLink, Mail, CheckCircle, XCircle, FileText, Calendar, Clock, ChevronRight, Loader2, User, Briefcase } from 'lucide-react';
import { supabase } from '../../services/supabaseClient';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

type FilterTab = 'applied' | 'scheduled' | 'completed';

interface CandidateDisplay {
  id: string; // application_id or interview_id
  candidate_id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  date: string; // Applied date or Scheduled date
  score?: number;
  experience?: string;
  resume_url?: string;
}

const CandidateManagement: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<FilterTab>('applied');
  const [candidates, setCandidates] = useState<CandidateDisplay[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user, activeTab]);

  const fetchData = async () => {
    setLoading(true);
    setCandidates([]);

    try {
      if (activeTab === 'applied') {
        // Fetch pending applications
        const { data, error } = await supabase
          .from('applications')
          .select(`
            id,
            candidate_id,
            full_name,
            years_experience,
            resume_url,
            status,
            created_at,
            jobs!fk_applications_job!inner (
              title,
              recruiter_id
            ),
            profiles!fk_applications_candidate (email)
          `)
          .eq('jobs.recruiter_id', user?.id)
          .eq('status', 'pending')
          .order('created_at', { ascending: false });

        if (error) throw error;

        const formatted = data.map((app: any) => ({
          id: app.id,
          candidate_id: app.candidate_id,
          name: app.full_name,
          email: app.profiles?.email || 'N/A',
          role: app.jobs?.title,
          status: app.status,
          date: app.created_at,
          experience: app.years_experience,
          resume_url: app.resume_url
        }));
        setCandidates(formatted);

      } else if (activeTab === 'scheduled') {
        // Fetch interviews
        const { data, error } = await supabase
          .from('interviews')
          .select(`
            id,
            candidate_id,
            scheduled_at,
            status,
            applications!fk_interviews_application (
              full_name,
              resume_url,
              jobs!fk_applications_job (title)
            ),
            profiles!fk_interviews_candidate (email)
          `)
          .eq('recruiter_id', user?.id)
          .eq('status', 'scheduled')
          .order('scheduled_at', { ascending: true });

        if (error) throw error;

        const formatted = data.map((int: any) => ({
          id: int.id,
          candidate_id: int.candidate_id,
          name: int.applications?.full_name || 'Unknown',
          email: int.profiles?.email || 'N/A',
          role: int.applications?.jobs?.title || 'Unknown Role',
          status: 'Scheduled',
          date: int.scheduled_at,
          resume_url: int.applications?.resume_url
        }));
        setCandidates(formatted);

      } else if (activeTab === 'completed') {
        // Fetch completed interviews
        const { data, error } = await supabase
          .from('interviews')
          .select(`
            id,
            candidate_id,
            scheduled_at,
            status,
            applications!fk_interviews_application (
              full_name,
              jobs!fk_applications_job (title)
            ),
            profiles!fk_interviews_candidate (email)
          `)
          .eq('recruiter_id', user?.id)
          .eq('status', 'completed')
          .order('scheduled_at', { ascending: false });

        if (error) throw error;

        const formatted = data.map((int: any) => ({
          id: int.id, // Interview ID used for report
          candidate_id: int.candidate_id,
          name: int.applications?.full_name || 'Unknown',
          email: int.profiles?.email || 'N/A',
          role: int.applications?.jobs?.title || 'Unknown Role',
          status: 'Completed',
          date: int.scheduled_at
        }));
        setCandidates(formatted);
      }
    } catch (err: any) {
      console.error('Error fetching candidates:', err.message || err);
    } finally {
      setLoading(false);
    }
  };

  const filteredCandidates = candidates.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.role.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-bold text-white">Talent Directory</h2>
          <p className="text-sm text-gray-500">Manage candidates across different stages.</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex p-1 bg-dark-surface border border-dark-border rounded-xl w-full max-w-md">
        <button
          onClick={() => setActiveTab('applied')}
          className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${activeTab === 'applied' ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-400 hover:text-white'
            }`}
        >
          Applied
        </button>
        <button
          onClick={() => setActiveTab('scheduled')}
          className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${activeTab === 'scheduled' ? 'bg-amber-600 text-white shadow-lg' : 'text-gray-400 hover:text-white'
            }`}
        >
          Scheduled
        </button>
        <button
          onClick={() => setActiveTab('completed')}
          className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${activeTab === 'completed' ? 'bg-emerald-600 text-white shadow-lg' : 'text-gray-400 hover:text-white'
            }`}
        >
          Completed
        </button>
      </div>

      {/* Search & List */}
      <div className="flex gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${activeTab} candidates...`}
            className="w-full bg-dark-surface border border-dark-border rounded-xl py-3 pl-12 pr-4 text-sm focus:outline-none focus:border-emerald-500/50 transition-all text-white"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="animate-spin text-blue-500" size={32} /></div>
      ) : filteredCandidates.length === 0 ? (
        <div className="text-center py-20 bg-white/5 rounded-3xl border border-dark-border border-dashed">
          <p className="text-gray-400">No candidates found in {activeTab} stage.</p>
        </div>
      ) : (
        <div className="bg-dark-surface border border-dark-border rounded-3xl overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-white/5 border-b border-dark-border">
              <tr>
                <th className="px-6 py-4 text-xs font-bold uppercase text-gray-500 tracking-wider">Candidate</th>
                <th className="px-6 py-4 text-xs font-bold uppercase text-gray-500 tracking-wider">Role & Details</th>
                <th className="px-6 py-4 text-xs font-bold uppercase text-gray-500 tracking-wider">
                  {activeTab === 'applied' ? 'Applied On' : activeTab === 'scheduled' ? 'Scheduled For' : 'Completed On'}
                </th>
                <th className="px-6 py-4 text-xs font-bold uppercase text-gray-500 tracking-wider">Status</th>
                {activeTab === 'completed' && (
                  <th className="px-6 py-4 text-xs font-bold uppercase text-gray-500 tracking-wider text-right">Result</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-border">
              {filteredCandidates.map((cand) => (
                <tr key={cand.id} className="hover:bg-white/5 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white ${activeTab === 'completed' ? 'bg-emerald-600' : activeTab === 'scheduled' ? 'bg-amber-600' : 'bg-blue-600'
                        }`}>
                        {cand.name[0]}
                      </div>
                      <div>
                        <div className="text-sm font-bold text-white">{cand.name}</div>
                        <div className="text-xs text-gray-500">{cand.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-1">
                      <span className="text-sm font-medium text-white flex items-center gap-2">
                        <Briefcase size={14} className="text-gray-500" /> {cand.role}
                      </span>
                      {activeTab === 'applied' && cand.experience && (
                        <span className="text-xs text-gray-400 ml-5">{cand.experience} Years Exp.</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-400">
                    <div className="flex items-center gap-2">
                      <Calendar size={14} />
                      {new Date(cand.date).toLocaleDateString()}
                    </div>
                    {activeTab !== 'applied' && (
                      <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                        <Clock size={12} />
                        {new Date(cand.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-md border text-[10px] font-bold uppercase ${activeTab === 'completed' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500' :
                      activeTab === 'scheduled' ? 'bg-amber-500/10 border-amber-500/20 text-amber-500' :
                        'bg-blue-500/10 border-blue-500/20 text-blue-500'
                      }`}>
                      {cand.status}
                    </span>
                  </td>

                  {activeTab === 'completed' && (
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-3">
                        <div className="flex items-center gap-2 text-xs text-emerald-500 font-medium px-4 py-2 bg-emerald-500/10 rounded-xl border border-emerald-500/20">
                          <CheckCircle size={14} /> Completed
                        </div>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default CandidateManagement;