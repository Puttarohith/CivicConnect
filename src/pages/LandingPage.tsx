import React from "react";
import { Link } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import {
  Sparkles,
  MapPin,
  Cpu,
  Route,
  ArrowRight,
  TrendingUp,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Building2
} from "lucide-react";

export const LandingPage: React.FC = () => {
  const { template } = useTheme();
  const isDark = template === 'slate' || template === 'indigo';

  const cardBg = isDark ? "bg-slate-900/90 border-slate-800 text-slate-100" : "bg-white border-slate-200/80 text-slate-900 shadow-xs";
  const subText = isDark ? "text-slate-400" : "text-slate-500";
  const headingText = isDark ? "text-white" : "text-slate-900";

  return (
    <div className="space-y-16 pb-12 animate-in fade-in duration-200">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-8 pb-10 text-center space-y-6">
        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 text-xs font-bold shadow-xs">
          <Sparkles className="w-3.5 h-3.5 text-blue-600" />
          <span>Next-Gen Municipal Operations Infrastructure</span>
        </div>

        <h1 className={`text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight max-w-4xl mx-auto leading-tight ${headingText}`}>
          Smarter Civic Issue Dispatch with <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">AI & Automated Routing</span>
        </h1>

        <p className={`text-base sm:text-lg max-w-2xl mx-auto font-normal leading-relaxed ${subText}`}>
          Report potholes, broken streetlights, or sanitation issues. Google Gemini AI automatically evaluates severity, routes to the responsible department, and notifies citizens upon resolution.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            to="/report"
            className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/20 flex items-center justify-center space-x-2 transition hover:scale-105"
          >
            <span>Submit a Civic Report</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/map"
            className={`w-full sm:w-auto px-7 py-3.5 rounded-xl font-bold text-sm border flex items-center justify-center space-x-2 transition ${
              isDark
                ? "bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200"
                : "bg-white hover:bg-slate-50 border-slate-200 text-slate-800 shadow-xs"
            }`}
          >
            <MapPin className="w-4 h-4 text-blue-600" />
            <span>Explore City GIS Map</span>
          </Link>
        </div>
      </section>

      {/* Feature Grid: How It Works */}
      <section className="space-y-8">
        <div className="text-center space-y-1.5">
          <h2 className={`text-2xl font-bold ${headingText}`}>How CivicConnect Works</h2>
          <p className={`text-xs ${subText}`}>Automated end-to-end municipal issue lifecycle management.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className={`p-6 rounded-2xl border space-y-3 relative ${cardBg}`}>
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 font-extrabold flex items-center justify-center">1</div>
            <h3 className={`font-bold text-base ${headingText}`}>Citizen Submission</h3>
            <p className={`text-xs leading-relaxed ${subText}`}>
              Snap a photo, describe the problem, and drop a location pin on the interactive city map.
            </p>
          </div>

          <div className={`p-6 rounded-2xl border space-y-3 relative ${cardBg}`}>
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 font-extrabold flex items-center justify-center">2</div>
            <h3 className={`font-bold text-base ${headingText}`}>Gemini AI Triage</h3>
            <p className={`text-xs leading-relaxed ${subText}`}>
              Multimodal AI assesses visual evidence, calculates a 1-100 priority score, and flags hazards.
            </p>
          </div>

          <div className={`p-6 rounded-2xl border space-y-3 relative ${cardBg}`}>
            <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 font-extrabold flex items-center justify-center">3</div>
            <h3 className={`font-bold text-base ${headingText}`}>Automated Dispatch</h3>
            <p className={`text-xs leading-relaxed ${subText}`}>
              Dispatches work orders directly to the exact department (Roads, Water, Sanitation, Power).
            </p>
          </div>

          <div className={`p-6 rounded-2xl border space-y-3 relative ${cardBg}`}>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 font-extrabold flex items-center justify-center">4</div>
            <h3 className={`font-bold text-base ${headingText}`}>Resolution & Proof</h3>
            <p className={`text-xs leading-relaxed ${subText}`}>
              Officials update work progress and provide status proofs while citizens receive real-time notifications.
            </p>
          </div>
        </div>
      </section>

      {/* Feature Highlights */}
      <section className={`rounded-3xl border p-8 space-y-8 ${cardBg}`}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 flex items-center justify-center">
              <Cpu className="w-5 h-5" />
            </div>
            <h3 className={`text-lg font-bold ${headingText}`}>Multimodal Gemini AI Engine</h3>
            <p className={`text-xs leading-relaxed ${subText}`}>
              Analyzes image attachments and issue context to calculate category, severity rating, and duplicate likelihood.
            </p>
          </div>

          <div className="space-y-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 flex items-center justify-center">
              <Route className="w-5 h-5" />
            </div>
            <h3 className={`text-lg font-bold ${headingText}`}>Instant Work Order Routing</h3>
            <p className={`text-xs leading-relaxed ${subText}`}>
              Eliminates manual desk triage delays by instantly classifying complaints into municipal team queues.
            </p>
          </div>

          <div className="space-y-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
            <h3 className={`text-lg font-bold ${headingText}`}>Geographic Hotspot Analytics</h3>
            <p className={`text-xs leading-relaxed ${subText}`}>
              Identifies infrastructure degradation clusters to assist city planning and preventative maintenance.
            </p>
          </div>
        </div>
      </section>

      {/* Live Impact Stats */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
        <div className={`p-5 rounded-2xl border ${cardBg}`}>
          <p className="text-3xl font-extrabold text-blue-600">98%</p>
          <p className={`text-xs mt-1 font-semibold ${subText}`}>Routing Accuracy</p>
        </div>
        <div className={`p-5 rounded-2xl border ${cardBg}`}>
          <p className="text-3xl font-extrabold text-emerald-600">&lt; 24h</p>
          <p className={`text-xs mt-1 font-semibold ${subText}`}>Avg Resolution Time</p>
        </div>
        <div className={`p-5 rounded-2xl border ${cardBg}`}>
          <p className="text-3xl font-extrabold text-indigo-600">100%</p>
          <p className={`text-xs mt-1 font-semibold ${subText}`}>Transparent Status</p>
        </div>
        <div className={`p-5 rounded-2xl border ${cardBg}`}>
          <p className="text-3xl font-extrabold text-amber-600">24/7</p>
          <p className={`text-xs mt-1 font-semibold ${subText}`}>Automated Dispatch</p>
        </div>
      </section>
    </div>
  );
};
