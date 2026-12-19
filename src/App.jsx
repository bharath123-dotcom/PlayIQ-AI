import { useEffect, useRef, useState } from "react";
import {
  NavLink,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Bell,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Clock3,
  CloudUpload,
  Crosshair,
  Dumbbell,
  Footprints,
  Heart,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircle,
  MoreHorizontal,
  Play,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Target,
  Trophy,
  Upload,
  Video,
  X,
  Zap,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { focusAreas, sessions, trainingDays, weeklyData } from "./data";
import { analyzeVideo, createTrainingPlan, sendChat } from "./api";

const navGroups = [
  {
    title: "Workspace",
    items: [
      { to: "/dashboard", label: "Overview", icon: LayoutDashboard },
      { to: "/analysis", label: "Video analysis", icon: Video, badge: "NEW" },
      { to: "/report", label: "Performance report", icon: Activity },
    ],
  },
  {
    title: "Training",
    items: [
      { to: "/planner", label: "Training planner", icon: CalendarDays },
      { to: "/progress", label: "Progress tracking", icon: BarChart3 },
    ],
  },
];

function Logo({ small = false }) {
  return (
    <div className={`brand ${small ? "brand-small" : ""}`}>
      <span className="brand-mark">
        <Activity size={17} strokeWidth={2.6} />
      </span>
      <span>
        playiq<span className="brand-ai">.ai</span>
      </span>
    </div>
  );
}

function Sidebar({ mobileOpen, setMobileOpen }) {
  const location = useLocation();
  return (
    <>
      {mobileOpen && (
        <button
          className="mobile-scrim"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-top">
          <Logo />
          <button
            className="icon-btn mobile-close"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>
        <div className="workspace-switch">
          <span className="workspace-avatar">A</span>
          <span className="workspace-copy">
            <strong>Arjun's workspace</strong>
            <small>Free plan</small>
          </span>
          <ChevronDown size={15} />
        </div>
        <div className="sidebar-nav">
          {navGroups.map((group) => (
            <div className="nav-group" key={group.title}>
              <div className="nav-heading">{group.title}</div>
              {group.items.map(({ to, label, icon: Icon, badge }) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `nav-item ${isActive ? "nav-active" : ""}`
                  }
                >
                  <Icon size={17} />
                  <span>{label}</span>
                  {badge && <small className="nav-badge">{badge}</small>}
                </NavLink>
              ))}
            </div>
          ))}
        </div>
        <div className="sidebar-spacer" />
        <div className="sidebar-tip">
          <div className="tip-glow">
            <Sparkles size={16} />
          </div>
          <strong>One session at a time.</strong>
          <p>Consistency is what turns practice into progress.</p>
          <NavLink to="/planner" onClick={() => setMobileOpen(false)}>
            View your plan <ArrowRight size={13} />
          </NavLink>
        </div>
        <NavLink
          className={({ isActive }) =>
            `nav-item sidebar-settings ${location.pathname === "/settings" ? "nav-active" : ""}`
          }
          to="/settings"
          onClick={() => setMobileOpen(false)}
        >
          <Settings size={17} />
          <span>Settings</span>
        </NavLink>
        <div className="sidebar-profile">
          <span className="profile-avatar">AK</span>
          <span className="profile-copy">
            <strong>Arjun Kumar</strong>
            <small>Beginner · Right hand</small>
          </span>
          <MoreHorizontal size={19} />
        </div>
      </aside>
    </>
  );
}

function AppLayout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [coachOpen, setCoachOpen] = useState(false);
  const location = useLocation();
  const pageTitles = {
    "/dashboard": "Overview",
    "/analysis": "Video analysis",
    "/report": "Performance report",
    "/planner": "Training planner",
    "/progress": "Progress tracking",
  };
  useEffect(() => {
    if (!coachOpen) return;
    function closeOnEscape(event) {
      if (event.key === "Escape") setCoachOpen(false);
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [coachOpen]);
  return (
    <div className="app-shell">
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      <main className="main-area">
        <header className="topbar">
          <button
            className="icon-btn menu-trigger"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={19} />
          </button>
          <div className="breadcrumbs">
            <span>PlayIQ</span>
            <ChevronRight size={14} />
            <strong>{pageTitles[location.pathname] || "Workspace"}</strong>
          </div>
          <div className="topbar-right">
            <span className="demo-pill">
              <span /> DEMO DATA
            </span>
            <button className="icon-btn search-trigger" aria-label="Search">
              <Search size={17} />
            </button>
            <button
              className="icon-btn notification-btn"
              aria-label="Notifications"
            >
              <Bell size={17} />
              <i />
            </button>
            <div className="top-avatar">AK</div>
          </div>
        </header>
        <div className="page-scroll">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.22 }}
              className="page-content"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
      <button
        className="coach-launcher"
        onClick={() => setCoachOpen(true)}
        aria-label="Open AI coach"
        aria-haspopup="dialog"
        aria-expanded={coachOpen}
      >
        <MessageCircle size={22} />
      </button>
      <div
        className="coach-modal-backdrop"
        hidden={!coachOpen}
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) setCoachOpen(false);
        }}
      >
        <section
          className="coach-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="coach-modal-title"
        >
          <Coach onClose={() => setCoachOpen(false)} />
        </section>
      </div>
    </div>
  );
}

