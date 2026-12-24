
import React, { useState, useEffect } from 'react';
import { AppView, User, ResumeData } from './types';
import Landing from './components/Landing';
import Auth from './components/Auth';
import Introduction from './components/Introduction';
import Dashboard from './components/Dashboard';
import Bootcamp from './components/Bootcamp';
import Finalization from './components/Finalization';
import Completion from './components/Completion';
import LecturerDashboard from './components/LecturerDashboard';
import Leaderboard from './components/Leaderboard';
import { ApiService, setStudentToken, getStudentToken } from './services/apiService';

const DEFAULT_RESUME: ResumeData = {
  contact: '',
  objective: '',
  education: '',
  projects: '',
  work: '',
  activities: '',
  skills: '',
  references: '',
  keywords: [],
  templateId: 'classic'
};

const App: React.FC = () => {
  const [view, setView] = useState<AppView>(AppView.LANDING);
  const [user, setUser] = useState<User | null>(null);
  const [resumeData, setResumeData] = useState<ResumeData>(DEFAULT_RESUME);

  // Persistence: Check for session on mount
  useEffect(() => {
    // Delete legacy credentials; sessions are held in memory only.
    localStorage.removeItem('r2h_session');
    sessionStorage.removeItem('r2h_lecturer_key');
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '').toUpperCase() as AppView;
      if (Object.values(AppView).includes(hash)) {
        setView(hash);
      }
    };
    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigateTo = (newView: AppView) => {
    window.location.hash = newView.toLowerCase();
    setView(newView);
  };

  const login = async (regNo: string, email: string, code: string) => {
    handleAuthSuccess(await ApiService.login(regNo, email, code));
  };

  const handleAuthSuccess = (result: any) => {
    const student = result.student;
    const draft = result.draft;

    if (!student) throw new Error("⚠️ SERVER ERROR\n\nProfile incomplete.");

    setStudentToken(student.studentKey);
    const parse = (value: string, fallback: any) => { try { return JSON.parse(value) ?? fallback; } catch { return fallback; } };
    let feedbackItems = [];
    try {
      const parsed = parse(draft?.lecturerFeedbackJson, []);
      feedbackItems = Array.isArray(parsed) ? parsed.map(f=>({...f,missionId:({profile:'objective',experience:'work',awards:'activities'} as Record<string,string>)[f.missionId]||f.missionId})) : [];
    } catch (e) {
      console.warn("Feedback parse error", e);
    }

    const finalUser: User = {
      regNo: student.regNo,
      fullName: student.fullName,
      heroName: student.heroName,
      email: student.email,
      program: student.program,
      studentKey: student.studentKey,
      isLoggedIn: true,
      status: (draft?.status || 'draft').toLowerCase() as any,
      lecturerFeedback: feedbackItems.find(f => f.missionId === 'general')?.message || '',
      feedbackItems: feedbackItems
    };

    if (draft) {
      let missions = {};
      try {
        missions = draft.missionsJson ? JSON.parse(draft.missionsJson) : {};
      } catch (e) {}

      const m = missions as any;
      setResumeData({
        contact: m.contact || student.fullName,
        objective: m.objective || '',
        education: m.education || '',
        projects: m.projects || '',
        work: m.work || '',
        activities: m.activities || '',
        skills: m.skills || '',
        references: m.references || '',
        keywords: Array.isArray(parse(draft.keywordsJson, [])) ? parse(draft.keywordsJson, []) : [],
        photo: draft.photoUrl || '',
        atsScore: parse(draft.atsLiveJson, {}).score || 0,
        templateId: draft.templateId || 'classic'
      });
    } else {
        setResumeData({ ...DEFAULT_RESUME, contact: student.fullName });
    }

    setUser(finalUser);
    // New Flow: Always go to Intro after Auth success
    navigateTo(finalUser.status === 'approved' ? AppView.FINALIZATION : finalUser.status === 'pending' || finalUser.status === 'rejected' ? AppView.COMPLETION : AppView.INTRO);
  };

  const logout = () => {
    if (user?.studentKey) void ApiService.logout(user.studentKey).catch(()=>{});
    setStudentToken('');
    setSubmitting(false);
    setUser(null);
    setResumeData(DEFAULT_RESUME);
    navigateTo(AppView.LANDING);
  };

  const locked = user?.status === 'approved' || user?.status === 'pending';
  const [submitting, setSubmitting] = useState(false);
  const updateResume = (next: ResumeData) => { if (user && !locked && !submitting) setResumeData(next); };
  const handleUpdateAndSync = async (newData: Partial<ResumeData>) => {
    if (!user?.studentKey || locked) throw new Error('Resume is locked.');
    const updated = {...resumeData,...newData};
    await ApiService.saveDraft(user.regNo,user.studentKey,updated,user.status);
    if (getStudentToken() !== user.studentKey) throw new Error("Session changed. Sign in again.");
    setResumeData(updated);
  };
  const handleFinalSubmit = async (_score: number) => {
    if (!user?.studentKey || locked || submitting) return;
    setSubmitting(true);
    try {
      const result=await ApiService.submit(user.regNo,user.studentKey,resumeData);
      if (getStudentToken() !== user.studentKey) return;
      setResumeData({...resumeData,atsScore:result.score});
      setUser({...user,status:'pending'});
      navigateTo(AppView.COMPLETION);
    }catch(err){alert(err instanceof Error?err.message:'Submit failed.');}
    finally{setSubmitting(false);}
  };

  const protectedViews = [AppView.INTRO,AppView.DASHBOARD,AppView.BOOTCAMP,AppView.FINALIZATION,AppView.COMPLETION];
  const displayView = !user && protectedViews.includes(view) ? AppView.AUTH : locked && view === AppView.BOOTCAMP ? (user.status === 'approved' ? AppView.FINALIZATION : AppView.COMPLETION) : view;

  return (
    <div className="font-body text-comic-ink min-h-screen flex flex-col">
      <header className="bg-comic-yellow border-b-4 border-black p-4 sticky top-0 z-50">
        <div className="container mx-auto flex flex-wrap gap-3 justify-between items-center">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigateTo(AppView.LANDING)}>
            <div className="text-4xl">🚀</div>
            <h1 className="text-3xl md:text-4xl font-head text-comic-ink leading-none">Resume2Hire</h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={() => navigateTo(AppView.LEADERBOARD)} className="font-head text-xs md:text-sm bg-comic-teal text-white px-3 py-1 rounded border-2 border-black">LEADERBOARD 🏆</button>
            <button onClick={() => navigateTo(AppView.LECTURER_LOGIN)} className="font-head text-xs md:text-sm bg-comic-ink text-white px-3 py-1 rounded border-2 border-black">LECTURER 🛡️</button>
            {user && (
              <>
                <div className="font-bold text-xs md:text-lg bg-white border-2 border-black px-3 py-1 rounded">{user.regNo}</div>
                <button onClick={logout} className="comic-btn bg-comic-red text-white px-4 py-1 rounded text-sm">Logout</button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-grow container mx-auto p-4 md:p-8">
        {displayView === AppView.LANDING && <Landing onNavigate={navigateTo} />}
        {displayView === AppView.AUTH && <Auth onLogin={login} />}
        {displayView === AppView.INTRO && user && <Introduction onNavigate={navigateTo} user={user} />}
        {displayView === AppView.DASHBOARD && user && (
          <Dashboard onNavigate={navigateTo} user={user} onUpdateResume={handleUpdateAndSync} />
        )}
        {displayView === AppView.BOOTCAMP && (
          <Bootcamp data={resumeData} user={user} feedbackItems={user?.feedbackItems || []} onUpdate={updateResume} onComplete={() => navigateTo(AppView.FINALIZATION)} onNavigate={navigateTo} />
        )}
        {displayView === AppView.FINALIZATION && user && (
          <Finalization data={resumeData} user={user} onUpdate={updateResume} onSubmit={handleFinalSubmit} submitting={submitting} onBack={() => navigateTo(AppView.BOOTCAMP)} />
        )}
        {displayView === AppView.COMPLETION && user && (
          <Completion user={user} score={resumeData.atsScore || 0} onRevise={() => navigateTo(AppView.BOOTCAMP)} />
        )}
        {displayView === AppView.LECTURER_LOGIN && <LecturerDashboard onBack={()=>navigateTo(AppView.LANDING)} />}
        {displayView === AppView.LECTURER_DASHBOARD && <LecturerDashboard onBack={() => navigateTo(AppView.LANDING)} />}
        {displayView === AppView.LEADERBOARD && <Leaderboard onBack={() => navigateTo(AppView.LANDING)} />}
      </main>
      <footer className="p-4 text-center font-bold opacity-50 text-sm">© 2026 Resume2Hire 🚀 - Built for Politeknik Excellence</footer>
    </div>
  );
};

export default App;
