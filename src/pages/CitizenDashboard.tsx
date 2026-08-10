import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { apiRequest } from "../services/api";
import { Issue } from "../types";
import { StatusBadge, SeverityBadge } from "../components/common/Badge";
import { IssueMap } from "../components/map/IssueMap";
import {
  FileText,
  Clock,
  CheckCircle2,
  AlertTriangle,
  PlusCircle,
  MapPin,
  ArrowRight,
  TrendingUp,
  Sparkles,
  ShieldAlert
} from "lucide-react";

export const CitizenDashboard: React.FC = () => {
  const { user } = useAuth();
  const { template } = useTheme();
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);

  const isDark = template === 'slate' || template === 'indigo';

  useEffect(() => {
    apiRequest<Issue[]>("/issues")
      .then((data) => setIssues(data))
      .catch((err) => console.error("Failed to load issues", err))
      .finally(() => setLoading(false));
  }, []);

  const total = issues.length;
  const pending = issues.filter((i) => ["REPORTED", "AI_ANALYZED", "ASSIGNED"].includes(i.status)).length;
  const inProgress = issues.filter((i) => i.status === "IN_PROGRESS").length;
  const resolved = issues.filter((i) => i.status === "RESOLVED").length;
  const highPriority = issues.filter((i) => i.severity === "High" || i.severity === "Critical").length;

  const cardBg = isDark ? "bg-slate-900/90 border-slate-800 text-slate-100" : "bg-white border-slate-200/80 text-slate-900 shadow-xs";
  const subText = isDark ? "text-slate-400" : "text-slate-500";
  const headingText = isDark ? "text-white" : "text-slate-900";

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Hero Welcome Banner */}
      <div className={`p-6 rounded-2xl border flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xs ${
        isDark
          ? "bg-gradient-to-r from-slate-900 via-slate-900 to-slate-800 border-slate-800"
          : "bg-gradient-to-r from-blue-600 to-indigo-700 text-white border-transparent"
      }`}>
        <div className="space-y-1.5">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span className={`text-xs font-bold uppercase tracking-wider ${isDark ? "text-blue-400" : "text-blue-100"}`}>
              Resident Dashboard
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {user?.name || "Resident"}
          </h1>
          <p className={`text-xs sm:text-sm max-w-xl ${isDark ? "text-slate-300" : "text-blue-100/90"}`}>
            Track city reports, check automated routing assessments, and submit new municipal infrastructure concerns in real-time.
          </p>
        </div>

        <Link
          to="/report"
          className={`px-5 py-3 rounded-xl font-bold text-xs flex items-center justify-center space-x-2 shadow-md transition hover:scale-105 ${
            isDark
              ? "bg-blue-600 hover:bg-blue-500 text-white"
              : "bg-white hover:bg-slate-50 text-blue-700 shadow-blue-900/20"
          }`}
        >
          <PlusCircle className="w-4 h-4" />
          <span>Submit New Report</span>
        </Link>
      </div>

      {/* Metric Cards Row */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className={`p-4 rounded-2xl border space-y-2 ${cardBg}`}>
          <div className={`flex items-center justify-between ${subText}`}>
            <span className="text-xs font-semibold">Total Reports</span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-slate-800 flex items-center justify-center text-blue-600">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <p className={`text-2xl sm:text-3xl font-extrabold ${headingText}`}>{total}</p>
        </div>

        <div className={`p-4 rounded-2xl border space-y-2 ${cardBg}`}>
          <div className={`flex items-center justify-between ${subText}`}>
            <span className="text-xs font-semibold">Pending Triage</span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 dark:bg-slate-800 flex items-center justify-center text-amber-600">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-amber-600">{pending}</p>
        </div>

        <div className={`p-4 rounded-2xl border space-y-2 ${cardBg}`}>
          <div className={`flex items-center justify-between ${subText}`}>
            <span className="text-xs font-semibold">In Progress</span>
            <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-slate-800 flex items-center justify-center text-indigo-600">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-indigo-600">{inProgress}</p>
        </div>

        <div className={`p-4 rounded-2xl border space-y-2 ${cardBg}`}>
          <div className={`flex items-center justify-between ${subText}`}>
            <span className="text-xs font-semibold">Resolved</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-slate-800 flex items-center justify-center text-emerald-600">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-emerald-600">{resolved}</p>
        </div>

        <div className={`p-4 rounded-2xl border space-y-2 col-span-2 md:col-span-1 ${cardBg}`}>
          <div className={`flex items-center justify-between ${subText}`}>
            <span className="text-xs font-semibold">High Priority</span>
            <div className="w-8 h-8 rounded-xl bg-rose-50 dark:bg-slate-800 flex items-center justify-center text-rose-600">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-rose-600">{highPriority}</p>
        </div>
      </div>

      {/* Main Workspace Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Civic Issues Section */}
        <div className={`lg:col-span-2 rounded-2xl border p-6 space-y-4 ${cardBg}`}>
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <h2 className={`text-base font-bold ${headingText}`}>Recent Civic Submissions</h2>
              <p className={`text-xs ${subText}`}>Live status updates on neighborhood issues</p>
            </div>
            <Link to="/issues" className="text-xs text-blue-600 hover:underline font-bold flex items-center space-x-1">
              <span>View All Issues</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="py-12 text-center text-xs text-slate-500 font-medium">Loading municipal records...</div>
          ) : issues.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-500">No civic issues reported yet.</div>
          ) : (
            <div className="space-y-3">
              {issues.slice(0, 5).map((issue) => (
                <div
                  key={issue.id}
                  className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition hover:shadow-xs ${
                    isDark
                      ? "bg-slate-950/60 border-slate-800 hover:border-slate-700"
                      : "bg-slate-50/60 border-slate-200/80 hover:bg-slate-50 hover:border-slate-300"
                  }`}
                >
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center space-x-2">
                      <span className={`text-xs font-bold truncate ${headingText}`}>{issue.title}</span>
                      <SeverityBadge severity={issue.severity} />
                    </div>
                    <div className={`flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] ${subText}`}>
                      <span>Category: <strong className={headingText}>{issue.category}</strong></span>
                      <span>Dept: <strong className={headingText}>{issue.department_name}</strong></span>
                      <span>{new Date(issue.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 flex-shrink-0 self-end sm:self-auto">
                    <StatusBadge status={issue.status} />
                    <Link
                      to={`/issues/${issue.id}`}
                      className={`p-2 rounded-xl transition ${
                        isDark ? "text-slate-400 hover:text-white hover:bg-slate-800" : "text-slate-500 hover:text-slate-900 hover:bg-slate-200/60"
                      }`}
                    >
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Live Community Map Card */}
        <div className={`rounded-2xl border p-6 space-y-4 flex flex-col justify-between ${cardBg}`}>
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 rounded-lg bg-blue-50 dark:bg-slate-800 text-blue-600">
                <MapPin className="w-4 h-4" />
              </div>
              <h2 className={`text-base font-bold ${headingText}`}>City GIS Map</h2>
            </div>
            <Link to="/map" className="text-xs text-blue-600 font-bold hover:underline">
              Expand Map
            </Link>
          </div>

          <IssueMap issues={issues.slice(0, 10)} height="280px" />

          <p className={`text-[11px] leading-relaxed ${subText}`}>
            Pins highlight real-time citizen reports in your district color-coded by severity level.
          </p>
        </div>
      </div>
    </div>
  );
};
