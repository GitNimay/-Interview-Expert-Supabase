
import React, { useEffect, useState } from 'react';
import { User, Save, Linkedin, Phone, MapPin, Plus, Trash2, Edit2, Download, Link as LinkIcon, ExternalLink, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../services/supabaseClient';
import { Education, Experience, Project, Training, Activity } from '../../types';

const Settings: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  // Profile State
  const [personal, setPersonal] = useState({
    full_name: '',
    email: '',
    phone: '',
    location: '',
    linkedin_url: '',
    portfolio_link: '',
    career_objective: ''
  });

  const [education, setEducation] = useState<Education[]>([]);
  const [experience, setExperience] = useState<Experience[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [trainings, setTrainings] = useState<Training[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [skills, setSkills] = useState<string[]>([]);
  const [newSkill, setNewSkill] = useState('');

  // Edit Mode States for Modals/Inline forms
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<any | null>(null);

  useEffect(() => {
    fetchProfile();
  }, [user]);

  const fetchProfile = async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();
      
      if (error) throw error;
      
      if (data) {
        setPersonal({
          full_name: data.full_name || '',
          email: data.email || user.email || '',
          phone: data.phone || '',
          location: data.location || '',
          linkedin_url: data.linkedin_url || '',
          portfolio_link: data.portfolio_link || '',
          career_objective: data.career_objective || ''
        });

        // Parse JSON fields safely with fallback
        setEducation(Array.isArray(data.education) ? data.education : []);
        setExperience(Array.isArray(data.work_experience) ? data.work_experience : []);
        setProjects(Array.isArray(data.personal_projects) ? data.personal_projects : []);
        setTrainings(Array.isArray(data.trainings) ? data.trainings : []);
        setActivities(Array.isArray(data.extra_curricular) ? data.extra_curricular : []);
        
        // Parse skills
        if (data.skills) {
           setSkills(data.skills.split(',').map((s: string) => s.trim()).filter(Boolean));
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAll = async () => {
    if (!user) return;
    setSaving(true);
    setMessage(null);
    
    try {
      // 1. Prepare Updates Object
      const updates = {
        full_name: personal.full_name,
        phone: personal.phone,
        location: personal.location,
        linkedin_url: personal.linkedin_url,
        portfolio_link: personal.portfolio_link,
        career_objective: personal.career_objective,
        education: education || [],
        work_experience: experience || [],
        personal_projects: projects || [],
        trainings: trainings || [],
        extra_curricular: activities || [],
        skills: skills.join(', '),
        updated_at: new Date().toISOString()
      };

      // 2. Perform Update with Timeout
      // Increased timeout to 25 seconds to accommodate slower networks
      const updatePromise = supabase
        .from('profiles')
        .update(updates)
        .eq('id', user.id)
        .select(); // select() helps verify the update actually happened
        
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Request timed out. Server might be busy or connection is slow.')), 25000)
      );

      // Race the update against the timeout
      const result = await Promise.race([updatePromise, timeoutPromise]) as any;

      if (result.error) throw result.error;
      
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
      setTimeout(() => setMessage(null), 3000);

    } catch (e: any) {
      console.error('Save Error:', e);
      setMessage({ type: 'error', text: `Failed to save: ${e.message || 'Unknown error'}` });
    } finally {
      setSaving(false);
    }
  };

  const addItem = (section: string) => {
    setActiveSection(section);
    setEditingItem({}); // New item
  };

  const editItem = (section: string, item: any) => {
    setActiveSection(section);
    setEditingItem({ ...item });
  };

  const deleteItem = (section: string, id: string) => {
    if (!confirm('Are you sure?')) return;
    if (section === 'education') setEducation(prev => prev.filter(i => i.id !== id));
    if (section === 'experience') setExperience(prev => prev.filter(i => i.id !== id));
    if (section === 'projects') setProjects(prev => prev.filter(i => i.id !== id));
    if (section === 'trainings') setTrainings(prev => prev.filter(i => i.id !== id));
    if (section === 'activities') setActivities(prev => prev.filter(i => i.id !== id));
  };

  const saveItem = () => {
    const id = editingItem.id || Date.now().toString();
    const item = { ...editingItem, id };

    if (activeSection === 'education') {
      setEducation(prev => {
        const idx = prev.findIndex(i => i.id === item.id);
        if (idx >= 0) { const n = [...prev]; n[idx] = item; return n; }
        return [...prev, item];
      });
    } else if (activeSection === 'experience') {
      setExperience(prev => {
        const idx = prev.findIndex(i => i.id === item.id);
        if (idx >= 0) { const n = [...prev]; n[idx] = item; return n; }
        return [...prev, item];
      });
    } else if (activeSection === 'projects') {
      setProjects(prev => {
        const idx = prev.findIndex(i => i.id === item.id);
        if (idx >= 0) { const n = [...prev]; n[idx] = item; return n; }
        return [...prev, item];
      });
    } else if (activeSection === 'trainings') {
      setTrainings(prev => {
        const idx = prev.findIndex(i => i.id === item.id);
        if (idx >= 0) { const n = [...prev]; n[idx] = item; return n; }
        return [...prev, item];
      });
    } else if (activeSection === 'activities') {
      setActivities(prev => {
        const idx = prev.findIndex(i => i.id === item.id);
        if (idx >= 0) { const n = [...prev]; n[idx] = item; return n; }
        return [...prev, item];
      });
    }

    setActiveSection(null);
    setEditingItem(null);
  };

  const addSkill = () => {
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill('');
    }
  };

  const removeSkill = (skill: string) => {
    setSkills(skills.filter(s => s !== skill));
  };

  const SectionHeader = ({ title, onAdd }: { title: string, onAdd?: () => void }) => (
    <div className="flex justify-between items-center mb-4">
      <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider">{title}</h3>
      {onAdd && (
        <button onClick={onAdd} className="text-blue-500 hover:text-blue-400 flex items-center gap-1 text-xs font-bold transition-colors">
          <Plus size={14} /> Add {title.toLowerCase().replace('details', '')}
        </button>
      )}
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto pb-20 relative">
      {/* Toast Notification */}
      {message && (
        <div className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-full shadow-2xl flex items-center gap-2 animate-in slide-in-from-top-2 fade-in ${
          message.type === 'success' ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'
        }`}>
          {message.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          <span className="font-bold text-sm">{message.text}</span>
        </div>
      )}

      {/* Header / Top Bar */}
      <div className="flex justify-between items-center mb-8 sticky top-0 bg-dark-bg/95 backdrop-blur-sm z-20 py-4 border-b border-dark-border">
        <h2 className="text-2xl font-bold text-white">HireAI Resume</h2>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-4 py-2 border border-blue-500/30 text-blue-400 rounded-xl text-sm font-bold hover:bg-blue-500/10 transition-all">
            <Download size={16} /> Download PDF
          </button>
          <button 
            onClick={handleSaveAll}
            disabled={saving}
            className="flex items-center gap-2 px-6 py-2 bg-emerald-600 text-white rounded-xl text-sm font-bold hover:bg-emerald-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>

      <div className="space-y-8 bg-dark-surface p-8 rounded-3xl border border-dark-border shadow-2xl">
        
        {/* 1. Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start gap-6 border-b border-dark-border pb-8">
          <div className="flex-1 space-y-4 w-full">
            <div className="flex items-center gap-2 group">
              <input 
                className="text-3xl font-bold text-white bg-transparent border-none focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-lg px-2 -ml-2 w-full"
                value={personal.full_name}
                onChange={e => setPersonal({...personal, full_name: e.target.value})}
                placeholder="Your Name"
              />
              <Edit2 size={16} className="text-gray-600 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            
            <div className="space-y-2 text-sm text-gray-400">
               <div className="flex items-center gap-2">
                 <User size={14} /> 
                 <span className="text-white">{personal.email}</span>
               </div>
               <div className="flex items-center gap-2">
                 <Phone size={14} /> 
                 <input 
                    className="bg-transparent border-b border-dark-border focus:border-blue-500 focus:outline-none text-gray-300 w-48"
                    value={personal.phone}
                    onChange={e => setPersonal({...personal, phone: e.target.value})}
                    placeholder="+1 234 567 8900"
                 />
               </div>
               <div className="flex items-center gap-2">
                 <MapPin size={14} /> 
                 <input 
                    className="bg-transparent border-b border-dark-border focus:border-blue-500 focus:outline-none text-gray-300 w-48"
                    value={personal.location}
                    onChange={e => setPersonal({...personal, location: e.target.value})}
                    placeholder="City, Country"
                 />
               </div>
               <div className="flex items-center gap-2">
                 <Linkedin size={14} />
                 <input 
                    className="bg-transparent border-b border-dark-border focus:border-blue-500 focus:outline-none text-gray-300 flex-1 max-w-xs"
                    value={personal.linkedin_url}
                    onChange={e => setPersonal({...personal, linkedin_url: e.target.value})}
                    placeholder="LinkedIn Profile URL"
                 />
               </div>
            </div>
          </div>
        </div>

        {/* 2. Career Objective */}
        <div>
          <SectionHeader title="CAREER OBJECTIVE" />
          <textarea 
            className="w-full h-24 bg-dark-bg border border-dark-border rounded-xl p-4 text-sm text-gray-300 focus:outline-none focus:border-blue-500 transition-all leading-relaxed"
            value={personal.career_objective}
            onChange={e => setPersonal({...personal, career_objective: e.target.value})}
            placeholder="Write a brief statement about your career goals and what you bring to the table..."
          />
        </div>

        {/* 3. Education */}
        <div>
          <SectionHeader title="EDUCATION" onAdd={() => addItem('education')} />
          <div className="space-y-4">
            {education.map(edu => (
              <div key={edu.id} className="group relative p-4 rounded-xl hover:bg-white/5 border border-transparent hover:border-dark-border transition-all">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-white">{edu.degree}</h4>
                    <p className="text-sm text-gray-400">{edu.college}</p>
                    <p className="text-xs text-gray-500 mt-1">{edu.year}</p>
                  </div>
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => editItem('education', edu)}><Edit2 size={14} className="text-blue-500" /></button>
                    <button onClick={() => deleteItem('education', edu.id)}><Trash2 size={14} className="text-red-500" /></button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 4. Work Experience */}
        <div>
          <SectionHeader title="WORK EXPERIENCE" onAdd={() => addItem('experience')} />
          <div className="space-y-6">
            {experience.map(exp => (
              <div key={exp.id} className="group relative p-4 rounded-xl hover:bg-white/5 border border-transparent hover:border-dark-border transition-all">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h4 className="font-bold text-white text-lg">{exp.role}</h4>
                    <p className="text-sm text-emerald-500 font-medium">{exp.company}</p>
                  </div>
                  <div className="text-right">
                     <span className="text-xs text-gray-500 font-bold uppercase tracking-wider">{exp.type}</span>
                     <p className="text-xs text-gray-500 mt-1">{exp.duration}</p>
                  </div>
                </div>
                {exp.location && <p className="text-xs text-gray-500 mb-2 flex items-center gap-1"><MapPin size={10}/> {exp.location}</p>}
                <p className="text-sm text-gray-400 whitespace-pre-wrap leading-relaxed">{exp.description}</p>
                
                <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => editItem('experience', exp)}><Edit2 size={14} className="text-blue-500" /></button>
                    <button onClick={() => deleteItem('experience', exp.id)}><Trash2 size={14} className="text-red-500" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 5. Extra Curricular */}
        <div>
          <SectionHeader title="EXTRA CURRICULAR ACTIVITIES" onAdd={() => addItem('activities')} />
          <div className="space-y-2">
            {activities.map(act => (
              <div key={act.id} className="group flex justify-between items-center p-3 hover:bg-white/5 rounded-xl border border-transparent hover:border-dark-border transition-all">
                 <div>
                    <h5 className="text-sm font-bold text-white">{act.title}</h5>
                    <p className="text-xs text-gray-500">{act.description}</p>
                 </div>
                 <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => editItem('activities', act)}><Edit2 size={14} className="text-blue-500" /></button>
                    <button onClick={() => deleteItem('activities', act.id)}><Trash2 size={14} className="text-red-500" /></button>
                 </div>
              </div>
            ))}
          </div>
        </div>

        {/* 6. Trainings/Courses */}
        <div>
          <SectionHeader title="TRAININGS / COURSES" onAdd={() => addItem('trainings')} />
          <div className="space-y-4">
             {trainings.map(train => (
                <div key={train.id} className="group p-4 hover:bg-white/5 rounded-xl border border-transparent hover:border-dark-border transition-all relative">
                   <h4 className="font-bold text-white text-sm">{train.program}</h4>
                   <p className="text-xs text-gray-400">{train.organization}, {train.duration}</p>
                   {train.description && <p className="text-xs text-gray-500 mt-2">{train.description}</p>}
                   <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => editItem('trainings', train)}><Edit2 size={14} className="text-blue-500" /></button>
                      <button onClick={() => deleteItem('trainings', train.id)}><Trash2 size={14} className="text-red-500" /></button>
                   </div>
                </div>
             ))}
          </div>
        </div>

        {/* 7. Academics / Personal Projects */}
        <div>
          <SectionHeader title="ACADEMICS / PERSONAL PROJECTS" onAdd={() => addItem('projects')} />
          <div className="space-y-6">
             {projects.map(proj => (
                <div key={proj.id} className="group relative p-4 hover:bg-white/5 rounded-xl border border-transparent hover:border-dark-border transition-all">
                   <div className="flex justify-between items-start mb-1">
                      <h4 className="font-bold text-white text-base">{proj.title}</h4>
                      <span className="text-xs text-gray-500">{proj.duration}</span>
                   </div>
                   {proj.link && (
                     <a href={proj.link} target="_blank" rel="noreferrer" className="text-xs text-blue-500 hover:underline flex items-center gap-1 mb-2">
                       {proj.link} <ExternalLink size={10} />
                     </a>
                   )}
                   <p className="text-sm text-gray-400 whitespace-pre-wrap">{proj.description}</p>
                   <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => editItem('projects', proj)}><Edit2 size={14} className="text-blue-500" /></button>
                      <button onClick={() => deleteItem('projects', proj.id)}><Trash2 size={14} className="text-red-500" /></button>
                   </div>
                </div>
             ))}
          </div>
        </div>

        {/* 8. Skills */}
        <div>
          <SectionHeader title="SKILLS" />
          <div className="flex flex-wrap gap-2 mb-3">
             {skills.map(skill => (
               <span key={skill} className="flex items-center gap-2 px-3 py-1.5 bg-dark-bg border border-dark-border rounded-lg text-sm text-gray-300">
                  {skill}
                  <button onClick={() => removeSkill(skill)} className="text-gray-500 hover:text-red-500"><Trash2 size={12} /></button>
               </span>
             ))}
          </div>
          <div className="flex gap-2">
             <input 
               className="bg-dark-bg border border-dark-border rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
               placeholder="Add a skill..."
               value={newSkill}
               onChange={e => setNewSkill(e.target.value)}
               onKeyPress={e => e.key === 'Enter' && addSkill()}
             />
             <button onClick={addSkill} className="text-blue-500 text-sm font-bold hover:text-blue-400">Add</button>
          </div>
        </div>

        {/* 9. Portfolio */}
        <div>
          <SectionHeader title="PORTFOLIO / WORK SAMPLES" />
          <div className="flex items-center gap-4">
             <h4 className="text-sm font-bold text-white">Portfolio Link</h4>
             <input 
                className="flex-1 bg-dark-bg border-b border-dark-border focus:border-blue-500 focus:outline-none text-blue-500 text-sm py-1"
                value={personal.portfolio_link}
                onChange={e => setPersonal({...personal, portfolio_link: e.target.value})}
                placeholder="https://myportfolio.com"
             />
          </div>
        </div>

      </div>

      {/* --- EDIT MODALS --- */}
      {activeSection && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-dark-surface border border-dark-border rounded-3xl p-6 w-full max-w-lg shadow-2xl space-y-4">
             <h3 className="text-xl font-bold text-white mb-4">
               {editingItem.id ? 'Edit' : 'Add'} {activeSection.charAt(0).toUpperCase() + activeSection.slice(1)}
             </h3>
             
             {/* Dynamic Form Fields based on Section */}
             {activeSection === 'education' && (
               <>
                 <input className="w-full bg-dark-bg border border-dark-border rounded-xl p-3 text-white" placeholder="Degree (e.g. B.Tech)" value={editingItem.degree || ''} onChange={e => setEditingItem({...editingItem, degree: e.target.value})} />
                 <input className="w-full bg-dark-bg border border-dark-border rounded-xl p-3 text-white" placeholder="College / Institute" value={editingItem.college || ''} onChange={e => setEditingItem({...editingItem, college: e.target.value})} />
                 <input className="w-full bg-dark-bg border border-dark-border rounded-xl p-3 text-white" placeholder="Year (e.g. 2022 - 2026)" value={editingItem.year || ''} onChange={e => setEditingItem({...editingItem, year: e.target.value})} />
               </>
             )}

             {activeSection === 'experience' && (
               <>
                 <div className="flex gap-2">
                   <select className="bg-dark-bg border border-dark-border rounded-xl p-3 text-white" value={editingItem.type || 'Job'} onChange={e => setEditingItem({...editingItem, type: e.target.value})}>
                      <option value="Job">Job</option>
                      <option value="Internship">Internship</option>
                   </select>
                   <input className="flex-1 bg-dark-bg border border-dark-border rounded-xl p-3 text-white" placeholder="Role / Title" value={editingItem.role || ''} onChange={e => setEditingItem({...editingItem, role: e.target.value})} />
                 </div>
                 <input className="w-full bg-dark-bg border border-dark-border rounded-xl p-3 text-white" placeholder="Company Name" value={editingItem.company || ''} onChange={e => setEditingItem({...editingItem, company: e.target.value})} />
                 <div className="flex gap-2">
                    <input className="flex-1 bg-dark-bg border border-dark-border rounded-xl p-3 text-white" placeholder="Duration (e.g. Jan 2023 - Present)" value={editingItem.duration || ''} onChange={e => setEditingItem({...editingItem, duration: e.target.value})} />
                    <input className="flex-1 bg-dark-bg border border-dark-border rounded-xl p-3 text-white" placeholder="Location (Optional)" value={editingItem.location || ''} onChange={e => setEditingItem({...editingItem, location: e.target.value})} />
                 </div>
                 <textarea className="w-full h-32 bg-dark-bg border border-dark-border rounded-xl p-3 text-white" placeholder="Description of responsibilities..." value={editingItem.description || ''} onChange={e => setEditingItem({...editingItem, description: e.target.value})} />
               </>
             )}

             {activeSection === 'projects' && (
               <>
                 <input className="w-full bg-dark-bg border border-dark-border rounded-xl p-3 text-white" placeholder="Project Title" value={editingItem.title || ''} onChange={e => setEditingItem({...editingItem, title: e.target.value})} />
                 <input className="w-full bg-dark-bg border border-dark-border rounded-xl p-3 text-white" placeholder="Project Link (Optional)" value={editingItem.link || ''} onChange={e => setEditingItem({...editingItem, link: e.target.value})} />
                 <input className="w-full bg-dark-bg border border-dark-border rounded-xl p-3 text-white" placeholder="Duration (e.g. Oct 2023 - Nov 2023)" value={editingItem.duration || ''} onChange={e => setEditingItem({...editingItem, duration: e.target.value})} />
                 <textarea className="w-full h-32 bg-dark-bg border border-dark-border rounded-xl p-3 text-white" placeholder="Description..." value={editingItem.description || ''} onChange={e => setEditingItem({...editingItem, description: e.target.value})} />
               </>
             )}

             {activeSection === 'trainings' && (
                <>
                  <input className="w-full bg-dark-bg border border-dark-border rounded-xl p-3 text-white" placeholder="Training Program / Course Name" value={editingItem.program || ''} onChange={e => setEditingItem({...editingItem, program: e.target.value})} />
                  <input className="w-full bg-dark-bg border border-dark-border rounded-xl p-3 text-white" placeholder="Organization" value={editingItem.organization || ''} onChange={e => setEditingItem({...editingItem, organization: e.target.value})} />
                  <input className="w-full bg-dark-bg border border-dark-border rounded-xl p-3 text-white" placeholder="Duration" value={editingItem.duration || ''} onChange={e => setEditingItem({...editingItem, duration: e.target.value})} />
                  <textarea className="w-full h-24 bg-dark-bg border border-dark-border rounded-xl p-3 text-white" placeholder="Description (Optional)" value={editingItem.description || ''} onChange={e => setEditingItem({...editingItem, description: e.target.value})} />
                </>
             )}

             {activeSection === 'activities' && (
                <>
                  <input className="w-full bg-dark-bg border border-dark-border rounded-xl p-3 text-white" placeholder="Activity Title" value={editingItem.title || ''} onChange={e => setEditingItem({...editingItem, title: e.target.value})} />
                  <textarea className="w-full h-24 bg-dark-bg border border-dark-border rounded-xl p-3 text-white" placeholder="Description" value={editingItem.description || ''} onChange={e => setEditingItem({...editingItem, description: e.target.value})} />
                </>
             )}

             <div className="flex gap-4 pt-4">
                <button onClick={() => { setActiveSection(null); setEditingItem(null); }} className="flex-1 py-3 rounded-xl border border-dark-border text-gray-400 font-bold hover:bg-white/5">Cancel</button>
                <button onClick={saveItem} className="flex-1 py-3 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700">Save</button>
             </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Settings;
