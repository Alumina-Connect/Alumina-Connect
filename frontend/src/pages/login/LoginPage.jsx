import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Eye, EyeOff, Mail, Lock, ArrowRight } from "lucide-react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faAddressBook } from "@fortawesome/free-solid-svg-icons";
import { faGoogle, faGithub } from "@fortawesome/free-brands-svg-icons";

import { 
  loginWithEmail, 
  signInWithGoogle, 
  signInWithGithub, 
  checkUserProfileExists 
} from "../../firebase/auth";

const LoginPage = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Handler for Email Login
  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await loginWithEmail(email, password);
      navigate("/dashboard");
    } catch (err) {
      console.error(err);
      if (
        err.code === "auth/user-not-found" ||
        err.code === "auth/invalid-credential"
      ) {
        alert("User does not exist or invalid credentials. Please Sign Up.");
      } else {
        alert(err.message.replace("Firebase: ", ""));
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Handler for OAuth Login
  const handleOAuthLogin = async (provider) => {
    setIsLoading(true);
    try {
      let result;
      
      if (provider === "Google") {
        result = await signInWithGoogle();
      } else if (provider === "GitHub") {
        result = await signInWithGithub();
      }

      const user = result.user;
      console.log(`${provider} Login Successful:`, user);

      // ✅ Check if user profile exists in Firestore
      const profileExists = await checkUserProfileExists(user.uid);

      if (profileExists) {
        // Existing user → Dashboard
        navigate("/dashboard");
      } else {
        // New user → Redirect to Signup to choose role
        alert("Please complete your profile by selecting Student or Alumni role.");
        navigate("/signup");
      }
      
    } catch (error) {
      console.error(`${provider} Login Error:`, error);
      
      // Handle specific errors
      if (error.code === "auth/popup-closed-by-user") {
        alert("Login cancelled. Please try again.");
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
          <h1 className="text-6xl font-extrabold leading-[1.1] mb-6">
            Welcome <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-500">
              Back.
            </span>
          </h1>
          <p className="text-xl text-slate-300 max-w-md font-light">
            Log in to access your dashboard and continue your journey.
          </p>
        </div>
      </div>

      {/* RIGHT PANEL */}
      <div className="w-full lg:w-5/12 flex items-center justify-center p-8">
        <div className="w-full max-w-sm">
          {/* LOGO */}
          <div className="flex items-center gap-3 mb-10">
            <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg shadow-green-500/20">
              <FontAwesomeIcon icon={faAddressBook} className="text-[#05110e] text-lg" />
            </div>
            <span className="text-2xl font-bold text-white">CollegeConnect</span>
          </div>

          <h2 className="text-3xl font-bold text-white mb-6">Log In</h2>

          <form onSubmit={handleLogin} className="space-y-5">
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
              {isLoading ? "Logging in..." : "Log In"}
              <ArrowRight />
            </button>
          </form>

          {/* DIVIDER */}
          <div className="flex items-center gap-4 my-8">
            <div className="h-px bg-white/10 flex-1" />
            <span className="text-slate-500 text-xs uppercase tracking-wider">Or continue with</span>
            <div className="h-px bg-white/10 flex-1" />
          </div>

          {/* SOCIAL LOGIN BUTTONS */}
          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => handleOAuthLogin("Google")}
              disabled={isLoading}
              className="w-full py-3 bg-white/5 border border-white/10 rounded-xl text-white flex items-center justify-center gap-2 hover:bg-white/10 hover:border-white/20 transition-all group disabled:opacity-50"
            >
              <FontAwesomeIcon icon={faGoogle} className="text-lg group-hover:scale-110 transition-transform" />
              <span className="text-sm font-semibold">Google</span>
            </button>

            <button
              type="button"
              onClick={() => handleOAuthLogin("GitHub")}
              disabled={isLoading}
              className="w-full py-3 bg-white/5 border border-white/10 rounded-xl text-white flex items-center justify-center gap-2 hover:bg-white/10 hover:border-white/20 transition-all group disabled:opacity-50"
            >
              <FontAwesomeIcon icon={faGithub} className="text-lg group-hover:scale-110 transition-transform" />
              <span className="text-sm font-semibold">GitHub</span>
            </button>
          </div>

          <p className="mt-8 text-center text-slate-400">
            Don't have an account?{" "}
            <Link to="/signup" className="text-green-400 font-bold hover:underline">
              Sign Up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;