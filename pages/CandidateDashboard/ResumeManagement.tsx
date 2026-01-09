
import React, { useState } from 'react';
import { Save, Sparkles, Plus, Trash2, Loader2, Eye } from 'lucide-react';
import { getResumeSuggestions } from '../../services/geminiService';

const ResumeManagement: React.FC = () => {
  const [resume, setResume] = useState({
    summary: 'Senior Frontend Engineer with 6 years of experience building high-performance web applications using React and TypeScript.',
    experience: [
      { company: 'TechNova', role: 'Senior Developer', period: '2021 - Present', description: 'Leading frontend architecture and mentoring junior developers.' }
    ]
  });
  const [loadingAI, setLoadingAI] = useState(false);
  const [suggestion, setSuggestion] = useState('');

  const improveWithAI = async (field: string, content: string) => {
    setLoadingAI(true);
    try {
      const result = await getResumeSuggestions(content);
      setSuggestion(result || '');
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingAI(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-white">Resume Management</h2>
        <div className="flex gap-2">
          <button className="flex items-center gap-2 px-4 py-2 border border-dark-border rounded-xl text-sm hover:bg-white/5 transition-all">
            <Eye size={16} /> Preview
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 transition-all">
            <Save size={16} /> Save Changes
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-dark-surface p-6 rounded-3xl border border-dark-border shadow-sm">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-white">Professional Summary</h3>
              <button 
                onClick={() => improveWithAI('Summary', resume.summary)}
                className="text-xs text-blue-500 flex items-center gap-1 hover:underline"
                disabled={loadingAI}
              >
                <Sparkles size={12} /> AI Enhance
              </button>
            </div>
            <textarea
              className="w-full h-32 bg-dark-bg border border-dark-border rounded-xl p-4 text-sm focus:outline-none focus:border-blue-500/50"
              value={resume.summary}
              onChange={(e) => setResume({ ...resume, summary: e.target.value })}
            />
          </div>

          <div className="bg-dark-surface p-6 rounded-3xl border border-dark-border shadow-sm">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-white">Work Experience</h3>
              <button className="text-xs text-blue-500 flex items-center gap-1 hover:underline">
                <Plus size={12} /> Add Entry
              </button>
            </div>
            <div className="space-y-4">
              {resume.experience.map((exp, i) => (
                <div key={i} className="p-4 border border-dark-border rounded-2xl bg-dark-bg/50">
                  <div className="flex justify-between mb-2">
                    <input className="bg-transparent font-bold text-white" value={exp.company} readOnly />
                    <button className="text-red-500 opacity-50 hover:opacity-100"><Trash2 size={14}/></button>
                  </div>
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <input className="bg-dark-surface border border-dark-border rounded-lg p-2 text-xs" value={exp.role} readOnly />
                    <input className="bg-dark-surface border border-dark-border rounded-lg p-2 text-xs" value={exp.period} readOnly />
                  </div>
                  <textarea 
                    className="w-full bg-dark-surface border border-dark-border rounded-lg p-3 text-xs min-h-[80px]" 
                    value={exp.description} 
                    onChange={() => {}} 
                  />
                  <div className="mt-2 flex justify-end">
                     <button 
                      onClick={() => improveWithAI(`Role: ${exp.role} at ${exp.company}`, exp.description)}
                      className="text-[10px] text-blue-500 flex items-center gap-1 hover:underline"
                      disabled={loadingAI}
                    >
                      <Sparkles size={10} /> Get AI Suggestions
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-blue-600/5 border border-blue-500/20 p-6 rounded-3xl">
            <h4 className="flex items-center gap-2 font-bold text-blue-400 mb-4 text-sm">
              <Sparkles size={16} /> AI Optimization Sidebar
            </h4>
            {loadingAI ? (
              <div className="flex flex-col items-center justify-center py-12 gap-3 text-gray-500 text-sm">
                <Loader2 className="animate-spin" /> Analyzing your content...
              </div>
            ) : suggestion ? (
              <div className="space-y-4">
                <p className="text-xs text-gray-400 leading-relaxed italic">
                  "Based on current industry standards, try using more action verbs and quantifying your achievements."
                </p>
                <div className="p-4 bg-dark-bg rounded-xl text-xs text-gray-300 border border-dark-border">
                  {suggestion}
                </div>
                <button className="w-full py-2 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700">
                  Apply Suggestion
                </button>
              </div>
            ) : (
              <div className="text-xs text-gray-500 text-center py-8">
                Click "AI Enhance" on any section to see tailored improvements here.
              </div>
            )}
          </div>

          <div className="bg-dark-surface p-6 rounded-3xl border border-dark-border">
             <h4 className="font-bold text-white mb-4 text-sm">Resume Score</h4>
             <div className="flex items-center justify-center h-32 relative">
                <div className="text-4xl font-extrabold text-blue-500">84</div>
                <div className="absolute inset-0 border-4 border-blue-500/20 rounded-full flex items-center justify-center">
                  <div className="w-[84%] h-full border-4 border-blue-500 rounded-full border-t-transparent border-r-transparent"></div>
                </div>
             </div>
             <p className="text-center text-[10px] text-gray-500 mt-4 uppercase tracking-widest font-bold">Excellent Profile</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResumeManagement;
