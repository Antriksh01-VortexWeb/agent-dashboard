import React, { useMemo, useState } from "react";
import { ResponsiveContainer, LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip, Legend, BarChart, Bar, PieChart, Pie, Cell } from "recharts";
import { LayoutGrid, ListTodo, Target, TrendingUp, Handshake, Award, Trophy, Search, Building2, ChevronLeft, ChevronRight, X, Users, Clock, Building, UserCheck, Briefcase, MapPin, FileText, CheckCircle } from "lucide-react";

/**
 * Agent Dashboard – Mobile App View (Full-Featured)
 * Tech: React + Tailwind + Recharts + Lucide icons
 * Faithfully reproduces the user-provided mobile UI screenshot with all features from the desktop version.
 * Constrained to a mobile viewport for an app-like experience.
 */

// ----- UI Color Palette (from user image) -----
const TOKENS = {
  brand: "#3498DB",      // Main Accent Blue
  brand_muted: "#ECF5FB", // Light blue for backgrounds/active states
  bg: "#2C3E50",         // Dark Slate Blue Background
  surface: "#FFFFFF",    // Card background
  content_bg: "#F4F7F9", // Light grey background for content area
  text_primary: "#2C3E50",
  text_secondary: "#7F8C8D",
  border: "#EAECEE",
  danger: "#E74C3C",     // Red for alerts and chart line
  gold: "#FFD700",       // For ranking highlights
  success: "#27AE60",    // Green for check-in and success states
  disabled: "#BDC3C7",
};

// ----- Demo Data -----
const ME = {
  id: "AG-1027", name: "Aisha Khan", photo: "https://randomuser.me/api/portraits/women/44.jpg", team: "Dubai Marina", leads: 142, deals: 28, closures: 22, meetingsBitrix: 58, commissionAED: 69000,
};

const AGENTS_YTD = [
    { id: "AG-1001", name: "Ahmed Al-Jaber", deals: 35 }, { id: "AG-1015", name: "Fatima Al-Fahim", deals: 32 }, { id: "AG-1022", name: "Yusuf Ibrahim", deals: 30 }, { ...ME, deals: 28 }, { id: "AG-1031", name: "Layla Qureshi", deals: 26 }, { id: "AG-1008", name: "Khalid Al-Mansoori", deals: 24 },
];

const MEETING_TYPES = [ "Property viewing", "Client meeting", "Developer office visit with client", "Developer office presentation", "Transfer", "Sales Progression admin", "Company meeting" ];
const MEETING_TYPE_ICONS = {
    "Property viewing": <Building2 size={12} />, "Client meeting": <Users size={12} />, "Developer office visit with client": <Briefcase size={12} />, "Developer office presentation": <Briefcase size={12} />, "Transfer": <Handshake size={12} />, "Sales Progression admin": <FileText size={12} />, "Company meeting": <Users size={12} />, "Default": <Handshake size={12} />
};

// ----- Helpers -----
function buildMonthlySeries(){
  const months = ["Apr","May","Jun","Jul","Aug"];
  const leads = [24, 25, 24, 26, 25]; const deals = [8, 9, 8, 9, 8];
  return months.map((m,i)=>({ month:m, leads:leads[i], deals:deals[i] }));
}
function buildLeadSources(agent){
  const total = Math.max(1, agent.leads); const bayut = Math.round(total*0.35); const dubizzle = Math.round(total*0.28); const meta = Math.round(total*0.18); const referral = Math.round(total*0.12); const website = Math.max(0, total - (bayut+dubizzle+meta+referral));
  return [ { name:"Bayut", value: bayut }, { name:"Dubizzle", value: dubizzle }, { name:"Meta Ads", value: meta }, { name:"Referral", value: referral }, { name:"Website", value: website } ];
}
const getRankingData = (period) => {
    const baseData = JSON.parse(JSON.stringify(AGENTS_YTD)); const multiplier = { daily: 0.1, weekly: 0.3, monthly: 0.7, yearly: 1 };
    return baseData.map(agent => ({ ...agent, deals: Math.floor(agent.deals * multiplier[period] + Math.random() * 5) })).sort((a, b) => b.deals - a.deals);
};

