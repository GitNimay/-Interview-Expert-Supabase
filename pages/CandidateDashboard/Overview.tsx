import React, { useEffect, useState } from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { Calendar, CheckCircle, TrendingUp, Briefcase, Loader2, RefreshCw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../services/supabaseClient';

const Overview: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  
  // Stats State
  const [stats, setStats] = useState({
    upcoming: 0,
    completed: 0,
    avgScore: 0,
    jobsFound: 0
  });

  // Chart Data State
  const [radarData, setRadarData] = useState<any[]>([]);
  const [trendData, setTrendData] = useState<any[]>([]);
  const [recommendedJobs, setRecommendedJobs] = useState<any[]>([]);

  useEffect(() => {
    if (user) fetchData();
  }, [user]);

  const fetchData = async () => {
    setLoading(true);
    try {
      // 1. Fetch Interviews for Stats & Charts
      const { data: interviews, error: intError } = await supabase
        .from('interviews')
        .select('*')
        .eq('candidate_id', user?.id);

      if (intError) throw intError;

      // 2. Fetch Active Jobs count & recommendations
      const { data: jobs, error: jobError } = await supabase
        .from('jobs')
        .select(`*, profiles:recruiter_id(company_name)`)
        .eq('status', 'active')
        .limit(10); // Fetch a few for recommendations

      if (jobError) throw jobError;

      // --- Process Data ---

      // Stats
      const upcoming = interviews?.filter(i => i.status === 'scheduled').length || 0;
      const completedList = interviews?.filter(i => i.status === 'completed') || [];
      const completed = completedList.length;
      
      const totalScore = completedList.reduce((acc, curr) => acc + (curr.overall_score || 0), 0);
      const avgScore = completed > 0 ? Math.round(totalScore / completed) : 0;
      
      setStats({
        upcoming,
        completed,
        avgScore,
        jobsFound: jobs?.length || 0 // Ideally this would be a count query for all jobs
      });

      // Radar Data (Averages)
      if (completed > 0) {
        const techAvg = Math.round(completedList.reduce((acc, c) => acc + (c.technical_score || 0), 0) / completed);
        const commAvg = Math.round(completedList.reduce((acc, c) => acc + (c.communication_score || 0), 0) / completed);
        const behAvg = Math.round(completedList.reduce((acc, c) => acc + (c.behavioral_score || 0), 0) / completed);
        
        setRadarData([
          { subject: 'Technical', A: techAvg, fullMark: 100 },
          { subject: 'Communication', A: commAvg, fullMark: 100 },
          { subject: 'Behavioral', A: behAvg, fullMark: 100 },
        ]);
      } else {
        // Default empty state
        setRadarData([
          { subject: 'Technical', A: 0, fullMark: 100 },
          { subject: 'Communication', A: 0, fullMark: 100 },
          { subject: 'Behavioral', A: 0, fullMark: 100 },
        ]);
      }

      // Trend Data
      const sortedByDate = [...completedList].sort((a, b) => new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime());
      const trend = sortedByDate.map(i => ({
        name: new Date(i.scheduled_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        score: i.overall_score || 0
      }));
      setTrendData(trend.length > 0 ? trend : [{ name: 'Start', score: 0 }]);

      // Recommended Jobs (Filter Logic could be better, currently just taking top 2 active)
      // Filter out private jobs not for this user
      const validJobs = jobs?.filter((j: any) => 
        j.visibility === 'global' || 
        (j.visibility === 'private' && j.target_candidate_email === user?.email)
      ).slice(0, 3) || [];
      
      setRecommendedJobs(validJobs);

    } catch (error) {
      console.error("Error fetching overview data", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="flex justify-center p-20"><Loader2 className="animate-spin text-blue-500" size={32} /></div>;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h2 className="text-3xl font-bold text-white">Welcome back, {user?.name || 'Candidate'}!</h2>
          <p className="text-gray-400">Here's your live interview readiness.</p>
        </div>
        <button onClick={fetchData} className="p-2 bg-dark-surface border border-dark-border rounded-xl text-gray-400 hover:text-white transition-all">
          <RefreshCw size={18} />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Upcoming', value: stats.upcoming, icon: Calendar, color: 'text-blue-500', bg: 'bg-blue-500/10' },
          { label: 'Completed', value: stats.completed, icon: CheckCircle, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
          { label: 'Avg Score', value: `${stats.avgScore}%`, icon: TrendingUp, color: 'text-amber-500', bg: 'bg-amber-500/10' },
          { label: 'Jobs Found', value: stats.jobsFound, icon: Briefcase, color: 'text-purple-500', bg: 'bg-purple-500/10' },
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
        <div className="bg-dark-surface p-6 rounded-3xl border border-dark-border shadow-sm">
          <h3 className="text-lg font-bold text-white mb-6">Competency Matrix</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                <PolarGrid stroke="#333" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#666', fontSize: 10 }} />
                <Radar
                  name={user?.name}
                  dataKey="A"
                  stroke="#3b82f6"
                  fill="#3b82f6"
                  fillOpacity={0.4}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-dark-surface p-6 rounded-3xl border border-dark-border shadow-sm">
          <h3 className="text-lg font-bold text-white mb-6">Performance Trend</h3>
          <div className="h-64">
             {trendData.length > 0 && trendData[0].score > 0 ? (
               <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData}>
                  <defs>
                    <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1f1f1f" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#666', fontSize: 10 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#666', fontSize: 10 }} domain={[0, 100]} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#121212', border: '1px solid #1f1f1f', borderRadius: '12px' }}
                    itemStyle={{ color: '#fff' }}
                  />
                  <Area type="monotone" dataKey="score" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorScore)" />
                </AreaChart>
              </ResponsiveContainer>
             ) : (
                <div className="h-full flex flex-col items-center justify-center text-gray-500">
                  <TrendingUp size={32} className="mb-2 opacity-50"/>
                  <p className="text-sm">Complete interviews to see your trend</p>
                </div>
             )}
          </div>
        </div>
      </div>

      <div className="bg-dark-surface p-6 rounded-3xl border border-dark-border">
        <h3 className="text-lg font-bold text-white mb-6">Recommended Jobs for You</h3>
        <div className="space-y-4">
          {recommendedJobs.length === 0 ? (
            <div className="text-center py-8 text-gray-500">No active jobs found matching your profile.</div>
          ) : (
            recommendedJobs.map((job, i) => (
              <div key={i} className="flex flex-col md:flex-row md:items-center justify-between p-4 rounded-2xl hover:bg-white/5 border border-transparent hover:border-dark-border transition-all gap-4">
                <div className="flex gap-4 items-center">
                  <div className="w-12 h-12 bg-gray-800 rounded-xl flex items-center justify-center font-bold text-blue-500 border border-gray-700">
                    {job.profiles?.company_name?.[0] || 'C'}
                  </div>
                  <div>
                    <h4 className="font-semibold text-white">{job.title}</h4>
                    <p className="text-sm text-gray-500">
                      {job.profiles?.company_name || 'Unknown'} • {job.experience_level}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between md:justify-end gap-4 w-full md:w-auto">
                  <span className="text-sm font-medium text-emerald-500">{job.salary}</span>
                  <a href={`#/candidate/jobs`} className="px-4 py-2 bg-blue-600 text-white text-xs font-bold rounded-lg hover:bg-blue-700 transition-colors">
                    View Details
                  </a>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Overview;