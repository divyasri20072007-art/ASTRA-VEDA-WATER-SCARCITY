import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Languages,
  LogIn,
  UserPlus,
  Users,
} from 'lucide-react';
import { usePortal } from '../../hooks/usePortalContext';
import { useVillage } from '../../hooks/useVillageContext';
import { useVoiceGuidance } from '../../hooks/useVoiceGuidance';
import { portalApi } from '../../services/portalApi';
import { WaterDropLogo } from '../../components/WaterDropLogo';

export const CitizenLoginPage: React.FC = () => {
  const { authUser, isOfficer, loginSession, language, setLanguage, sessionNotice } = usePortal();
  const { villages, selectedVillageId } = useVillage();
  const { speakText } = useVoiceGuidance();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [villageId, setVillageId] = useState<string>(selectedVillageId ? String(selectedVillageId) : '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (authUser) {
    return <Navigate to={isOfficer ? '/officer/dashboard' : '/citizen/dashboard'} replace />;
  }

  const isTe = language === 'te';

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError(isTe ? 'దయచేసి ఈమెయిల్ మరియు పాస్‌వర్డ్ నమోదు చేయండి.' : 'Please enter your email and password.');
      return;
    }
    setBusy(true);
    try {
      const res = await portalApi.login(email.trim(), password, 'citizen');
      loginSession(res.token, res.user);
      speakText(
        isTe ? 'పౌర పోర్టల్‌లో విజయవంతంగా లాగిన్ అయ్యారు.' : 'Signed in to Citizen Portal successfully.',
        language
      );
      navigate('/citizen/dashboard', { replace: true });
    } catch (err: any) {
      setError(err?.message || 'Sign in failed. Please check your credentials.');
    } finally {
      setBusy(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (fullName.trim().length < 2 || !email.trim() || password.length < 6) {
      setError(
        isTe
          ? 'పేరు, సరైన ఈమెయిల్ మరియు కనీసం 6 అక్షరాల పాస్‌వర్డ్ నమోదు చేయండి.'
          : 'Enter full name, valid email, and a password with at least 6 characters.'
      );
      return;
    }
    setBusy(true);
    try {
      const res = await portalApi.register({
        full_name: fullName.trim(),
        email: email.trim(),
        password,
        role: 'citizen',
        village_id: villageId ? Number(villageId) : selectedVillageId ?? undefined,
        phone: phone.trim() || undefined,
        language,
      });
      loginSession(res.token, res.user);
      speakText(
        isTe ? 'మీ పౌర ఖాతా సృష్టించబడింది.' : 'Your citizen account has been created.',
        language
      );
      navigate('/citizen/dashboard', { replace: true });
    } catch (err: any) {
      setError(err?.message || 'Registration failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden flex items-center justify-center p-5 text-white">
      <div aria-hidden="true" className="fixed inset-0 z-0 pointer-events-none">
        <img src="/images/user-water-bg.jpg" alt="" className="w-full h-full object-cover object-center opacity-100" />
        <div className="absolute inset-0 bg-gradient-to-br from-[#03101f]/60 via-[#051e30]/44 to-[#0b2330]/50" />
      </div>

      <div className="relative z-10 w-full max-w-md rounded-3xl bg-[#061c30]/82 border border-cyan-400/35 backdrop-blur-2xl shadow-2xl p-6 sm:p-8 space-y-5 page-transition">
        <div className="flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-300 hover:text-white">
            <ArrowLeft className="h-3.5 w-3.5" /> {isTe ? 'వెనుకకు' : 'Welcome'}
          </Link>
          <div className="inline-flex items-center gap-1 p-0.5 rounded-xl bg-white/5 border border-cyan-400/25">
            <Languages className="h-3 w-3 text-cyan-300 ml-1" />
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`px-2 py-0.5 rounded-lg text-[10px] font-bold cursor-pointer ${!isTe ? 'bg-cyan-400 text-slate-950' : 'text-slate-300'}`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLanguage('te')}
              className={`px-2 py-0.5 rounded-lg text-[10px] font-bold cursor-pointer ${isTe ? 'bg-cyan-400 text-slate-950' : 'text-slate-300'}`}
            >
              తెలుగు
            </button>
          </div>
        </div>

        <div className="text-center space-y-2">
          <WaterDropLogo size="lg" animated className="mx-auto" />
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-400/15 border border-emerald-400/35 text-emerald-200 text-[10px] font-extrabold uppercase tracking-wider">
            <Users className="h-3 w-3" /> {isTe ? 'పౌర పోర్టల్' : 'Citizen Portal'}
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            {isTe ? 'పౌర లాగిన్' : 'Citizen Login'}
          </h1>
          <p className="text-xs text-slate-300">
            {isTe
              ? 'గ్రామ నీటి సమాచారం, పంట సలహాలు మరియు ఫిర్యాదుల ట్రాకింగ్ కోసం సైన్ ఇన్ చేయండి.'
              : 'Sign in for village water status, smart crop advice, and complaint tracking.'}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-slate-950/50 border border-cyan-500/20 text-xs font-bold">
          <button
            type="button"
            onClick={() => { setMode('login'); setError(null); }}
            className={`py-2 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
              mode === 'login' ? 'bg-cyan-400 text-slate-950' : 'text-slate-300 hover:bg-white/5'
            }`}
          >
            <LogIn className="h-3.5 w-3.5" /> {isTe ? 'లాగిన్' : 'Sign In'}
          </button>
          <button
            type="button"
            onClick={() => { setMode('register'); setError(null); }}
            className={`py-2 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
              mode === 'register' ? 'bg-cyan-400 text-slate-950' : 'text-slate-300 hover:bg-white/5'
            }`}
          >
            <UserPlus className="h-3.5 w-3.5" /> {isTe ? 'కొత్త ఖాతా' : 'Register'}
          </button>
        </div>

        {(error || sessionNotice) && (
          <div className="p-3 rounded-xl bg-rose-500/20 border border-rose-400/40 text-rose-100 text-xs flex items-start gap-2 font-medium">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-rose-300" />
            <span>{error || sessionNotice}</span>
          </div>
        )}

        {mode === 'login' ? (
          <form onSubmit={handleLogin} className="space-y-3.5 text-xs">
            <div>
              <label className="block font-semibold text-cyan-100 mb-1">
                {isTe ? 'ఈమెయిల్' : 'Email Address'}
              </label>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="citizen@example.com"
                className="w-full rounded-xl border border-cyan-400/30 bg-[#0b2a46]/80 px-3.5 py-2.5 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-400"
              />
            </div>
            <div>
              <label className="block font-semibold text-cyan-100 mb-1">
                {isTe ? 'పాస్‌వర్డ్' : 'Password'}
              </label>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
                className="w-full rounded-xl border border-cyan-400/30 bg-[#0b2a46]/80 px-3.5 py-2.5 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-400"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-400 to-teal-400 text-slate-950 font-extrabold text-sm hover:brightness-110 disabled:opacity-50 cursor-pointer shadow-lg shadow-cyan-500/20 shimmer-sweep"
            >
              {busy ? (isTe ? 'సైన్ ఇన్ అవుతోంది...' : 'Signing in...') : isTe ? 'లాగిన్ చేయండి' : 'Sign In to Citizen Portal'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="space-y-3 text-xs">
            <div>
              <label className="block font-semibold text-cyan-100 mb-1">{isTe ? 'పూర్తి పేరు *' : 'Full Name *'}</label>
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={isTe ? 'ఉదా: రమేష్ రావు' : 'e.g., Ramesh Rao'}
                className="w-full rounded-xl border border-cyan-400/30 bg-[#0b2a46]/80 px-3.5 py-2.5 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-400"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-cyan-100 mb-1">{isTe ? 'ఈమెయిల్ *' : 'Email *'}</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-cyan-400/30 bg-[#0b2a46]/80 px-3.5 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-cyan-400"
                />
              </div>
              <div>
                <label className="block font-semibold text-cyan-100 mb-1">{isTe ? 'ఫోన్' : 'Phone'}</label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-xl border border-cyan-400/30 bg-[#0b2a46]/80 px-3.5 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-cyan-400"
                />
              </div>
            </div>
            <div>
              <label className="block font-semibold text-cyan-100 mb-1">{isTe ? 'గ్రామం / జిల్లా' : 'Village / District'}</label>
              <select
                value={villageId}
                onChange={(e) => setVillageId(e.target.value)}
                className="w-full rounded-xl border border-cyan-400/30 bg-[#0b2a46] px-3 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-cyan-400"
              >
                <option value="">{isTe ? 'గ్రామాన్ని ఎంచుకోండి' : 'Select Village / District'}</option>
                {villages.filter((v) => !v.is_demo_scenario).map((v) => (
                  <option key={v.id} value={v.id}>{v.name} ({v.location.district})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-cyan-100 mb-1">{isTe ? 'పాస్‌వర్డ్ * (కనీసం 6)' : 'Password * (min 6)'}</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-cyan-400/30 bg-[#0b2a46]/80 px-3.5 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-cyan-400"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-400 to-teal-400 text-slate-950 font-extrabold text-sm hover:brightness-110 disabled:opacity-50 cursor-pointer"
            >
              {busy ? (isTe ? 'సృష్టిస్తున్నాము...' : 'Creating account...') : isTe ? 'ఖాతా సృష్టించండి' : 'Create Citizen Account'}
            </button>
          </form>
        )}

        <p className="text-center text-[11px] text-slate-400 pt-1">
          {isTe ? 'మీరు ప్రభుత్వ అధికారినా?' : 'Are you an authorised officer?'}{' '}
          <Link to="/login/officer" className="text-sky-300 font-bold hover:underline">
            {isTe ? 'అధికారి లాగిన్' : 'Officer Login'}
          </Link>
        </p>
      </div>
    </div>
  );
};