// ----- UI Primitives -----
const Card = ({ children, className = "" }) => (<div className={`rounded-xl bg-white shadow-sm ${className}`} style={{ backgroundColor: TOKENS.surface }}>{children}</div>);
const CardBody = ({ children, className = "" }) => (<div className={`p-5 ${className}`}>{children}</div>);
const Badge = ({ children, color = TOKENS.brand, className="" }) => (<span className={`px-2 py-1 text-xs font-medium rounded-full ${className}`} style={{ backgroundColor: color + '20', color: color }}>{children}</span>);
const Input = (props) => (<input {...props} className={`w-full rounded-xl border bg-white px-3 py-2 text-sm focus:outline-none focus:ring-1 ${props.className || ''}`} style={{ borderColor: TOKENS.border, ringColor: TOKENS.brand }} />);
const Button = ({ children, variant="primary", className = "", ...props }) => {
  const base = "px-4 py-2 rounded-lg text-sm font-semibold transition focus:outline-none focus:ring-2"; let style = {}; let classes = `${base} ${className}`;
  if (variant === 'primary') { style = { backgroundColor: TOKENS.brand, color: TOKENS.surface, ringColorOffset: TOKENS.brand };
  } else { style = { backgroundColor: TOKENS.surface, color: TOKENS.text_primary, borderColor: TOKENS.border, ringColorOffset: TOKENS.brand }; classes += ' border'; }
  return <button className={classes} style={style} {...props}>{children}</button>;
};

// ----- Tabs -----
const TABS = [
  { key: "home", label: "Home", icon: <LayoutGrid size={18}/> }, { key: "leads", label: "Leads", icon: <Target size={18}/> }, { key: "pipeline", label: "Pipeline", icon: <TrendingUp size={18}/> }, { key: "tasks", label: "Tasks", icon: <ListTodo size={18}/> }, { key: "meetings", label: "Meetings", icon: <Handshake size={18}/> }, { key: "targets", label: "Targets", icon: <Award size={18}/> }, { key: "ranking", label: "Ranking", icon: <Trophy size={18}/> },
];

// ----- Page Components -----
function HomePage({ me }){
  const monthlyData = useMemo(()=>buildMonthlySeries(), []);
  const StatCard = ({ label, value }) => ( <Card className="text-center"><div className="py-4 px-2"><div className="text-2xl font-bold" style={{color: TOKENS.text_primary}}>{value}</div><div className="text-sm mt-1" style={{color: TOKENS.text_secondary}}>{label}</div></div></Card> );
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4"> <StatCard label="Leads" value={me.leads} /> <StatCard label="Deals" value={me.deals} /> <StatCard label="Meetings" value={me.meetingsBitrix} /> <StatCard label="Commission" value={`${Math.round(me.commissionAED/1000)}k`} /> </div>
      <Card> <CardBody> <h3 className="font-semibold text-lg mb-4" style={{color: TOKENS.text_primary}}>Today's Agenda</h3> <div className="space-y-5"> <div className="flex items-center gap-4"> <div className="p-3 rounded-lg" style={{backgroundColor: TOKENS.brand_muted}}><ListTodo size={22} style={{color: TOKENS.brand}} /></div> <div> <div className="font-medium" style={{color: TOKENS.text_primary}}>Send MoU to Mr. Khan</div> <div className="text-sm" style={{color: TOKENS.text_secondary}}>Task • Due Today</div> </div> </div> <div className="flex items-center gap-4"> <div className="p-3 rounded-lg" style={{backgroundColor: TOKENS.brand_muted}}><Building2 size={22} style={{color: TOKENS.brand}} /></div> <div> <div className="font-medium" style={{color: TOKENS.text_primary}}>Viewing with Mr. & Mrs. Sharma</div> <div className="text-sm" style={{color: TOKENS.text_secondary}}>Today 16:00 at Marina Gate Tower 1</div> </div> </div> </div> </CardBody> </Card>
      <Card> <CardBody> <h3 className="font-semibold text-lg mb-3" style={{color: TOKENS.text_primary}}>Monthly Trends</h3> <div style={{ width:'100%', height:200 }}> <ResponsiveContainer> <LineChart data={monthlyData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}> <CartesianGrid strokeDasharray="3 3" stroke={TOKENS.border} /> <XAxis dataKey="month" stroke={TOKENS.text_secondary} tick={{fontSize: 12}} /> <YAxis stroke={TOKENS.text_secondary} tick={{fontSize: 12}} domain={[0, 32]}/> <Tooltip /> <Legend iconType="circle" iconSize={8} /> <Line type="monotone" dataKey="leads" name="Leads" stroke={TOKENS.bg} strokeWidth={2.5} dot={{ r: 4, fill: TOKENS.bg }} activeDot={{ r: 6 }} /> <Line type="monotone" dataKey="deals" name="Deals" stroke={TOKENS.danger} strokeWidth={2.5} dot={{ r: 4, fill: TOKENS.danger }} activeDot={{ r: 6 }} /> </LineChart> </ResponsiveContainer> </div> </CardBody> </Card>
    </div>
  );
}

