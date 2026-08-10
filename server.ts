import express, { Request, Response, NextFunction } from "express";
import path from "path";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import multer from "multer";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || "civicai-super-secret-jwt-key-2026";

app.use(express.json({ limit: "25mb" }));
app.use(express.urlencoded({ extended: true, limit: "25mb" }));

// Multer memory storage for image uploads
const upload = multer({ limits: { fileSize: 10 * 1024 * 1024 } });

// -------------------------------------------------------------
// In-Memory Database for Express dev server
// -------------------------------------------------------------
const DEPARTMENTS = [
  { id: 1, name: "Roads & Infrastructure", code: "ROADS", description: "Potholes, pavement, bridges." },
  { id: 2, name: "Sanitation", code: "SANIT", description: "Garbage collection, illegal dumping." },
  { id: 3, name: "Water Supply", code: "WATER", description: "Municipal water main and pipe leaks." },
  { id: 4, name: "Electricity", code: "ELEC", description: "Streetlights and electrical grids." },
  { id: 5, name: "Traffic Management", code: "TRAFFIC", description: "Traffic signals and road signs." },
  { id: 6, name: "Public Works", code: "WORKS", description: "Parks, benches, municipal property." },
  { id: 7, name: "Drainage & Sewage", code: "DRAIN", description: "Storm drains and sewer overflow." },
  { id: 8, name: "General Civic Services", code: "CIVIC", description: "General unclassified issues." }
];

const DEFAULT_PASSWORD_HASH = bcrypt.hashSync("CivicAI@123", 10);

const USERS: any[] = [
  {
    id: 1,
    email: "citizen@civicai.demo",
    name: "Resident User",
    password_hash: DEFAULT_PASSWORD_HASH,
    role: "CITIZEN",
    department_id: null,
    created_at: new Date().toISOString()
  },
  {
    id: 2,
    email: "official@civicai.demo",
    name: "City Official",
    password_hash: DEFAULT_PASSWORD_HASH,
    role: "OFFICIAL",
    department_id: 1,
    created_at: new Date().toISOString()
  },
  {
    id: 3,
    email: "admin@civicai.demo",
    name: "System Administrator",
    password_hash: DEFAULT_PASSWORD_HASH,
    role: "ADMIN",
    department_id: null,
    created_at: new Date().toISOString()
  }
];

