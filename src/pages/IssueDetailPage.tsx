import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { apiRequest } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { Issue } from "../types";
import { StatusBadge, SeverityBadge } from "../components/common/Badge";
import { IssueMap } from "../components/map/IssueMap";
import {
  Sparkles,
  MapPin,
  Clock,
  Send,
  Lock,
  UserCheck,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  ChevronRight
} from "lucide-react";

export const IssueDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [issue, setIssue] = useState<Issue | null>(null);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState("");
  const [isInternal, setIsInternal] = useState(false);
  const [commentLoading, setCommentLoading] = useState(false);

  // Status Modal Controls
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [statusNotes, setStatusNotes] = useState("");

  useEffect(() => {
    loadIssue();
  }, [id]);

  const loadIssue = () => {
    setLoading(true);
    apiRequest<Issue>(`/issues/${id}`)
      .then((data) => {
        setIssue(data);
        setSelectedStatus(data.status);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !id) return;

    setCommentLoading(true);
    try {
      await apiRequest(`/issues/${id}/comments`, {
        method: "POST",
        body: { content: newComment, is_internal: isInternal },
      });
      setNewComment("");
      setIsInternal(false);
      loadIssue();
    } catch (err: any) {
      alert(err.message || "Failed to post comment");
    } finally {
      setCommentLoading(false);
    }
  };

  const handleStatusUpdate = async () => {
    if (!id) return;
    try {
      await apiRequest(`/issues/${id}/status`, {
        method: "POST",
        body: { status: selectedStatus, notes: statusNotes },
      });
      setShowStatusModal(false);
      setStatusNotes("");
      loadIssue();
    } catch (err: any) {
      alert(err.message || "Failed to update status");
    }
  };

  if (loading) {
    return <div className="py-20 text-center text-xs text-slate-500">Loading issue details...</div>;
  }

  if (!issue) {
    return (
      <div className="py-20 text-center space-y-3">
        <p className="text-sm font-semibold text-slate-300">Issue not found</p>
        <Link to="/issues" className="text-xs text-sky-400 hover:underline">Back to all issues</Link>
      </div>
    );
  }

  const isOfficial = user?.role === "OFFICIAL" || user?.role === "ADMIN";

  return (
    <div className="space-y-8 pb-12">
      {/* Back Link */}
      <Link to="/issues" className="text-xs text-slate-400 hover:text-white inline-flex items-center space-x-1 font-medium">
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to All Issues</span>
      </Link>

      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <span className="text-xs font-mono text-slate-500">#{issue.id}</span>
              <StatusBadge status={issue.status} />
              <SeverityBadge severity={issue.severity} />
              {issue.safety_risk && (
                <span className="px-2 py-0.5 bg-rose-500/10 text-rose-400 border border-rose-500/20 text-[10px] font-bold rounded flex items-center space-x-1">
                  <AlertTriangle className="w-3 h-3" />
                  <span>Safety Hazard</span>
                </span>
              )}
            </div>
            <h1 className="text-2xl font-bold text-white">{issue.title}</h1>
            <p className="text-xs text-slate-400">
              Reported by <strong className="text-slate-200">{issue.reporter_name}</strong> on{" "}
              {new Date(issue.created_at).toLocaleString()}
            </p>
          </div>

          {/* Official Quick Action */}
          {isOfficial && (
            <button
              onClick={() => setShowStatusModal(true)}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-indigo-600/20 flex items-center space-x-2 transition self-start md:self-auto"
            >
              <UserCheck className="w-4 h-4" />
              <span>Manage Status & Assignment</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column (2 cols): AI Analysis + Timeline + Comments */}
        <div className="lg:col-span-2 space-y-6">
          {/* AI Analysis Assessment Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-sky-400" />
                <h2 className="text-sm font-bold text-white">AI Civic Intelligence Assessment</h2>
              </div>
              <span className="text-xs font-extrabold text-sky-400 bg-sky-500/10 border border-sky-500/20 px-2.5 py-1 rounded-lg">
                Priority Score: {issue.priority_score}/100
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div>
                <span className="text-slate-500">Category</span>
                <p className="font-bold text-slate-200 mt-0.5">{issue.category}</p>
              </div>
              <div>
                <span className="text-slate-500">Severity</span>
                <p className="font-bold text-amber-400 mt-0.5">{issue.severity}</p>
              </div>
              <div>
                <span className="text-slate-500">Department</span>
                <p className="font-bold text-indigo-400 mt-0.5">{issue.department_name}</p>
              </div>
              <div>
                <span className="text-slate-500">Response SLA</span>
                <p className="font-bold text-slate-200 mt-0.5">{issue.estimated_response_time || "24-48h"}</p>
              </div>
            </div>

            {issue.summary && (
              <div className="p-3 bg-slate-950 border border-slate-850 rounded-xl text-xs space-y-1">
                <span className="font-semibold text-slate-400">AI Summary:</span>
                <p className="text-slate-300 leading-relaxed">{issue.summary}</p>
              </div>
            )}

            {issue.visual_findings && (
              <div className="text-xs text-slate-400 space-y-1">
                <span className="font-semibold text-slate-300">Visual Evidence Analysis:</span>
                <p className="leading-relaxed">{issue.visual_findings}</p>
              </div>
            )}
          </div>

          {/* Description & Images */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h2 className="text-sm font-bold text-white">Issue Description & Evidence</h2>
            <p className="text-xs text-slate-300 leading-relaxed">{issue.description}</p>

            {issue.images && issue.images.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                {issue.images.map((img, idx) => (
                  <a key={idx} href={img} target="_blank" rel="noreferrer" className="block rounded-xl overflow-hidden border border-slate-800 h-32 bg-slate-950 hover:opacity-90 transition">
                    <img src={img} alt="Evidence" className="w-full h-full object-cover" />
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Status History Timeline */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h2 className="text-sm font-bold text-white">Resolution Progress Timeline</h2>
            {issue.history && issue.history.length > 0 ? (
              <div className="space-y-4 relative border-l-2 border-slate-800 pl-4 ml-2">
                {issue.history.map((h, idx) => (
                  <div key={idx} className="relative space-y-1">
                    <div className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-sky-400 ring-4 ring-slate-900" />
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-bold text-slate-200">{h.new_status}</span>
                      <span className="text-[10px] text-slate-500">{new Date(h.created_at).toLocaleString()}</span>
                    </div>
                    {h.notes && <p className="text-xs text-slate-400">{h.notes}</p>}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500">Timeline history logged at creation.</p>
            )}
          </div>

          {/* Comments & Discussion */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
            <h2 className="text-sm font-bold text-white">Comments & Communications</h2>

            {/* Existing Comments */}
            <div className="space-y-3">
              {issue.comments && issue.comments.length > 0 ? (
                issue.comments.map((c) => {
                  if (c.is_internal && !isOfficial) return null; // Hide internal notes from citizens
                  return (
                    <div
                      key={c.id}
                      className={`p-3.5 rounded-xl border text-xs space-y-1.5 ${
                        c.is_internal
                          ? "bg-amber-500/5 border-amber-500/20"
                          : "bg-slate-950 border border-slate-850"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <span className="font-semibold text-slate-200">{c.user_name}</span>
                          <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-400">
                            {c.user_role}
                          </span>
                          {c.is_internal && (
                            <span className="text-[10px] text-amber-400 flex items-center space-x-1 font-semibold">
                              <Lock className="w-3 h-3" />
                              <span>Internal Note</span>
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-slate-500">
                          {new Date(c.created_at).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-slate-300 leading-relaxed">{c.content}</p>
                    </div>
                  );
                })
              ) : (
                <p className="text-xs text-slate-500">No comments posted yet.</p>
              )}
            </div>

            {/* Post Comment Form */}
            <form onSubmit={handleCommentSubmit} className="space-y-3 pt-2">
              <textarea
                required
                rows={3}
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Write a comment or official update..."
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none focus:border-sky-500"
              />

              <div className="flex items-center justify-between">
                {isOfficial ? (
                  <label className="flex items-center space-x-2 cursor-pointer text-xs text-amber-400">
                    <input
                      type="checkbox"
                      checked={isInternal}
                      onChange={(e) => setIsInternal(e.target.checked)}
                      className="rounded border-slate-700 bg-slate-950 text-amber-500 focus:ring-0"
                    />
                    <span>Post as Internal Note (Officials only)</span>
                  </label>
                ) : (
                  <div />
                )}

                <button
                  type="submit"
                  disabled={commentLoading}
                  className="px-4 py-2 bg-sky-500 hover:bg-sky-400 text-white rounded-xl text-xs font-semibold flex items-center space-x-1.5 shadow-md shadow-sky-500/20 transition disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Post</span>
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Right Column: Location Map & Details */}
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h2 className="text-sm font-bold text-white flex items-center space-x-2">
              <MapPin className="w-4 h-4 text-sky-400" />
              <span>Location Details</span>
            </h2>

            <p className="text-xs text-slate-300">{issue.address || "San Francisco, CA"}</p>

            <IssueMap issues={[issue]} height="250px" />
          </div>
        </div>
      </div>

      {/* Official Status Update Modal */}
      {showStatusModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-white">Update Status & Assignment</h3>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">Status Transition</label>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
              >
                <option value="AI_ANALYZED">AI Analyzed</option>
                <option value="ASSIGNED">Assigned</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="ON_HOLD">On Hold</option>
                <option value="RESOLVED">Resolved</option>
                <option value="REJECTED">Rejected</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">Notes / Work Order Comments</label>
              <textarea
                rows={3}
                value={statusNotes}
                onChange={(e) => setStatusNotes(e.target.value)}
                placeholder="Reason for status change, field crew dispatch details..."
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
              />
            </div>

            <div className="flex justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setShowStatusModal(false)}
                className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleStatusUpdate}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl shadow-md"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
