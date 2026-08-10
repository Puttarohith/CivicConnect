import React from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import {
  LayoutDashboard,
  PlusCircle,
  FileText,
  MapPin,
  Bell,
  Briefcase,
  Users,
  Building,
  BarChart3,
  X,
  Shield,
  Sparkles,
  ChevronRight
} from "lucide-react";

interface SidebarProps {
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ onCloseMobile }) => {
  const { user } = useAuth();
  const { template } = useTheme();
  if (!user) return null;

  const isDark = template === 'slate' || template === 'indigo';

  const citizenNav = [
    {
      group: "MAIN DASHBOARD",
      items: [
        { to: "/dashboard", label: "Overview & Activity", icon: LayoutDashboard, badge: "Live" },
        { to: "/report", label: "Report New Issue", icon: PlusCircle, highlight: true },
        { to: "/issues", label: "Civic Reports Feed", icon: FileText },
      ],
    },
    {
      group: "EXPLORE & MAPS",
      items: [
        { to: "/map", label: "Interactive Civic Map", icon: MapPin },
        { to: "/notifications", label: "System Alerts", icon: Bell },
      ],
    },
  ];

  const officialNav = [
    {
      group: "OPERATIONS PORTAL",
      items: [
        { to: "/official", label: "Dispatch Console", icon: Briefcase, badge: "Action Required" },
        { to: "/issues", label: "All Triage Queue", icon: FileText },
      ],
    },
    {
      group: "INTELLIGENCE & MAPS",
      items: [
        { to: "/map", label: "Municipal Issue Map", icon: MapPin },
        { to: "/notifications", label: "Department Alerts", icon: Bell },
      ],
    },
  ];

  const adminNav = [
    {
      group: "EXECUTIVE SUITE",
      items: [
        { to: "/admin", label: "Analytics Console", icon: BarChart3, badge: "KPIs" },
        { to: "/admin/users", label: "User Management", icon: Users },
        { to: "/admin/departments", label: "Departments & Teams", icon: Building },
      ],
    },
    {
      group: "SYSTEM RECORDS",
      items: [
        { to: "/issues", label: "Master Issues List", icon: FileText },
        { to: "/map", label: "City Hotspot Map", icon: MapPin },
      ],
    },
  ];

  let navGroups = citizenNav;
  if (user.role === "OFFICIAL") navGroups = officialNav;
  if (user.role === "ADMIN") navGroups = adminNav;

  return (
    <aside className={`w-64 flex flex-col h-full border-r overflow-y-auto select-none transition-colors duration-200 ${
      isDark
        ? "bg-slate-900/95 border-slate-800 text-slate-100"
        : "bg-white border-slate-200/80 text-slate-800"
    }`}>
      {/* Mobile Drawer Header */}
      <div className={`p-4 border-b flex items-center justify-between md:hidden ${
        isDark ? "border-slate-800" : "border-slate-200"
      }`}>
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white text-sm">
            C
          </div>
          <span className={`font-bold text-base ${isDark ? "text-white" : "text-slate-900"}`}>Civic<span className="text-blue-600">Connect</span></span>
        </div>
        {onCloseMobile && (
          <button
            onClick={onCloseMobile}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* User Role Card */}
      <div className="p-4">
        <div className={`p-3.5 rounded-2xl border flex items-center space-x-3 shadow-xs ${
          isDark
            ? "bg-slate-800/80 border-slate-700/80"
            : "bg-slate-50 border-slate-200/90"
        }`}>
          <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-base shadow-xs flex-shrink-0">
            {user.name ? user.name[0].toUpperCase() : "U"}
          </div>
          <div className="overflow-hidden min-w-0 flex-1">
            <p className={`text-xs font-bold truncate ${isDark ? "text-white" : "text-slate-900"}`}>
              {user.name}
            </p>
            <div className="flex items-center space-x-1 mt-0.5">
              <Shield className="w-3 h-3 text-blue-600" />
              <p className="text-[10px] font-bold tracking-wider uppercase text-blue-600">
                {user.role} PORTAL
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Groups */}
      <nav className="px-3 pb-4 space-y-5 flex-1">
        {navGroups.map((group, idx) => (
          <div key={idx} className="space-y-1">
            <div className={`px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider ${
              isDark ? "text-slate-500" : "text-slate-400"
            }`}>
              {group.group}
            </div>
            {group.items.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => onCloseMobile?.()}
                  className={({ isActive }) =>
                    `group relative flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-150 ${
                      item.highlight
                        ? isActive
                          ? "bg-blue-600 text-white shadow-sm shadow-blue-500/30"
                          : "bg-blue-50 text-blue-700 hover:bg-blue-100/80 border border-blue-200/80"
                        : isActive
                        ? isDark
                          ? "bg-slate-800 text-white shadow-xs border border-slate-700"
                          : "bg-blue-50/80 text-blue-700 font-bold border border-blue-100 shadow-xs"
                        : isDark
                        ? "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <div className="flex items-center space-x-3 min-w-0">
                        <Icon className={`w-4 h-4 flex-shrink-0 transition-transform group-hover:scale-105 ${
                          isActive
                            ? "text-blue-600 text-white"
                            : isDark ? "text-slate-400" : "text-slate-500"
                        }`} />
                        <span className="truncate">{item.label}</span>
                      </div>
                      {item.badge && (
                        <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                          isActive
                            ? "bg-blue-600/20 text-blue-700"
                            : "bg-slate-100 text-slate-500 border border-slate-200"
                        }`}>
                          {item.badge}
                        </span>
                      )}
                      {isActive && !item.highlight && (
                        <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-blue-600 rounded-r-full" />
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Sidebar Footer */}
      <div className={`p-4 border-t text-[11px] space-y-1 ${
        isDark ? "border-slate-800 text-slate-400 bg-slate-950/40" : "border-slate-200/80 text-slate-500 bg-slate-50/80"
      }`}>
        <div className="flex items-center justify-between font-bold">
          <span>CivicConnect System</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-emerald-100 text-emerald-800 font-mono">
            v1.0 Live
          </span>
        </div>
        <p className="text-[10px] opacity-75">Automated Municipal Dispatch</p>
      </div>
    </aside>
  );
};