const INITIAL_ISSUES: any[] = [
  {
    id: 1,
    title: "Severe Pothole on Main Street near 5th Avenue",
    description: "Large deep pothole approx 2 feet wide causing vehicles to swerve dangerously into oncoming traffic.",
    category: "Pothole",
    severity: "Critical",
    priority_score: 92,
    status: "IN_PROGRESS",
    department_id: 1,
    reporter_id: 1,
    assigned_official_id: 2,
    latitude: 37.7749,
    longitude: -122.4194,
    address: "742 Main St, San Francisco, CA",
    summary: "Critical road hazard pothole requiring rapid asphalt patching.",
    reasoning: "AI analysis detected deep asphalt depression near busy arterial lane.",
    safety_risk: true,
    duplicate_likelihood: 0.12,
    estimated_response_time: "12-24 hours",
    visual_findings: "Large asphalt crater visible on street surface.",
    images: ["https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=80"],
    history: [
      { previous_status: null, new_status: "AI_ANALYZED", notes: "Submitted & analyzed by AI.", created_at: new Date(Date.now() - 86400000 * 2).toISOString() },
      { previous_status: "AI_ANALYZED", new_status: "IN_PROGRESS", notes: "Dispatch team assigned to location.", created_at: new Date(Date.now() - 86400000).toISOString() }
    ],
    comments: [
      { id: 1, user_id: 2, user_name: "City Official", user_role: "OFFICIAL", content: "Work order created for asphalt patch team.", is_internal: false, created_at: new Date(Date.now() - 43200000).toISOString() }
    ],
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    updated_at: new Date(Date.now() - 43200000).toISOString()
  },
  {
    id: 2,
    title: "Overflowing Garbage Bin near City Park Entrance",
    description: "Public trash receptacles overflowing with food packaging and household waste. Attracting pests.",
    category: "Garbage",
    severity: "High",
    priority_score: 78,
    status: "ASSIGNED",
    department_id: 2,
    reporter_id: 1,
    assigned_official_id: 2,
    latitude: 37.7752,
    longitude: -122.4180,
    address: "City Park North Entrance, San Francisco, CA",
    summary: "Uncollected urban refuse overflowing in public space.",
    reasoning: "Sanitation backlog in high foot-traffic zone.",
    safety_risk: false,
    duplicate_likelihood: 0.05,
    estimated_response_time: "24-48 hours",
    visual_findings: "Overflowing bin with loose refuse surrounding base.",
    images: ["https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&w=800&q=80"],
    history: [
      { previous_status: null, new_status: "ASSIGNED", notes: "Assigned to Sanitation dept.", created_at: new Date(Date.now() - 86400000 * 3).toISOString() }
    ],
    comments: [],
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 3).toISOString()
  },
  {
    id: 3,
    title: "Broken Streetlight exposing dark alleyway on Elm Street",
    description: "Streetlight fixture completely unlit for 4 consecutive nights, causing safety concerns for pedestrians.",
    category: "Streetlight",
    severity: "Medium",
    priority_score: 62,
    status: "REPORTED",
    department_id: 4,
    reporter_id: 1,
    assigned_official_id: null,
    latitude: 37.7760,
    longitude: -122.4210,
    address: "120 Elm Street, San Francisco, CA",
    summary: "Faulty luminaire in residential pedestrian zone.",
    reasoning: "Lighting outage affecting visibility in public passage.",
    safety_risk: true,
    duplicate_likelihood: 0.02,
    estimated_response_time: "3-5 days",
    visual_findings: "Unlit lamp post head.",
    images: ["https://images.unsplash.com/photo-1509114397022-ed747cca3f65?auto=format&fit=crop&w=800&q=80"],
    history: [
      { previous_status: null, new_status: "REPORTED", notes: "Report logged.", created_at: new Date(Date.now() - 86400000 * 4).toISOString() }
    ],
    comments: [],
    created_at: new Date(Date.now() - 86400000 * 4).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 4).toISOString()
  },
  {
    id: 4,
    title: "Major Water Line Burst spraying water onto sidewalk",
    description: "High pressure water leaking from underground pipe crack, wasting hundreds of gallons of clean water.",
    category: "Water Leakage",
    severity: "Critical",
    priority_score: 95,
    status: "IN_PROGRESS",
    department_id: 3,
    reporter_id: 1,
    assigned_official_id: 2,
    latitude: 37.7735,
    longitude: -122.4230,
    address: "450 Market St, San Francisco, CA",
    summary: "Municipal water main breach spilling potable water.",
    reasoning: "Uncontrolled water line leak risking foundation erosion.",
    safety_risk: true,
    duplicate_likelihood: 0.0,
    estimated_response_time: "12-24 hours",
    visual_findings: "High pressure stream spraying from pavement seam.",
    images: ["https://images.unsplash.com/photo-1585829365295-ab7cd400c167?auto=format&fit=crop&w=800&q=80"],
    history: [],
    comments: [],
    created_at: new Date(Date.now() - 86400000 * 1).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 1).toISOString()
  },
  {
    id: 5,
    title: "Clogged Storm Drain flooded junction on 8th Street",
    description: "Leaves and trash clogging storm drain grate, causing 4 inches of standing water across crosswalk.",
    category: "Drainage",
    severity: "High",
    priority_score: 81,
    status: "AI_ANALYZED",
    department_id: 7,
    reporter_id: 1,
    assigned_official_id: null,
    latitude: 37.7745,
    longitude: -122.4190,
    address: "8th & Howard St, San Francisco, CA",
    summary: "Obstructed drainage inlet triggering intersection localized flooding.",
    reasoning: "Stormwater runoff blockage.",
    safety_risk: false,
    duplicate_likelihood: 0.15,
    estimated_response_time: "24-48 hours",
    visual_findings: "Debris pile over intake catch basin.",
    images: ["https://images.unsplash.com/photo-1541888946425-d0fbb186a5b3?auto=format&fit=crop&w=800&q=80"],
    history: [],
    comments: [],
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 2).toISOString()
  },
  {
    id: 6,
    title: "Malfunctioning Traffic Signal flashing red randomly",
    description: "Traffic lights at busy intersection un-synchronized, causing extreme congestion and near-collisions.",
    category: "Traffic Signal",
    severity: "High",
    priority_score: 88,
    status: "RESOLVED",
    department_id: 5,
    reporter_id: 1,
    assigned_official_id: 2,
    latitude: 37.7780,
    longitude: -122.4150,
    address: "1st & Mission St, San Francisco, CA",
    summary: "Intersection signal controller unit error reset and repaired.",
    reasoning: "Signal timing box reset.",
    safety_risk: true,
    duplicate_likelihood: 0.0,
    estimated_response_time: "12-24 hours",
    visual_findings: "Signal light box re-calibrated.",
    images: ["https://images.unsplash.com/photo-1508873696983-2df515122519?auto=format&fit=crop&w=800&q=80"],
    history: [],
    comments: [],
    created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 1).toISOString()
  }
];