function MyLeads() {
  const [q, setQ] = useState("");
  const leads = useMemo(() => [ { id: "L-901", source: "Bayut", status: "New", age: "3h", area: "Marina", budget: "AED 1.2M" }, { id: "L-877", source: "Meta", status: "Contacted", age: "9h", area: "Downtown", budget: "AED 2.4M" }, { id: "L-866", source: "Website", status: "New", age: "1d", area: "JVC", budget: "AED 900k" } ].filter(l => Object.values(l).join(" ").toLowerCase().includes(q.toLowerCase())), [q]);
  return (
    <div className="space-y-4">
      <div className="relative"> <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: TOKENS.text_secondary }} /> <Input placeholder="Search leads..." value={q} onChange={e => setQ(e.target.value)} className="pl-10 p-3" /> </div>
      <div className="space-y-3"> {leads.length > 0 ? leads.map(l => ( <Card key={l.id}> <CardBody className="p-4"> <div className="flex justify-between items-start"> <div> <div className="font-semibold" style={{ color: TOKENS.text_primary }}>{l.id} - {l.area}</div> <div className="text-sm" style={{ color: TOKENS.text_secondary }}>Budget: {l.budget}</div> </div> <Badge color={l.status === 'New' ? TOKENS.brand : TOKENS.text_secondary}>{l.status}</Badge> </div> <div className="mt-3 pt-3 border-t text-sm flex justify-between items-center" style={{ borderColor: TOKENS.border }}> <span style={{ color: TOKENS.text_secondary }}>{l.source}</span> <span style={{ color: TOKENS.text_secondary }}>{l.age} ago</span> </div> </CardBody> </Card> )) : ( <Card><CardBody className="text-center py-12"><p style={{color: TOKENS.text_secondary}}>No leads found.</p></CardBody></Card> )} </div>
    </div>
  );
}

function Pipeline({ me }) {
  const funnel = useMemo(() => [ { stage: "Leads", value: me.leads }, { stage: "Qualified", value: Math.round(me.leads * 0.7) }, { stage: "Viewings", value: Math.round(me.leads * 0.42) }, { stage: "Offers", value: Math.round(me.leads * 0.16) }, { stage: "Closures", value: me.closures } ], [me]);
  const sources = useMemo(() => buildLeadSources(me), [me]);
  return (
    <div className="space-y-6"> <Card> <CardBody> <h3 className="font-semibold text-lg mb-3" style={{ color: TOKENS.text_primary }}>Sales Funnel</h3> <div style={{ width: '100%', height: 220 }}> <ResponsiveContainer> <BarChart data={funnel} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 5 }}> <CartesianGrid strokeDasharray="3 3" stroke={TOKENS.border} /> <XAxis type="number" stroke={TOKENS.text_secondary} tick={{ fontSize: 12 }} /> <YAxis type="category" dataKey="stage" stroke={TOKENS.text_secondary} tick={{ fontSize: 12 }} width={70} /> <Tooltip /> <Bar dataKey="value" fill={TOKENS.brand} radius={[0, 6, 6, 0]} /> </BarChart> </ResponsiveContainer> </div> </CardBody> </Card> <Card> <CardBody> <h3 className="font-semibold text-lg mb-3" style={{ color: TOKENS.text_primary }}>Lead Sources</h3> <div style={{ width: '100%', height: 240 }}> <ResponsiveContainer> <PieChart> <Pie data={sources} dataKey="value" nameKey="name" outerRadius={80} innerRadius={40}> {[TOKENS.brand, TOKENS.danger, '#F1C40F', '#9B59B6', '#34495E'].map((color, index) => ( <Cell key={`cell-${index}`} fill={color} /> ))} </Pie> <Legend iconType="circle" iconSize={8} /> <Tooltip /> </PieChart> </ResponsiveContainer> </div> </CardBody> </Card> </div>
  );
}

