import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { Bell, Shield, User as UserIcon, LogOut, ChevronDown, CheckCircle, Menu, Sparkles } from "lucide-react";
import { apiRequest } from "../../services/api";
import { Notification } from "../../types";
import { useTheme } from "../../context/ThemeContext";

interface NavbarProps {
  onToggleMobileMenu?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleMobileMenu }) => {
  const { user, logout, switchDemoAccount } = useAuth();
  const { template } = useTheme();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifDropdown, setShowNotifDropdown] = useState<boolean>(false);
  const [showDemoMenu, setShowDemoMenu] = useState<boolean>(false);

  const isDark = template === 'slate' || template === 'indigo';

  useEffect(() => {
    if (user) {
      apiRequest<Notification[]>("/notifications")
        .then((data) => setNotifications(data))
        .catch((err) => console.error("Error fetching notifications", err));
    }
  }, [user]);

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const markAllRead = async () => {
    for (const n of notifications.filter((item) => !item.is_read)) {
      try {
        await apiRequest(`/notifications/${n.id}/read`, { method: "PUT" });
      } catch (e) {}
    }
    setNotifications((prev) => prev.map((item) => ({ ...item, is_read: true })));
  };

  return (
    <header className={`sticky top-0 z-40 transition-colors duration-200 border-b ${
      isDark
        ? "bg-slate-900/95 border-slate-800 text-white"
        : "bg-white/90 backdrop-blur-md border-slate-200/90 text-slate-900 shadow-xs"
    }`}>
      <div className="w-full px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand & Mobile Menu Trigger */}
        <div className="flex items-center space-x-3">
          {user && (
            <button
              onClick={onToggleMobileMenu}
              className={`md:hidden p-2 rounded-lg transition ${
                isDark ? "text-slate-400 hover:text-white hover:bg-slate-800" : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
              aria-label="Toggle navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}

          <Link to={user ? "/dashboard" : "/"} className="flex items-center space-x-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center font-extrabold text-lg text-white shadow-sm shadow-blue-500/20 group-hover:scale-105 transition-transform">
              C
            </div>
            <div>
              <span className={`font-bold text-lg tracking-tight ${isDark ? "text-white" : "text-slate-900"}`}>
                Civic<span className="text-blue-600">Connect</span>
              </span>
              <span className={`hidden sm:inline-block ml-2 text-xs border-l pl-2 font-medium ${
                isDark ? "text-slate-400 border-slate-700" : "text-slate-500 border-slate-200"
              }`}>
                Municipal Operations Portal
              </span>
            </div>
          </Link>
        </div>

        {/* Right Nav */}
        <div className="flex items-center space-x-2.5 sm:space-x-3">
          {/* Quick Demo Selector */}
          <div className="relative">
            <button
              onClick={() => setShowDemoMenu(!showDemoMenu)}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-xl text-xs font-semibold border transition shadow-xs ${
                isDark
                  ? "bg-slate-800/90 hover:bg-slate-700 border-slate-700 text-slate-200"
                  : "bg-slate-100/90 hover:bg-slate-200/80 border-slate-200 text-slate-800"
              }`}
            >
              <Shield className="w-3.5 h-3.5 text-blue-600" />
              <span className="hidden md:inline">Demo Switcher</span>
              <ChevronDown className="w-3 h-3 opacity-60" />
            </button>

            {showDemoMenu && (
              <div className={`absolute right-0 mt-2 w-56 border rounded-xl shadow-xl py-2 z-50 ${
                isDark ? "bg-slate-900 border-slate-700 text-white" : "bg-white border-slate-200 text-slate-900"
              }`}>
                <div className={`px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${
                  isDark ? "text-slate-400" : "text-slate-500"
                }`}>
                  Quick Role Switcher
                </div>
                <button
                  onClick={async () => {
                    await switchDemoAccount("CITIZEN");
                    setShowDemoMenu(false);
                    navigate("/dashboard");
                  }}
                  className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between transition ${
                    isDark ? "hover:bg-slate-800" : "hover:bg-slate-50"
                  } ${user?.role === "CITIZEN" ? "text-blue-600 font-bold" : ""}`}
                >
                  <span>Resident User</span>
                  {user?.role === "CITIZEN" && <CheckCircle className="w-3.5 h-3.5 text-blue-600" />}
                </button>
                <button
                  onClick={async () => {
                    await switchDemoAccount("OFFICIAL");
                    setShowDemoMenu(false);
                    navigate("/official");
                  }}
                  className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between transition ${
                    isDark ? "hover:bg-slate-800" : "hover:bg-slate-50"
                  } ${user?.role === "OFFICIAL" ? "text-indigo-600 font-bold" : ""}`}
                >
                  <span>City Official</span>
                  {user?.role === "OFFICIAL" && <CheckCircle className="w-3.5 h-3.5 text-indigo-600" />}
                </button>
                <button
                  onClick={async () => {
                    await switchDemoAccount("ADMIN");
                    setShowDemoMenu(false);
                    navigate("/admin");
                  }}
                  className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between transition ${
                    isDark ? "hover:bg-slate-800" : "hover:bg-slate-50"
                  } ${user?.role === "ADMIN" ? "text-amber-600 font-bold" : ""}`}
                >
                  <span>System Admin</span>
                  {user?.role === "ADMIN" && <CheckCircle className="w-3.5 h-3.5 text-amber-600" />}
                </button>
              </div>
            )}
          </div>

          {user ? (
            <>
              {/* Notifications */}
              <div className="relative">
                <button
                  onClick={() => setShowNotifDropdown(!showNotifDropdown)}
                  className={`p-2 rounded-xl relative transition ${
                    isDark ? "text-slate-400 hover:text-white hover:bg-slate-800" : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                  }`}
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-rose-500 rounded-full ring-2 ring-white animate-pulse" />
                  )}
                </button>

                {showNotifDropdown && (
                  <div className={`absolute right-0 mt-2 w-80 border rounded-2xl shadow-2xl py-2 z-50 ${
                    isDark ? "bg-slate-900 border-slate-700" : "bg-white border-slate-200"
                  }`}>
                    <div className={`px-4 py-2.5 border-b flex items-center justify-between ${
                      isDark ? "border-slate-800" : "border-slate-100"
                    }`}>
                      <span className={`text-xs font-bold ${isDark ? "text-slate-200" : "text-slate-800"}`}>
                        Notifications
                      </span>
                      {unreadCount > 0 && (
                        <button
                          onClick={markAllRead}
                          className="text-[11px] text-blue-600 font-semibold hover:underline"
                        >
                          Mark all as read
                        </button>
                      )}
                    </div>
                    <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                      {notifications.length === 0 ? (
                        <div className="p-4 text-center text-xs text-slate-500">
                          No notifications yet
                        </div>
                      ) : (
                        notifications.slice(0, 5).map((n) => (
                          <div
                            key={n.id}
                            className={`p-3 text-xs transition ${
                              isDark
                                ? "hover:bg-slate-800/60 " + (!n.is_read ? "bg-slate-800/30" : "")
                                : "hover:bg-slate-50 " + (!n.is_read ? "bg-blue-50/40" : "")
                            }`}
                          >
                            <p className={`font-semibold ${isDark ? "text-slate-200" : "text-slate-900"}`}>{n.title}</p>
                            <p className="text-slate-500 mt-0.5 line-clamp-2">{n.message}</p>
                            <span className="text-[10px] text-slate-400 mt-1 block">
                              {new Date(n.created_at).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                    <div className={`p-2 border-t text-center ${isDark ? "border-slate-800" : "border-slate-100"}`}>
                      <Link
                        to="/notifications"
                        onClick={() => setShowNotifDropdown(false)}
                        className="text-xs text-blue-600 font-semibold hover:underline block py-1"
                      >
                        View all notifications
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              {/* User Profile / Logout */}
              <div className={`flex items-center space-x-2 pl-3 border-l ${
                isDark ? "border-slate-800" : "border-slate-200"
              }`}>
                <div className="text-right hidden sm:block">
                  <div className={`text-xs font-bold ${isDark ? "text-slate-200" : "text-slate-900"}`}>{user.name}</div>
                  <div className="text-[10px] text-blue-600 font-semibold capitalize">{user.role.toLowerCase()}</div>
                </div>
                <button
                  onClick={() => {
                    logout();
                    navigate("/login");
                  }}
                  title="Logout"
                  className={`p-2 rounded-xl transition ${
                    isDark ? "text-slate-400 hover:text-rose-400 hover:bg-slate-800" : "text-slate-500 hover:text-rose-600 hover:bg-slate-100"
                  }`}
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </>
          ) : (
            <div className="flex items-center space-x-2">
              <Link
                to="/login"
                className={`text-xs font-semibold px-3 py-2 rounded-xl transition ${
                  isDark ? "text-slate-300 hover:text-white" : "text-slate-700 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="text-xs bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-2 rounded-xl shadow-xs transition"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