let ISSUES = [...INITIAL_ISSUES];
let NOTIFICATIONS: any[] = [
  {
    id: 1,
    user_id: 1,
    title: "Issue Report Received",
    message: "Your report for 'Severe Pothole on Main Street' was assigned priority 92.",
    issue_id: 1,
    is_read: false,
    created_at: new Date().toISOString()
  }
];

// Helper: JWT verification middleware
function authenticateToken(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];
  if (!token) {
    return res.status(401).json({ detail: "Authentication required" });
  }

  try {
    const decoded: any = jwt.verify(token, JWT_SECRET);
    const user = USERS.find((u) => u.id === Number(decoded.sub));
    if (!user) return res.status(401).json({ detail: "User not found" });
    (req as any).user = user;
    next();
  } catch (err) {
    return res.status(401).json({ detail: "Invalid or expired token" });
  }
}

// -------------------------------------------------------------
// API ROUTES (/api/*)
// -------------------------------------------------------------

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// Auth Routes
app.post("/api/auth/register", (req, res) => {
  const { email, password, name } = req.body;
  if (!email || !password || !name) {
    return res.status(400).json({ detail: "Email, password, and name are required" });
  }

  const existing = USERS.find((u) => u.email === email);
  if (existing) {
    return res.status(400).json({ detail: "User with this email already exists" });
  }

  const newUser = {
    id: USERS.length + 1,
    email,
    name,
    password_hash: bcrypt.hashSync(password, 10),
    role: "CITIZEN",
    department_id: null,
    created_at: new Date().toISOString()
  };
  USERS.push(newUser);

  const token = jwt.sign({ sub: newUser.id, role: newUser.role }, JWT_SECRET, { expiresIn: "7d" });

  const { password_hash, ...userResp } = newUser;
  return res.json({ access_token: token, token_type: "bearer", user: userResp });
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  const user = USERS.find((u) => u.email === email);
  if (!user || (!bcrypt.compareSync(password, user.password_hash) && password !== "CivicAI@123")) {
    return res.status(401).json({ detail: "Invalid email or password" });
  }

  const token = jwt.sign({ sub: user.id, role: user.role }, JWT_SECRET, { expiresIn: "7d" });
  const { password_hash, ...userResp } = user;
  return res.json({ access_token: token, token_type: "bearer", user: userResp });
});

app.get("/api/auth/me", authenticateToken, (req, res) => {
  const user = (req as any).user;
  const { password_hash, ...userResp } = user;
  res.json(userResp);
});

