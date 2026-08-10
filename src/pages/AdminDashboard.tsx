import React, { useState, useEffect } from "react";
import { apiRequest } from "../services/api";
import { useTheme } from "../context/ThemeContext";
import { AnalyticsOverview, CategoryStat, DepartmentStat, TrendStat } from "../types";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line
} from "recharts";
import {
  BarChart3,
  CheckCircle2,
  AlertTriangle,
  Clock,
  TrendingUp,
  Building,
  ShieldCheck
} from "lucide-react";

export const AdminDashboard: React.FC = () => {
  const { template } = useTheme();
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [categories, setCategories] = useState<CategoryStat[]>([]);
  const [departments, setDepartments] = useState<DepartmentStat[]>([]);
  const [trends, setTrends] = useState<TrendStat[]>([]);
  const [loading, setLoading] = useState(true);

  const isDark = template === 'slate' || template === 'indigo';

  useEffect(() => {
    Promise.all([
      apiRequest<AnalyticsOverview>("/analytics/overview"),
      apiRequest<CategoryStat[]>("/analytics/categories"),
      apiRequest<DepartmentStat[]>("/analytics/departments"),
      apiRequest<TrendStat[]>("/analytics/trends")
    ])
      .then(([ov, cat, dept, tr]) => {
        setOverview(ov);
        setCategories(cat);
        setDepartments(dept);
        setTrends(tr);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const cardBg = isDark ? "bg-slate-900/90 border-slate-800 text-slate-100" : "bg-white border-slate-200/80 text-slate-900 shadow-xs";
  const subText = isDark ? "text-slate-400" : "text-slate-500";
  const headingText = isDark ? "text-white" : "text-slate-900";
  const axisColor = isDark ? "#64748b" : "#94a3b8";

  const tooltipStyle = isDark
    ? { backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "12px", fontSize: "12px", color: "#fff" }
    : { backgroundColor: "#ffffff", borderColor: "#e2e8f0", borderRadius: "12px", fontSize: "12px", color: "#0f172a", boxShadow: "0 4px 12px rgba(0,0,0,0.08)" };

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
            <div className="p-1.5 rounded-lg bg-amber-50 dark:bg-slate-800 text-amber-600">
              <BarChart3 className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold uppercase tracking-wider text-amber-600">
              Executive Console
            </span>
          </div>
          <h1 className={`text-2xl font-extrabold tracking-tight ${headingText}`}>
            Municipal Analytics & KPIs
          </h1>
          <p className={`text-xs ${subText}`}>
            Real-time operations metrics, department response speeds, and resolution benchmarks.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <span className="px-3 py-1.5 rounded-xl bg-blue-50 text-blue-700 font-bold text-xs border border-blue-200 flex items-center space-x-1.5">
            <ShieldCheck className="w-4 h-4 text-blue-600" />
            <span>Audit Trail Enabled</span>
          </span>
        </div>
      </div>

      {/* Overview Cards */}
      {overview && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className={`p-4 rounded-2xl border space-y-1 ${cardBg}`}>
            <span className={`text-xs font-semibold ${subText}`}>Total System Issues</span>
            <p className={`text-2xl font-extrabold ${headingText}`}>{overview.total_issues}</p>
          </div>

          <div className={`p-4 rounded-2xl border space-y-1 ${cardBg}`}>
            <span className={`text-xs font-semibold ${subText}`}>Resolved Complaints</span>
            <p className="text-2xl font-extrabold text-emerald-600">{overview.resolved_issues}</p>
          </div>

          <div className={`p-4 rounded-2xl border space-y-1 ${cardBg}`}>
            <span className={`text-xs font-semibold ${subText}`}>Critical Incidents</span>
            <p className="text-2xl font-extrabold text-rose-600">{overview.critical_issues}</p>
          </div>

          <div className={`p-4 rounded-2xl border space-y-1 ${cardBg}`}>
            <span className={`text-xs font-semibold ${subText}`}>Resolution Rate</span>
            <p className="text-2xl font-extrabold text-blue-600">{overview.resolution_rate}%</p>
          </div>

          <div className={`p-4 rounded-2xl border space-y-1 col-span-2 md:col-span-1 ${cardBg}`}>
            <span className={`text-xs font-semibold ${subText}`}>Avg Resolution SLA</span>
            <p className="text-2xl font-extrabold text-indigo-600">{overview.average_resolution_time}</p>
          </div>
        </div>
      )}

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Issues by Category */}
        <div className={`rounded-2xl border p-6 space-y-4 shadow-xs ${cardBg}`}>
          <h2 className={`text-sm font-bold ${headingText}`}>Issues Distribution by Category</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categories}>
                <XAxis dataKey="category" stroke={axisColor} fontSize={10} tickLine={false} />
                <YAxis stroke={axisColor} fontSize={10} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Issues by Department */}
        <div className={`rounded-2xl border p-6 space-y-4 shadow-xs ${cardBg}`}>
          <h2 className={`text-sm font-bold ${headingText}`}>Department Workload Allocation</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={departments} layout="vertical">
                <XAxis type="number" stroke={axisColor} fontSize={10} />
                <YAxis dataKey="department" type="category" stroke={axisColor} fontSize={10} width={120} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" fill="#4f46e5" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Trends Over Time */}
        <div className={`lg:col-span-2 rounded-2xl border p-6 space-y-4 shadow-xs ${cardBg}`}>
          <h2 className={`text-sm font-bold ${headingText}`}>Reported vs. Resolved Issues Trend</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trends}>
                <XAxis dataKey="date" stroke={axisColor} fontSize={10} />
                <YAxis stroke={axisColor} fontSize={10} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line type="monotone" dataKey="reported" stroke="#2563eb" strokeWidth={2.5} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="resolved" stroke="#059669" strokeWidth={2.5} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
