import React from "react";
import { IssueStatus, SeverityLevel } from "../../types";

interface StatusBadgeProps {
  status: IssueStatus;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const styles: Record<IssueStatus, string> = {
    REPORTED: "bg-slate-100 text-slate-700 border-slate-300",
    AI_ANALYZED: "bg-blue-50 text-blue-700 border-blue-200",
    ASSIGNED: "bg-indigo-50 text-indigo-700 border-indigo-200",
    IN_PROGRESS: "bg-amber-50 text-amber-700 border-amber-200 font-medium",
    ON_HOLD: "bg-orange-50 text-orange-700 border-orange-200",
    RESOLVED: "bg-emerald-50 text-emerald-700 border-emerald-200 font-medium",
    REJECTED: "bg-rose-50 text-rose-700 border-rose-200",
  };

  const labels: Record<IssueStatus, string> = {
    REPORTED: "Reported",
    AI_ANALYZED: "AI Analyzed",
    ASSIGNED: "Assigned",
    IN_PROGRESS: "In Progress",
    ON_HOLD: "On Hold",
    RESOLVED: "Resolved",
    REJECTED: "Rejected",
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs border ${
        styles[status] || styles.REPORTED
      }`}
    >
      {labels[status] || status}
    </span>
  );
};

interface SeverityBadgeProps {
  severity: SeverityLevel;
}

export const SeverityBadge: React.FC<SeverityBadgeProps> = ({ severity }) => {
  const styles: Record<SeverityLevel, string> = {
    Low: "bg-slate-100 text-slate-700 border-slate-200",
    Medium: "bg-sky-50 text-sky-700 border-sky-200",
    High: "bg-amber-50 text-amber-800 border-amber-300 font-medium",
    Critical: "bg-rose-100 text-rose-800 border-rose-300 font-semibold animate-pulse",
  };

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs border ${
        styles[severity] || styles.Medium
      }`}
    >
      {severity}
    </span>
  );
};