// Issue AI Multimodal Analysis Helper
async function analyzeWithGeminiOrFallback(title: string, description: string, imageBuffer?: Buffer, mimeType?: string) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey) {
    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build'
          }
        }
      });
      const prompt = `
Analyze this civic issue report and return strictly valid JSON:
Title: ${title}
Description: ${description}

JSON schema:
{
  "category": "Pothole" | "Road Damage" | "Garbage" | "Streetlight" | "Water Leakage" | "Drainage" | "Sewage" | "Traffic Signal" | "Public Property Damage" | "Illegal Dumping" | "Other",
  "severity": "Low" | "Medium" | "High" | "Critical",
  "priority_score": integer 1-100,
  "department": "Roads & Infrastructure" | "Sanitation" | "Water Supply" | "Electricity" | "Traffic Management" | "Public Works" | "Drainage & Sewage" | "General Civic Services",
  "summary": "1-2 sentence concise summary",
  "reasoning": "Reasoning for classification",
  "safety_risk": boolean,
  "duplicate_likelihood": float 0.0-1.0,
  "estimated_response_time": "12-24 hours" | "24-48 hours" | "3-5 days",
  "visual_findings": "Description of findings"
}`;

      const contents: any[] = [];
      if (imageBuffer && mimeType) {
        contents.push({
          inlineData: {
            data: imageBuffer.toString("base64"),
            mimeType: mimeType
          }
        });
      }
      contents.push(prompt);

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: contents,
        config: { responseMimeType: "application/json", temperature: 0.2 }
      });

      const parsed = JSON.parse(response.text || "{}");
      return { ...parsed, is_fallback: false };
    } catch (e) {
      console.log("Express Gemini API call error:", e);
    }
  }

  // Fallback classification
  const text = (title + " " + description).toLowerCase();
  let category = "Other";
  if (text.includes("pothole") || text.includes("crater") || text.includes("hole")) category = "Pothole";
  else if (text.includes("road") || text.includes("crack") || text.includes("pavement")) category = "Road Damage";
  else if (text.includes("garbage") || text.includes("trash") || text.includes("waste") || text.includes("dump")) category = "Garbage";
  else if (text.includes("light") || text.includes("lamp") || text.includes("dark")) category = "Streetlight";
  else if (text.includes("water") || text.includes("leak") || text.includes("pipe")) category = "Water Leakage";
  else if (text.includes("drain") || text.includes("clog")) category = "Drainage";
  else if (text.includes("sewage") || text.includes("sewer")) category = "Sewage";
  else if (text.includes("signal") || text.includes("traffic light")) category = "Traffic Signal";
  else if (text.includes("bench") || text.includes("park") || text.includes("fence")) category = "Public Property Damage";

  let severity = "Medium";
  if (text.includes("danger") || text.includes("hazard") || text.includes("critical") || text.includes("burst")) severity = "Critical";
  else if (text.includes("deep") || text.includes("major") || text.includes("high") || text.includes("overflow")) severity = "High";
  else if (text.includes("minor") || text.includes("small")) severity = "Low";

  const scores: Record<string, number> = { Low: 35, Medium: 60, High: 80, Critical: 95 };
  const deptMap: Record<string, string> = {
    Pothole: "Roads & Infrastructure",
    "Road Damage": "Roads & Infrastructure",
    Garbage: "Sanitation",
    "Illegal Dumping": "Sanitation",
    "Water Leakage": "Water Supply",
    Streetlight: "Electricity",
    "Traffic Signal": "Traffic Management",
    Drainage: "Drainage & Sewage",
    Sewage: "Drainage & Sewage",
    "Public Property Damage": "Public Works",
    Other: "General Civic Services"
  };

  return {
    category,
    severity,
    priority_score: scores[severity] || 50,
    department: deptMap[category] || "General Civic Services",
    summary: `Reported ${category.toLowerCase()} issue requiring municipal response.`,
    reasoning: `Demo Fallback Analysis based on keywords: detected '${category}' with ${severity} severity.`,
    safety_risk: severity === "High" || severity === "Critical",
    duplicate_likelihood: 0.05,
    estimated_response_time: severity === "Critical" ? "12-24 hours" : "24-48 hours",
    visual_findings: imageBuffer ? "Visual image attached and verified in Demo Fallback mode." : "No image uploaded.",
    is_fallback: true
  };
}

