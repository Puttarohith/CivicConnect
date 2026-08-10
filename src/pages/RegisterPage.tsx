import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { User as UserIcon, Mail, Lock, ArrowRight } from "lucide-react";

export const RegisterPage: React.FC = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const { template } = useTheme();
  const navigate = useNavigate();

  const isDark = template === 'slate' || template === 'indigo';

  const cardBg = isDark ? "bg-slate-900/90 border-slate-800 text-slate-100" : "bg-white border-slate-200/80 text-slate-900 shadow-xs";
  const subText = isDark ? "text-slate-400" : "text-slate-500";
  const headingText = isDark ? "text-white" : "text-slate-900";
  const inputBg = isDark ? "bg-slate-950 border-slate-800 text-white placeholder-slate-600" : "bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await register(name, email, password);
      navigate("/dashboard");
    } catch (err: any) {
      setError(err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto pt-8 pb-12 space-y-6 animate-in fade-in duration-200">
      <div className="text-center space-y-2">
        <h1 className={`text-2xl font-extrabold tracking-tight ${headingText}`}>Create Citizen Account</h1>
        <p className={`text-xs ${subText}`}>Join CivicConnect to report and track local infrastructure issues</p>
      </div>

      <form onSubmit={handleSubmit} className={`rounded-2xl border p-6 space-y-4 ${cardBg}`}>
        {error && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 text-xs font-semibold">
            {error}
          </div>
        )}

        <div className="space-y-1.5">
          <label className={`text-xs font-bold ${headingText}`}>Full Name</label>
          <div className="relative">
            <UserIcon className={`w-4 h-4 absolute left-3 top-3 ${subText}`} />
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alex Morgan"
              className={`w-full pl-9 pr-3 py-2.5 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 ${inputBg}`}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className={`text-xs font-bold ${headingText}`}>Email Address</label>
          <div className="relative">
            <Mail className={`w-4 h-4 absolute left-3 top-3 ${subText}`} />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alex@example.com"
              className={`w-full pl-9 pr-3 py-2.5 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 ${inputBg}`}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className={`text-xs font-bold ${headingText}`}>Password</label>
          <div className="relative">
            <Lock className={`w-4 h-4 absolute left-3 top-3 ${subText}`} />
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className={`w-full pl-9 pr-3 py-2.5 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 ${inputBg}`}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center justify-center space-x-2 shadow-xs transition disabled:opacity-50"
        >
          <span>{loading ? "Creating Account..." : "Create Account"}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>

        <div className="text-center pt-2">
          <p className={`text-xs ${subText}`}>
            Already registered?{" "}
            <Link to="/login" className="text-blue-600 hover:underline font-bold">
              Sign in
            </Link>
          </p>
        </div>
      </form>
    </div>
  );
};