function Tasks() {
  const items = useMemo(() => [ { id: "T-410", title: "Send MoU to Mr. Khan", due: "Today 5:30 PM", type: "Document", status: "Pending" }, { id: "T-406", title: "Schedule viewing – Marina Gate", due: "Tomorrow", type: "Viewing", status: "Pending" }, { id: "T-402", title: "Follow up – Meta lead L-877", due: "Yesterday", type: "Call", status: "Overdue" }, { id: "T-399", title: "Collect deposit from Ms. Sara", due: "3 days ago", type: "Admin", status: "Completed" } ], []);
  return (
    <Card> <CardBody> <div className="space-y-3"> {items.length > 0 ? items.map(t => ( <div key={t.id} className="p-4 rounded-xl border flex items-center justify-between" style={{ borderColor: TOKENS.border }}> <div> <div className={`font-medium ${t.status === 'Completed' ? 'line-through' : ''}`} style={{ color: t.status === 'Completed' ? TOKENS.text_secondary : TOKENS.text_primary }}>{t.title}</div> <div className="text-xs" style={{ color: TOKENS.text_secondary }}>{t.id} • {t.type}</div> </div> <Badge color={t.status === "Overdue" ? TOKENS.danger : t.status === "Completed" ? TOKENS.text_secondary : TOKENS.brand} className="text-right">{t.status}</Badge> </div> )) : (<div className="text-center py-12"><p style={{color: TOKENS.text_secondary}}>You have no tasks.</p></div>)} </div> </CardBody> </Card>
  );
}

const CreateMeetingModal = ({ onClose, onSave, date }) => {
    const [eventName, setEventName] = useState(""); const [location, setLocation] = useState(""); const [lead, setLead] = useState(""); const [property, setProperty] = useState(""); const [time, setTime] = useState("10:00"); const [meetingType, setMeetingType] = useState(MEETING_TYPES[0]); const [notes, setNotes] = useState("");
    const handleSave = () => { if (!eventName) return; onSave({ id: `M-${Date.now()}`, eventName, lead, property, date: date.toISOString().split('T')[0], time, location, meetingType, notes }); onClose(); };
    return (
      <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
        <Card className="w-full max-w-sm max-h-[90vh] flex flex-col">
            <div className="p-4 flex justify-between items-center border-b shrink-0" style={{ borderColor: TOKENS.border }}> <h3 className="font-semibold text-lg" style={{ color: TOKENS.text_primary }}>Create Meeting</h3> <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-100"><X size={20} /></button> </div>
            <div className="flex-grow overflow-y-auto p-5 space-y-4">
                <div><label className="text-xs" style={{ color: TOKENS.text_secondary }}>Event Name</label><Input value={eventName} onChange={e => setEventName(e.target.value)} placeholder="e.g., Property Viewing" /></div>
                <div className="grid grid-cols-2 gap-4"> <div><label className="text-xs" style={{ color: TOKENS.text_secondary }}>Date</label><Input value={date.toLocaleDateString()} readOnly /></div> <div><label className="text-xs" style={{ color: TOKENS.text_secondary }}>Time</label><Input type="time" value={time} onChange={e => setTime(e.target.value)} /></div> </div>
                <div><label className="text-xs" style={{ color: TOKENS.text_secondary }}>Type of Meeting</label><select value={meetingType} onChange={e => setMeetingType(e.target.value)} className="w-full rounded-xl border bg-white px-3 py-2 text-sm focus:outline-none focus:ring-1" style={{ borderColor: TOKENS.border, ringColor: TOKENS.brand }}>{MEETING_TYPES.map(t=><option key={t} value={t}>{t}</option>)}</select></div>
                <div><label className="text-xs" style={{ color: TOKENS.text_secondary }}>Location</label><Input value={location} onChange={e => setLocation(e.target.value)} placeholder="e.g., Office" /></div>
                <div><label className="text-xs" style={{ color: TOKENS.text_secondary }}>Lead</label><Input value={lead} onChange={e => setLead(e.target.value)} placeholder="e.g., Mr. Ahmed" /></div>
                <div><label className="text-xs" style={{ color: TOKENS.text_secondary }}>Property</label><Input value={property} onChange={e => setProperty(e.target.value)} placeholder="e.g., Marina Gate" /></div>
                <div><label className="text-xs" style={{ color: TOKENS.text_secondary }}>Notes</label><textarea value={notes} onChange={e => setNotes(e.target.value)} rows="3" placeholder="Additional details..." className="w-full rounded-xl border px-3 py-2 text-sm focus:outline-none focus:ring-1" style={{ borderColor: TOKENS.border, ringColor: TOKENS.brand }} /></div>
            </div>
            <div className="p-4 flex justify-end gap-2 border-t shrink-0 bg-gray-50 rounded-b-xl"> <Button variant="outline" onClick={onClose}>Cancel</Button> <Button onClick={handleSave}>Create</Button> </div>
        </Card>
      </div>
    );
};

