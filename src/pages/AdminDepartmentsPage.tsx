import React, { useState, useEffect } from "react";
import { apiRequest } from "../services/api";
import { Department } from "../types";
import { Building, ShieldCheck } from "lucide-react";

export const AdminDepartmentsPage: React.FC = () => {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<Department[]>("/admin/departments")
      .then((data) => setDepartments(data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center space-x-2">
          <Building className="w-6 h-6 text-indigo-400" />
          <span>Municipal Departments Directory</span>
        </h1>
        <p className="text-xs text-slate-400">Automated Smart Routing target departments.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-full py-12 text-center text-xs text-slate-500">Loading departments...</div>
        ) : (
          departments.map((d) => (
            <div key={d.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 shadow-lg">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-200 text-sm">{d.name}</h3>
                <span className="px-2 py-0.5 bg-slate-800 text-slate-400 text-[10px] font-mono rounded">
                  {d.code}
                </span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">{d.description}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
