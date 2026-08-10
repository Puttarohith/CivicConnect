import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../services/api";
import { Notification } from "../types";
import { Bell, Check, ArrowRight } from "lucide-react";

export const NotificationsPage: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = () => {
    setLoading(true);
    apiRequest<Notification[]>("/notifications")
      .then((data) => setNotifications(data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  const markRead = async (notifId: number) => {
    try {
      await apiRequest(`/notifications/${notifId}/read`, { method: "PUT" });
      setNotifications((prev) =>
        prev.map((n) => (n.id === notifId ? { ...n, is_read: true } : n))
      );
    } catch (e) {}
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center space-x-2">
            <Bell className="w-6 h-6 text-sky-400" />
            <span>Notifications Feed</span>
          </h1>
          <p className="text-xs text-slate-400">Real-time status updates and status changes on your complaints.</p>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl divide-y divide-slate-800 overflow-hidden shadow-xl">
        {loading ? (
          <div className="p-12 text-center text-xs text-slate-500">Loading notifications...</div>
        ) : notifications.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-500">No notifications found.</div>
        ) : (
          notifications.map((n) => (
            <div
              key={n.id}
              className={`p-4 flex items-start justify-between gap-4 transition ${
                !n.is_read ? "bg-slate-800/30" : ""
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <p className="text-xs font-bold text-slate-200">{n.title}</p>
                  {!n.is_read && (
                    <span className="w-2 h-2 rounded-full bg-sky-400 animate-pulse" />
                  )}
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">{n.message}</p>
                <span className="text-[10px] text-slate-500 block">
                  {new Date(n.created_at).toLocaleString()}
                </span>
              </div>

              <div className="flex items-center space-x-2 flex-shrink-0">
                {n.issue_id && (
                  <Link
                    to={`/issues/${n.issue_id}`}
                    className="p-1.5 text-sky-400 hover:text-sky-300 rounded-lg hover:bg-slate-800 transition text-xs font-medium flex items-center space-x-1"
                  >
                    <span>View Issue</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
                {!n.is_read && (
                  <button
                    onClick={() => markRead(n.id)}
                    className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
                    title="Mark as read"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