function Meetings() {
    const [currentDate, setCurrentDate] = useState(new Date()); const [isModalOpen, setIsModalOpen] = useState(false); const [selectedDate, setSelectedDate] = useState(null);
    const [meetings, setMeetings] = useState([ { id: "M-102", eventName: "Viewing with Al-Jaber", lead: "Mr. Al-Jaber", date: new Date().toISOString().split('T')[0], time: "14:00", location: "Burj Khalifa", status: 'Scheduled', meetingType: "Property viewing", notes: "Client is very interested in the penthouse apartment." }, { id: "M-101", eventName: "Intro Meeting", lead: "Mr. Sharma", date: new Date(new Date().setDate(new Date().getDate() + 1)).toISOString().split('T')[0], time: "16:00", location: "Zoom", status: 'Scheduled', meetingType: "Client meeting", notes: "" }, { id: "M-100", eventName: "Follow up with Chen", lead: "Mr. Chen", date: new Date(new Date().setDate(new Date().getDate() - 1)).toISOString().split('T')[0], time: "11:30", location: "Office", status: 'Completed', meetingType: "Client meeting", notes: "Sent follow-up email." } ]);
    const firstDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1); const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();

    const handleCheckIn = (meetingId) => { setMeetings(currentMeetings => currentMeetings.map(m => m.id === meetingId ? { ...m, status: 'Checked-in' } : m)); };
    const handleSaveMeeting = (newMeeting) => { setMeetings([...meetings, { ...newMeeting, status: 'Scheduled' }]); };
    const handleCreateClick = () => { setSelectedDate(new Date()); setIsModalOpen(true); };

    return (
      <div className="space-y-6"> {isModalOpen && <CreateMeetingModal onClose={() => setIsModalOpen(false)} onSave={handleSaveMeeting} date={selectedDate} />}
        <Card> <CardBody> <div className="flex justify-between items-center mb-4"> <button onClick={() => setCurrentDate(d => new Date(d.getFullYear(), d.getMonth() - 1, 1))} className="p-2 rounded-full hover:bg-gray-100"><ChevronLeft size={20} /></button> <h3 className="font-semibold text-lg" style={{ color: TOKENS.text_primary }}>{currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}</h3> <button onClick={() => setCurrentDate(d => new Date(d.getFullYear(), d.getMonth() + 1, 1))} className="p-2 rounded-full hover:bg-gray-100"><ChevronRight size={20} /></button> </div> <div className="grid grid-cols-7 gap-1 text-center text-xs" style={{ color: TOKENS.text_secondary }}> {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => <div key={d}>{d}</div>)} </div> <div className="grid grid-cols-7 gap-1 mt-2"> {Array.from({ length: firstDay.getDay() }).map((_, i) => <div key={`e-${i}`} />)} {Array.from({ length: daysInMonth }).map((_, day) => { const d = new Date(currentDate.getFullYear(), currentDate.getMonth(), day + 1); const isToday = d.toDateString() === new Date().toDateString(); const hasMeeting = meetings.some(m => m.date === d.toISOString().split('T')[0]); return ( <button key={day} onClick={() => { setSelectedDate(d); setIsModalOpen(true); }} className={`h-9 w-9 flex items-center justify-center text-sm rounded-full relative ${isToday ? 'font-bold' : ''}`} style={{ backgroundColor: isToday ? TOKENS.brand_muted : 'transparent', color: isToday ? TOKENS.brand : TOKENS.text_primary }}> {day + 1} {hasMeeting && <div className="absolute bottom-1.5 h-1 w-1 rounded-full" style={{ backgroundColor: TOKENS.danger }}></div>} </button> ); })} </div> </CardBody> </Card>
        <Card> <CardBody>
            <div className="flex justify-between items-center mb-4"> <h3 className="font-semibold text-lg" style={{ color: TOKENS.text_primary }}>Logged Meetings</h3> <button onClick={handleCreateClick} className="px-3 py-1.5 text-sm font-semibold rounded-lg" style={{ backgroundColor: TOKENS.brand, color: TOKENS.surface}}>Create</button> </div>
            <div className="space-y-3"> {meetings.length === 0 ? (<p className="text-center text-sm py-8" style={{ color: TOKENS.text_secondary }}>No meetings logged yet.</p>) : meetings.sort((a,b) => new Date(b.date) - new Date(a.date)).map(m => {
                const isToday = m.date === new Date().toISOString().split('T')[0]; const canCheckIn = isToday && m.status === 'Scheduled';
                return (
                  <div key={m.id} className="p-4 rounded-xl border bg-white" style={{ borderColor: TOKENS.border }}>
                    <div className="flex justify-between items-start"> <div className="font-semibold" style={{ color: TOKENS.text_primary }}>{m.eventName}</div> <Badge color={m.status === 'Completed' ? TOKENS.text_secondary : m.status === 'Checked-in' ? TOKENS.success : TOKENS.brand}>{m.status}</Badge> </div>
                    <div className="text-xs space-y-1.5 mt-2" style={{ color: TOKENS.text_secondary }}>
                      <div className="flex items-center gap-2">{MEETING_TYPE_ICONS[m.meetingType] || MEETING_TYPE_ICONS.Default} {m.meetingType}</div>
                      <div className="flex items-center gap-2"><UserCheck size={12} /> {m.lead || 'N/A'}</div>
                      <div className="flex items-center gap-2"><Clock size={12} /> {new Date(m.date).toLocaleDateString()} at {m.time}</div>
                      <div className="flex items-center gap-2"><MapPin size={12} /> {m.location || 'N/A'}</div>
                      {m.notes && <div className="flex items-start gap-2 pt-1"><FileText size={12} className="mt-0.5 shrink-0"/> <p className="flex-1">{m.notes}</p></div>}
                    </div>
                    {(canCheckIn || m.status === 'Checked-in') && (
                      <div className="mt-3 pt-3 border-t" style={{ borderColor: TOKENS.border }}>
                        {canCheckIn ? ( <button onClick={() => handleCheckIn(m.id)} className="w-full text-center py-2 text-sm font-semibold rounded-lg flex items-center justify-center gap-2" style={{ backgroundColor: TOKENS.success, color: 'white' }}> <MapPin size={14}/> Check-in </button>
                        ) : ( <div className="w-full text-center py-2 text-sm font-semibold rounded-lg flex items-center justify-center gap-2" style={{ backgroundColor: TOKENS.disabled, color: 'white', cursor: 'not-allowed' }}> <CheckCircle size={14}/> Checked-in </div> )}
                      </div>
                    )}
                  </div>
                );})}
            </div>
        </CardBody> </Card>
      </div>
    );
}