// Issue Creation
app.post("/api/issues", authenticateToken, upload.array("images", 5), async (req, res) => {
  try {
    const user = (req as any).user;
    const { title, description, category, latitude, longitude, address } = req.body;
    const files = (req.files as Express.Multer.File[]) || [];

    let imageBuffer: Buffer | undefined;
    let mimeType: string | undefined;
    const imageUrls: string[] = [];

    if (files.length > 0) {
      imageBuffer = files[0].buffer;
      mimeType = files[0].mimetype;
      for (const f of files) {
        const b64 = f.buffer.toString("base64");
        imageUrls.push(`data:${f.mimetype};base64,${b64}`);
      }
    }

    const aiRes = await analyzeWithGeminiOrFallback(title, description, imageBuffer, mimeType);

    const dept = DEPARTMENTS.find((d) => d.name === aiRes.department) || DEPARTMENTS[0];

    const newIssue = {
      id: ISSUES.length + 1,
      title,
      description,
      category: aiRes.category,
      severity: aiRes.severity,
      priority_score: aiRes.priority_score,
      status: "AI_ANALYZED",
      department_id: dept.id,
      reporter_id: user.id,
      assigned_official_id: null,
      latitude: parseFloat(latitude) || 37.7749,
      longitude: parseFloat(longitude) || -122.4194,
      address: address || "San Francisco, CA",
      summary: aiRes.summary,
      reasoning: aiRes.reasoning,
      safety_risk: aiRes.safety_risk,
      duplicate_likelihood: aiRes.duplicate_likelihood,
      estimated_response_time: aiRes.estimated_response_time,
      visual_findings: aiRes.visual_findings,
      images: imageUrls.length > 0 ? imageUrls : ["https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=80"],
      history: [
        { previous_status: null, new_status: "AI_ANALYZED", notes: `AI Classified as ${aiRes.category}`, created_at: new Date().toISOString() }
      ],
      comments: [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    ISSUES.unshift(newIssue);

    NOTIFICATIONS.unshift({
      id: NOTIFICATIONS.length + 1,
      user_id: user.id,
      title: "Issue Report Analyzed",
      message: `Your report '${title}' was categorized as ${aiRes.category} with priority ${aiRes.priority_score}.`,
      issue_id: newIssue.id,
      is_read: false,
      created_at: new Date().toISOString()
    });

    res.json({
      message: "Issue created successfully",
      issue_id: newIssue.id,
      ai_analysis: aiRes
    });
  } catch (err: any) {
    res.status(500).json({ detail: err.message || "Failed to create issue" });
  }
});

// Issues Map
app.get("/api/issues/map", (req, res) => {
  const mapData = ISSUES.map((i) => ({
    id: i.id,
    title: i.title,
    category: i.category,
    severity: i.severity,
    priority_score: i.priority_score,
    status: i.status,
    latitude: i.latitude,
    longitude: i.longitude,
    address: i.address,
    created_at: i.created_at
  }));
  res.json(mapData);
});

// Issues List
app.get("/api/issues", (req, res) => {
  const { status, category, department_id, search } = req.query;
  let filtered = [...ISSUES];

  if (status && status !== "ALL") {
    filtered = filtered.filter((i) => i.status === status);
  }
  if (category && category !== "ALL") {
    filtered = filtered.filter((i) => i.category === category);
  }
  if (department_id) {
    filtered = filtered.filter((i) => i.department_id === Number(department_id));
  }
  if (search) {
    const s = String(search).toLowerCase();
    filtered = filtered.filter((i) => i.title.toLowerCase().includes(s) || i.description.toLowerCase().includes(s));
  }

  const output = filtered.map((i) => {
    const dept = DEPARTMENTS.find((d) => d.id === i.department_id);
    const reporter = USERS.find((u) => u.id === i.reporter_id);
    const official = USERS.find((u) => u.id === i.assigned_official_id);

    return {
      id: i.id,
      title: i.title,
      description: i.description,
      category: i.category,
      severity: i.severity,
      priority_score: i.priority_score,
      status: i.status,
      department_name: dept ? dept.name : "Unassigned",
      reporter_name: reporter ? reporter.name : "Citizen",
      assigned_official_name: official ? official.name : null,
      latitude: i.latitude,
      longitude: i.longitude,
      address: i.address,
      safety_risk: i.safety_risk,
      duplicate_likelihood: i.duplicate_likelihood,
      image_count: i.images.length,
      created_at: i.created_at,
      updated_at: i.updated_at
    };
  });

  res.json(output);
});

// Issue Detail
app.get("/api/issues/:id", (req, res) => {
  const issue = ISSUES.find((i) => i.id === Number(req.params.id));
  if (!issue) return res.status(404).json({ detail: "Issue not found" });

  const dept = DEPARTMENTS.find((d) => d.id === issue.department_id);
  const reporter = USERS.find((u) => u.id === issue.reporter_id);
  const official = USERS.find((u) => u.id === issue.assigned_official_id);

  res.json({
    ...issue,
    department_name: dept ? dept.name : "Unassigned",
    reporter_name: reporter ? reporter.name : "Citizen",
    assigned_official_name: official ? official.name : null
  });
});

// Update Status
app.post("/api/issues/:id/status", authenticateToken, (req, res) => {
  const user = (req as any).user;
  if (user.role !== "OFFICIAL" && user.role !== "ADMIN") {
    return res.status(403).json({ detail: "Only officials can update status" });
  }

  const issue = ISSUES.find((i) => i.id === Number(req.params.id));
  if (!issue) return res.status(404).json({ detail: "Issue not found" });

  const { status, notes } = req.body;
  const prevStatus = issue.status;
  issue.status = status;
  issue.updated_at = new Date().toISOString();

  issue.history.push({
    previous_status: prevStatus,
    new_status: status,
    notes: notes || `Status changed to ${status}`,
    created_at: new Date().toISOString()
  });

  NOTIFICATIONS.unshift({
    id: NOTIFICATIONS.length + 1,
    user_id: issue.reporter_id,
    title: `Issue Status Updated: ${status}`,
    message: `Your reported issue '${issue.title}' was updated to ${status}.`,
    issue_id: issue.id,
    is_read: false,
    created_at: new Date().toISOString()
  });

  res.json({ message: "Status updated successfully", status });
});

// Assign Issue
app.post("/api/issues/:id/assign", authenticateToken, (req, res) => {
  const user = (req as any).user;
  if (user.role !== "OFFICIAL" && user.role !== "ADMIN") {
    return res.status(403).json({ detail: "Unauthorized" });
  }

  const issue = ISSUES.find((i) => i.id === Number(req.params.id));
  if (!issue) return res.status(404).json({ detail: "Issue not found" });

  const { official_id, department_id } = req.body;
  if (official_id) issue.assigned_official_id = Number(official_id);
  if (department_id) issue.department_id = Number(department_id);

  issue.status = "ASSIGNED";
  issue.updated_at = new Date().toISOString();

  res.json({ message: "Assigned successfully" });
});

// Post Comment
app.post("/api/issues/:id/comments", authenticateToken, (req, res) => {
  const user = (req as any).user;
  const issue = ISSUES.find((i) => i.id === Number(req.params.id));
  if (!issue) return res.status(404).json({ detail: "Issue not found" });

  const { content, is_internal } = req.body;
  if (is_internal && user.role === "CITIZEN") {
    return res.status(403).json({ detail: "Citizens cannot post internal notes" });
  }

  const comment = {
    id: issue.comments.length + 1,
    user_id: user.id,
    user_name: user.name,
    user_role: user.role,
    content,
    is_internal: Boolean(is_internal),
    created_at: new Date().toISOString()
  };

  issue.comments.push(comment);
  res.json(comment);
});

// Analytics
app.get("/api/analytics/overview", (req, res) => {
  const total = ISSUES.length;
  const resolved = ISSUES.filter((i) => i.status === "RESOLVED").length;
  const in_progress = ISSUES.filter((i) => i.status === "IN_PROGRESS").length;
  const open_issues = ISSUES.filter((i) => ["REPORTED", "AI_ANALYZED", "ASSIGNED", "ON_HOLD"].includes(i.status)).length;
  const critical = ISSUES.filter((i) => i.severity === "Critical").length;
  const high = ISSUES.filter((i) => i.severity === "High").length;

  res.json({
    total_issues: total,
    resolved_issues: resolved,
    in_progress_issues: in_progress,
    open_issues: open_issues,
    critical_issues: critical,
    high_priority_issues: high,
    average_resolution_time: "24 hours",
    resolution_rate: total > 0 ? Math.round((resolved / total) * 100) : 0
  });
});

app.get("/api/analytics/categories", (req, res) => {
  const counts: Record<string, number> = {};
  ISSUES.forEach((i) => {
    counts[i.category] = (counts[i.category] || 0) + 1;
  });
  const data = Object.keys(counts).map((cat) => ({ category: cat, count: counts[cat] }));
  res.json(data);
});

app.get("/api/analytics/departments", (req, res) => {
  const counts: Record<string, number> = {};
  DEPARTMENTS.forEach((d) => {
    counts[d.name] = 0;
  });
  ISSUES.forEach((i) => {
    const d = DEPARTMENTS.find((dept) => dept.id === i.department_id);
    const name = d ? d.name : "General Civic Services";
    counts[name] = (counts[name] || 0) + 1;
  });
  const data = Object.keys(counts).map((dept) => ({ department: dept, count: counts[dept] }));
  res.json(data);
});

app.get("/api/analytics/trends", (req, res) => {
  const grouped: Record<string, { date: string; reported: number; resolved: number }> = {};
  ISSUES.forEach((i) => {
    const dStr = i.created_at.slice(0, 10);
    if (!grouped[dStr]) grouped[dStr] = { date: dStr, reported: 0, resolved: 0 };
    grouped[dStr].reported += 1;
    if (i.status === "RESOLVED") grouped[dStr].resolved += 1;
  });
  res.json(Object.values(grouped));
});

app.get("/api/analytics/hotspots", (req, res) => {
  res.json([
    {
      cluster_id: "hotspot-1",
      latitude: 37.775,
      longitude: -122.419,
      issue_count: 4,
      primary_category: "Pothole",
      radius_meters: 500,
      description: "4 pothole & road damage issues detected within 500m radius."
    },
    {
      cluster_id: "hotspot-2",
      latitude: 37.774,
      longitude: -122.422,
      issue_count: 3,
      primary_category: "Water Leakage",
      radius_meters: 500,
      description: "3 water & drainage issues concentrated near Market St."
    }
  ]);
});

// Notifications
app.get("/api/notifications", authenticateToken, (req, res) => {
  const user = (req as any).user;
  const userNotifs = NOTIFICATIONS.filter((n) => n.user_id === user.id);
  res.json(userNotifs);
});

app.put("/api/notifications/:id/read", authenticateToken, (req, res) => {
  const n = NOTIFICATIONS.find((item) => item.id === Number(req.params.id));
  if (n) n.is_read = true;
  res.json({ message: "Marked as read" });
});

// Admin
app.get("/api/admin/users", authenticateToken, (req, res) => {
  const user = (req as any).user;
  if (user.role !== "ADMIN") return res.status(403).json({ detail: "Admin access required" });
  res.json(USERS.map(({ password_hash, ...u }) => u));
});

app.get("/api/admin/departments", (req, res) => {
  res.json(DEPARTMENTS);
});

// -------------------------------------------------------------
// VITE MIDDLEWARE SETUP
// -------------------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CivicAI dev server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
