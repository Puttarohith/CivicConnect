import React, { useState, useEffect } from "react";
import { apiRequest } from "../services/api";
import { Issue, Hotspot } from "../types";
import { IssueMap } from "../components/map/IssueMap";
import { MapPin, Flame, Filter, Info, ShieldAlert } from "lucide-react";

export const MapPage: React.FC = () => {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [hotspots, setHotspots] = useState<Hotspot[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState("ALL");

  useEffect(() => {
    Promise.all([
      apiRequest<Issue[]>("/issues/map"),
      apiRequest<Hotspot[]>("/analytics/hotspots")
    ])
      .then(([mapIssues, hotspotData]) => {
        setIssues(mapIssues);
        setHotspots(hotspotData);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const filteredIssues = categoryFilter === "ALL"
    ? issues
    : issues.filter((i) => i.category === categoryFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center space-x-2">
            <MapPin className="w-6 h-6 text-sky-400" />
            <span>Interactive Civic Issue Map & Hotspots</span>
          </h1>
          <p className="text-xs text-slate-400">
            Real-time geospatial mapping and automated clustering of civic complaints.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <Filter className="w-4 h-4 text-slate-500" />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-sky-500"
          >
            <option value="ALL">All Categories</option>
            <option value="Pothole">Potholes</option>
            <option value="Road Damage">Road Damage</option>
            <option value="Garbage">Garbage</option>
            <option value="Water Leakage">Water Leakage</option>
            <option value="Streetlight">Streetlights</option>
            <option value="Drainage">Drainage</option>
          </select>
        </div>
      </div>

      {/* Main Map */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-3">
        {loading ? (
          <div className="h-[480px] flex items-center justify-center text-xs text-slate-500">
            Loading Leaflet map layers...
          </div>
        ) : (
          <IssueMap issues={filteredIssues} height="480px" />
        )}
      </div>

      {/* Geographic Hotspots Panel */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex items-center space-x-2 text-rose-400">
          <Flame className="w-5 h-5" />
          <h2 className="text-base font-bold text-white">Geographic Hotspot Clusters</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {hotspots.map((hs) => (
            <div key={hs.cluster_id} className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-200">{hs.primary_category} Cluster</span>
                <span className="px-2 py-0.5 bg-rose-500/10 text-rose-400 border border-rose-500/20 text-[10px] font-bold rounded">
                  {hs.issue_count} Reports Nearby
                </span>
              </div>
              <p className="text-xs text-slate-400">{hs.description}</p>
              <div className="text-[10px] text-slate-500 font-mono">
                Centroid GPS: {hs.latitude.toFixed(4)}, {hs.longitude.toFixed(4)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
