import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Eye, EyeOff, Mail, Lock, ArrowRight, CheckCircle2, GraduationCap, User } from "lucide-react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faAddressBook } from "@fortawesome/free-solid-svg-icons";
import { faGoogle, faGithub } from "@fortawesome/free-brands-svg-icons";

import { 
  signupWithEmail, 
  signInWithGoogle, 
  signInWithGithub, 
  saveUserProfile,
  checkUserProfileExists 
} from "../../firebase/auth";

const SignupPage = () => {
  const navigate = useNavigate();

  const [userType, setUserType] = useState("student");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Handler for Email Signup
  const handleSignup = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await signupWithEmail(email, password);
      
      // Route to profile page based on user type
      if (userType === "student") {
        navigate("/student-profile", { state: { userType, isNewUser: true } });
      } else {
        navigate("/alumni-profile", { state: { userType, isNewUser: true } });
      }

    } catch (err) {
      console.error(err);
      if (err.code === "auth/email-already-in-use") {
        alert("User already exists. Please Log In instead.");
      } else {
        alert(err.message.replace("Firebase: ", ""));
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Handler for OAuth Signup
  const handleOAuthSignup = async (provider) => {
    setIsLoading(true);
    try {
      let result;
      
      if (provider === "Google") {
        result = await signInWithGoogle();
      } else if (provider === "GitHub") {
        result = await signInWithGithub();
      }

      const user = result.user;
      console.log(`${provider} OAuth Successful:`, user);

      // ✅ Check if user already has a profile
      const profileExists = await checkUserProfileExists(user.uid);

      if (profileExists) {
        // Existing user → Dashboard
        alert("Welcome back! You already have an account.");
        navigate("/dashboard");
      } else {
        // ✅ New user → Save basic profile and go to detailed profile page
        await saveUserProfile(user.uid, {
          role: userType,
          email: user.email,
          fullName: user.displayName || "",
          photoURL: user.photoURL || "",
          uid: user.uid,
        });

        // Route to profile completion page
        if (userType === "student") {
          navigate("/student-profile", { state: { userType, isNewUser: true } });
        } else {
          navigate("/alumni-profile", { state: { userType, isNewUser: true } });
        }
      }
      
    } catch (error) {
      console.error(`${provider} OAuth Error:`, error);
      
      if (error.code === "auth/popup-closed-by-user") {
        alert("Signup cancelled. Please try again.");
      } else if (error.code === "auth/account-exists-with-different-credential") {
        alert("An account already exists with the same email but different sign-in method.");
      } else {
        alert(error.message.replace("Firebase: ", ""));
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen w-full bg-[#05110e] overflow-hidden font-sans">
      {/* LEFT PANEL */}
      <div className="hidden lg:flex lg:w-7/12 relative overflow-hidden bg-[#0a1f1a]">
        <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-green-500/10 rounded-full blur-[120px]" />
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30 mix-blend-overlay"
          style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1200")' }}
        />
        <div className="relative z-10 flex flex-col justify-center px-20 text-white">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20 mb-6 w-fit">
            <CheckCircle2 size={14} className="text-green-400" />
            <span className="text-[10px] font-bold tracking-[0.2em] text-green-400 uppercase">
              Start Your Journey
            </span>
          </div>
          <h1 className="text-6xl font-extrabold leading-[1.1] mb-6">
            Join the <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-500">
              Community.
            </span>
          </h1>
          <p className="text-xl text-slate-300 max-w-md font-light">
            Create an account to connect with peers, alumni, and mentors.
          </p>
        </div>
      </div>

      {/* RIGHT PANEL */}
      <div className="w-full lg:w-5/12 flex items-center justify-center p-8">
        <div className="w-full max-w-sm">
           {/* LOGO */}
           <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg shadow-green-500/20">
              <FontAwesomeIcon icon={faAddressBook} className="text-[#05110e] text-lg" />
            </div>
            <span className="text-2xl font-bold text-white">CollegeConnect</span>
          </div>

          <h2 className="text-3xl font-bold text-white mb-6">Sign Up</h2>

          {/* ROLE SWITCH */}
          <div className="flex p-1 bg-white/5 border border-white/10 rounded-2xl mb-6">
            <button
              type="button"
              onClick={() => setUserType("student")}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-all ${
                userType === "student" ? "bg-green-400 text-[#05110e]" : "text-slate-400 hover:text-white"
              }`}
            >
              <GraduationCap size={18} /> Student
            </button>
            <button
              type="button"
              onClick={() => setUserType("alumni")}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-all ${
                userType === "alumni" ? "bg-green-400 text-[#05110e]" : "text-slate-400 hover:text-white"
              }`}
            >
              <User size={18} /> Alumni
            </button>
          </div>

          <form onSubmit={handleSignup} className="space-y-5">
            <div>
              <label className="text-xs text-slate-400 uppercase ml-1">Email</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@college.edu"
                  className="w-full pl-12 py-4 bg-white/5 border border-white/10 rounded-2xl text-white focus:outline-none focus:border-green-500/50 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-slate-400 uppercase ml-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-12 pr-12 py-4 bg-white/5 border border-white/10 rounded-2xl text-white focus:outline-none focus:border-green-500/50 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff /> : <Eye />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-green-400 to-emerald-500 py-4 rounded-2xl font-bold text-[#05110e] flex items-center justify-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {isLoading ? "Creating Account..." : "Sign Up"}
              <ArrowRight />
            </button>
          </form>

          {/* DIVIDER */}
          <div className="flex items-center gap-4 my-6">
            <div className="h-px bg-white/10 flex-1" />
            <span className="text-slate-500 text-xs uppercase tracking-wider">Or sign up with</span>
            <div className="h-px bg-white/10 flex-1" />
          </div>

          {/* SOCIAL LOGIN BUTTONS */}
          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => handleOAuthSignup("Google")}
              disabled={isLoading}
              className="w-full py-3 bg-white/5 border border-white/10 rounded-xl text-white flex items-center justify-center gap-2 hover:bg-white/10 hover:border-white/20 transition-all group disabled:opacity-50"
            >
              <FontAwesomeIcon icon={faGoogle} className="text-lg group-hover:scale-110 transition-transform" />
              <span className="text-sm font-semibold">Google</span>
            </button>

            <button
              type="button"
              onClick={() => handleOAuthSignup("GitHub")}
              disabled={isLoading}
              className="w-full py-3 bg-white/5 border border-white/10 rounded-xl text-white flex items-center justify-center gap-2 hover:bg-white/10 hover:border-white/20 transition-all group disabled:opacity-50"
            >
              <FontAwesomeIcon icon={faGithub} className="text-lg group-hover:scale-110 transition-transform" />
              <span className="text-sm font-semibold">GitHub</span>
            </button>
          </div>

          <p className="mt-8 text-center text-slate-400">
            Already have an account?{" "}
            <Link to="/login" className="text-green-400 font-bold hover:underline">
              Log In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;