function PageHeading({ eyebrow, title, subtitle, action }) {
  return (
    <div className="page-heading">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

function StatCard({
  label,
  value,
  unit,
  delta,
  icon: Icon,
  tone = "green",
  note,
}) {
  return (
    <div className="stat-card glass-card">
      <div className="stat-top">
        <span>{label}</span>
        <span className={`stat-icon ${tone}`}>
          <Icon size={17} />
        </span>
      </div>
      <div className="stat-value">
        {value}
        <small>{unit}</small>
      </div>
      <div className="stat-foot">
        <span className="delta">
          <ArrowUpRight size={13} /> {delta}
        </span>
        <span>{note}</span>
      </div>
    </div>
  );
}

function Dashboard() {
  const navigate = useNavigate();
  return (
    <div className="page-stack">
      <PageHeading
        eyebrow="SUNDAY, JUNE 14, 2026"
        title={
          <>
            Good morning, Arjun <span className="wave">✦</span>
          </>
        }
        subtitle="Your progress is adding up. Here's your week at a glance."
        action={
          <button
            className="button button-primary"
            onClick={() => navigate("/analysis")}
          >
            <Plus size={16} /> New session
          </button>
        }
      />
      <div className="stats-grid">
        <StatCard
          label="Practice sessions"
          value="12"
          unit=" this month"
          delta="+3"
          icon={Target}
          note="vs last month"
        />
        <StatCard
          label="Training time"
          value="8.4"
          unit=" hours"
          delta="+18%"
          icon={Clock3}
          tone="cyan"
          note="vs last month"
        />
        <StatCard
          label="Latest session"
          value="84"
          unit=" / 100"
          delta="+6 pts"
          icon={Zap}
          tone="purple"
          note="sample indicator"
        />
        <div className="focus-card">
          <div className="focus-head">
            <span className="focus-icon">
              <Crosshair size={17} />
            </span>
            <span>Current focus</span>
            <span className="focus-label">THIS WEEK</span>
          </div>
          <h3>Front-foot commitment</h3>
          <p>Build a confident stride into your cover drive.</p>
          <button className="text-button" onClick={() => navigate("/planner")}>
            See training plan <ArrowRight size={14} />
          </button>
        </div>
      </div>
      <div className="dashboard-grid">
        <section className="panel chart-panel">
          <div className="panel-heading">
            <div>
              <div className="section-kicker">YOUR TREND</div>
              <h2>Technique progression</h2>
            </div>
            <button className="select-button">
              This week <ChevronDown size={14} />
            </button>
          </div>
          <div className="chart-legend">
            <span>
              <i className="legend-dot green-dot" /> Technique indicator
            </span>
            <span>
              <i className="legend-dot cyan-dot" /> Training minutes
            </span>
            <small>Illustrative demo data</small>
          </div>
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={weeklyData}
                margin={{ top: 10, right: 7, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="techFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#b6ff62" stopOpacity={0.17} />
                    <stop offset="100%" stopColor="#b6ff62" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  stroke="#202a30"
                  strokeDasharray="3 5"
                  vertical={false}
                />
                <XAxis
                  dataKey="day"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "#829099", fontSize: 11 }}
                  dy={12}
                />
                <YAxis
                  domain={[40, 100]}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "#65747d", fontSize: 10 }}
                />
                <Tooltip
                  contentStyle={{
                    background: "#111a20",
                    border: "1px solid #29363e",
                    borderRadius: 10,
                    color: "#eaf1f3",
                    fontSize: 12,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="technique"
                  stroke="#b6ff62"
                  strokeWidth={2.5}
                  fill="url(#techFill)"
                  activeDot={{
                    r: 4,
                    fill: "#b6ff62",
                    stroke: "#111a20",
                    strokeWidth: 3,
                  }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-bottom">
            <span>
              <i className="trend-up">
                <ArrowUpRight size={13} />
              </i>{" "}
              +22 points
            </span>
            <span>Sample technique indicator · Not measured</span>
          </div>
        </section>
        <section className="panel focus-panel">
          <div className="panel-heading">
            <div>
              <div className="section-kicker">AREAS TO BUILD</div>
              <h2>Technique snapshot</h2>
            </div>
            <button
              className="icon-btn"
              onClick={() => navigate("/report")}
              aria-label="View report"
            >
              <ArrowRight size={16} />
            </button>
          </div>
          <div className="focus-list">
            {focusAreas.map((item) => (
              <div className="focus-row" key={item.label}>
                <div className="focus-row-top">
                  <span>{item.label}</span>
                  <span className="focus-change">{item.change}</span>
                </div>
                <div className="meter">
                  <i
                    className={item.tone}
                    style={{ width: `${item.value}%` }}
                  />
                </div>
                <div className="focus-row-bottom">
                  <small>Sample indicator</small>
                  <span>
                    {item.value}
                    <small>/100</small>
                  </span>
                </div>
              </div>
            ))}
          </div>
          <div className="snapshot-note">
            <ShieldCheck size={15} /> Demo values — not camera measurements
          </div>
        </section>
      </div>
      <div className="dashboard-grid lower-grid">
        <section className="panel sessions-panel">
          <div className="panel-heading">
            <div>
              <div className="section-kicker">KEEP THE MOMENTUM</div>
              <h2>Recent sessions</h2>
            </div>
            <button
              className="text-button"
              onClick={() => navigate("/progress")}
            >
              View all <ArrowRight size={14} />
            </button>
          </div>
          <div className="session-table">
            <div className="table-head">
              <span>SESSION</span>
              <span>DURATION</span>
              <span>INDICATOR</span>
            </div>
            {sessions.slice(0, 3).map((session) => (
              <div className="session-row" key={session.date}>
                <span className="session-type">
                  <i className={`session-dot ${session.color}`} />
                  <span>
                    <strong>{session.type}</strong>
                    <small>
                      {session.date} · {session.focus}
                    </small>
                  </span>
                </span>
                <span>{session.duration}</span>
                <span className="score-pill">
                  {session.score}
                  <small>/100</small>
                </span>
              </div>
            ))}
          </div>
        </section>
        <section className="panel next-panel">
          <div className="panel-heading">
            <div>
              <div className="section-kicker">UP NEXT</div>
              <h2>Your next session</h2>
            </div>
            <span className="calendar-mini">
              <CalendarDays size={16} />
            </span>
          </div>
          <div className="next-event">
            <span className="event-date">
              MON <strong>15</strong>
            </span>
            <div>
              <h3>Footwork fundamentals</h3>
              <p>Build your front-foot movement</p>
              <div className="event-time">
                <Clock3 size={13} /> 6:30 PM <span>·</span> 35 min
              </div>
            </div>
          </div>
          <button
            className="button button-secondary full-button"
            onClick={() => navigate("/planner")}
          >
            Open training planner <ArrowRight size={14} />
          </button>
        </section>
      </div>
    </div>
  );
}

function Landing() {
  const navigate = useNavigate();
  return (
    <div className="landing-page">
      <nav className="landing-nav">
        <Logo />
        <div className="landing-links">
          <a href="#features">Features</a>
          <a href="#how">How it works</a>
          <a href="#stories">Stories</a>
        </div>
        <button
          className="button button-primary"
          onClick={() => navigate("/dashboard")}
        >
          Open demo <ArrowRight size={15} />
        </button>
      </nav>
      <section className="hero">
        <div className="hero-image" />
        <div className="hero-shade" />
        <div className="hero-content">
          <div className="hero-kicker">
            <span className="live-dot" /> PERSONAL COACHING, REIMAGINED
          </div>
          <h1>
            Train smarter.
            <br />
            <span>Play better.</span>
          </h1>
          <p>
            Your game has another level. AI-powered cricket coaching helps you
            find it — one practice, one insight, one breakthrough at a time.
          </p>
          <div className="hero-actions">
            <button
              className="button button-primary button-large"
              onClick={() => navigate("/dashboard")}
            >
              Get started <ArrowRight size={17} />
            </button>
            <a className="hero-secondary" href="#how">
              <span>
                <Play size={13} fill="currentColor" />
              </span>{" "}
              See how it works
            </a>
          </div>
          <div className="hero-proof">
            <div className="proof-avatars">
              <span>AK</span>
              <span>RS</span>
              <span>JM</span>
            </div>
            <div>
              <strong>Built for the love of the game</strong>
              <small>For players finding their form</small>
            </div>
          </div>
        </div>
        <div className="hero-caption">
          <span className="caption-line" /> THE NEXT BALL IS YOURS{" "}
          <span>01 / 03</span>
        </div>
        <div className="hero-card">
          <div className="hero-card-top">
            <span className="hero-card-icon">
              <Activity size={17} />
            </span>
            <span>
              SESSION INSIGHT <i />
            </span>
            <MoreHorizontal size={16} />
          </div>
          <div className="hero-score">
            +12 <small>pts</small>
          </div>
          <p>Movement indicator this week</p>
          <div className="mini-bars">
            {[31, 48, 39, 61, 55, 74, 66, 90, 81, 100].map((h, i) => (
              <i key={i} style={{ height: `${h}%` }} />
            ))}
          </div>
          <span className="hero-disclaimer">Illustrative sample data</span>
        </div>
      </section>
      <section className="landing-trust">
        <span>LESS GUESSWORK. MORE GOOD CRICKET.</span>
        <div>
          <i>
            <Crosshair size={15} /> Focused practice
          </i>
          <i>
            <Activity size={15} /> Movement insights
          </i>
          <i>
            <Sparkles size={15} /> Coaching that remembers
          </i>
        </div>
      </section>
      <section className="landing-section feature-section" id="features">
        <div className="section-intro">
          <div className="eyebrow">YOUR GAME, UNDERSTOOD</div>
          <h2>
            Every practice should
            <br />
            take you <em>somewhere.</em>
          </h2>
          <p>
            PlayIQ connects what you practice to what you improve. Personal
            guidance built around your game, not a one-size-fits-all playbook.
          </p>
        </div>
        <div className="feature-cards">
          <FeatureCard
            icon={Video}
            number="01"
            title="See your movement"
            text="Upload a practice clip and get a clear look at movement patterns — starting with balance, head stability and footwork."
            tone="green"
          />
          <FeatureCard
            icon={MessageCircle}
            number="02"
            title="Get useful feedback"
            text="Ask questions in plain language. Your AI coach brings together cricket fundamentals and your own session history."
            tone="cyan"
          />
          <FeatureCard
            icon={BarChart3}
            number="03"
            title="Turn insight into action"
            text="Build a practical training week around your current focus, then see how consistency adds up over time."
            tone="purple"
          />
        </div>
      </section>
      <section className="how-section" id="how">
        <div className="how-copy">
          <div className="eyebrow">THE PLAYIQ LOOP</div>
          <h2>
            Practice to progress.
            <br />
            <em>It's that simple.</em>
          </h2>
          <p>
            Good coaching doesn't stop when practice ends. PlayIQ keeps the
            thread between your last session and your next one.
          </p>
          <button
            className="button button-primary"
            onClick={() => navigate("/dashboard")}
          >
            Explore the demo <ArrowRight size={15} />
          </button>
        </div>
        <div className="loop-steps">
          {[
            [
              "01",
              "Practice",
              "Play your game. Record a short clip when you're ready.",
            ],
            [
              "02",
              "Understand",
              "Explore movement observations and ask your coach why they matter.",
            ],
            [
              "03",
              "Improve",
              "Take a focused, achievable session plan onto the field.",
            ],
            [
              "04",
              "Repeat",
              "Track your practice over time. Progress is a pattern.",
            ],
          ].map(([n, title, text]) => (
            <div className="loop-step" key={n}>
              <span className="loop-num">{n}</span>
              <span className="loop-line" />
              <div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
              <ArrowUpRight size={17} />
            </div>
          ))}
        </div>
      </section>
      <section className="landing-section testimonial-section" id="stories">
        <div className="testimonial-quote">
          <span className="quote-mark">“</span>
          <p>
            I used to just hit balls and hope for the best. Now I know what I'm
            working on before I walk into the nets.
          </p>
          <span className="testimonial-caption">
            SAMPLE STORY · AMATEUR PLAYER
          </span>
          <div className="testimonial-person">
            <span className="profile-avatar">RS</span>
            <span>
              <strong>Rohan S.</strong>
              <small>Club player · Mumbai</small>
            </span>
          </div>
        </div>
        <div className="benefit-copy">
          <div className="eyebrow">COACHING THAT FITS YOUR LIFE</div>
          <h2>Make every net session count.</h2>
          <p>
            Not every player has a personal coach at the crease. PlayIQ makes
            considered, consistent practice feel closer — with a plan that's
            yours and insights that build over time.
          </p>
          <div className="benefit-line">
            <Check size={15} /> Start where you are, improve at your pace
          </div>
          <div className="benefit-line">
            <Check size={15} /> See observations, not black-box scores
          </div>
          <div className="benefit-line">
            <Check size={15} /> Keep your practice history in context
          </div>
        </div>
      </section>
      <footer className="landing-footer">
        <Logo small />
        <span>Train Smarter. Play Better. Let AI Guide Your Game.</span>
        <span>
          © 2026 PlayIQ AI <i>·</i> Built for the next ball.
        </span>
      </footer>
    </div>
  );
}

function FeatureCard({ icon: Icon, number, title, text, tone }) {
  return (
    <article className={`feature-card ${tone}`}>
      <div className="feature-card-top">
        <span>
          <Icon size={19} />
        </span>
        <small>{number}</small>
      </div>
      <h3>{title}</h3>
      <p>{text}</p>
      <div className="feature-bottom">
        <span>EXPLORE FEATURE</span>
        <ArrowUpRight size={15} />
      </div>
    </article>
  );
}

function VideoAnalysis({ onResult }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);
  function chooseFile(next) {
    if (!next) return;
    setError("");
    const allowed = ["video/mp4", "video/quicktime", "video/webm"];
    if (!allowed.includes(next.type)) {
      setError("Choose an MP4, MOV or WebM video file.");
      return;
    }
    if (next.size > 100 * 1024 * 1024) {
      setError("This video is larger than 100 MB. Choose a smaller clip.");
      return;
    }
    if (preview) URL.revokeObjectURL(preview);
    setFile(next);
    setPreview(URL.createObjectURL(next));
    setStatus("idle");
    setProgress(0);
  }
  async function submit() {
    if (!file) return;
    setStatus("uploading");
    setProgress(0);
    setError("");
    try {
      const result = await analyzeVideo(file, (value) => {
        setProgress(value);
        if (value >= 100) setStatus("processing");
      });
      onResult(result);
      setStatus("complete");
    } catch (issue) {
      setStatus("error");
      setError(issue.message);
    }
  }
  const remove = () => {
    if (preview) URL.revokeObjectURL(preview);
    setFile(null);
    setPreview("");
    setStatus("idle");
    setProgress(0);
  };
  return (
    <div className="page-stack">
      <PageHeading
        eyebrow="PRACTICE-TO-PROGRESS"
        title="Video analysis"
        subtitle="See movement observations from your practice footage. Clear, careful, and built to help you improve."
      />
      <div className="analysis-layout">
        <section className="panel upload-panel">
          <div className="panel-heading">
            <div>
              <div className="section-kicker">YOUR PRACTICE CLIP</div>
              <h2>Upload a video</h2>
            </div>
            <span className="step-count">
              STEP 01 <i /> 02
            </span>
          </div>
          {preview ? (
            <div className="video-preview-wrap">
              <video className="video-preview" src={preview} controls />
              <button
                className="remove-file"
                onClick={remove}
                aria-label="Remove video"
              >
                <X size={15} />
              </button>
              <div className="file-details">
                <span className="file-video-icon">
                  <Video size={17} />
                </span>
                <span>
                  <strong>{file.name}</strong>
                  <small>
                    {(file.size / (1024 * 1024)).toFixed(1)} MB ·{" "}
                    {file.type.split("/")[1].toUpperCase()}
                  </small>
                </span>
                <Check className="file-check" size={17} />
              </div>
            </div>
          ) : (
            <button
              className={`dropzone ${dragging ? "dropzone-hover" : ""}`}
              onClick={() => inputRef.current?.click()}
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => {
                event.preventDefault();
                setDragging(false);
                chooseFile(event.dataTransfer.files[0]);
              }}
            >
              <input
                ref={inputRef}
                type="file"
                accept="video/mp4,video/quicktime,video/webm"
                hidden
                onChange={(event) => chooseFile(event.target.files[0])}
              />
              <span className="upload-icon">
                <CloudUpload size={23} />
              </span>
              <strong>
                Drop your video here, or <em>browse files</em>
              </strong>
              <small>MP4, MOV or WebM · Up to 100 MB</small>
            </button>
          )}
          {error && (
            <div className="inline-error">
              <CircleHelp size={15} /> {error}
            </div>
          )}
          {status === "uploading" || status === "processing" ? (
            <div className="upload-progress">
              <div className="progress-copy">
                <span>
                  {status === "processing"
                    ? "Processing movement landmarks…"
                    : "Uploading your video…"}
                </span>
                <strong>{progress}%</strong>
              </div>
              <div className="meter">
                <i
                  className="green"
                  style={{ width: `${Math.max(progress, 4)}%` }}
                />
              </div>
              <small>
                Keep this page open while we prepare your observations.
              </small>
            </div>
          ) : null}
          {status === "complete" && (
            <div className="success-message">
              <Check size={15} /> Analysis complete. Your observations are ready
              in the performance report.
            </div>
          )}
          <div className="upload-actions">
            <div className="privacy-note">
              <ShieldCheck size={15} />
              <span>
                Your footage is processed securely.
                <br />
                <small>Demo: backend connection required to analyze.</small>
              </span>
            </div>
            <button
              className="button button-primary"
              disabled={
                !file || status === "uploading" || status === "processing"
              }
              onClick={submit}
            >
              {status === "uploading" || status === "processing" ? (
                <>
                  <span className="spinner" /> Analyzing
                </>
              ) : (
                <>
                  <Sparkles size={15} /> Analyze video
                </>
              )}
            </button>
          </div>
          <div className="quality-note">
            <strong>For the clearest observations</strong>
            <span>
              Record from the side · Keep your full body in frame · Use a
              well-lit space
            </span>
          </div>
        </section>
        <aside className="analysis-aside">
          <div className="panel pipeline-panel">
            <div className="section-kicker">THE PLAYIQ LOOP</div>
            <h2>
              From practice
              <br />
              to progress.
            </h2>
            <div className="pipeline">
              {[
                ["Upload", "Your practice video", Video],
                ["Observe", "Movement landmarks", Crosshair],
                ["Understand", "Coach feedback", Sparkles],
                ["Improve", "Focused training plan", Target],
              ].map(([title, detail, Icon], index) => (
                <div
                  className={`pipeline-step ${index === 0 ? "pipeline-current" : ""}`}
                  key={title}
                >
                  <span className="pipeline-icon">
                    <Icon size={15} />
                  </span>
                  <div>
                    <strong>{title}</strong>
                    <small>{detail}</small>
                  </div>
                  {index < 3 && <i className="pipeline-link" />}
                </div>
              ))}
            </div>
          </div>
          <div className="caution-card">
            <ShieldCheck size={16} />
            <p>
              <strong>A note on AI analysis</strong>Pose landmarks can suggest
              movement patterns. They don't grade complete batting technique or
              replace a qualified coach.
            </p>
          </div>
        </aside>
      </div>
      <section className="panel analysis-preview">
        <div className="panel-heading">
          <div>
            <div className="section-kicker">WHAT YOU'LL SEE</div>
            <h2>Thoughtful observations, not mystery scores</h2>
          </div>
          <span className="demo-tag">SAMPLE REPORT</span>
        </div>
        <div className="preview-metrics">
          {focusAreas.map(({ label, value, tone }) => (
            <div className="preview-metric" key={label}>
              <span>{label}</span>
              <div className="preview-meter">
                <i className={tone} style={{ width: `${value}%` }} />
              </div>
              <small>Sample only</small>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function Report({ analysis }) {
  const navigate = useNavigate();
  const measurements = analysis?.measurements;
  const components = measurements?.length
    ? measurements
    : focusAreas.map(({ label, value, tone }) => ({
        name: label,
        value,
        tone,
      }));
  const observations = analysis?.observations || [
    "Sample observation: head position appeared broadly steady in the selected frames.",
    "Sample observation: front-foot movement varied between frames.",
    "Sample observation: try rehearsing a balanced finish after each forward stride.",
  ];
  return (
    <div className="page-stack">
      <PageHeading
        eyebrow="SESSION INSIGHTS · DEMO"
        title="Performance report"
        subtitle="Movement observations are a starting point for reflection — not a complete assessment of batting technique."
        action={
          <button
            className="button button-secondary"
            onClick={() => navigate("/analysis")}
          >
            <Upload size={15} /> Analyze a video
          </button>
        }
      />
      <div className="report-banner">
        <span className="report-banner-icon">
          <Activity size={19} />
        </span>
        <div>
          <strong>
            {analysis
              ? "Video analysis result"
              : "Sample report — not measured"}
          </strong>
          <p>
            {analysis
              ? "Indicators and observations returned by the connected backend."
              : "These example values are illustrative placeholders. Upload a clip and connect the backend for movement analysis."}
          </p>
        </div>
        <span className="demo-tag">DEMO</span>
      </div>
      <div className="report-grid">
        <section className="panel technique-panel">
          <div className="panel-heading">
            <div>
              <div className="section-kicker">MOVEMENT INDICATORS</div>
              <h2>Your technique snapshot</h2>
            </div>
            <span className="sample-chip">
              {measurements?.length ? "Video measurements" : "Illustrative"}
            </span>
          </div>
          {components.map((item, index) => (
            <div className="report-metric" key={item.name || item.label}>
              <div
                className={`report-metric-icon ${["green", "cyan", "purple"][index % 3]}`}
              >
                {index === 0 ? (
                  <Activity size={17} />
                ) : index === 1 ? (
                  <Footprints size={17} />
                ) : (
                  <Crosshair size={17} />
                )}
              </div>
              <div className="report-metric-main">
                <div className="report-metric-title">
                  <strong>{item.name || item.label}</strong>
                  <span>
                    {item.value}
                    {measurements?.length ? (
                      <small> {item.unit}</small>
                    ) : (
                      <small>/100</small>
                    )}
                  </span>
                </div>
                {measurements?.length ? (
                  <small>
                    {item.description ||
                      "Observed movement measurement; interpretation depends on camera angle and video quality."}
                  </small>
                ) : (
                  <>
                    <div className="meter">
                      <i
                        className={
                          item.tone || ["green", "cyan", "purple"][index % 3]
                        }
                        style={{ width: `${item.value}%` }}
                      />
                    </div>
                    <small>
                      Sample indicator, not a measured technique grade
                    </small>
                  </>
                )}
              </div>
            </div>
          ))}
          <div className="report-footnote">
            <ShieldCheck size={14} /> Pose estimation describes visible
            landmarks only.
          </div>
        </section>
        <section className="panel observations-panel">
          <div className="panel-heading">
            <div>
              <div className="section-kicker">MOVEMENT NOTES</div>
              <h2>What to notice</h2>
            </div>
            <span className="observation-count">
              {observations.length} NOTES
            </span>
          </div>
          {observations.map((observation, index) => (
            <div className="observation-row" key={index}>
              <span className="observation-index">0{index + 1}</span>
              <p>{observation}</p>
            </div>
          ))}
          <div className="recommendation">
            <span>
              <Sparkles size={16} />
            </span>
            <div>
              <strong>Your next practice focus</strong>
              <p>
                Try 3 sets of slow shadow-batting: stride forward, pause at
                contact position, and check you can hold a balanced finish.
              </p>
              <button
                className="text-button"
                onClick={() => navigate("/planner")}
              >
                Add to training plan <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </section>
      </div>
      <div className="report-grid report-lower">
        <section className="panel frames-panel">
          <div className="panel-heading">
            <div>
              <div className="section-kicker">FRAME SNAPSHOTS</div>
              <h2>Landmark review</h2>
            </div>
            <span className="sample-chip">Placeholder frames</span>
          </div>
          <div className="frame-placeholders">
            {["SETUP", "STRIDE", "FOLLOW-THROUGH"].map((item, index) => (
              <div className="frame-placeholder" key={item}>
                <span className="frame-grid" />
                <span className="frame-player">
                  <i />
                  <i />
                  <i />
                  <i />
                </span>
                <span className="frame-label">
                  FRAME 0{index + 1} <strong>{item}</strong>
                </span>
              </div>
            ))}
          </div>
          <small className="frames-caption">
            Example placeholders — no video frames have been analyzed.
          </small>
        </section>
        <section className="panel comparison-panel">
          <div className="panel-heading">
            <div>
              <div className="section-kicker">YOUR JOURNEY</div>
              <h2>Session comparison</h2>
            </div>
            <span className="comparison-arrow">
              <ArrowUpRight size={17} />
            </span>
          </div>
          <div className="comparison-sessions">
            <div>
              <span className="comparison-dot old" />
              <span>
                <small>PREVIOUS · JUN 08</small>
                <strong>Session sample</strong>
              </span>
              <b>
                78<small>/100</small>
              </b>
            </div>
            <div>
              <span className="comparison-dot current" />
              <span>
                <small>RECENT · JUN 14</small>
                <strong>Session sample</strong>
              </span>
              <b>
                84<small>/100</small>
              </b>
            </div>
          </div>
          <div className="comparison-summary">
            <ArrowUpRight size={15} />{" "}
            <span>
              <strong>+6 points</strong>
              <small>Illustrative comparison only</small>
            </span>
          </div>
        </section>
      </div>
    </div>
  );
}

const suggestions = [
  "How can I improve my cover drive?",
  "What were my weaknesses in the last session?",
  "Create a seven-day batting training plan.",
  "Explain the correct batting stance.",
  "Compare my previous practice sessions.",
];
const initialMessages = [
  {
    role: "assistant",
    content:
      "Hey Arjun! I'm your PlayIQ Coach. I can help with batting fundamentals, practice ideas, or make sense of your recent sessions. What are you working on today?",
    time: "09:41 AM",
  },
];

function Coach({ onClose }) {
  const [messages, setMessages] = useState(initialMessages);
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);
  const [error, setError] = useState("");
  async function send(text = draft) {
    const content = text.trim();
    if (!content || typing) return;
    const next = [...messages, { role: "user", content, time: nowTime() }];
    setMessages(next);
    setDraft("");
    setTyping(true);
    setError("");
    try {
      const result = await sendChat(next);
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content:
            result.reply ||
            result.response ||
            "I couldn't form a response. Please try again.",
          time: nowTime(),
        },
      ]);
    } catch (issue) {
      setError(
        `${issue.message} Your message is kept above; connect the FastAPI backend to get a response.`,
      );
    } finally {
      setTyping(false);
    }
  }
  function clearChat() {
    if (
      messages.length <= 1 ||
      window.confirm("Clear this conversation? This can't be undone.")
    ) {
      setMessages(initialMessages);
      setError("");
    }
  }
  return (
    <section className="panel chat-panel coach-modal-panel">
      <div className="chat-header">
        <span className="coach-avatar">
          <Sparkles size={18} />
        </span>
        <div>
          <strong id="coach-modal-title">PlayIQ Coach</strong>
          <small>
            <i className="online-dot" /> Cricket fundamentals · Demo mode
          </small>
        </div>
        <span className="context-tag">
          <ShieldCheck size={12} /> Context-ready
        </span>
        <button
          className="button button-secondary coach-clear-button"
          onClick={clearChat}
        >
          <X size={13} /> Clear
        </button>
        <button
          className="icon-btn"
          onClick={onClose}
          aria-label="Close AI coach"
        >
          <X size={18} />
        </button>
      </div>
      <div className="chat-messages">
        {messages.map((message, index) => (
          <div
            className={`chat-message ${message.role}`}
            key={`${index}-${message.time}`}
          >
            <span
              className={
                message.role === "assistant"
                  ? "message-avatar"
                  : "message-avatar user-message-avatar"
              }
            >
              {message.role === "assistant" ? <Sparkles size={13} /> : "AK"}
            </span>
            <div className="message-content">
              <div className="message-bubble">{message.content}</div>
              <small>
                {message.role === "assistant" ? "PlayIQ Coach" : "You"} ·{" "}
                {message.time}
              </small>
            </div>
          </div>
        ))}
        {typing && (
          <div className="chat-message assistant">
            <span className="message-avatar">
              <Sparkles size={13} />
            </span>
            <div className="message-content">
              <div className="typing-bubble">
                <i />
                <i />
                <i />
              </div>
              <small>PlayIQ Coach is thinking</small>
            </div>
          </div>
        )}
        {error && (
          <div className="chat-error">
            <CircleHelp size={14} />
            {error}
          </div>
        )}
      </div>
      <div className="suggestion-row">
        <span>TRY ASKING</span>
        {suggestions.slice(0, 3).map((question) => (
          <button
            key={question}
            onClick={() => send(question)}
            disabled={typing}
          >
            {question}
          </button>
        ))}
      </div>
      <form
        className="chat-composer"
        onSubmit={(event) => {
          event.preventDefault();
          send();
        }}
      >
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Ask about your batting, practice, or progress…"
          aria-label="Message PlayIQ Coach"
        />
        <button
          className="send-button"
          type="submit"
          disabled={!draft.trim() || typing}
          aria-label="Send message"
        >
          <ArrowRight size={17} />
        </button>
      </form>
      <div className="chat-disclaimer">
        <ShieldCheck size={12} /> Coaching suggestions are educational, not a
        substitute for in-person coaching.
      </div>
    </section>
  );
}

function nowTime() {
  return new Intl.DateTimeFormat("en", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date());
}

function Planner() {
  const [days, setDays] = useState(trainingDays);
  const [notice, setNotice] = useState("");
  function toggle(index) {
    setDays((current) =>
      current.map((day, i) =>
        i === index ? { ...day, done: !day.done } : day,
      ),
    );
  }
  async function generate() {
    setNotice("");
    try {
      const result = await createTrainingPlan();
      if (result.exercises?.length) {
        setDays((current) =>
          current.map((day) => {
            const exercise = result.exercises.find(
              (item) => item.day_of_week === current.indexOf(day),
            );
            return exercise
              ? {
                  ...day,
                  title: exercise.title,
                  duration: `${exercise.duration_minutes} min`,
                  done: exercise.is_completed,
                }
              : day;
          }),
        );
        setNotice("A personalized weekly plan was generated and saved.");
      }
    } catch (issue) {
      setNotice(
        `${issue.message} Your editable sample plan is still available.`,
      );
    }
    window.setTimeout(() => setNotice(""), 6000);
  }
  const icons = {
    footprints: Footprints,
    activity: Activity,
    target: Target,
    heart: Heart,
    trophy: Trophy,
    dumbbell: Dumbbell,
    video: Video,
  };
  const completed = days.filter((day) => day.done).length;
  return (
    <div className="page-stack">
      <PageHeading
        eyebrow="A PLAN BUILT AROUND YOUR GAME"
        title="Training planner"
        subtitle="A balanced week of purposeful practice — with room to make it your own."
        action={
          <button className="button button-primary" onClick={generate}>
            <Sparkles size={15} /> Generate plan
          </button>
        }
      />
      {notice && (
        <div className="success-message planner-notice">
          <Check size={15} /> {notice}
        </div>
      )}
      <div className="planner-summary">
        <div>
          <span className="planner-week-icon">
            <CalendarDays size={18} />
          </span>
          <span>
            <strong>Week of June 15</strong>
            <small>Built around your front-foot commitment focus</small>
          </span>
          <button className="icon-btn" aria-label="Previous week">
            <ChevronLeft size={17} />
          </button>
          <button className="icon-btn" aria-label="Next week">
            <ChevronRight size={17} />
          </button>
        </div>
        <div className="planner-progress">
          <span>{completed} of 7 complete</span>
          <div className="meter">
            <i
              className="green"
              style={{ width: `${(completed / 7) * 100}%` }}
            />
          </div>
        </div>
      </div>
      <div className="planner-layout">
        <section className="week-grid">
          {days.map((day, index) => {
            const Icon = icons[day.icon];
            return (
              <article
                className={`day-card ${day.done ? "day-complete" : ""}`}
                key={day.day}
              >
                <div className="day-card-head">
                  <span>{day.day}</span>
                  <strong>{day.date}</strong>
                  {day.done && (
                    <span className="day-check">
                      <Check size={12} />
                    </span>
                  )}
                </div>
                <div className={`day-activity-icon ${day.icon}`}>
                  <Icon size={17} />
                </div>
                <div className="day-title">{day.title}</div>
                <span className="day-kind">{day.kind}</span>
                <div className="day-meta">
                  <span>
                    <Clock3 size={12} />
                    {day.duration}
                  </span>
                  <small>{day.time}</small>
                </div>
                <button
                  className={`day-toggle ${day.done ? "day-toggle-done" : ""}`}
                  onClick={() => toggle(index)}
                >
                  {day.done ? (
                    <>
                      <Check size={13} /> Completed
                    </>
                  ) : (
                    "Mark complete"
                  )}
                </button>
              </article>
            );
          })}
        </section>
        <aside className="panel planner-focus">
          <div className="section-kicker">THIS WEEK'S INTENTION</div>
          <span className="focus-large-icon">
            <Crosshair size={20} />
          </span>
          <h3>Front-foot commitment</h3>
          <p>
            Give yourself time to get into position. A controlled stride helps
            you meet the ball with balance.
          </p>
          <div className="focus-drill">
            <strong>Try this drill</strong>
            <p>
              Without a ball, take 3 sets of 8 slow forward strides. Pause at
              your balanced finish each time.
            </p>
            <span>BEGINNER · 5 MIN</span>
          </div>
          <button
            className="text-button"
            onClick={() => setNotice("Drill added to Monday's session.")}
          >
            Add to Monday session <Plus size={14} />
          </button>
        </aside>
      </div>
      <div className="planner-bottom-note">
        <ShieldCheck size={15} />
        <span>
          Plan is a beginner-friendly sample. Adjust volume to your fitness,
          equipment, and coach's advice.
        </span>
      </div>
    </div>
  );
}

function Progress() {
  const [first, setFirst] = useState(sessions[0].date);
  const [second, setSecond] = useState(sessions[3].date);
  const firstSession = sessions.find((session) => session.date === first);
  const secondSession = sessions.find((session) => session.date === second);
  return (
    <div className="page-stack">
      <PageHeading
        eyebrow="YOUR PRACTICE, OVER TIME"
        title="Progress tracking"
        subtitle="Reflect on your training rhythm and compare session notes. Demo indicators are illustrative, not performance measurements."
      />
      <div className="stats-grid progress-stats">
        <StatCard
          label="Sessions logged"
          value="12"
          unit=" total"
          delta="+3"
          icon={Target}
          note="this month"
        />
        <StatCard
          label="Practice minutes"
          value="504"
          unit=" min"
          delta="+16%"
          icon={Clock3}
          tone="cyan"
          note="this month"
        />
        <StatCard
          label="Weekly consistency"
          value="4.2"
          unit=" days"
          delta="+0.8"
          icon={CalendarDays}
          tone="purple"
          note="weekly average"
        />
        <StatCard
          label="Exercises completed"
          value="28"
          unit=" drills"
          delta="+6"
          icon={Check}
          note="this month"
        />
      </div>
      <div className="dashboard-grid progress-charts">
        <section className="panel chart-panel">
          <div className="panel-heading">
            <div>
              <div className="section-kicker">SESSION HISTORY</div>
              <h2>Technique indicator trend</h2>
            </div>
            <span className="sample-chip">Demo data</span>
          </div>
          <div className="chart-legend">
            <span>
              <i className="legend-dot green-dot" /> Technique indicator
            </span>
            <small>Example values only — not measured</small>
          </div>
          <div className="chart-wrap tall">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={sessions}
                margin={{ top: 18, right: 15, left: -18, bottom: 0 }}
              >
                <CartesianGrid
                  stroke="#202a30"
                  strokeDasharray="3 5"
                  vertical={false}
                />
                <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "#829099", fontSize: 11 }}
                  dy={12}
                />
                <YAxis
                  domain={[50, 100]}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "#65747d", fontSize: 10 }}
                />
                <Tooltip
                  contentStyle={{
                    background: "#111a20",
                    border: "1px solid #29363e",
                    borderRadius: 10,
                    color: "#eaf1f3",
                    fontSize: 12,
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="#b6ff62"
                  strokeWidth={2.5}
                  dot={{
                    r: 4,
                    fill: "#b6ff62",
                    stroke: "#111a20",
                    strokeWidth: 2,
                  }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section className="panel consistency-panel">
          <div className="panel-heading">
            <div>
              <div className="section-kicker">TRAINING RHYTHM</div>
              <h2>Days practiced</h2>
            </div>
            <span className="select-button">
              This week <ChevronDown size={13} />
            </span>
          </div>
          <div className="consistency-bars">
            {weeklyData.map((item) => (
              <div key={item.day}>
                <span>{item.minutes ? `${item.minutes}m` : ""}</span>
                <i
                  className={item.minutes ? "bar-on" : ""}
                  style={{
                    height: `${Math.max((item.minutes / 60) * 100, 8)}%`,
                  }}
                />
                <small>{item.day}</small>
              </div>
            ))}
          </div>
          <div className="consistency-summary">
            <span>
              <i className="legend-dot green-dot" /> 4 sessions
            </span>
            <span>199 minutes total</span>
          </div>
        </section>
      </div>
      <section className="panel history-panel">
        <div className="panel-heading">
          <div>
            <div className="section-kicker">ALL PRACTICE SESSIONS</div>
            <h2>Session history</h2>
          </div>
          <span className="sample-chip">12 total · showing 4</span>
        </div>
        <div className="history-table">
          <div className="table-head">
            <span>SESSION</span>
            <span>FOCUS</span>
            <span>DURATION</span>
            <span>INDICATOR</span>
          </div>
          {sessions.map((session) => (
            <div className="history-row" key={session.date}>
              <span>
                <i className={`session-dot ${session.color}`} />
                <strong>{session.type}</strong>
                <small>{session.date}, 2026</small>
              </span>
              <span>{session.focus}</span>
              <span>{session.duration}</span>
              <span className="score-pill">
                {session.score}
                <small>/100</small>
              </span>
            </div>
          ))}
        </div>
      </section>
      <section className="panel compare-panel">
        <div className="panel-heading">
          <div>
            <div className="section-kicker">REFLECT ON YOUR JOURNEY</div>
            <h2>Compare two sessions</h2>
          </div>
          <span className="compare-label">
            <Activity size={14} /> DEMO COMPARISON
          </span>
        </div>
        <div className="compare-selectors">
          <label>
            Session one
            <select
              value={first}
              onChange={(event) => setFirst(event.target.value)}
            >
              {sessions.map((session) => (
                <option key={session.date} value={session.date}>
                  {session.date} · {session.type}
                </option>
              ))}
            </select>
          </label>
          <span className="compare-vs">VS</span>
          <label>
            Session two
            <select
              value={second}
              onChange={(event) => setSecond(event.target.value)}
            >
              {sessions.map((session) => (
                <option key={session.date} value={session.date}>
                  {session.date} · {session.type}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="compare-results">
          {[firstSession, secondSession].map((session, index) => (
            <div className="compare-result" key={`${index}-${session.date}`}>
              <span className={`compare-result-icon ${index ? "cyan" : ""}`}>
                {index ? <ArrowUpRight size={17} /> : <Activity size={17} />}
              </span>
              <span>
                <strong>{session.focus}</strong>
                <small>
                  {session.type} · {session.duration}
                </small>
              </span>
              <b>
                {session.score}
                <small>/100</small>
              </b>
            </div>
          ))}
        </div>
        <div className="compare-insight">
          <Sparkles size={15} />{" "}
          <span>
            Difference:{" "}
            <strong>
              {Math.abs(secondSession.score - firstSession.score)} points
            </strong>{" "}
            in illustrative indicators. Compare the practice notes as well as
            the numbers.
          </span>
        </div>
      </section>
      <div className="achievement-row">
        <div className="achievement-card">
          <span className="achievement-icon green">
            <Zap size={17} />
          </span>
          <span>
            <small>DEMO MILESTONE</small>
            <strong>Showing up</strong>
            <small>3 sessions this month</small>
          </span>
          <Check size={15} />
        </div>
        <div className="achievement-card">
          <span className="achievement-icon cyan">
            <Activity size={17} />
          </span>
          <span>
            <small>DEMO MILESTONE</small>
            <strong>Finding your rhythm</strong>
            <small>4-week practice streak</small>
          </span>
          <Check size={15} />
        </div>
      </div>
    </div>
  );
}

function NotFound() {
  return (
    <div className="empty-page">
      <span className="empty-icon">
        <CircleHelp size={24} />
      </span>
      <h2>That page isn't on the scorecard.</h2>
      <a href="/dashboard">Back to overview</a>
    </div>
  );
}

export default function App() {
  const [analysis, setAnalysis] = useState(null);
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route element={<AppLayout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route
          path="/analysis"
          element={<VideoAnalysis onResult={setAnalysis} />}
        />
        <Route path="/report" element={<Report analysis={analysis} />} />
        <Route path="/planner" element={<Planner />} />
        <Route path="/progress" element={<Progress />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

function SettingsPage() {
  const [message, setMessage] = useState("");
  return (
    <div className="page-stack">
      <PageHeading
        eyebrow="YOUR PLAYIQ PROFILE"
        title="Settings"
        subtitle="Manage your demo profile and coaching preferences."
      />
      <section className="panel settings-panel">
        <div className="section-kicker">PLAYER PROFILE</div>
        <div className="settings-profile">
          <span className="profile-avatar">AK</span>
          <div>
            <strong>Arjun Kumar</strong>
            <small>Beginner · Right-hand batter</small>
          </div>
        </div>
        <label className="settings-field">
          Coaching focus
          <select defaultValue="Front-foot commitment">
            <option>Front-foot commitment</option>
            <option>Head stability</option>
            <option>Body balance</option>
            <option>Shot selection</option>
          </select>
        </label>
        <label className="settings-field">
          Experience level
          <select defaultValue="Beginner">
            <option>Beginner</option>
            <option>Improving</option>
            <option>Club player</option>
          </select>
        </label>
        <button
          className="button button-primary"
          onClick={() => {
            setMessage("Demo preferences saved for this session.");
            window.setTimeout(() => setMessage(""), 3500);
          }}
        >
          <Check size={14} /> Save preferences
        </button>
        {message && (
          <div className="success-message">
            <Check size={14} />
            {message}
          </div>
        )}
      </section>
    </div>
  );
}
