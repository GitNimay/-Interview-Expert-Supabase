import React, { useState, useEffect } from 'react';
import { Search, Filter, MapPin, DollarSign, Briefcase, Loader2, X, Upload, Globe, Lock } from 'lucide-react';
import { supabase } from '../../services/supabaseClient';
import { useAuth } from '../../context/AuthContext';
import { Job } from '../../types';

interface JobWithCompany extends Job {
  company_name: string;
}

const JobDiscovery: React.FC = () => {
  const { user } = useAuth();
  const [jobs, setJobs] = useState<JobWithCompany[]>([]);
  const [appliedJobIds, setAppliedJobIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  // Application Modal State
  const [selectedJob, setSelectedJob] = useState<JobWithCompany | null>(null);
  const [applying, setApplying] = useState(false);
  const [appForm, setAppForm] = useState({
    full_name: user?.name || '',
    phone: '',
    years_experience: '',
    linkedin_url: '',
    portfolio_url: '',
    resume: null as File | null
  });

  useEffect(() => {
    fetchJobsAndApplications();
  }, [user]);

  const fetchJobsAndApplications = async () => {
    if (!user) return;
    try {
      // 1. Fetch Jobs
      const { data: jobsData, error: jobsError } = await supabase
        .from('jobs')
        .select('*')
        .eq('status', 'active')
        .order('created_at', { ascending: false });

      if (jobsError) throw jobsError;

      // 2. Fetch Profiles for Company Names manually (to avoid complex join issues)
      const recruiterIds = Array.from(new Set((jobsData || []).map((j: Job) => j.recruiter_id)));
      let companyMap: Record<string, string> = {};

      if (recruiterIds.length > 0) {
        const { data: profilesData } = await supabase
          .from('profiles')
          .select('id, company_name')
          .in('id', recruiterIds);
        
        profilesData?.forEach((p: any) => {
          companyMap[p.id] = p.company_name;
        });
      }

      // 3. Fetch user's applications
      const { data: appsData, error: appsError } = await supabase
        .from('applications')
        .select('job_id')
        .eq('candidate_id', user.id);

      if (appsError) throw appsError;

      // 4. Process and Filter Jobs
      const formattedJobs = (jobsData || [])
        .map((job: any) => ({
          ...job,
          company_name: companyMap[job.recruiter_id] || 'Unknown Company',
          visibility: job.visibility || 'global' // Default to global if undefined
        }))
        .filter((job: JobWithCompany) => {
          // Visibility Logic:
          // 1. Show if Global
          // 2. Show if Private AND target_candidate_email matches current user email
          if (job.visibility === 'global') return true;
          if (job.visibility === 'private' && job.target_candidate_email === user.email) return true;
          return false;
        });

      setJobs(formattedJobs);
      setAppliedJobIds(new Set(appsData?.map(app => app.job_id)));
    } catch (error: any) {
      console.error('Error fetching data:', error.message || error);
    } finally {
      setLoading(false);
    }
  };

  const handleApplyClick = (job: JobWithCompany) => {
    setSelectedJob(job);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setAppForm({ ...appForm, resume: e.target.files[0] });
    }
  };

  const submitApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJob || !user || !appForm.resume) {
      alert('Please fill all fields and upload a resume');
      return;
    }
    
    setApplying(true);

    try {
      // 1. Upload Resume
      const fileExt = appForm.resume.name.split('.').pop() || 'pdf';
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage
        .from('resumes')
        .upload(fileName, appForm.resume, {
          cacheControl: '3600',
          upsert: true
        });

      if (uploadError) throw new Error(`Resume upload failed: ${uploadError.message}`);

      const { data: urlData } = supabase.storage.from('resumes').getPublicUrl(fileName);
      const resumeUrl = urlData.publicUrl;

      // 2. Create Application Record
      const { error: dbError } = await supabase.from('applications').insert({
        job_id: selectedJob.id,
        candidate_id: user.id,
        full_name: appForm.full_name,
        phone: appForm.phone,
        years_experience: appForm.years_experience,
        linkedin_url: appForm.linkedin_url,
        portfolio_url: appForm.portfolio_url,
        resume_url: resumeUrl,
        status: 'pending'
      });

      if (dbError) throw new Error(`Database error: ${dbError.message}`);

      // Success
      setAppliedJobIds(prev => {
        const next = new Set(prev);
        next.add(selectedJob.id);
        return next;
      });
      
      alert('Application submitted successfully!');
      setSelectedJob(null);
      // Reset resume but keep other details for convenience
      setAppForm(prev => ({ ...prev, resume: null }));

    } catch (error: any) {
      console.error('Application failed:', error);
      alert('Failed to apply: ' + (error.message || 'Unknown error'));
    } finally {
      setApplying(false);
    }
  };

  const filteredJobs = jobs.filter(job => 
    job.title.toLowerCase().includes(search.toLowerCase()) || 
    job.company_name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4">
        <h2 className="text-2xl font-bold text-white">Find Your Next Role</h2>
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
            <input 
              type="text" 
              placeholder="Search by role, company..."
              className="w-full bg-dark-surface border border-dark-border rounded-xl py-3 pl-12 pr-4 text-sm focus:outline-none focus:border-blue-500/50 transition-all text-white"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button className="px-4 py-3 bg-dark-surface border border-dark-border rounded-xl text-gray-400 hover:text-white flex items-center gap-2">
            <Filter size={18} /> Filters
          </button>
        </div>
      </div>

      {loading ? (
         <div className="flex justify-center p-12"><Loader2 className="animate-spin text-blue-500" /></div>
      ) : filteredJobs.length === 0 ? (
         <div className="text-center p-12"><p className="text-gray-500">No active jobs found for you.</p></div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredJobs.map(job => {
            const isApplied = appliedJobIds.has(job.id);
            return (
              <div key={job.id} className={`bg-dark-surface p-6 rounded-2xl border transition-all group ${
                job.visibility === 'private' ? 'border-amber-500/30 bg-amber-500/[0.02]' : 'border-dark-border hover:border-blue-500/30'
              }`}>
                <div className="flex justify-between items-start">
                  <div className="flex gap-4">
                    <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center font-bold text-blue-500 text-xl border border-white/5">
                      {job.company_name[0]}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-white group-hover:text-blue-500 transition-colors">{job.title}</h3>
                        {job.visibility === 'private' && (
                          <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-[10px] text-amber-500 font-bold uppercase">
                            <Lock size={10} /> Private Invite
                          </div>
                        )}
                      </div>
                      <div className="flex gap-4 mt-1">
                        <span className="flex items-center gap-1 text-xs text-gray-500"><Briefcase size={14}/> {job.company_name}</span>
                        <span className="flex items-center gap-1 text-xs text-gray-500"><DollarSign size={14}/> {job.salary}</span>
                        <span className="flex items-center gap-1 text-xs text-emerald-500 font-medium">
                          {job.experience_level === 'Custom' ? `${job.custom_experience_years} Years` : job.experience_level}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <button 
                      disabled={isApplied}
                      onClick={() => handleApplyClick(job)}
                      className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
                        isApplied 
                          ? 'bg-emerald-500/20 text-emerald-500 cursor-not-allowed' 
                          : 'bg-blue-600 hover:bg-blue-700 text-white'
                      }`}
                    >
                      {isApplied ? 'Applied' : 'Apply Now'}
                    </button>
                  </div>
                </div>
                <p className="mt-4 text-sm text-gray-400 line-clamp-2">{job.description}</p>
              </div>
            );
          })}
        </div>
      )}

      {/* Application Form Modal */}
      {selectedJob && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-dark-surface border border-dark-border w-full max-w-lg rounded-3xl p-8 relative shadow-2xl max-h-[90vh] overflow-y-auto">
            <button 
              onClick={() => setSelectedJob(null)}
              className="absolute top-6 right-6 text-gray-500 hover:text-white"
            >
              <X size={20} />
            </button>
            
            <h3 className="text-xl font-bold text-white mb-1">Apply for {selectedJob.title}</h3>
            <p className="text-sm text-gray-500 mb-6">at {selectedJob.company_name}</p>
            
            <form onSubmit={submitApplication} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Full Name</label>
                <input 
                  required
                  className="w-full bg-dark-bg border border-dark-border rounded-xl p-3 text-white focus:outline-none focus:border-blue-500"
                  value={appForm.full_name}
                  onChange={e => setAppForm({...appForm, full_name: e.target.value})}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                   <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Phone</label>
                   <input 
                    required
                    className="w-full bg-dark-bg border border-dark-border rounded-xl p-3 text-white focus:outline-none focus:border-blue-500"
                    value={appForm.phone}
                    onChange={e => setAppForm({...appForm, phone: e.target.value})}
                   />
                </div>
                <div>
                   <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Years Exp.</label>
                   <input 
                    required
                    type="number"
                    className="w-full bg-dark-bg border border-dark-border rounded-xl p-3 text-white focus:outline-none focus:border-blue-500"
                    value={appForm.years_experience}
                    onChange={e => setAppForm({...appForm, years_experience: e.target.value})}
                   />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Resume (PDF)</label>
                <div className="relative">
                  <input 
                    type="file" 
                    accept=".pdf"
                    required
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <div className="w-full bg-dark-bg border border-dashed border-dark-border rounded-xl p-4 flex flex-col items-center justify-center text-gray-500 hover:bg-white/5 transition-colors">
                    <Upload size={20} className="mb-2"/>
                    <span className="text-xs">{appForm.resume ? appForm.resume.name : "Click to upload PDF"}</span>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-2">LinkedIn (Optional)</label>
                <input 
                  className="w-full bg-dark-bg border border-dark-border rounded-xl p-3 text-white focus:outline-none focus:border-blue-500"
                  value={appForm.linkedin_url}
                  onChange={e => setAppForm({...appForm, linkedin_url: e.target.value})}
                  placeholder="https://linkedin.com/in/..."
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Portfolio (Optional)</label>
                <input 
                  className="w-full bg-dark-bg border border-dark-border rounded-xl p-3 text-white focus:outline-none focus:border-blue-500"
                  value={appForm.portfolio_url}
                  onChange={e => setAppForm({...appForm, portfolio_url: e.target.value})}
                  placeholder="https://myportfolio.com"
                />
              </div>

              <button 
                type="submit"
                disabled={applying}
                className="w-full py-4 bg-blue-600 text-white font-bold rounded-2xl hover:bg-blue-700 mt-4 flex items-center justify-center gap-2"
              >
                {applying ? <Loader2 className="animate-spin" /> : 'Submit Application'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobDiscovery;