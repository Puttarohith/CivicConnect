import React, { useState, useEffect } from "react";
import { apiRequest } from "../services/api";
import { User } from "../types";
import { Users, Shield, Mail, Calendar } from "lucide-react";

export const AdminUsersPage: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<User[]>("/admin/users")
      .then((data) => setUsers(data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center space-x-2">
          <Users className="w-6 h-6 text-sky-400" />
          <span>User & Role Directory</span>
        </h1>
        <p className="text-xs text-slate-400">Manage citizen, official, and admin user accounts.</p>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950 text-slate-400 font-semibold border-b border-slate-800">
            <tr>
              <th className="p-3.5">ID & Name</th>
              <th className="p-3.5">Email</th>
              <th className="p-3.5">Role</th>
              <th className="p-3.5">Department</th>
              <th className="p-3.5">Joined</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800 text-slate-300">
            {loading ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-slate-500">Loading user directory...</td>
              </tr>
            ) : (
              users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-800/40 transition">
                  <td className="p-3.5 font-bold text-slate-200">#{u.id} {u.name}</td>
                  <td className="p-3.5 text-slate-400">{u.email}</td>
                  <td className="p-3.5">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      u.role === "ADMIN" ? "bg-amber-500/10 text-amber-400 border border-amber-500/20" :
                      u.role === "OFFICIAL" ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20" :
                      "bg-sky-500/10 text-sky-400 border border-sky-500/20"
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="p-3.5 text-slate-400">{u.department_name || "N/A"}</td>
                  <td className="p-3.5 text-slate-500">{new Date(u.created_at).toLocaleDateString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
