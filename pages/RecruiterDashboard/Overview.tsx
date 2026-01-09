import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Users, FileSearch, Calendar, Star, Loader2, RefreshCw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../services/supabaseClient';

const Overview: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);

  // Stats
  const [stats, setStats] = useState({
    activeJobs: 0,
    totalCandidates: 0,
    pendingReviews: 0,
    interviewsToday: 0
  });

  const [pipelineData, setPipelineData] = useState<any[]>([]);
  const [recentApplications, setRecentApplications] = useState<any[]>([]);

  useEffect(() => {
    if (user) fetchData();
  }, [user]);

  const fetchData = async () => {
    setLoading(true);
    try {
      // 1. Fetch Stats: Active Jobs Count
      const { count: activeJobs, error: jobError } = await supabase
        .from('jobs')
        .select('*', { count: 'exact', head: true })
        .eq('recruiter_id', user?.id)
        .eq('status', 'active');
      
      if (jobError) console.error("Error fetching jobs:", jobError);

      // 2. Fetch Applications (for Total Candidates, Pending Reviews)
      // Using explicit fk to avoid ambiguity
      const { data: apps, error: appError } = await supabase
        .from('applications')
        .select(`
          id, status, full_name, created_at,
          jobs!fk_applications_job!inner (
            title,
            recruiter_id
          )
        `)
        .eq('jobs.recruiter_id', user?.id)
        .order('created_at', { ascending: false });
          
      if (appError) {
        console.error("Error fetching applications:", appError);
      }
      
      const appsData = apps || [];
      
      const totalCandidates = new Set(appsData.map((a: any) => a.full_name)).size;
      const pendingReviews = appsData.filter((a: any) => a.status === 'pending').length;
      const acceptedApps = appsData.filter((a: any) => a.status === 'accepted').length;

      // 3. Fetch Interviews
      const { data: interviews, error: intError } = await supabase
        .from('interviews')
        .select('id, scheduled_at')
        .eq('recruiter_id', user?.id);

      if (intError) console.error("Error fetching interviews:", intError);
      
      const today = new Date();
      const startOfDay = new Date(today.setHours(0,0,0,0));
      const endOfDay = new Date(today.setHours(23,59,59,999));

      const interviewsToday = (interviews || []).filter((i: any) => {
        const d = new Date(i.scheduled_at);
        return d >= startOfDay && d <= endOfDay;
      }).length;

      setStats({
        activeJobs: activeJobs || 0,
        totalCandidates,
        pendingReviews,
        interviewsToday
      });

      // Pipeline Data
      setPipelineData([
        { name: 'Applied', value: appsData.length, fill: '#3b82f6' },
        { name: 'Screening', value: pendingReviews, fill: '#60a5fa' },
        { name: 'Interview', value: interviews?.length || 0, fill: '#10b981' },
        { name: 'Accepted', value: acceptedApps, fill: '#f59e0b' },
      ]);

      // Recent Applications (Top 5)
      setRecentApplications(appsData.slice(0, 5).map((app: any) => ({
        id: app.id,
        name: app.full_name,
        role: app.jobs?.title || 'Unknown Role',
        status: app.status === 'pending' ? 'Screening' : app.status === 'accepted' ? 'Interview' : 'Rejected',
        score: null // Placeholder as applications don't have score yet
      })));

    } catch (error) {
      console.error('Error fetching recruiter overview:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="flex justify-center p-20"><Loader2 className="animate-spin text-emerald-500" size={32} /></div>;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h2 className="text-3xl font-bold text-white">Welcome, {user?.name || 'Recruiter'}</h2>
          <p className="text-gray-400">Track your hiring pipeline and candidate performance live.</p>
        </div>
        <div className="flex gap-2">
            <button onClick={fetchData} className="p-2 bg-dark-surface border border-dark-border rounded-xl text-gray-400 hover:text-white transition-all">
                <RefreshCw size={18} />
            </button>
            <a href="#/recruiter/jobs" className="px-4 py-2 bg-emerald-600 text-white text-sm font-bold rounded-xl hover:bg-emerald-700 transition-colors flex items-center">
            Create Job Posting
            </a>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Active Jobs', value: stats.activeJobs, icon: FileSearch, color: 'text-blue-500', bg: 'bg-blue-500/10' },
          { label: 'Total Candidates', value: stats.totalCandidates, icon: Users, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
          { label: 'Pending Reviews', value: stats.pendingReviews, icon: Star, color: 'text-amber-500', bg: 'bg-amber-500/10' },
          { label: 'Interviews Today', value: stats.interviewsToday, icon: Calendar, color: 'text-purple-500', bg: 'bg-purple-500/10' },
        ].map((stat, i) => (
          <div key={i} className="bg-dark-surface p-5 rounded-2xl border border-dark-border">
            <div className="flex justify-between items-start mb-2">
              <span className="text-gray-400 text-xs font-medium uppercase tracking-wider">{stat.label}</span>
              <div className={`${stat.bg} ${stat.color} p-2 rounded-lg`}>
                <stat.icon size={16} />
              </div>
            </div>
            <div className="text-2xl font-bold text-white">{stat.value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-dark-surface p-6 rounded-3xl border border-dark-border">
          <h3 className="text-lg font-bold text-white mb-6">Hiring Funnel</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={pipelineData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#1f1f1f" />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: '#666', fontSize: 10 }} width={70} />
                <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ backgroundColor: '#121212', border: '1px solid #1f1f1f', borderRadius: '12px' }} />
                <Bar dataKey="value" radius={[0, 10, 10, 0]} barSize={20}>
                  {pipelineData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-dark-surface p-6 rounded-3xl border border-dark-border">
          <h3 className="text-lg font-bold text-white mb-6">Recent Applications</h3>
          <div className="space-y-4">
            {recentApplications.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No applications received yet.</p>
            ) : (
                recentApplications.map((cand, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-dark-border/50">
                    <div className="flex gap-3 items-center">
                    <div className="w-10 h-10 bg-dark-bg border border-dark-border rounded-full flex items-center justify-center font-bold text-emerald-500">
                        {cand.name[0]}
                    </div>
                    <div>
                        <div className="font-semibold text-sm text-white">{cand.name}</div>
                        <div className="text-xs text-gray-500">{cand.role}</div>
                    </div>
                    </div>
                    <div className="flex items-center gap-4">
                    {cand.score && (
                        <div className="text-right">
                            <div className="text-xs font-bold text-blue-500">{cand.score}%</div>
                            <div className="text-[10px] uppercase text-gray-600">Score</div>
                        </div>
                    )}
                    <div className={`text-[10px] px-2 py-1 rounded-md font-bold uppercase ${
                        cand.status === 'Interview' ? 'bg-emerald-500/10 text-emerald-500' : 
                        cand.status === 'Screening' ? 'bg-blue-500/10 text-blue-500' : 'bg-gray-500/10 text-gray-500'
                    }`}>
                        {cand.status}
                    </div>
                    </div>
                </div>
                ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Overview;