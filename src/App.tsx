import React, { useState, useEffect, createContext, useContext } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, 
  Calendar, 
  CheckCircle, 
  Clock, 
  LayoutDashboard, 
  LogOut, 
  Menu, 
  MessageSquare, 
  PieChart, 
  User, 
  X,
  ChevronRight,
  Star,
  Send,
  GraduationCap,
  ShieldCheck,
  Zap,
  LogIn,
  Loader2,
  RefreshCw,
  Database
} from 'lucide-react';
import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  onAuthStateChanged, 
  signOut,
  User as FirebaseUser
} from 'firebase/auth';
import { 
  doc, 
  getDoc, 
  setDoc, 
  onSnapshot, 
  collection, 
  query, 
  orderBy,
  getDocFromServer
} from 'firebase/firestore';
import { auth, db } from './firebase';

// --- Types ---

interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  studentId?: string;
  semester?: string;
  course?: string;
  cgpa?: number;
}

interface AttendanceRecord {
  subject: string;
  attended: number;
  total: number;
  color?: string;
}

interface MarkRecord {
  subject: string;
  internal: number;
  external: number;
  total: number;
  grade: string;
}

interface TimetableEntry {
  day: string;
  time: string;
  subject: string;
  room: string;
  type: string;
}

// --- Context ---

const AuthContext = createContext<{
  user: FirebaseUser | null;
  profile: UserProfile | null;
  loading: boolean;
  signIn: () => Promise<void>;
  logout: () => Promise<void>;
}>({
  user: null,
  profile: null,
  loading: true,
  signIn: async () => {},
  logout: async () => {},
});

const useAuth = () => useContext(AuthContext);

// --- Components ---

