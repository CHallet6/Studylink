import React, { useEffect, useMemo, useRef, useState } from "react";

// --- Mock Data ---
const MOCK_USERS = [
  { id: 1, name: "Mia", friend: true, subject: "CS 180", x: 30, y: 25, streak: 5, location: "WALC 3rd" },
  { id: 2, name: "Jay", friend: false, subject: "PHYS 172", x: 62, y: 40, streak: 2, location: "HAMP Atrium" },
  { id: 3, name: "Ava", friend: true, subject: "MA 162", x: 48, y: 68, streak: 8, location: "KRAN Library" },
  { id: 4, name: "Leo", friend: false, subject: "ECE 200", x: 18, y: 60, streak: 1, location: "PMU" }
];

const TABS = ["Home", "Discover", "Highlights", "Profile"] as const;

// --- UI Helpers ---
function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span className="px-2 py-1 text-xs rounded-full bg-neutral-100 border border-neutral-200">
      {children}
    </span>
  );
}

function Card({ title, children, right }: { title?: string; right?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-neutral-200 bg-white shadow-sm p-4">
      {(title || right) && (
        <div className="flex items-center justify-between mb-3">
          {title ? <h3 className="font-semibold tracking-tight">{title}</h3> : <div />}
          {right}
        </div>
      )}
      {children}
    </div>
  );
}

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="inline-flex items-center gap-2 cursor-pointer select-none">
      <span className="text-sm text-neutral-700">{label}</span>
      <span
        onClick={() => onChange(!checked)}
        className={`w-10 h-6 rounded-full transition-colors ${
          checked ? "bg-blue-600" : "bg-neutral-300"
        } relative`}
      >
        <span
          className={`absolute top-0.5 transition-all ${checked ? "left-5" : "left-0.5"} w-5 h-5 bg-white rounded-full shadow`}
        />
      </span>
    </label>
  );
}

function Button({ children, onClick, variant = "primary", disabled = false }: { children: React.ReactNode; onClick?: () => void; variant?: "primary" | "ghost"; disabled?: boolean }) {
  const base = "px-3 py-2 rounded-xl text-sm font-medium transition-colors";
  const styles =
    variant === "primary"
      ? "bg-blue-600 text-white hover:bg-blue-700 disabled:bg-neutral-300"
      : "bg-transparent text-neutral-700 hover:bg-neutral-100";
  return (
    <button onClick={onClick} disabled={disabled} className={`${base} ${styles}`}> 
      {children}
    </button>
  );
}

// --- Map (simple grid + absolute-positioned pins) ---
function CampusMap({ users }: { users: typeof MOCK_USERS }) {
  return (
    <div className="relative w-full h-80 rounded-2xl border border-neutral-200 overflow-hidden bg-neutral-50">
      {/* grid */}
      <svg className="absolute inset-0 w-full h-full" aria-hidden>
        <defs>
          <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#e5e7eb" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
        {/* campuses blocks (mock) */}
        <rect x="10%" y="15%" width="20%" height="18%" fill="#dbeafe" />
        <rect x="45%" y="20%" width="22%" height="16%" fill="#fde68a" />
        <rect x="30%" y="55%" width="28%" height="20%" fill="#bbf7d0" />
      </svg>
      {users.map(u => (
        <div key={u.id} className="absolute" style={{ left: `${u.x}%`, top: `${u.y}%` }}>
          <div className={`flex items-center gap-2 -translate-x-1/2 -translate-y-full`}>
            <div className={`w-9 h-9 rounded-full flex items-center justify-center shadow ${u.friend ? "bg-blue-600" : "bg-neutral-700"}`}>
              <span className="text-white text-xs font-semibold">{u.name[0]}</span>
            </div>
            <div className="bg-white border border-neutral-200 text-xs rounded-xl px-2 py-1 shadow-sm">
              <span className="font-semibold mr-1">{u.name}</span>
              <span className="text-neutral-600">{u.subject}</span>
            </div>
          </div>
          <div className={`w-0 h-0 border-x-8 border-x-transparent border-t-8 ${u.friend ? "border-t-blue-600" : "border-t-neutral-700"} ml-1 -translate-x-1/2`} />
        </div>
      ))}
    </div>
  );
}

