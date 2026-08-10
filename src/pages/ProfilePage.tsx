import React from "react";
import { useAuth } from "../context/AuthContext";
import { User as UserIcon, Mail, Shield, Calendar } from "lucide-react";

export const ProfilePage: React.FC = () => {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-white">User Profile</h1>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
        <div className="flex items-center space-x-4 border-b border-slate-800 pb-4">
          <div className="w-14 h-14 rounded-2xl bg-sky-500/20 text-sky-400 flex items-center justify-center font-bold text-xl">
            {user.name[0]}
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">{user.name}</h2>
            <p className="text-xs text-slate-400 capitalize">{user.role.toLowerCase()} Account</p>
          </div>
        </div>

        <div className="space-y-3 text-xs">
          <div className="flex items-center justify-between p-3 bg-slate-950 rounded-xl">
            <span className="text-slate-400 flex items-center space-x-2">
              <Mail className="w-4 h-4 text-slate-500" />
              <span>Email Address</span>
            </span>
            <span className="font-semibold text-slate-200">{user.email}</span>
          </div>

          <div className="flex items-center justify-between p-3 bg-slate-950 rounded-xl">
            <span className="text-slate-400 flex items-center space-x-2">
              <Shield className="w-4 h-4 text-slate-500" />
              <span>System Role</span>
            </span>
            <span className="font-semibold text-sky-400">{user.role}</span>
          </div>

          <div className="flex items-center justify-between p-3 bg-slate-950 rounded-xl">
            <span className="text-slate-400 flex items-center space-x-2">
              <Calendar className="w-4 h-4 text-slate-500" />
              <span>Account Created</span>
            </span>
            <span className="font-semibold text-slate-300">
              {new Date(user.created_at).toLocaleDateString()}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
