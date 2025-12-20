import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  ArrowRight,
  GraduationCap,
  User,
} from "lucide-react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faAddressBook } from "@fortawesome/free-solid-svg-icons";
import { faGoogle, faLinkedinIn } from "@fortawesome/free-brands-svg-icons";

const LoginPage = () => {
  const navigate = useNavigate();

  const [userType, setUserType] = useState("student");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleOAuthLogin = (provider) => {
    alert(`${provider} login coming soon`);
  };

  const handleLogin = (e) => {
    e.preventDefault();
    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      navigate("/dashboard", { state: { userType } });
    }, 1200);
  };

  return (
    <div className="flex h-screen w-full bg-[#05110e] overflow-hidden font-sans">
      {/* LEFT PANEL — SAME AS SIGNUP */}
      <div className="hidden lg:flex lg:w-7/12 relative overflow-hidden bg-[#0a1f1a]">
        <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-green-500/10 rounded-full blur-[120px]" />
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30 mix-blend-overlay"
          style={{
            backgroundImage:
              'url("https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1200")',
          }}
        />
        <div className="relative z-10 flex flex-col justify-center px-20 text-white">
          <h1 className="text-6xl font-extrabold leading-[1.1] mb-6">
            Welcome <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-500">
              Back.
            </span>
          </h1>

          <p className="text-xl text-slate-300 max-w-md font-light">
            {userType === "student"
              ? "Log in to access alumni mentorship and opportunities."
              : "Log in to mentor students and expand your network."}
          </p>
        </div>
      </div>

      {/* RIGHT PANEL */}
      <div className="w-full lg:w-5/12 flex items-center justify-center p-8">
        <div className="w-full max-w-sm">
          {/* LOGO — EXACT COPY FROM SIGNUP */}
          <div className="flex items-center gap-3 mb-16">
            <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg shadow-green-500/20">
              <FontAwesomeIcon
                icon={faAddressBook}
                className="text-[#05110e] text-lg"
              />
            </div>
            <span className="text-2xl font-bold text-white">
              CollegeConnect
            </span>
          </div>

          {/* ROLE SWITCH — SAME AS SIGNUP */}
          <div className="flex p-1 bg-white/5 border border-white/10 rounded-2xl mb-10">
            <button
              onClick={() => setUserType("student")}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold border-2 ${
                userType === "student"
                  ? "bg-green-400 text-[#05110e] border-blue-500"
                  : "text-slate-400 border-blue-500"
              }`}
            >
              <GraduationCap size={18} /> Student
            </button>

            <button
              onClick={() => setUserType("alumni")}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold border-2 ${
                userType === "alumni"
                  ? "bg-green-400 text-[#05110e] border-blue-500"
                  : "text-slate-400 border-blue-500"
              }`}
            >
              <User size={18} /> Alumni
            </button>
          </div>

          {/* FORM */}
          <form onSubmit={handleLogin} className="space-y-6">
            {/* EMAIL */}
            <div>
              <label className="text-xs text-slate-400 uppercase ml-1">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@college.edu"
                  className="w-full pl-12 py-4 bg-white/5 border border-white/10 rounded-2xl text-white focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {/* PASSWORD */}
            <div>
              <label className="text-xs text-slate-400 uppercase ml-1">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-12 pr-12 py-4 bg-white/5 border border-white/10 rounded-2xl text-white focus:outline-none focus:border-blue-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500"
                >
                  {showPassword ? <EyeOff /> : <Eye />}
                </button>
              </div>
            </div>

            {/* SUBMIT */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-green-400 to-emerald-500 py-4 rounded-2xl font-bold text-[#05110e] flex items-center justify-center gap-2"
            >
              {isLoading ? "Logging in..." : "Log In"}
              <ArrowRight />
            </button>
          </form>

          {/* OAUTH — SAME AS SIGNUP */}
          <div className="mt-10 grid grid-cols-2 gap-4">
            <button
              onClick={() => handleOAuthLogin("Google")}
              className="py-3 bg-white/5 border-2 border-blue-500 rounded-xl text-white flex items-center justify-center gap-2"
            >
              <FontAwesomeIcon icon={faGoogle} /> Google
            </button>
            <button
              onClick={() => handleOAuthLogin("LinkedIn")}
              className="py-3 bg-white/5 border-2 border-blue-500 rounded-xl text-white flex items-center justify-center gap-2"
            >
              <FontAwesomeIcon icon={faLinkedinIn} /> LinkedIn
            </button>
          </div>

          {/* SIGNUP LINK */}
          <p className="text-center text-slate-400 mt-8 text-sm">
            New here?{" "}
            <span
              onClick={() => navigate("/signup")}
              className="text-green-400 cursor-pointer font-semibold hover:underline"
            >
              Create account
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
