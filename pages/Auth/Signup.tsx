import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Mail, Lock, User, Briefcase, UserCircle, Loader2, Building2 } from 'lucide-react';

const Signup: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'candidate' | 'recruiter'>('candidate');
  const [companyName, setCompanyName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signUp, user } = useAuth();
  const navigate = useNavigate();

  // Redirect if user is already logged in
  useEffect(() => {
    if (user) {
      if (user.role === 'candidate') {
        navigate('/candidate/overview');
      } else if (user.role === 'recruiter') {
        navigate('/recruiter/overview');
      }
    }
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    const { data, error } = await signUp(email, password, name, role, role === 'recruiter' ? companyName : undefined);
    
    if (error) {
      setError(error.message);
      setLoading(false);
    } else if (data && !data.session) {
      // User created but session is null implies email confirmation is required
      setLoading(false);
      alert('Account created! Please check your email to confirm your account before logging in.');
      navigate('/login');
    }
    // If successful and session exists, the AuthContext will update 'user', triggering the useEffect above to redirect.
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-dark-bg relative overflow-hidden py-12">
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-20">
         <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-purple-500 rounded-full filter blur-[100px]"></div>
         <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-blue-500 rounded-full filter blur-[100px]"></div>
      </div>

      <div className="w-full max-w-lg bg-dark-surface p-8 rounded-3xl border border-dark-border z-10 shadow-2xl">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-white mb-2">Create Account</h1>
          <p className="text-gray-400 text-sm">Join HireAI and transform your recruitment journey</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-500 text-xs font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4 mb-6">
            <button
              type="button"
              onClick={() => setRole('candidate')}
              className={`p-4 rounded-2xl border flex flex-col items-center gap-3 transition-all ${
                role === 'candidate' 
                  ? 'bg-blue-600/10 border-blue-600 text-blue-500 ring-1 ring-blue-600' 
                  : 'bg-dark-bg border-dark-border text-gray-500 hover:border-gray-600'
              }`}
            >
              <UserCircle size={24} />
              <span className="text-sm font-bold">Candidate</span>
            </button>
            <button
              type="button"
              onClick={() => setRole('recruiter')}
              className={`p-4 rounded-2xl border flex flex-col items-center gap-3 transition-all ${
                role === 'recruiter' 
                  ? 'bg-emerald-600/10 border-emerald-600 text-emerald-500 ring-1 ring-emerald-600' 
                  : 'bg-dark-bg border-dark-border text-gray-500 hover:border-gray-600'
              }`}
            >
              <Briefcase size={24} />
              <span className="text-sm font-bold">Recruiter</span>
            </button>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Full Name</label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-dark-bg border border-dark-border rounded-xl py-3 pl-12 pr-4 text-sm focus:outline-none focus:border-blue-500/50 text-white transition-all"
                placeholder="John Doe"
                required
              />
            </div>
          </div>

          {role === 'recruiter' && (
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Company Name</label>
              <div className="relative">
                <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full bg-dark-bg border border-dark-border rounded-xl py-3 pl-12 pr-4 text-sm focus:outline-none focus:border-emerald-500/50 text-white transition-all"
                  placeholder="Acme Inc."
                  required
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-dark-bg border border-dark-border rounded-xl py-3 pl-12 pr-4 text-sm focus:outline-none focus:border-blue-500/50 text-white transition-all"
                placeholder="you@company.com"
                required
              />
            </div>
          </div>
          
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-dark-bg border border-dark-border rounded-xl py-3 pl-12 pr-4 text-sm focus:outline-none focus:border-blue-500/50 text-white transition-all"
                placeholder="Minimum 8 characters"
                minLength={8}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2 mt-6"
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : 'Create Account'}
          </button>
        </form>

        <div className="mt-8 text-center text-sm text-gray-500">
          Already have an account?{' '}
          <Link to="/login" className="text-blue-500 font-bold hover:underline">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Signup;