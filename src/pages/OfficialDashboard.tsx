import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import { apiRequest } from "../services/api";
import { Issue } from "../types";
import { StatusBadge, SeverityBadge } from "../components/common/Badge";
import {
  Briefcase,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Filter,
  Search,
  ArrowRight,
  TrendingUp,
  ShieldCheck,
  Building2
} from "lucide-react";

export const OfficialDashboard: React.FC = () => {
  const { template } = useTheme();
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  const isDark = template === 'slate' || template === 'indigo';

  useEffect(() => {
    fetchIssues();
  }, [statusFilter, categoryFilter]);

  const fetchIssues = () => {
    setLoading(true);
    let params = `?status=${statusFilter}&category=${categoryFilter}`;
    if (search) params += `&search=${encodeURIComponent(search)}`;

    apiRequest<Issue[]>(`/issues${params}`)
      .then((data) => setIssues(data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  const totalAssigned = issues.length;
  const highPriority = issues.filter((i) => i.severity === "High" || i.severity === "Critical").length;
  const unresolved = issues.filter((i) => i.status !== "RESOLVED" && i.status !== "REJECTED").length;
  const resolved = issues.filter((i) => i.status === "RESOLVED").length;

  const cardBg = isDark ? "bg-slate-900/90 border-slate-800 text-slate-100" : "bg-white border-slate-200/80 text-slate-900 shadow-xs";
  const subText = isDark ? "text-slate-400" : "text-slate-500";
  const headingText = isDark ? "text-white" : "text-slate-900";
  const inputBg = isDark ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-50 border-slate-200 text-slate-900";

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Header Banner */}
      <div className={`p-6 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs ${
        isDark
          ? "bg-slate-900/90 border-slate-800"
          : "bg-white border-slate-200/80"
      }`}>
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <div className="p-1.5 rounded-lg bg-indigo-50 dark:bg-slate-800 text-indigo-600">
              <Briefcase className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              Department Console
            </span>
          </div>
          <h1 className={`text-2xl font-extrabold tracking-tight ${headingText}`}>
            Municipal Dispatch & Triage
          </h1>
          <p className={`text-xs ${subText}`}>
            Review automated AI routing analysis, process dispatch work orders, and log field resolutions.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <span className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 font-bold text-xs border border-emerald-200 flex items-center space-x-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>AI Auto-Routing Active</span>
          </span>
        </div>
      </div>

      {/* Stats Cards Row */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className={`p-4 rounded-2xl border space-y-1 ${cardBg}`}>
          <span className={`text-xs font-semibold ${subText}`}>Total Queue</span>
          <p className={`text-2xl font-extrabold ${headingText}`}>{totalAssigned}</p>
        </div>

        <div className={`p-4 rounded-2xl border space-y-1 ${cardBg}`}>
          <span className={`text-xs font-semibold ${subText}`}>High / Critical</span>
          <p className="text-2xl font-extrabold text-rose-600">{highPriority}</p>
        </div>

        <div className={`p-4 rounded-2xl border space-y-1 ${cardBg}`}>
          <span className={`text-xs font-semibold ${subText}`}>Active Pending</span>
          <p className="text-2xl font-extrabold text-amber-600">{unresolved}</p>
        </div>

        <div className={`p-4 rounded-2xl border space-y-1 ${cardBg}`}>
          <span className={`text-xs font-semibold ${subText}`}>Resolved</span>
          <p className="text-2xl font-extrabold text-emerald-600">{resolved}</p>
        </div>

        <div className={`p-4 rounded-2xl border space-y-1 col-span-2 md:col-span-1 ${cardBg}`}>
          <span className={`text-xs font-semibold ${subText}`}>Avg SLA Speed</span>
          <p className="text-2xl font-extrabold text-blue-600">28 Hours</p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className={`p-4 rounded-2xl border grid grid-cols-1 sm:grid-cols-3 gap-3 ${cardBg}`}>
        <div className="relative">
          <Search className={`w-4 h-4 absolute left-3 top-3 ${subText}`} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search issue title..."
            className={`w-full pl-9 pr-3 py-2.5 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 ${inputBg}`}
          />
        </div>

        <div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className={`w-full px-3 py-2.5 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 ${inputBg}`}
          >
            <option value="ALL">All Statuses</option>
            <option value="REPORTED">Reported</option>
            <option value="AI_ANALYZED">AI Analyzed</option>
            <option value="ASSIGNED">Assigned</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="RESOLVED">Resolved</option>
          </select>
        </div>

        <div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className={`w-full px-3 py-2.5 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 ${inputBg}`}
          >
            <option value="ALL">All Categories</option>
            <option value="Pothole">Potholes</option>
            <option value="Road Damage">Road Damage</option>
            <option value="Garbage">Garbage</option>
            <option value="Water Leakage">Water Leakage</option>
            <option value="Streetlight">Streetlights</option>
          </select>
        </div>
      </div>

      {/* Issues Table */}
      <div className={`rounded-2xl border overflow-hidden shadow-xs ${cardBg}`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className={`font-bold border-b ${
              isDark ? "bg-slate-950 text-slate-400 border-slate-800" : "bg-slate-50/80 text-slate-600 border-slate-200"
            }`}>
              <tr>
                <th className="p-4">ID & Title</th>
                <th className="p-4">Category</th>
                <th className="p-4">Priority & Score</th>
                <th className="p-4">Department</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${isDark ? "divide-slate-800" : "divide-slate-100"}`}>
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500 font-medium">Loading official queue...</td>
                </tr>
              ) : issues.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500">No issues matching filters.</td>
                </tr>
              ) : (
                issues.map((issue) => (
                  <tr key={issue.id} className={`transition ${
                    isDark ? "hover:bg-slate-800/40" : "hover:bg-slate-50/80"
                  }`}>
                    <td className="p-4 font-semibold">
                      <div className={`font-bold ${headingText}`}>#{issue.id} - {issue.title}</div>
                      <div className={`text-[10px] ${subText}`}>{issue.address || "Main District"}</div>
                    </td>
                    <td className="p-4 font-medium">{issue.category}</td>
                    <td className="p-4">
                      <div className="flex items-center space-x-2">
                        <span className="font-extrabold text-blue-600 font-mono text-sm">{issue.priority_score}</span>
                        <SeverityBadge severity={issue.severity} />
                      </div>
                    </td>
                    <td className={`p-4 font-medium ${subText}`}>{issue.department_name}</td>
                    <td className="p-4"><StatusBadge status={issue.status} /></td>
                    <td className="p-4 text-right">
                      <Link
                        to={`/issues/${issue.id}`}
                        className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition font-bold text-[11px] inline-flex items-center space-x-1.5 shadow-xs"
                      >
                        <span>Review & Triage</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
