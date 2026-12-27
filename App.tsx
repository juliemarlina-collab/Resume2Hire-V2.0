import Notices,{notify,clearNotices} from './components/Notices';
import {Trophy,ShieldCheck,House,FileText,Target} from 'lucide-react';

import React, { useState, useEffect, useRef } from 'react';
import {badges} from './utils/progress';
import { AppView, User, ResumeData } from './types';
import Landing from './components/Landing';
import Hero from './components/Hero';
import Journey from './components/Journey';
import Auth from './components/Auth';
import Introduction from './components/Introduction';
import Dashboard from './components/Dashboard';
import Bootcamp from './components/Bootcamp';
import Finalization from './components/Finalization';
import Completion from './components/Completion';
import LecturerDashboard from './components/LecturerDashboard';
import Leaderboard from './components/Leaderboard';
import Quiz from './components/Quiz';
import SnapResume from './components/SnapResume';
import {growFrom} from './utils/motion';
import { ApiService, setStudentToken, getStudentToken } from './services/apiService';
import { EMPTY_EVIDENCE, parseEvidence } from './utils/smartImport';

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
  evidence: {...EMPTY_EVIDENCE},
  templateId: 'classic'
};

// "Keep me signed in": stores the session token on this device only, for 6 hours.
const REMEMBER_KEY = 'r2h_remember';
const REMEMBER_MS = 6 * 60 * 60 * 1000;
const rememberedToken = (): string => {
  try {
    const saved = JSON.parse(localStorage.getItem(REMEMBER_KEY) || 'null');
    if (saved?.token && saved.until > Date.now()) return saved.token;
    localStorage.removeItem(REMEMBER_KEY);
  } catch {}
  return '';
};
const forgetToken = () => { try { localStorage.removeItem(REMEMBER_KEY); } catch {} };

