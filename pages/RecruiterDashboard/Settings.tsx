
import React from 'react';
import { Shield, Bell, Zap, Building, Save } from 'lucide-react';

const Settings: React.FC = () => {
  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-white">Organization Settings</h2>
        <p className="text-sm text-gray-500">Configure your hiring workflows and company profile.</p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <div className="bg-dark-surface p-8 rounded-3xl border border-dark-border space-y-6">
          <div className="flex items-center gap-6 pb-6 border-b border-dark-border">
            <div className="w-20 h-20 bg-emerald-500/10 border-2 border-dashed border-emerald-500/30 rounded-2xl flex flex-col items-center justify-center text-emerald-500 cursor-pointer hover:bg-emerald-500/20 transition-all">
              <Building size={24} />
              <span className="text-[10px] font-bold mt-1 uppercase">Logo</span>
            </div>
            <div className="flex-1 space-y-4">
               <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">Company Name</label>
                  <input type="text" className="w-full bg-dark-bg border border-dark-border rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-emerald-500/50" defaultValue="TechFlow Systems" />
               </div>
               <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">Hiring Automation</label>
                  <div className="flex items-center gap-2">
                    <input type="checkbox" className="w-4 h-4 rounded bg-dark-bg border-dark-border text-emerald-500" defaultChecked />
                    <span className="text-xs text-gray-400">Auto-reject candidates with AI scores below 60%</span>
                  </div>
               </div>
            </div>
          </div>

          <div className="space-y-4">
             <h4 className="text-xs font-bold text-white flex items-center gap-2 uppercase tracking-widest">
               <Shield size={16} className="text-emerald-500" /> Platform Security
             </h4>
             <p className="text-xs text-gray-500">Two-factor authentication is required for all administrative accounts in your organization.</p>
          </div>

          <button className="flex items-center justify-center gap-2 w-full py-3 bg-emerald-600 text-white font-bold rounded-xl hover:bg-emerald-700 transition-all">
            <Save size={18} /> Update Settings
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4">
           <div className="bg-dark-surface p-6 rounded-3xl border border-dark-border">
             <div className="flex items-center gap-3 mb-4">
               <div className="p-2 bg-blue-500/10 text-blue-500 rounded-lg"><Bell size={18}/></div>
               <h4 className="text-sm font-bold text-white">Notifications</h4>
             </div>
             <p className="text-[10px] text-gray-500">Manage daily summaries and instant hiring alerts.</p>
           </div>
           <div className="bg-dark-surface p-6 rounded-3xl border border-dark-border">
             <div className="flex items-center gap-3 mb-4">
               <div className="p-2 bg-amber-500/10 text-amber-500 rounded-lg"><Zap size={18}/></div>
               <h4 className="text-sm font-bold text-white">AI Thresholds</h4>
             </div>
             <p className="text-[10px] text-gray-500">Configure sensitivity for behavioral and communication scoring.</p>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
