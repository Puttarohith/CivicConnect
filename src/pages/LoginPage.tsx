import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { Shield, Lock, Mail, ArrowRight, CheckCircle2 } from "lucide-react";

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { login, switchDemoAccount } = useAuth();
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
      const u = await login(email, password);
      if (u.role === "OFFICIAL") navigate("/official");
      else if (u.role === "ADMIN") navigate("/admin");
      else navigate("/dashboard");
    } catch (err: any) {
      setError(err.message || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = async (role: "CITIZEN" | "OFFICIAL" | "ADMIN") => {
    setError(null);
    setLoading(true);
    try {
      const u = await switchDemoAccount(role);
      if (u.role === "OFFICIAL") navigate("/official");
      else if (u.role === "ADMIN") navigate("/admin");
      else navigate("/dashboard");
    } catch (err: any) {
      setError(err.message || "Failed to switch account");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto pt-8 pb-12 space-y-6 animate-in fade-in duration-200">
      <div className="text-center space-y-2">
        <h1 className={`text-2xl font-extrabold tracking-tight ${headingText}`}>Sign In to CivicConnect</h1>
        <p className={`text-xs ${subText}`}>Access citizen reporting or municipal operations console</p>
      </div>

      {/* Demo Credentials Quick Panel */}
      <div className={`rounded-2xl border p-4 space-y-3 ${cardBg}`}>
        <div className="flex items-center space-x-2 text-xs font-bold text-blue-600">
          <Shield className="w-4 h-4" />
          <span>One-Click Quick Login Accounts</span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={() => handleQuickDemo("CITIZEN")}
            className={`p-2.5 rounded-xl border text-left transition ${
              isDark
                ? "bg-slate-800/80 hover:bg-slate-700/80 border-slate-700"
                : "bg-slate-50 hover:bg-slate-100 border-slate-200"
            }`}
          >
            <div className={`text-[11px] font-bold ${headingText}`}>Citizen</div>
            <div className={`text-[9px] truncate ${subText}`}>Resident</div>
          </button>

          <button
            onClick={() => handleQuickDemo("OFFICIAL")}
            className={`p-2.5 rounded-xl border text-left transition ${
              isDark
                ? "bg-slate-800/80 hover:bg-slate-700/80 border-slate-700"
                : "bg-indigo-50/60 hover:bg-indigo-100/60 border-indigo-200"
            }`}
          >
            <div className="text-[11px] font-bold text-indigo-600">Official</div>
            <div className={`text-[9px] truncate ${subText}`}>City Official</div>
          </button>

          <button
            onClick={() => handleQuickDemo("ADMIN")}
            className={`p-2.5 rounded-xl border text-left transition ${
              isDark
                ? "bg-slate-800/80 hover:bg-slate-700/80 border-slate-700"
                : "bg-amber-50/60 hover:bg-amber-100/60 border-amber-200"
            }`}
          >
            <div className="text-[11px] font-bold text-amber-600">Admin</div>
            <div className={`text-[9px] truncate ${subText}`}>System Admin</div>
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className={`rounded-2xl border p-6 space-y-4 ${cardBg}`}>
        {error && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 text-xs font-semibold">
            {error}
          </div>
        )}

        <div className="space-y-1.5">
          <label className={`text-xs font-bold ${headingText}`}>Email Address</label>
          <div className="relative">
            <Mail className={`w-4 h-4 absolute left-3 top-3 ${subText}`} />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="citizen@civicai.demo"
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
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="CivicAI@123"
              className={`w-full pl-9 pr-3 py-2.5 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 ${inputBg}`}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center justify-center space-x-2 shadow-xs transition disabled:opacity-50"
        >
          <span>{loading ? "Signing In..." : "Sign In"}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>

        <div className="text-center pt-2">
          <p className={`text-xs ${subText}`}>
            Don't have a citizen account?{" "}
            <Link to="/register" className="text-blue-600 hover:underline font-bold">
              Register here
            </Link>
          </p>
        </div>
      </form>
    </div>
  );
};
