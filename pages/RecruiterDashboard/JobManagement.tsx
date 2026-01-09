import React, { useState, useEffect } from 'react';
import { Plus, MoreVertical, Users, Clock, Globe, X, CheckCircle, Loader2, Lock } from 'lucide-react';
import { supabase } from '../../services/supabaseClient';
import { useAuth } from '../../context/AuthContext';
import { Job } from '../../types';

const JobManagement: React.FC = () => {
  const { user } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    salary: '',
    experience_level: 'Fresher' as 'Internship' | 'Fresher' | 'Experienced' | 'Custom',
    custom_experience_years: '',
    visibility: 'global' as 'global' | 'private',
    target_candidate_email: ''
  });

  const fetchJobs = async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from('jobs')
        .select('*')
        .eq('recruiter_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setJobs(data || []);
    } catch (error) {
      console.error('Error fetching jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSubmitting(true);

    try {
      const { error } = await supabase.from('jobs').insert({
        recruiter_id: user.id,
        title: formData.title,
        description: formData.description,
        salary: formData.salary,
        experience_level: formData.experience_level,
        custom_experience_years: formData.experience_level === 'Custom' ? parseInt(formData.custom_experience_years) : null,
        status: 'active',
        visibility: formData.visibility,
        target_candidate_email: formData.visibility === 'private' ? formData.target_candidate_email : null
      });

      if (error) throw error;

      setShowModal(false);
      setShowSuccess(true);
      fetchJobs();
      setFormData({
        title: '',
        description: '',
        salary: '',
        experience_level: 'Fresher',
        custom_experience_years: '',
        visibility: 'global',
        target_candidate_email: ''
      });
    } catch (error) {
      console.error('Error creating job:', error);
      alert('Failed to post job');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 relative">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-2xl font-bold text-white">Manage Openings</h2>
          <p className="text-sm text-gray-500">Create and monitor your active job listings.</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white text-sm font-bold rounded-xl hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-500/20"
        >
          <Plus size={18} /> New Job
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center p-12"><Loader2 className="animate-spin text-emerald-500" /></div>
      ) : jobs.length === 0 ? (
        <div className="text-center p-12 border border-dark-border border-dashed rounded-3xl bg-white/5">
          <p className="text-gray-400">No jobs posted yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {jobs.map(job => (
            <div key={job.id} className="bg-dark-surface p-6 rounded-2xl border border-dark-border hover:border-emerald-500/30 transition-all flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
                  job.status === 'active' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500' :
                  'bg-gray-500/10 border-gray-500/30 text-gray-400'
                }`}>
                  {job.visibility === 'private' ? <Lock size={18} /> : <Globe size={18} />}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-white">{job.title}</h3>
                    {job.visibility === 'private' && (
                      <span className="text-[10px] bg-amber-500/10 text-amber-500 px-2 py-0.5 rounded border border-amber-500/20">Private</span>
                    )}
                  </div>
                  <div className="flex gap-3 mt-1">
                    <span className="text-[10px] uppercase font-bold text-gray-600 tracking-wider flex items-center gap-1">
                      <Clock size={12}/> {new Date(job.created_at).toLocaleDateString()}
                    </span>
                    <span className="text-[10px] uppercase font-bold text-emerald-500 tracking-wider">
                      • {job.experience_level === 'Custom' ? `${job.custom_experience_years} Years` : job.experience_level}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${
                     job.status === 'active' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'
                  }`}>
                    {job.status}
                  </span>
                  <button className="p-2 text-gray-500 hover:text-white transition-all"><MoreVertical size={18} /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* New Job Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-dark-surface border border-dark-border w-full max-w-lg rounded-3xl p-8 relative shadow-2xl max-h-[90vh] overflow-y-auto">
            <button 
              onClick={() => setShowModal(false)}
              className="absolute top-6 right-6 text-gray-500 hover:text-white"
            >
              <X size={20} />
            </button>
            
            <h3 className="text-xl font-bold text-white mb-6">Create New Job</h3>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Job Visibility</label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setFormData({...formData, visibility: 'global'})}
                    className={`p-3 rounded-xl border text-sm font-bold flex items-center justify-center gap-2 transition-all ${
                      formData.visibility === 'global' 
                      ? 'bg-emerald-500/10 border-emerald-500 text-emerald-500' 
                      : 'bg-dark-bg border-dark-border text-gray-400'
                    }`}
                  >
                    <Globe size={16} /> Global Job
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({...formData, visibility: 'private'})}
                    className={`p-3 rounded-xl border text-sm font-bold flex items-center justify-center gap-2 transition-all ${
                      formData.visibility === 'private' 
                      ? 'bg-amber-500/10 border-amber-500 text-amber-500' 
                      : 'bg-dark-bg border-dark-border text-gray-400'
                    }`}
                  >
                    <Lock size={16} /> Private Job
                  </button>
                </div>
                <p className="text-[10px] text-gray-500 mt-2">
                  {formData.visibility === 'global' 
                    ? 'Anyone on the platform can view and apply for this job.' 
                    : 'Only the candidate with the specified email can view and apply.'}
                </p>
              </div>

              {formData.visibility === 'private' && (
                <div className="animate-in fade-in slide-in-from-top-2">
                  <label className="block text-xs font-bold text-amber-500 uppercase mb-2">Candidate Email (Required)</label>
                  <input 
                    type="email"
                    required
                    className="w-full bg-dark-bg border border-amber-500/50 rounded-xl p-3 text-white focus:outline-none focus:border-amber-500"
                    value={formData.target_candidate_email}
                    onChange={e => setFormData({...formData, target_candidate_email: e.target.value})}
                    placeholder="candidate@example.com"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Job Title</label>
                <input 
                  required
                  className="w-full bg-dark-bg border border-dark-border rounded-xl p-3 text-white focus:outline-none focus:border-emerald-500"
                  value={formData.title}
                  onChange={e => setFormData({...formData, title: e.target.value})}
                  placeholder="e.g. Senior Product Designer"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Job Description</label>
                <textarea 
                  required
                  className="w-full bg-dark-bg border border-dark-border rounded-xl p-3 text-white focus:outline-none focus:border-emerald-500 h-24"
                  value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                  placeholder="Key responsibilities and requirements..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Salary Range</label>
                  <input 
                    required
                    className="w-full bg-dark-bg border border-dark-border rounded-xl p-3 text-white focus:outline-none focus:border-emerald-500"
                    value={formData.salary}
                    onChange={e => setFormData({...formData, salary: e.target.value})}
                    placeholder="$100k - $120k"
                  />
                </div>
                <div>
                   <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Experience</label>
                   <select 
                    className="w-full bg-dark-bg border border-dark-border rounded-xl p-3 text-white focus:outline-none focus:border-emerald-500"
                    value={formData.experience_level}
                    onChange={e => setFormData({...formData, experience_level: e.target.value as any})}
                   >
                     <option value="Internship">Internship</option>
                     <option value="Fresher">Fresher</option>
                     <option value="Experienced">Experienced</option>
                     <option value="Custom">Custom</option>
                   </select>
                </div>
              </div>

              {formData.experience_level === 'Custom' && (
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Years Required</label>
                  <input 
                    type="number"
                    required
                    className="w-full bg-dark-bg border border-dark-border rounded-xl p-3 text-white focus:outline-none focus:border-emerald-500"
                    value={formData.custom_experience_years}
                    onChange={e => setFormData({...formData, custom_experience_years: e.target.value})}
                    placeholder="e.g. 5"
                  />
                </div>
              )}

              <button 
                type="submit"
                disabled={submitting}
                className="w-full py-4 bg-emerald-600 text-white font-bold rounded-2xl hover:bg-emerald-700 mt-4 flex items-center justify-center gap-2"
              >
                {submitting ? <Loader2 className="animate-spin" /> : 'Post Job'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {showSuccess && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-dark-surface border border-dark-border w-full max-w-sm rounded-3xl p-8 flex flex-col items-center text-center shadow-2xl">
            <div className="w-16 h-16 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mb-6">
              <CheckCircle size={32} />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Job Posted!</h3>
            <p className="text-gray-400 text-sm mb-6">Your job listing is now live and candidates can start applying.</p>
            <button 
              onClick={() => setShowSuccess(false)}
              className="px-8 py-3 bg-white text-black font-bold rounded-xl hover:bg-gray-200 transition-all"
            >
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobManagement;