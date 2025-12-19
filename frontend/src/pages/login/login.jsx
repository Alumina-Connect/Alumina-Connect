import React, { useState } from 'react';
import { Eye, EyeOff, Mail, Lock, ArrowRight, CheckCircle2, GraduationCap, User } from 'lucide-react';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faAddressBook } from "@fortawesome/free-solid-svg-icons";
import { faGoogle, faLinkedinIn } from "@fortawesome/free-brands-svg-icons";

const LoginPage = () => {
  const [userType, setUserType] = useState('student'); 
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

   const handleOAuthLogin = (provider) => {
    console.log(`Redirecting to ${provider} OAuth flow...`);
    alert(`${provider} login will be available soon!`);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => setIsLoading(false), 1500); 
  };

  return (
    <div className="flex h-screen w-full bg-[#05110e] overflow-hidden font-sans">
       <div className="hidden lg:flex lg:w-7/12 relative overflow-hidden bg-[#0a1f1a]">
        <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-green-500/10 rounded-full blur-[120px]" />
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-30 mix-blend-overlay"
          style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1200")' }}
        />
        <div className="relative z-10 flex flex-col justify-center px-20 text-white">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20 mb-6 w-fit">
            <CheckCircle2 size={14} className="text-green-400" />
            <span className="text-[10px] font-bold tracking-[0.2em] text-green-400 uppercase">Verification Active</span>
          </div>
          <h1 className="text-6xl font-extrabold leading-[1.1] mb-6">
            {userType === 'student' ? "Bridge to your" : "Reconnect"} <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-500">
              {userType === 'student' ? "Career Goals." : "Alma Mater."}
            </span>
          </h1>
          <p className="text-xl text-slate-300 max-w-md font-light">
            {userType === 'student' 
              ? "Access exclusive internships and mentorship from top-tier alumni." 
              : "Share your journey, mentor students, and expand your professional circle."}
          </p>
        </div>
      </div>

       <div className="w-full lg:w-5/12 flex flex-col bg-[#05110e] border-l border-white/5">
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="w-full max-w-sm">
             <div className="flex items-center gap-3 mb-12">
              <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg shadow-green-500/20">
                <FontAwesomeIcon icon={faAddressBook} className="text-[#05110e] text-lg" />
              </div>
              <span className="text-2xl font-bold text-white tracking-tight">CollegeConnect</span>
            </div>

             <div className="flex p-1 bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl mb-10">
              <button
                onClick={() => setUserType('student')}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all ${
                  userType === 'student' ? 'bg-green-400 text-[#05110e]' : 'text-slate-400 hover:text-white'
                }`}
              >
                <GraduationCap size={18} /> Student
              </button>
              <button
                onClick={() => setUserType('alumni')}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all ${
                  userType === 'alumni' ? 'bg-green-400 text-[#05110e]' : 'text-slate-400 hover:text-white'
                }`}
              >
                <User size={18} /> Alumni
              </button>
            </div>

             <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest ml-1">
                  {userType === 'student' ? "College Email Address" : "Registered Email Address"}
                </label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-green-400 transition-colors" size={18} />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder={userType === 'student' ? "name@university.edu" : "name@example.com"}
                    className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-2xl text-white focus:border-green-400 focus:outline-none transition-all placeholder:text-slate-600"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center ml-1">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Password</label>
                  <a href="#" className="text-xs text-green-400 hover:underline">Forgot password?</a>
                </div>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="••••••••"
                    className="w-full pl-12 pr-12 py-4 bg-white/5 border border-white/10 rounded-2xl text-white focus:border-green-400 focus:outline-none transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-green-400 to-emerald-500 hover:scale-[1.02] text-[#05110e] font-bold py-4 rounded-2xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-green-500/10"
              >
                {isLoading ? "Authenticating..." : "Sign In"} <ArrowRight size={18} />
              </button>
            </form>

             <div className="mt-10">
              <div className="relative flex items-center mb-6">
                <div className="flex-grow border-t border-white/5"></div>
                <span className="flex-shrink mx-4 text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">
                  Or continue with
                </span>
                <div className="flex-grow border-t border-white/5"></div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => handleOAuthLogin('google')}
                  className="flex items-center justify-center gap-3 py-3 bg-white/[0.03] border border-white/10 rounded-xl text-sm font-medium text-slate-200 hover:bg-white/[0.08] hover:border-white/20 transition-all active:scale-[0.98]"
                >
                  <FontAwesomeIcon icon={faGoogle} className="text-red-400" />
                  Google
                </button>

                <button
                  type="button"
                  onClick={() => handleOAuthLogin('linkedin')}
                  className="flex items-center justify-center gap-3 py-3 bg-white/[0.03] border border-white/10 rounded-xl text-sm font-medium text-slate-200 hover:bg-white/[0.08] hover:border-white/20 transition-all active:scale-[0.98]"
                >
                  <FontAwesomeIcon icon={faLinkedinIn} className="text-blue-400" />
                  LinkedIn
                </button>
              </div>
            </div>

             <p className="text-center text-sm text-slate-400 mt-8">
              By joining, you agree to our{' '}
              <a href="/terms" className="text-green-400 hover:underline">Terms of Service</a>{' '}
              and{' '}
              <a href="/privacy" className="text-green-400 hover:underline">Privacy Policy</a>.
            </p>
            
      
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;