import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../services/api";
import { Issue } from "../types";
import { StatusBadge, SeverityBadge } from "../components/common/Badge";
import { Search, Filter, ArrowRight, PlusCircle, AlertCircle } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { motion, AnimatePresence } from "motion/react";

export const IssuesListPage: React.FC = () => {
  const { template } = useTheme();
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");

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

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchIssues();
  };

  const cardBg = isDark ? "bg-slate-900/90 border-slate-800 text-slate-100" : "bg-white border-slate-200/80 text-slate-900 shadow-xs";
  const subText = isDark ? "text-slate-400" : "text-slate-500";
  const headingText = isDark ? "text-white" : "text-slate-900";
  const inputBg = isDark ? "bg-slate-950 border-slate-800 text-white placeholder-slate-600" : "bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400";

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className={`text-2xl font-bold ${headingText}`}>Civic Issue Reports</h1>
          <p className={`text-xs ${subText}`}>Search and filter reported civic infrastructure complaints across all municipal departments.</p>
        </div>

        <Link
          to="/report"
          className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs flex items-center justify-center space-x-2 shadow-xs transition hover:scale-105 self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Report New Issue</span>
        </Link>
      </div>

      {/* Filter Bar */}
      <form onSubmit={handleSearchSubmit} className={`p-4 rounded-2xl border grid grid-cols-1 sm:grid-cols-4 gap-3 ${cardBg}`}>
        <div className="sm:col-span-2 relative">
          <Search className={`w-4 h-4 absolute left-3 top-3 ${subText}`} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search issue title or keyword..."
            className={`w-full pl-9 pr-3 py-2 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 ${inputBg}`}
          />
        </div>

        <div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className={`w-full px-3 py-2 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 ${inputBg}`}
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
            className={`w-full px-3 py-2 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 ${inputBg}`}
          >
            <option value="ALL">All Categories</option>
            <option value="Pothole">Pothole</option>
            <option value="Road Damage">Road Damage</option>
            <option value="Garbage">Garbage</option>
            <option value="Streetlight">Streetlight</option>
            <option value="Water Leakage">Water Leakage</option>
            <option value="Drainage">Drainage</option>
            <option value="Sewage">Sewage</option>
            <option value="Traffic Signal">Traffic Signal</option>
          </select>
        </div>
      </form>

      {/* Animated Issues Cards Grid */}
      {loading ? (
        <div className="py-16 text-center text-xs text-slate-500 font-medium">Loading issue reports...</div>
      ) : issues.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`rounded-2xl border p-12 text-center space-y-3 ${cardBg}`}
        >
          <AlertCircle className="w-8 h-8 text-slate-400 mx-auto" />
          <p className={`text-sm font-semibold ${headingText}`}>No matching issues found</p>
          <p className={`text-xs ${subText}`}>Try adjusting search query or filters.</p>
        </motion.div>
      ) : (
        <motion.div
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          <AnimatePresence mode="popLayout">
            {issues.map((issue, index) => (
              <motion.div
                key={issue.id}
                layout
                initial={{ opacity: 0, y: 15, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                transition={{
                  duration: 0.25,
                  delay: Math.min(index * 0.04, 0.3),
                  ease: "easeOut"
                }}
                className={`rounded-2xl border p-5 space-y-4 transition-all duration-200 hover:shadow-md flex flex-col justify-between group ${cardBg} ${
                  isDark ? "hover:border-slate-700" : "hover:border-blue-200 hover:bg-slate-50/50"
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className={`font-bold text-sm line-clamp-2 transition-colors ${
                      isDark ? "group-hover:text-blue-400" : "group-hover:text-blue-600"
                    } ${headingText}`}>
                      {issue.title}
                    </h3>
                    <SeverityBadge severity={issue.severity} />
                  </div>

                  <p className={`text-xs line-clamp-2 leading-relaxed ${subText}`}>
                    {issue.description}
                  </p>

                  <div className={`space-y-1 pt-2 border-t text-[11px] ${
                    isDark ? "border-slate-800 text-slate-400" : "border-slate-100 text-slate-500"
                  }`}>
                    <div className="flex justify-between">
                      <span>Category:</span>
                      <span className={`font-semibold ${headingText}`}>{issue.category}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Priority Score:</span>
                      <span className="font-bold text-blue-600">{issue.priority_score}/100</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Department:</span>
                      <span className={`font-semibold ${subText}`}>{issue.department_name}</span>
                    </div>
                  </div>
                </div>

                <div className={`flex items-center justify-between pt-3 border-t ${
                  isDark ? "border-slate-800" : "border-slate-100"
                }`}>
                  <StatusBadge status={issue.status} />
                  <Link
                    to={`/issues/${issue.id}`}
                    className="text-xs text-blue-600 font-bold hover:underline flex items-center space-x-1"
                  >
                    <span>Details</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
};