// --- Views ---
function HomeView() {
  const [friendsOnly, setFriendsOnly] = useState(false);
  const [query, setQuery] = useState("");

  const users = useMemo(() => {
    return MOCK_USERS.filter(u => {
      if (friendsOnly && !u.friend) return false;
      if (query && !(`${u.name} ${u.subject}`.toLowerCase().includes(query.toLowerCase()))) return false;
      return true;
    });
  }, [friendsOnly, query]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Campus Map</h2>
        <Toggle checked={friendsOnly} onChange={setFriendsOnly} label="Friends" />
      </div>

      <CampusMap users={users} />

      <div className="flex items-center gap-2">
        <input
          placeholder="Filter by subject or name (e.g., MA 162)"
          className="w-full border border-neutral-300 rounded-xl px-3 py-2 text-sm"
          value={query}
          onChange={e => setQuery(e.target.value)}
        />
      </div>

      <Card title="Highlights">
        <div className="flex gap-3 overflow-x-auto">
          {MOCK_USERS.map(u => (
            <div key={u.id} className="min-w-[160px] border border-neutral-200 rounded-xl p-3 bg-neutral-50">
              <div className="flex items-center gap-2 mb-2">
                <div className={`w-7 h-7 rounded-full ${u.friend ? "bg-blue-600" : "bg-neutral-700"}`} />
                <div className="text-sm font-semibold">{u.name}</div>
              </div>
              <div className="text-sm"><span className="font-medium">{u.streak}</span>-day streak</div>
              <div className="text-xs text-neutral-600">{u.subject}</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function DiscoverView() {
  const [q, setQ] = useState("");
  const [requested, setRequested] = useState<number[]>([]);

  const list = useMemo(() => {
    if (!q) return MOCK_USERS;
    return MOCK_USERS.filter(u => `${u.name} ${u.subject}`.toLowerCase().includes(q.toLowerCase()));
  }, [q]);

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex items-center gap-2">
          <span className="text-neutral-500">🔎</span>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name or subject"
            className="w-full border border-neutral-300 rounded-xl px-3 py-2 text-sm"
          />
        </div>
      </Card>

      <Card title="Open to Join">
        <div className="grid md:grid-cols-2 gap-3">
          {list.map((u) => (
            <div key={u.id} className="border border-neutral-200 rounded-xl p-3 flex items-center justify-between">
              <div>
                <div className="font-semibold">{u.name}</div>
                <div className="text-sm text-neutral-600">{u.subject} • {u.location}</div>
              </div>
              <Button
                onClick={() => setRequested((arr) => (arr.includes(u.id) ? arr : [...arr, u.id]))}
                disabled={requested.includes(u.id)}
              >
                {requested.includes(u.id) ? "Requested" : "Request to Join"}
              </Button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function HighlightsView() {
  // Simple weekly total from mock durations (in hours)
  const weeklyHours = 6.5; // tweak as you like
  const topStreaks = [...MOCK_USERS].sort((a, b) => b.streak - a.streak);

  return (
    <div className="space-y-4">
      <Card title="This Week">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-neutral-700">
            <span>🕒</span>
            <div>Total Hours</div>
          </div>
          <div className="text-neutral-900 font-semibold">{weeklyHours.toFixed(1)} h</div>
        </div>
        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center gap-2 text-neutral-700">
            <span>⭐</span>
            <div>Best Day</div>
          </div>
          <div className="text-neutral-900 font-semibold">Wed</div>
        </div>
      </Card>

      <Card title="Friend Streaks">
        <div className="space-y-2">
          {topStreaks.map((u) => (
            <div key={u.id} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className={`w-6 h-6 rounded-full ${u.friend ? "bg-blue-600" : "bg-neutral-700"}`} />
                <span className="font-medium">{u.name}</span>
              </div>
              <span className="text-neutral-600">{u.streak} days</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function ProfileView() {
  const [visible, setVisible] = useState(true);
  const [minutes, setMinutes] = useState(25);
  const [endTime, setEndTime] = useState<number | null>(null);
  const [now, setNow] = useState<number>(() => Date.now());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, []);

  const remaining = useMemo(() => {
    if (!endTime) return "Not running";
    const diff = Math.max(0, endTime - now);
    const m = Math.floor(diff / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    return `${m.toString().padStart(2, "0")}m ${s.toString().padStart(2, "0")}s`;
  }, [endTime, now]);

  return (
    <div className="space-y-4">
      <Card title="Visibility">
        <div className="flex items-center justify-between">
          <div>
            <div className="font-medium">Visible on Map</div>
            <div className="text-sm text-neutral-600">Friends see your pin while visible.</div>
          </div>
          <Toggle checked={visible} onChange={setVisible} label="" />
        </div>
      </Card>

      <Card title="Focus Timer">
        <div className="flex items-center gap-3">
          <Chip>Duration: {minutes} min</Chip>
          <div className="flex items-center gap-2">
            <Button variant="ghost" onClick={() => setMinutes((m) => Math.max(10, m - 5))}>−5</Button>
            <Button variant="ghost" onClick={() => setMinutes((m) => Math.min(60, m + 5))}>+5</Button>
          </div>
        </div>
        <div className="flex items-center justify-between mt-3">
          <div className="text-neutral-700">Time Left</div>
          <div className="font-semibold">{remaining}</div>
        </div>
        <div className="flex gap-2 mt-3">
          <Button onClick={() => setEndTime(Date.now() + minutes * 60000)}>Start Focus</Button>
          <Button variant="ghost" onClick={() => setEndTime(null)}>Cancel</Button>
        </div>
      </Card>

      <Card title="Account">
        <div className="space-y-1">
          <div className="flex items-center gap-2"><span>👤</span><span>Charles Hallett</span></div>
          <div className="flex items-center gap-2"><span>🎓</span><span>Purdue University</span></div>
        </div>
      </Card>
    </div>
  );
}

// --- Root ---
export default function App() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Home");

  return (
    <div className="min-h-screen bg-neutral-100 text-neutral-900">
      <div className="max-w-4xl mx-auto p-4 md:p-8">
        <header className="flex items-center justify-between mb-6">
          <div className="text-2xl font-bold tracking-tight">StudyLink</div>
          <nav className="flex gap-1 bg-white border border-neutral-200 rounded-2xl p-1 shadow-sm">
            {TABS.map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-3 py-2 text-sm rounded-xl ${
                  tab === t ? "bg-neutral-900 text-white" : "text-neutral-700 hover:bg-neutral-100"
                }`}
              >
                {t}
              </button>
            ))}
          </nav>
        </header>

        {tab === "Home" && <HomeView />}
        {tab === "Discover" && <DiscoverView />}
        {tab === "Highlights" && <HighlightsView />}
        {tab === "Profile" && <ProfileView />}

        <footer className="mt-10 text-center text-xs text-neutral-500">
          Prototype — no backend, mock data only. Map is a stylized campus grid.
        </footer>
      </div>

      {/* Minimal Tailwind-like utilities for preview (subset) */}
      <style>{`
        *{box-sizing:border-box}
        .bg-white{background:#fff}
        .bg-neutral-50{background:#fafafa}
        .bg-neutral-100{background:#f5f5f5}
        .bg-neutral-900{background:#0a0a0a}
        .bg-blue-600{background:#2563eb}
        .bg-neutral-700{background:#404040}
        .text-white{color:#fff}
        .text-neutral-500{color:#737373}
        .text-neutral-600{color:#525252}
        .text-neutral-700{color:#404040}
        .text-neutral-900{color:#0a0a0a}
        .rounded-xl{border-radius:0.75rem}
        .rounded-2xl{border-radius:1rem}
        .border{border:1px solid #e5e5e5}
        .border-neutral-200{border-color:#e5e7eb}
        .border-neutral-300{border-color:#d4d4d4}
        .p-1{padding:0.25rem}.p-3{padding:0.75rem}.p-4{padding:1rem}.p-8{padding:2rem}
        .px-2{padding-left:0.5rem;padding-right:0.5rem}
        .px-3{padding-left:0.75rem;padding-right:0.75rem}
        .py-1{padding-top:0.25rem;padding-bottom:0.25rem}
        .py-2{padding-top:0.5rem;padding-bottom:0.5rem}
        .m-0{margin:0}
        .mb-2{margin-bottom:0.5rem}.mb-3{margin-bottom:0.75rem}.mb-6{margin-bottom:1.5rem}
        .mt-2{margin-top:0.5rem}.mt-3{margin-top:0.75rem}.mt-10{margin-top:2.5rem}
        .min-h-screen{min-height:100vh}
        .max-w-4xl{max-width:56rem}
        .mx-auto{margin-left:auto;margin-right:auto}
        .flex{display:flex}.grid{display:grid}
        .items-center{align-items:center}.justify-between{justify-content:space-between}
        .gap-1{gap:0.25rem}.gap-2{gap:0.5rem}.gap-3{gap:0.75rem}
        .space-y-1>*+*{margin-top:0.25rem}
        .space-y-2>*+*{margin-top:0.5rem}
        .space-y-4>*+*{margin-top:1rem}
        .overflow-x-auto{overflow-x:auto}
        .shadow{box-shadow:0 6px 16px rgba(0,0,0,.15)}
        .shadow-sm{box-shadow:0 2px 8px rgba(0,0,0,.08)}
        .text-xs{font-size:0.75rem}
        .text-sm{font-size:0.875rem}
        .text-xl{font-size:1.25rem}
        .text-2xl{font-size:1.5rem}
        .font-semibold{font-weight:600}.font-medium{font-weight:500}.font-bold{font-weight:700}
        .tracking-tight{letter-spacing:-0.01em}
        .rounded-full{border-radius:9999px}
        .w-full{width:100%}.w-10{width:2.5rem}.w-9{width:2.25rem}.w-7{width:1.75rem}.w-6{width:1.5rem}
        .h-80{height:20rem}.h-6{height:1.5rem}.h-9{height:2.25rem}.h-7{height:1.75rem}.h-6{height:1.5rem}
        .relative{position:relative}.absolute{position:absolute}.inset-0{top:0;left:0;right:0;bottom:0}
        .-translate-x-1\/2{transform:translateX(-50%)}
        .-translate-y-full{transform:translateY(-100%)}
        .grid-cols-2{grid-template-columns:repeat(2,minmax(0,1fr))}
        .md\:grid-cols-2{grid-template-columns:repeat(1,minmax(0,1fr))}
        @media(min-width:768px){.md\:grid-cols-2{grid-template-columns:repeat(2,minmax(0,1fr))}}
        .min-w-\[160px\]{min-width:160px}
        .select-none{user-select:none}
        .cursor-pointer{cursor:pointer}
        .hover\:bg-neutral-100:hover{background:#f5f5f5}
        .transition-colors{transition:background-color .2s,color .2s}
      `}</style>
    </div>
  );
}