function Targets({ me }) {
    const targets = useMemo(() => [ { label: "Leads (Quarterly)", value: me.leads, target: 180, color: TOKENS.brand }, { label: "Deals (Quarterly)", value: me.deals, target: 32, color: "#E67E22" }, { label: "Meetings (Quarterly)", value: me.meetingsBitrix, target: 75, color: "#9B59B6" } ], [me]);
    return (
      <Card> <CardBody> <h3 className="font-semibold text-lg mb-4" style={{ color: TOKENS.text_primary }}>Quarterly Targets</h3> <div className="space-y-5"> {targets.map(t => ( <div key={t.label}> <div className="flex justify-between items-center text-sm mb-1"> <span style={{ color: TOKENS.text_secondary }}>{t.label}</span> <span className="font-medium" style={{ color: TOKENS.text_primary }}>{t.value} / {t.target}</span> </div> <div className="w-full bg-gray-200 rounded-full h-2"> <div className="h-2 rounded-full" style={{width: `${Math.min(100, (t.value/t.target)*100)}%`, backgroundColor: t.color}}></div> </div> </div> ))} </div> </CardBody> </Card>
    );
}

function Ranking({ me }) {
    const [period, setPeriod] = useState('yearly');
    const rankingData = useMemo(() => getRankingData(period), [period]);
    return (
      <Card> <CardBody> <div className="flex justify-between items-center mb-4"> <h3 className="font-semibold text-lg" style={{ color: TOKENS.text_primary }}>Leaderboard</h3> <select value={period} onChange={e=>setPeriod(e.target.value)} className="text-sm rounded-lg border bg-white px-2 py-1 focus:outline-none" style={{borderColor: TOKENS.border}}>{['daily','weekly','monthly','yearly'].map(p=><option key={p} value={p}>{p.charAt(0).toUpperCase()+p.slice(1)}</option>)}</select> </div>
      <div className="space-y-3">
        {rankingData.map((agent, i) => (
          <div key={agent.id} className={`p-3 rounded-xl flex items-center gap-3 ${agent.id === me.id ? 'border-2' : 'border'}`} style={{borderColor: agent.id === me.id ? TOKENS.brand : TOKENS.border}}>
            <div className="font-bold text-lg w-6 text-center" style={{color: i<3 ? TOKENS.brand : TOKENS.text_secondary}}>{i+1}</div>
            <div>
              <div className="font-medium" style={{color: TOKENS.text_primary}}>{agent.name} {agent.id === me.id ? '(You)' : ''}</div>
              <div className="text-sm" style={{color: TOKENS.text_secondary}}>{agent.deals} deals</div>
            </div>
            {i === 0 && <Trophy size={20} className="ml-auto" style={{color: TOKENS.gold}}/>}
          </div>
        ))}
      </div>
      </CardBody> </Card>
    );
}

