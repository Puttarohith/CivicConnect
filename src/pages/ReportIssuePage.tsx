import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { IssueMap } from "../components/map/IssueMap";
import { apiRequest } from "../services/api";
import {
  Upload,
  X,
  MapPin,
  Sparkles,
  AlertCircle,
  CheckCircle,
  ArrowRight,
  Crosshair
} from "lucide-react";

export const ReportIssuePage: React.FC = () => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [address, setAddress] = useState("742 Main St, San Francisco, CA");
  const [location, setLocation] = useState({ lat: 37.7749, lng: -122.4194 });
  const [images, setImages] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [aiResult, setAiResult] = useState<any | null>(null);
  const [createdIssueId, setCreatedIssueId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const navigate = useNavigate();

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files);
      setImages((prev) => [...prev, ...selectedFiles]);

      const newPreviews = selectedFiles.map((file: File) => URL.createObjectURL(file));
      setPreviews((prev) => [...prev, ...newPreviews]);
    }
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
          setAddress(`GPS: ${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`);
        },
        (err) => {
          console.warn("Geolocation error:", err);
          setError("Could not retrieve current GPS position. Defaulting to map marker.");
        }
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description) {
      setError("Please fill out both the title and description.");
      return;
    }

    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append("title", title);
    formData.append("description", description);
    if (category) formData.append("category", category);
    formData.append("latitude", location.lat.toString());
    formData.append("longitude", location.lng.toString());
    formData.append("address", address);

    images.forEach((img) => {
      formData.append("images", img);
    });

    try {
      const res = await apiRequest<any>("/issues", {
        method: "POST",
        body: formData,
        isMultipart: true,
      });

      setCreatedIssueId(res.issue_id);
      setAiResult(res.ai_analysis);
    } catch (err: any) {
      setError(err.message || "Failed to submit civic issue report");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-white">Report a Civic Issue</h1>
        <p className="text-xs text-slate-400">
          Provide details and visual evidence. Our AI system automatically classifies and routes your complaint.
        </p>
      </div>

      {aiResult ? (
        /* AI Result Banner Modal View */
        <div className="bg-slate-900 border border-slate-700 rounded-3xl p-8 space-y-6 shadow-2xl">
          <div className="flex items-center space-x-3 text-emerald-400">
            <CheckCircle className="w-6 h-6" />
            <h2 className="text-xl font-bold text-white">Issue Reported & Analyzed</h2>
          </div>

          <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-sky-400" />
                <span className="text-xs font-semibold text-sky-400">
                  {aiResult.is_fallback ? "Demo Fallback Analysis" : "Gemini Multimodal AI Assessment"}
                </span>
              </div>
              <span className="px-2.5 py-1 bg-sky-500/10 text-sky-400 text-xs font-bold rounded-lg border border-sky-500/20">
                Priority Score: {aiResult.priority_score}/100
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div>
                <span className="text-slate-400">Category:</span>
                <p className="font-bold text-slate-200 mt-0.5">{aiResult.category}</p>
              </div>
              <div>
                <span className="text-slate-400">Severity:</span>
                <p className="font-bold text-amber-400 mt-0.5">{aiResult.severity}</p>
              </div>
              <div>
                <span className="text-slate-400">Assigned Dept:</span>
                <p className="font-bold text-indigo-400 mt-0.5">{aiResult.department}</p>
              </div>
              <div>
                <span className="text-slate-400">Est. Response:</span>
                <p className="font-bold text-slate-200 mt-0.5">{aiResult.estimated_response_time}</p>
              </div>
            </div>

            <div className="text-xs text-slate-300 space-y-1 pt-2 border-t border-slate-800">
              <span className="font-semibold text-slate-400">AI Summary:</span>
              <p>{aiResult.summary}</p>
            </div>

            <div className="text-xs text-slate-400 space-y-1">
              <span className="font-semibold text-slate-400">Visual Findings:</span>
              <p>{aiResult.visual_findings}</p>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              onClick={() => {
                setAiResult(null);
                setTitle("");
                setDescription("");
                setImages([]);
                setPreviews([]);
              }}
              className="text-xs text-slate-400 hover:text-white font-medium"
            >
              Report Another Issue
            </button>

            <button
              onClick={() => navigate(`/issues/${createdIssueId}`)}
              className="px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-white font-semibold text-xs flex items-center space-x-2 shadow-lg shadow-sky-500/20"
            >
              <span>View Issue Timeline</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        /* Form View */
        <form onSubmit={handleSubmit} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-xl">
          {error && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-medium flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Title */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-200">
              Issue Title <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Deep pothole on Main Street near 5th Ave"
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none focus:border-sky-500"
            />
          </div>

          {/* Category Optional */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-200">Category (Optional)</label>
              <span className="text-[10px] text-sky-400 flex items-center space-x-1">
                <Sparkles className="w-3 h-3" />
                <span>AI auto-classifies if blank</span>
              </span>
            </div>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-sky-500"
            >
              <option value="">Auto-Detect via AI</option>
              <option value="Pothole">Pothole</option>
              <option value="Road Damage">Road Damage</option>
              <option value="Garbage">Garbage / Trash</option>
              <option value="Streetlight">Streetlight</option>
              <option value="Water Leakage">Water Leakage</option>
              <option value="Drainage">Drainage Blockage</option>
              <option value="Sewage">Sewage Overflow</option>
              <option value="Traffic Signal">Traffic Signal</option>
              <option value="Public Property Damage">Public Property Damage</option>
              <option value="Illegal Dumping">Illegal Dumping</option>
            </select>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-200">
              Description <span className="text-rose-400">*</span>
            </label>
            <textarea
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the issue, size, potential safety hazards, or surrounding landmarks..."
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none focus:border-sky-500"
            />
          </div>

          {/* Drag & Drop Multi-Image Upload */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-200">Upload Images (Recommended for AI Multimodal Analysis)</label>
            <div className="border-2 border-dashed border-slate-800 hover:border-sky-500/50 rounded-2xl p-6 text-center bg-slate-950/50 transition">
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
                id="image-upload-input"
              />
              <label htmlFor="image-upload-input" className="cursor-pointer space-y-2 block">
                <Upload className="w-8 h-8 mx-auto text-slate-500" />
                <p className="text-xs font-medium text-slate-300">
                  Drag & drop images here, or <span className="text-sky-400 underline">browse files</span>
                </p>
                <p className="text-[10px] text-slate-500">PNG, JPG, WEBP up to 10MB each</p>
              </label>
            </div>

            {previews.length > 0 && (
              <div className="grid grid-cols-4 gap-3 pt-2">
                {previews.map((src, idx) => (
                  <div key={idx} className="relative group rounded-xl overflow-hidden border border-slate-800 h-20 bg-slate-950">
                    <img src={src} alt="Upload preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      className="absolute top-1 right-1 p-1 bg-rose-500 text-white rounded-full opacity-80 hover:opacity-100 transition"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Location Picker */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-200 flex items-center space-x-1.5">
                <MapPin className="w-4 h-4 text-sky-400" />
                <span>Select Incident Location</span>
              </label>
              <button
                type="button"
                onClick={getCurrentLocation}
                className="text-xs text-sky-400 hover:underline flex items-center space-x-1 font-medium"
              >
                <Crosshair className="w-3.5 h-3.5" />
                <span>Use GPS Current Location</span>
              </button>
            </div>

            <IssueMap
              selectedLocation={location}
              onSelectLocation={(lat, lng) => {
                setLocation({ lat, lng });
                setAddress(`Coordinates: ${lat.toFixed(4)}, ${lng.toFixed(4)}`);
              }}
              height="260px"
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="sm:col-span-2">
                <label className="text-[11px] text-slate-400">Street Address / Landmark</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-400">Latitude / Longitude</label>
                <div className="px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-400 font-mono text-[11px]">
                  {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
                </div>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-white font-bold text-xs flex items-center justify-center space-x-2 shadow-lg shadow-sky-500/20 transition disabled:opacity-50"
          >
            {loading ? (
              <span>Analyzing Issue with AI...</span>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Submit Report & Analyze with AI</span>
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
};