const App: React.FC = () => {
  const [view, setView] = useState<AppView>(AppView.LANDING);
  const [restoring, setRestoring] = useState(() => !!rememberedToken());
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

  // Same as navigateTo, with the page growing out of the tapped button.
  const tapTo = (newView: AppView, from?: HTMLElement) => growFrom(from, () => { navigateTo(newView); window.scrollTo(0, 0); });

  const login = async (regNo: string, email: string, code: string, remember: boolean) => {
    const result = await ApiService.login(regNo, email, code);
    handleAuthSuccess(result);
    forgetToken();
    if (remember) try { localStorage.setItem(REMEMBER_KEY, JSON.stringify({ token: result.student.studentKey, until: Date.now() + REMEMBER_MS })); } catch {}
  };

  // Sign in again automatically when the student asked to be remembered.
  useEffect(() => {
    const token = rememberedToken();
    if (!token) return;
    const wanted = window.location.hash.replace('#', '').toUpperCase() as AppView;
    let gone = false;
    ApiService.loadDraft('', token).then((result: any) => {
      if (gone) return;
      handleAuthSuccess(result);
      const status = (result.draft?.status || 'draft').toLowerCase();
      if (status !== 'approved' && status !== 'pending' && status !== 'rejected' && Object.values(AppView).includes(wanted) && wanted !== AppView.AUTH) navigateTo(wanted);
    }).catch((e: any) => { if (/session expired|unauthorized/i.test(String(e?.message))) forgetToken(); }).finally(() => { if (!gone) setRestoring(false); });
    return () => { gone = true; };
  }, []);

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
      lecturerFeedback: feedbackItems.find(f => f.code === 'SUMMARY')?.message || '',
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
        evidence: parseEvidence(draft.evidenceJson),
        photo: draft.photoUrl || '',
        atsScore: parse(draft.atsLiveJson, {}).score || 0,
        scoreVersion: parse(draft.atsLiveJson, {}).scoreVersion,
        templateId: draft.templateId || 'classic'
      });
    } else {
        setResumeData({ ...DEFAULT_RESUME, contact: student.fullName });
    }

    setUser(finalUser);
    const first = String(student.fullName || '').split(' ')[0];
    clearNotices();
    if (finalUser.status === 'approved') notify({title:'Your resume is approved!', text:'Well done. You can now export your PDF.'});
    else if (finalUser.status === 'rejected' || finalUser.status === 'revising') notify({title:'Your lecturer replied', text:'Read the feedback, fix your resume and submit again.'});
    else if (finalUser.status === 'pending') notify({title:'Waiting for your lecturer', text:'Your resume has been submitted for review.'});
    else notify({title:'Welcome, '+first+'!', text:'Get your job ad, old resume and certificates ready.', action:{label:'Start preparing', run:()=>navigateTo(AppView.DASHBOARD)}});

    // New Flow: Always go to Intro after Auth success
    navigateTo(finalUser.status === 'approved' ? AppView.FINALIZATION : finalUser.status === 'pending' || finalUser.status === 'rejected' ? AppView.COMPLETION : AppView.INTRO);
  };

  const refreshStatus = async () => {
    const token = user?.studentKey;
    if (!user || !token) throw new Error('Please sign in again.');
    const result = await ApiService.loadDraft(user.regNo, token);
    if (getStudentToken() !== token) return;
    if ((result.draft?.status || '').toLowerCase() !== 'pending') handleAuthSuccess(result);
  };

  const logout = () => {
    forgetToken();
    if (user?.studentKey) void ApiService.logout(user.studentKey).catch(()=>{});
    setStudentToken('');
    clearNotices();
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
      setResumeData({...resumeData,atsScore:result.score,scoreVersion:'1.3'});
      setUser({...user,status:'pending'});
      navigateTo(AppView.COMPLETION);
      notify({title:'Sent to your lecturer', text:'Check the Status page later for feedback.'});
    }catch(err){alert(err instanceof Error?err.message:'Submit failed.');}
    finally{setSubmitting(false);}
  };

  const protectedViews = [AppView.INTRO,AppView.DASHBOARD,AppView.BOOTCAMP,AppView.FINALIZATION,AppView.COMPLETION,AppView.QUIZ];
  const displayView = !user && protectedViews.includes(view) ? AppView.AUTH : locked && view === AppView.BOOTCAMP ? (user.status === 'approved' ? AppView.FINALIZATION : AppView.COMPLETION) : view;

  // Tell the student each time a part of the resume is completed.
  const seenBadges = useRef<{who:string;done:Set<string>}>({who:'',done:new Set()});
  useEffect(() => {
    if (!user) { seenBadges.current = {who:'',done:new Set()}; return; }
    const all = badges(resumeData), earned = all.filter(b => b.earned);
    if (seenBadges.current.who !== user.regNo) { seenBadges.current = {who:user.regNo, done:new Set(earned.map(b => b.id))}; return; }
    const timer = setTimeout(() => {
      // The job ad already gets its own message from the Prepare page.
      const fresh = earned.filter(b => b.id !== 'ad' && !seenBadges.current.done.has(b.id));
      if (!fresh.length) return;
      fresh.forEach(b => seenBadges.current.done.add(b.id));
      notify({title:'Completed ✓ '+fresh.map(b => b.label).join(', '), text:earned.length+' of '+all.length+' badges earned.'});
    }, 1200);
    return () => clearTimeout(timer);
  }, [resumeData, user]);

  // Cards rise into place as they scroll into view.
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const seen = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('rv'); seen.unobserve(e.target); }
    }));
    document.querySelectorAll('main .comic-box, main .service, main [id^="module-"]').forEach(el => seen.observe(el));
    return () => seen.disconnect();
  }, [displayView]);

  const heroWords: Partial<Record<AppView,string>> = {
    [AppView.AUTH]:'SIGN IN', [AppView.INTRO]:'START', [AppView.DASHBOARD]:'PREPARE', [AppView.BOOTCAMP]:'BUILD',
    [AppView.FINALIZATION]:'PREVIEW', [AppView.COMPLETION]:'STATUS', [AppView.LECTURER_LOGIN]:'REVIEW',
    [AppView.LECTURER_DASHBOARD]:'REVIEW', [AppView.QUIZ]:'QUIZ'
  };

  return (
    <div className="font-body text-comic-ink min-h-screen flex flex-col">
      <header className="site-header bg-comic-yellow border-b-4 border-black p-4 sticky top-0 z-50">
        <div className="container mx-auto flex flex-wrap gap-3 justify-between items-center">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigateTo(AppView.LANDING)}>
            <img src="logo.webp" alt="" className="brand-logo"/>
            <h1 className="text-3xl md:text-4xl font-head text-comic-ink leading-none">Resume2Hire</h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={() => navigateTo(AppView.LEADERBOARD)} className="font-head text-xs md:text-sm bg-comic-teal text-white px-3 py-1 rounded border-2 border-black"><Trophy size={16} aria-hidden="true"/> LEADERBOARD</button>
            <button onClick={() => navigateTo(AppView.LECTURER_LOGIN)} className="font-head text-xs md:text-sm bg-comic-ink text-white px-3 py-1 rounded border-2 border-black"><ShieldCheck size={16} aria-hidden="true"/> LECTURER</button>
            {user && (
              <>
                <div className="font-bold text-xs md:text-lg bg-white border-2 border-black px-3 py-1 rounded">{user.regNo}</div>
                <button onClick={logout} className="comic-btn bg-comic-red text-white px-4 py-1 rounded text-sm">Logout</button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-grow container mx-auto p-4 md:p-8" data-view={displayView.toLowerCase()}>
        {user && <Journey view={displayView} data={resumeData} user={user} onNavigate={navigateTo} />}
        {heroWords[displayView] && <Hero word={heroWords[displayView]!} />}
        {displayView === AppView.LANDING && <Landing onNavigate={tapTo} />}
        {displayView === AppView.AUTH && (restoring ? <p role="status" className="text-center font-bold mt-12">Signing you in…</p> : <Auth onLogin={login} />)}
        {displayView === AppView.INTRO && user && <Introduction onNavigate={navigateTo} user={user} />}
        {displayView === AppView.DASHBOARD && user && (
          <Dashboard data={resumeData} onNavigate={navigateTo} user={user} onUpdateResume={handleUpdateAndSync} />
        )}
        {displayView === AppView.BOOTCAMP && (
          <Bootcamp data={resumeData} user={user} feedbackItems={user?.feedbackItems || []} onUpdate={updateResume} onComplete={() => navigateTo(AppView.FINALIZATION)} onNavigate={navigateTo} />
        )}
        {displayView === AppView.FINALIZATION && user && (
          <Finalization data={resumeData} user={user} onUpdate={updateResume} onSubmit={handleFinalSubmit} submitting={submitting} onBack={() => navigateTo(AppView.BOOTCAMP)} />
        )}
        {displayView === AppView.COMPLETION && user && (
          <Completion user={user} data={resumeData} score={resumeData.atsScore || 0} scoreVersion={resumeData.scoreVersion} onRevise={() => navigateTo(AppView.BOOTCAMP)} onRefresh={refreshStatus} />
        )}
        {displayView === AppView.LECTURER_LOGIN && <LecturerDashboard onBack={()=>navigateTo(AppView.LANDING)} />}
        {displayView === AppView.LECTURER_DASHBOARD && <LecturerDashboard onBack={() => navigateTo(AppView.LANDING)} />}
        {displayView === AppView.LEADERBOARD && <Leaderboard user={user} onBack={() => navigateTo(AppView.LANDING)} onQuiz={() => navigateTo(user ? AppView.QUIZ : AppView.AUTH)} />}
        {displayView === AppView.PRACTICE && <SnapResume signedIn={!!user} onNavigate={tapTo} />}
        {displayView === AppView.QUIZ && user && <Quiz user={user} onNavigate={navigateTo} />}
      </main>
      <nav className="dock" aria-label="Main">
        {([['Home',House,AppView.LANDING],['My resume',FileText,user ? AppView.INTRO : AppView.AUTH],['Quiz',Target,AppView.QUIZ],['Ranking',Trophy,AppView.LEADERBOARD]] as const).map(([label,Icon,target]) =>
          <button type="button" key={label} aria-current={view === target ? 'page' : undefined} onClick={e => tapTo(target, e.currentTarget)}><Icon size={20} aria-hidden="true"/>{label}{label === 'My resume' && ['approved','rejected','revising'].includes(user?.status || '') && <span className="dot" title="New from your lecturer"/>}</button>)}
      </nav>
      <Notices/>
      <footer className="site-footer p-4 text-center font-bold opacity-50 text-sm">© 2027 Resume2Hire - Built for Politeknik Excellence</footer>
    </div>
  );
};

export default App;