const Navbar = ({ activeSection, setActiveSection }: { activeSection: string, setActiveSection: (s: string) => void }) => {
  const [isOpen, setIsOpen] = useState(false);
  const { user, signIn, loading } = useAuth();

  const navItems = [
    { name: 'Home', id: 'home' },
    { name: 'Features', id: 'features' },
    { name: 'Portal', id: 'portal' },
    { name: 'Testimonials', id: 'testimonials' },
    { name: 'Contact', id: 'contact' },
  ];

  return (
    <nav className="fixed top-0 left-0 w-full z-50 bg-white/80 backdrop-blur-md border-b border-zinc-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveSection('home')}>
            <div className="bg-indigo-600 p-1.5 rounded-lg">
              <GraduationCap className="text-white w-6 h-6" />
            </div>
            <span className="text-xl font-bold text-zinc-900 tracking-tight">AcademiaPro</span>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                className={`text-sm font-medium transition-colors hover:text-indigo-600 ${
                  activeSection === item.id ? 'text-indigo-600' : 'text-zinc-600'
                }`}
              >
                {item.name}
              </button>
            ))}
            {loading ? (
              <div className="w-8 h-8 border-2 border-indigo-600/30 border-t-indigo-600 rounded-full animate-spin"></div>
            ) : user ? (
              <button 
                onClick={() => setActiveSection('portal')}
                className="flex items-center gap-2 bg-indigo-50 text-indigo-600 px-4 py-2 rounded-full text-sm font-medium hover:bg-indigo-100 transition-all"
              >
                <div className="w-6 h-6 rounded-full bg-indigo-600 flex items-center justify-center text-white text-[10px]">
                  {user.displayName?.charAt(0)}
                </div>
                Portal
              </button>
            ) : (
              <button 
                onClick={signIn}
                className="bg-indigo-600 text-white px-5 py-2 rounded-full text-sm font-medium hover:bg-indigo-700 transition-all shadow-md shadow-indigo-200 flex items-center gap-2"
              >
                <LogIn className="w-4 h-4" />
                Login
              </button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            <button onClick={() => setIsOpen(!isOpen)} className="text-zinc-600">
              {isOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-b border-zinc-100 overflow-hidden"
          >
            <div className="px-4 pt-2 pb-6 space-y-1">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveSection(item.id);
                    setIsOpen(false);
                  }}
                  className="block w-full text-left px-3 py-3 text-base font-medium text-zinc-600 hover:text-indigo-600 hover:bg-zinc-50 rounded-lg"
                >
                  {item.name}
                </button>
              ))}
              <button 
                onClick={() => {
                  setActiveSection('portal');
                  setIsOpen(false);
                }}
                className="w-full mt-4 bg-indigo-600 text-white px-5 py-3 rounded-lg text-base font-medium"
              >
                Login to Portal
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const Hero = ({ onGetStarted }: { onGetStarted: () => void }) => {
  return (
    <section id="home" className="pt-32 pb-20 px-4">
      <div className="max-w-7xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <span className="inline-block px-4 py-1.5 mb-6 text-xs font-semibold tracking-widest text-indigo-600 uppercase bg-indigo-50 rounded-full">
            The Future of Academic Management
          </span>
          <h1 className="text-5xl md:text-7xl font-bold text-zinc-900 mb-6 tracking-tight leading-tight">
            Your Academic Journey, <br />
            <span className="text-indigo-600">Simplified.</span>
          </h1>
          <p className="text-lg text-zinc-600 mb-10 max-w-2xl mx-auto leading-relaxed">
            Track your attendance, manage your timetable, and monitor your grades in one powerful, intuitive dashboard. Built for students who value their time.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button 
              onClick={onGetStarted}
              className="w-full sm:w-auto bg-indigo-600 text-white px-8 py-4 rounded-2xl font-semibold text-lg hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-200 flex items-center justify-center gap-2 group"
            >
              Go to Dashboard
              <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <button className="w-full sm:w-auto bg-white text-zinc-900 border border-zinc-200 px-8 py-4 rounded-2xl font-semibold text-lg hover:bg-zinc-50 transition-all">
              Watch Demo
            </button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="mt-16 relative"
        >
          <div className="absolute -inset-4 bg-indigo-500/5 blur-3xl rounded-full"></div>
          <div className="relative bg-white rounded-3xl border border-zinc-200 shadow-2xl overflow-hidden aspect-video md:aspect-[21/9]">
            <div className="bg-zinc-50 border-b border-zinc-200 px-4 py-3 flex items-center gap-2">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-400"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                <div className="w-3 h-3 rounded-full bg-green-400"></div>
              </div>
              <div className="flex-1 text-center">
                <div className="bg-white border border-zinc-200 rounded-md px-3 py-0.5 text-[10px] text-zinc-400 inline-block">
                  academiapro.portal/dashboard
                </div>
              </div>
            </div>
            <div className="p-6 grid grid-cols-12 gap-6 h-full">
              <div className="col-span-3 space-y-4">
                <div className="h-8 bg-zinc-100 rounded-lg w-full animate-pulse"></div>
                <div className="h-8 bg-zinc-100 rounded-lg w-3/4 animate-pulse"></div>
                <div className="h-8 bg-zinc-100 rounded-lg w-full animate-pulse"></div>
              </div>
              <div className="col-span-9 grid grid-cols-3 gap-4">
                <div className="h-32 bg-indigo-50 rounded-2xl border border-indigo-100 animate-pulse"></div>
                <div className="h-32 bg-emerald-50 rounded-2xl border border-emerald-100 animate-pulse"></div>
                <div className="h-32 bg-amber-50 rounded-2xl border border-amber-100 animate-pulse"></div>
                <div className="col-span-3 h-48 bg-zinc-50 rounded-2xl border border-zinc-100 animate-pulse"></div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

const Features = () => {
  const features = [
    {
      title: 'Smart Attendance',
      description: 'Real-time tracking of your presence with predictive alerts for low attendance.',
      icon: CheckCircle,
      color: 'bg-emerald-50 text-emerald-600',
    },
    {
      title: 'Dynamic Timetable',
      description: 'Never miss a class with our interactive, color-coded schedule manager.',
      icon: Calendar,
      color: 'bg-indigo-50 text-indigo-600',
    },
    {
      title: 'Grade Analytics',
      description: 'Visualize your performance across semesters with detailed charts and insights.',
      icon: PieChart,
      color: 'bg-amber-50 text-amber-600',
    },
    {
      title: 'Resource Library',
      description: 'Access study materials, previous papers, and notes shared by faculty.',
      icon: BookOpen,
      color: 'bg-rose-50 text-rose-600',
    },
    {
      title: 'Instant Notifications',
      description: 'Get push alerts for upcoming exams, results, and important announcements.',
      icon: Zap,
      color: 'bg-purple-50 text-purple-600',
    },
    {
      title: 'Secure & Private',
      description: 'Your academic data is encrypted and protected with enterprise-grade security.',
      icon: ShieldCheck,
      color: 'bg-blue-50 text-blue-600',
    },
  ];

  return (
    <section id="features" className="py-24 bg-zinc-50/50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-zinc-900 mb-4">Everything you need to excel</h2>
          <p className="text-zinc-600 max-w-2xl mx-auto">
            Powerful tools designed specifically for the modern student experience.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, idx) => (
            <motion.div
              key={idx}
              whileHover={{ y: -5 }}
              className="bg-white p-8 rounded-3xl border border-zinc-200 shadow-sm hover:shadow-md transition-all"
            >
              <div className={`w-12 h-12 rounded-2xl ${feature.color} flex items-center justify-center mb-6`}>
                <feature.icon className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-zinc-900 mb-3">{feature.title}</h3>
              <p className="text-zinc-600 leading-relaxed">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const { user, profile, logout } = useAuth();
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [timetable, setTimetable] = useState<TimetableEntry[]>([]);
  const [marks, setMarks] = useState<MarkRecord[]>([]);
  const [loading, setLoading] = useState(true);
  
  // SRM Sync State
  const [isSyncing, setIsSyncing] = useState(false);
  const [showSyncModal, setShowSyncModal] = useState(false);
  const [srmUsername, setSrmUsername] = useState('');
  const [srmPassword, setSrmPassword] = useState('');
  const [syncError, setSyncError] = useState('');

  useEffect(() => {
    if (!user) return;

    const unsubAttendance = onSnapshot(collection(db, `users/${user.uid}/attendance`), (snapshot) => {
      const data = snapshot.docs.map(doc => doc.data() as AttendanceRecord);
      if (data.length > 0) setAttendance(data);
      else if (!isSyncing) setAttendance([
        { subject: 'Mathematics', attended: 28, total: 30, color: 'bg-indigo-600' },
        { subject: 'Physics', attended: 24, total: 30, color: 'bg-emerald-600' },
        { subject: 'Computer Science', attended: 30, total: 30, color: 'bg-amber-600' },
        { subject: 'English', attended: 20, total: 30, color: 'bg-rose-600' },
      ]);
    });

    const unsubTimetable = onSnapshot(collection(db, `users/${user.uid}/timetable`), (snapshot) => {
      const data = snapshot.docs.map(doc => doc.data() as TimetableEntry);
      if (data.length > 0) setTimetable(data);
      else if (!isSyncing) setTimetable([
        { time: '09:00 AM', subject: 'Mathematics', room: 'Room 302', type: 'Lecture', day: 'Mon' },
        { time: '11:00 AM', subject: 'Physics', room: 'Lab 1', type: 'Practical', day: 'Mon' },
        { time: '01:00 PM', subject: 'Lunch Break', room: 'Cafeteria', type: 'Break', day: 'Mon' },
        { time: '02:00 PM', subject: 'Computer Science', room: 'Room 105', type: 'Lecture', day: 'Mon' },
      ]);
    });

    const unsubMarks = onSnapshot(collection(db, `users/${user.uid}/marks`), (snapshot) => {
      const data = snapshot.docs.map(doc => doc.data() as MarkRecord);
      if (data.length > 0) setMarks(data);
      else if (!isSyncing) setMarks([
        { subject: 'Mathematics', internal: 25, external: 68, total: 93, grade: 'A+' },
        { subject: 'Physics', internal: 22, external: 60, total: 82, grade: 'A' },
        { subject: 'Computer Science', internal: 24, external: 72, total: 96, grade: 'O' },
        { subject: 'English', internal: 20, external: 55, total: 75, grade: 'B+' },
      ]);
      setLoading(false);
    });

    return () => {
      unsubAttendance();
      unsubTimetable();
      unsubMarks();
    };
  }, [user, isSyncing]);

  const handleSrmSync = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setIsSyncing(true);
    setSyncError('');
    
    try {
      const response = await fetch('/api/srm/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: srmUsername, password: srmPassword }),
      });
      
      const data = await response.json();
      
      if (!response.ok) throw new Error(data.error || 'Sync failed');
      
      // Update Firestore with synced data
      const batch: Promise<any>[] = [];
      
      // Update profile
      batch.push(setDoc(doc(db, 'users', user.uid), { 
        ...profile, 
        studentId: data.profile.studentId,
        semester: data.profile.semester,
        course: data.profile.course,
        cgpa: data.profile.cgpa,
        srmSynced: true
      }, { merge: true }));
      
      // Update attendance
      data.attendance.forEach((item: AttendanceRecord) => {
        batch.push(setDoc(doc(db, `users/${user.uid}/attendance`, item.subject), item));
      });
      
      // Update marks
      data.marks.forEach((item: MarkRecord) => {
        batch.push(setDoc(doc(db, `users/${user.uid}/marks`, item.subject), item));
      });
      
      await Promise.all(batch);
      setShowSyncModal(false);
      setSrmUsername('');
      setSrmPassword('');
    } catch (err: any) {
      setSyncError(err.message);
    } finally {
      setIsSyncing(false);
    }
  };

  if (!user) {
    return (
      <section id="portal" className="py-24 px-4 bg-zinc-50">
        <div className="max-w-xl mx-auto text-center bg-white p-12 rounded-[2.5rem] border border-zinc-200 shadow-xl">
          <div className="w-20 h-20 bg-indigo-50 rounded-3xl flex items-center justify-center mx-auto mb-8">
            <ShieldCheck className="w-10 h-10 text-indigo-600" />
          </div>
          <h2 className="text-3xl font-bold text-zinc-900 mb-4">Secure Access Only</h2>
          <p className="text-zinc-600 mb-8">Please login with your university Google account to access your personal academic portal.</p>
          <button 
            onClick={() => useAuth().signIn()}
            className="bg-indigo-600 text-white px-8 py-4 rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-200 flex items-center justify-center gap-2 mx-auto"
          >
            <LogIn className="w-5 h-5" />
            Login to Portal
          </button>
        </div>
      </section>
    );
  }

  return (
    <section id="portal" className="py-24 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-[2.5rem] border border-zinc-200 shadow-2xl overflow-hidden flex flex-col md:flex-row min-h-[700px]">
          {/* Sidebar */}
          <div className="w-full md:w-64 bg-zinc-50 border-r border-zinc-200 p-6 flex flex-col">
            <div className="flex items-center gap-3 mb-10">
              <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold overflow-hidden">
                {user.photoURL ? <img src={user.photoURL} alt="" referrerPolicy="no-referrer" /> : user.displayName?.charAt(0)}
              </div>
              <div>
                <p className="text-sm font-bold text-zinc-900 truncate w-32">{user.displayName}</p>
                <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-semibold">ID: {profile?.studentId || '2024001'}</p>
              </div>
            </div>

            <nav className="space-y-2 flex-1">
              {[
                { id: 'overview', name: 'Overview', icon: LayoutDashboard },
                { id: 'attendance', name: 'Attendance', icon: CheckCircle },
                { id: 'timetable', name: 'Timetable', icon: Calendar },
                { id: 'marks', name: 'Marks & Results', icon: PieChart },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                    activeTab === item.id 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' 
                    : 'text-zinc-600 hover:bg-zinc-100'
                  }`}
                >
                  <item.icon className="w-4 h-4" />
                  {item.name}
                </button>
              ))}
            </nav>

            <button 
              onClick={logout}
              className="mt-auto flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-rose-600 hover:bg-rose-50 transition-all"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 p-8 bg-white overflow-y-auto">
            <header className="flex justify-between items-center mb-8">
              <div>
                <h2 className="text-2xl font-bold text-zinc-900 capitalize">{activeTab}</h2>
                <p className="text-xs text-zinc-500 font-medium mt-1">
                  {isSyncing ? 'Syncing with SRM Academia...' : 'Real-time academic data'}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => setShowSyncModal(true)}
                  className="hidden sm:flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
                >
                  <RefreshCw className={`w-3 h-3 ${isSyncing ? 'animate-spin' : ''}`} />
                  Sync from SRM
                </button>
                <div className="text-right hidden sm:block">
                  <p className="text-xs text-zinc-500 font-medium">Current Semester</p>
                  <p className="text-sm font-bold text-zinc-900">{profile?.semester || 'Semester 4'}, {profile?.course || 'B.Tech CSE'}</p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-zinc-100 flex items-center justify-center text-zinc-600">
                  <Clock className="w-5 h-5" />
                </div>
              </div>
            </header>

            {/* Sync Modal */}
            <AnimatePresence>
              {showSyncModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => !isSyncing && setShowSyncModal(false)}
                    className="absolute inset-0 bg-zinc-900/60 backdrop-blur-sm"
                  />
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 20 }}
                    className="relative w-full max-w-md bg-white rounded-[2rem] p-8 shadow-2xl border border-zinc-200"
                  >
                    <div className="flex justify-between items-start mb-6">
                      <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center">
                        <Database className="w-6 h-6 text-indigo-600" />
                      </div>
                      <button 
                        onClick={() => !isSyncing && setShowSyncModal(false)}
                        className="text-zinc-400 hover:text-zinc-900 transition-colors"
                      >
                        <X className="w-6 h-6" />
                      </button>
                    </div>
                    
                    <h3 className="text-2xl font-bold text-zinc-900 mb-2">Connect SRM Account</h3>
                    <p className="text-zinc-500 text-sm mb-8 leading-relaxed">
                      Enter your SRM Academia credentials to securely sync your attendance, marks, and timetable.
                    </p>
                    
                    <form onSubmit={handleSrmSync} className="space-y-4">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">NetID / Register Number</label>
                        <input 
                          required
                          type="text" 
                          value={srmUsername}
                          onChange={(e) => setSrmUsername(e.target.value)}
                          placeholder="e.g. RA2111003010001"
                          className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-indigo-500 transition-colors"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Password</label>
                        <input 
                          required
                          type="password" 
                          value={srmPassword}
                          onChange={(e) => setSrmPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-indigo-500 transition-colors"
                        />
                      </div>
                      
                      {syncError && (
                        <div className="p-4 bg-rose-50 border border-rose-100 rounded-xl text-rose-600 text-xs font-medium">
                          {syncError}
                        </div>
                      )}
                      
                      <button 
                        disabled={isSyncing}
                        type="submit"
                        className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isSyncing ? (
                          <>
                            <Loader2 className="w-5 h-5 animate-spin" />
                            Syncing Data...
                          </>
                        ) : (
                          <>
                            <RefreshCw className="w-5 h-5" />
                            Start Sync
                          </>
                        )}
                      </button>
                    </form>
                    
                    <p className="mt-6 text-[10px] text-zinc-400 text-center leading-relaxed">
                      Your credentials are used only for this session to fetch your data and are never stored on our servers.
                    </p>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>

            <AnimatePresence mode="wait">
              {activeTab === 'overview' && (
                <motion.div
                  key="overview"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="grid grid-cols-1 md:grid-cols-3 gap-6"
                >
                  <div className="bg-indigo-50 p-6 rounded-3xl border border-indigo-100">
                    <p className="text-indigo-600 text-xs font-bold uppercase tracking-wider mb-1">Overall Attendance</p>
                    <p className="text-3xl font-bold text-zinc-900">
                      {attendance.length > 0 
                        ? (attendance.reduce((acc, curr) => acc + (curr.attended / curr.total), 0) / attendance.length * 100).toFixed(1)
                        : '86.4'}%
                    </p>
                    <div className="mt-4 h-2 bg-indigo-200 rounded-full overflow-hidden">
                      <div className="h-full bg-indigo-600" style={{ width: `${attendance.length > 0 ? (attendance.reduce((acc, curr) => acc + (curr.attended / curr.total), 0) / attendance.length * 100) : 86.4}%` }}></div>
                    </div>
                  </div>
                  <div className="bg-emerald-50 p-6 rounded-3xl border border-emerald-100">
                    <p className="text-emerald-600 text-xs font-bold uppercase tracking-wider mb-1">Current CGPA</p>
                    <p className="text-3xl font-bold text-zinc-900">{profile?.cgpa || '9.24'}</p>
                    <p className="text-xs text-emerald-600 mt-2 font-medium">↑ 0.2 from last sem</p>
                  </div>
                  <div className="bg-amber-50 p-6 rounded-3xl border border-amber-100">
                    <p className="text-amber-600 text-xs font-bold uppercase tracking-wider mb-1">Upcoming Exam</p>
                    <p className="text-lg font-bold text-zinc-900">Physics Internal</p>
                    <p className="text-xs text-amber-600 mt-2 font-medium">In 2 days • Room 102</p>
                  </div>

                  <div className="md:col-span-2 bg-zinc-50 p-6 rounded-3xl border border-zinc-200">
                    <h3 className="font-bold text-zinc-900 mb-4">Today's Schedule</h3>
                    <div className="space-y-4">
                      {timetable.slice(0, 3).map((item, i) => (
                        <div key={i} className="flex items-center justify-between p-4 bg-white rounded-2xl border border-zinc-100">
                          <div className="flex items-center gap-4">
                            <div className="w-12 text-xs font-bold text-zinc-400">{item.time}</div>
                            <div>
                              <p className="text-sm font-bold text-zinc-900">{item.subject}</p>
                              <p className="text-[10px] text-zinc-500">{item.room} • {item.type}</p>
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-zinc-300" />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-zinc-50 p-6 rounded-3xl border border-zinc-200">
                    <h3 className="font-bold text-zinc-900 mb-4">Quick Actions</h3>
                    <div className="grid grid-cols-2 gap-3">
                      <button className="p-4 bg-white rounded-2xl border border-zinc-100 flex flex-col items-center gap-2 hover:bg-indigo-50 transition-colors">
                        <Calendar className="w-5 h-5 text-indigo-600" />
                        <span className="text-[10px] font-bold text-zinc-600">Leave</span>
                      </button>
                      <button className="p-4 bg-white rounded-2xl border border-zinc-100 flex flex-col items-center gap-2 hover:bg-indigo-50 transition-colors">
                        <BookOpen className="w-5 h-5 text-emerald-600" />
                        <span className="text-[10px] font-bold text-zinc-600">Notes</span>
                      </button>
                      <button className="p-4 bg-white rounded-2xl border border-zinc-100 flex flex-col items-center gap-2 hover:bg-indigo-50 transition-colors">
                        <MessageSquare className="w-5 h-5 text-amber-600" />
                        <span className="text-[10px] font-bold text-zinc-600">Chat</span>
                      </button>
                      <button className="p-4 bg-white rounded-2xl border border-zinc-100 flex flex-col items-center gap-2 hover:bg-indigo-50 transition-colors">
                        <User className="w-5 h-5 text-rose-600" />
                        <span className="text-[10px] font-bold text-zinc-600">Profile</span>
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'attendance' && (
                <motion.div
                  key="attendance"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-6"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {attendance.map((item, i) => (
                      <div key={i} className="bg-zinc-50 p-6 rounded-3xl border border-zinc-200">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h4 className="font-bold text-zinc-900">{item.subject}</h4>
                            <p className="text-xs text-zinc-500">Semester 4 Core</p>
                          </div>
                          <div className="text-right">
                            <p className="text-xl font-bold text-zinc-900">{Math.round((item.attended/item.total)*100)}%</p>
                            <p className="text-[10px] text-zinc-400 font-bold uppercase">{item.attended}/{item.total} Classes</p>
                          </div>
                        </div>
                        <div className="h-3 bg-zinc-200 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${(item.attended/item.total)*100}%` }}
                            transition={{ duration: 1, delay: 0.2 }}
                            className={`h-full ${item.color || 'bg-indigo-600'}`}
                          ></motion.div>
                        </div>
                        <div className="mt-4 flex justify-between text-[10px] font-bold text-zinc-500">
                          <span>Required: 75%</span>
                          <span className={item.attended/item.total >= 0.75 ? 'text-emerald-600' : 'text-rose-600'}>
                            {item.attended/item.total >= 0.75 ? 'Safe' : 'Shortage'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {activeTab === 'timetable' && (
                <motion.div
                  key="timetable"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="bg-zinc-50 rounded-3xl border border-zinc-200 overflow-hidden"
                >
                  <div className="grid grid-cols-5 bg-zinc-100 border-b border-zinc-200">
                    {['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map(day => (
                      <div key={day} className={`py-4 text-center text-xs font-bold ${day === 'Tue' ? 'bg-indigo-600 text-white' : 'text-zinc-500'}`}>
                        {day}
                      </div>
                    ))}
                  </div>
                  <div className="p-6 space-y-4">
                    {timetable.map((item, i) => (
                      <div key={i} className="flex items-center gap-6 p-4 bg-white rounded-2xl border border-zinc-100 shadow-sm">
                        <div className="w-20 text-xs font-bold text-indigo-600">{item.time}</div>
                        <div className="flex-1">
                          <p className="text-sm font-bold text-zinc-900">{item.subject}</p>
                          <p className="text-[10px] text-zinc-500 font-medium">{item.room}</p>
                        </div>
                        <div className="px-3 py-1 rounded-full bg-zinc-100 text-[10px] font-bold text-zinc-500 uppercase tracking-wider">
                          {item.type}
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {activeTab === 'marks' && (
                <motion.div
                  key="marks"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="overflow-x-auto"
                >
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-zinc-200">
                        <th className="py-4 px-4 text-xs font-bold text-zinc-400 uppercase tracking-wider">Subject</th>
                        <th className="py-4 px-4 text-xs font-bold text-zinc-400 uppercase tracking-wider">Internal</th>
                        <th className="py-4 px-4 text-xs font-bold text-zinc-400 uppercase tracking-wider">External</th>
                        <th className="py-4 px-4 text-xs font-bold text-zinc-400 uppercase tracking-wider">Total</th>
                        <th className="py-4 px-4 text-xs font-bold text-zinc-400 uppercase tracking-wider">Grade</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {marks.map((item, i) => (
                        <tr key={i} className="hover:bg-zinc-50 transition-colors">
                          <td className="py-5 px-4">
                            <p className="text-sm font-bold text-zinc-900">{item.subject}</p>
                          </td>
                          <td className="py-5 px-4 text-sm text-zinc-600">{item.internal}/30</td>
                          <td className="py-5 px-4 text-sm text-zinc-600">{item.external}/70</td>
                          <td className="py-5 px-4 text-sm font-bold text-indigo-600">{item.total}/100</td>
                          <td className="py-5 px-4">
                            <span className={`px-3 py-1 rounded-lg text-xs font-bold ${
                              item.grade.startsWith('A') || item.grade === 'O' 
                              ? 'bg-emerald-50 text-emerald-600' 
                              : 'bg-amber-50 text-amber-600'
                            }`}>
                              {item.grade}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
};

const Testimonials = () => {
  const testimonials = [
    {
      name: 'Sarah Jenkins',
      role: 'Final Year Student',
      content: 'AcademiaPro changed how I manage my studies. The attendance alerts saved me from a shortage last semester!',
      avatar: 'https://picsum.photos/seed/sarah/100/100',
    },
    {
      name: 'Dr. Robert Chen',
      role: 'Faculty Dean',
      content: 'The transparency this portal provides between students and administration is unprecedented. Highly recommended.',
      avatar: 'https://picsum.photos/seed/robert/100/100',
    },
    {
      name: 'Michael Ross',
      role: 'Sophomore',
      content: 'The mobile app is so smooth. Checking my timetable on the go is a breeze. Best academic tool out there.',
      avatar: 'https://picsum.photos/seed/michael/100/100',
    },
  ];

  return (
    <section id="testimonials" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-zinc-900 mb-4">Trusted by thousands of students</h2>
          <div className="flex justify-center gap-1 mb-2">
            {[...Array(5)].map((_, i) => <Star key={i} className="w-5 h-5 fill-amber-400 text-amber-400" />)}
          </div>
          <p className="text-zinc-500 font-medium">4.9/5 average rating across 50+ universities</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((t, i) => (
            <motion.div
              key={i}
              whileHover={{ scale: 1.02 }}
              className="p-8 rounded-3xl bg-zinc-50 border border-zinc-100 relative"
            >
              <div className="absolute -top-6 left-8">
                <img 
                  src={t.avatar} 
                  alt={t.name} 
                  className="w-12 h-12 rounded-2xl border-4 border-white shadow-lg"
                  referrerPolicy="no-referrer"
                />
              </div>
              <p className="text-zinc-600 italic mb-6 mt-4 leading-relaxed">"{t.content}"</p>
              <div>
                <p className="font-bold text-zinc-900">{t.name}</p>
                <p className="text-xs text-zinc-500 font-medium uppercase tracking-wider">{t.role}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const ContactForm = () => {
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');
    setTimeout(() => setStatus('sent'), 1500);
  };

  return (
    <section id="contact" className="py-24 bg-zinc-900 text-white overflow-hidden relative">
      <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600/20 blur-[120px] rounded-full -mr-48 -mt-48"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-emerald-600/10 blur-[120px] rounded-full -ml-48 -mb-48"></div>
      
      <div className="max-w-7xl mx-auto px-4 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div>
            <h2 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight">Ready to transform your <br />campus experience?</h2>
            <p className="text-zinc-400 text-lg mb-10 leading-relaxed">
              Have questions about integration or want a custom demo for your institution? Our team is here to help you get started.
            </p>
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center border border-white/10">
                  <MessageSquare className="w-6 h-6 text-indigo-400" />
                </div>
                <div>
                  <p className="text-sm font-bold text-white">Support Chat</p>
                  <p className="text-sm text-zinc-400">Available 24/7 for active users</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center border border-white/10">
                  <Send className="w-6 h-6 text-emerald-400" />
                </div>
                <div>
                  <p className="text-sm font-bold text-white">Email Us</p>
                  <p className="text-sm text-zinc-400">hello@academiapro.com</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white/5 backdrop-blur-xl p-8 md:p-10 rounded-[2.5rem] border border-white/10">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Full Name</label>
                  <input 
                    required
                    type="text" 
                    placeholder="John Doe"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-zinc-600 focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Email Address</label>
                  <input 
                    required
                    type="email" 
                    placeholder="john@university.edu"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-zinc-600 focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Message</label>
                <textarea 
                  required
                  rows={4}
                  placeholder="How can we help you?"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-zinc-600 focus:outline-none focus:border-indigo-500 transition-colors resize-none"
                ></textarea>
              </div>
              <button 
                disabled={status !== 'idle'}
                className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {status === 'idle' && <>Send Message <Send className="w-4 h-4" /></>}
                {status === 'sending' && <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>}
                {status === 'sent' && <>Message Sent! <CheckCircle className="w-4 h-4" /></>}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

const Footer = () => {
  return (
    <footer className="py-12 bg-zinc-900 border-t border-white/5">
      <div className="max-w-7xl mx-auto px-4 text-center">
        <div className="flex items-center justify-center gap-2 mb-6">
          <GraduationCap className="text-indigo-400 w-6 h-6" />
          <span className="text-xl font-bold text-white tracking-tight">AcademiaPro</span>
        </div>
        <p className="text-zinc-500 text-sm mb-8">
          © 2026 AcademiaPro Systems Inc. All rights reserved. <br />
          Empowering education through technology.
        </p>
        <div className="flex justify-center gap-8">
          <a href="#" className="text-zinc-500 hover:text-white transition-colors text-xs font-bold uppercase tracking-widest">Privacy</a>
          <a href="#" className="text-zinc-500 hover:text-white transition-colors text-xs font-bold uppercase tracking-widest">Terms</a>
          <a href="#" className="text-zinc-500 hover:text-white transition-colors text-xs font-bold uppercase tracking-widest">Security</a>
        </div>
      </div>
    </footer>
  );
};

// --- Main App ---

export default function App() {
  const [activeSection, setActiveSection] = useState('home');
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setLoading(true);
      if (firebaseUser) {
        setUser(firebaseUser);
        const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
        if (userDoc.exists()) {
          setProfile(userDoc.data() as UserProfile);
        } else {
          const newProfile: UserProfile = {
            uid: firebaseUser.uid,
            displayName: firebaseUser.displayName || 'Student',
            email: firebaseUser.email || '',
            studentId: '2024' + Math.floor(Math.random() * 1000).toString().padStart(3, '0'),
            semester: 'Semester 4',
            course: 'B.Tech CSE',
            cgpa: 9.0
          };
          await setDoc(doc(db, 'users', firebaseUser.uid), newProfile);
          setProfile(newProfile);
        }
      } else {
        setUser(null);
        setProfile(null);
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const signIn = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Error signing in:", error);
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  useEffect(() => {
    const element = document.getElementById(activeSection);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activeSection]);

  const authValue = { user, profile, loading, signIn, logout };

  return (
    <AuthContext.Provider value={authValue}>
      <div className="min-h-screen bg-white font-sans text-zinc-900 selection:bg-indigo-100 selection:text-indigo-900">
        <Navbar activeSection={activeSection} setActiveSection={setActiveSection} />
        
        <main>
          <Hero onGetStarted={() => setActiveSection('portal')} />
          <Features />
          <Dashboard />
          <Testimonials />
          <ContactForm />
        </main>

        <Footer />
      </div>
    </AuthContext.Provider>
  );
}