// ----- Main App Component -----
export default function AgentDashboard() {
  const [activeTab, setActiveTab] = useState('home');
  const CurrentPage = () => {
    switch (activeTab) {
      case 'home': return <HomePage me={ME} />;
      case 'leads': return <MyLeads />;
      case 'pipeline': return <Pipeline me={ME} />;
      case 'tasks': return <Tasks />;
      case 'meetings': return <Meetings />;
      case 'targets': return <Targets me={ME} />;
      case 'ranking': return <Ranking me={ME} />;
      default: return <div className="text-center py-20"><p style={{color: TOKENS.text_secondary}}>Coming Soon</p></div>;
    }
  };
  return (
    <div className="flex justify-center min-h-screen" style={{ backgroundColor: '#E0E0E0' }}>
      <div className="w-full max-w-sm h-screen flex flex-col font-sans" style={{ backgroundColor: TOKENS.bg }}>
        <header className="sticky top-0 z-30" style={{ backgroundColor: TOKENS.bg, color: TOKENS.surface }}> <div className="px-5 py-5 flex items-center gap-4"> <img src={ME.photo} alt={ME.name} className="w-12 h-12 rounded-full object-cover border-2 border-white" /> <div> <div className="text-lg font-semibold" style={{ color: TOKENS.surface }}>{ME.name}</div> <div className="text-sm" style={{ color: TOKENS.surface, opacity: 0.8 }}>Agent Dashboard</div> </div> </div> </header>
        <div className="flex-grow overflow-y-auto rounded-t-3xl" style={{ backgroundColor: TOKENS.content_bg }}>
            <nav className="sticky top-0 z-20 pt-4 bg-inherit"> <div className="px-5"> <div className="flex gap-2 overflow-x-auto pb-3 -mx-5 px-5 no-scrollbar"> {TABS.map(t => ( <button key={t.key} onClick={() => setActiveTab(t.key)} className={`px-4 py-2.5 rounded-lg text-sm flex items-center gap-2 whitespace-nowrap transition-colors duration-200 ${activeTab === t.key ? 'font-semibold' : ''}`} style={{ backgroundColor: activeTab === t.key ? TOKENS.surface : 'transparent', color: activeTab === t.key ? TOKENS.text_primary : TOKENS.text_secondary, border: activeTab === t.key ? `1px solid ${TOKENS.border}` : '1px solid transparent' }}> <span className="shrink-0">{t.icon}</span>{t.label} </button> ))} </div> </div> </nav>
            <main className="px-5 py-6"> <CurrentPage /> </main>
        </div>
      </div>
      <style>{`.no-scrollbar::-webkit-scrollbar { display: none; } .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; } .bg-inherit { background-color: inherit; }`}</style>
    </div>
  );
}

