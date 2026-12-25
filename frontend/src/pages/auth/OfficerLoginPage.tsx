import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, Languages, Lock, ShieldCheck } from 'lucide-react';
import { usePortal } from '../../hooks/usePortalContext';
import { useVoiceGuidance } from '../../hooks/useVoiceGuidance';
import { portalApi } from '../../services/portalApi';
import { WaterDropLogo } from '../../components/WaterDropLogo';

export const OfficerLoginPage: React.FC = () => {
  const { authUser, isOfficer, loginSession, language, setLanguage, sessionNotice } = usePortal();
  const { speakText } = useVoiceGuidance();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (authUser) {
    return <Navigate to={isOfficer ? '/officer/dashboard' : '/citizen/dashboard'} replace />;
  }

  const isTe = language === 'te';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError(isTe ? 'అధికారి ఈమెయిల్ మరియు పాస్‌వర్డ్ నమోదు చేయండి.' : 'Enter your authorised officer email and password.');
      return;
    }
    setBusy(true);
    try {
      const res = await portalApi.login(email.trim(), password, 'officer');
      loginSession(res.token, res.user);
      speakText(
        isTe ? 'అధికారి పోర్టల్‌లో విజయవంతంగా లాగిన్ అయ్యారు.' : 'Signed in to Officer Portal.',
        language
      );
      navigate('/officer/dashboard', { replace: true });
    } catch (err: any) {
      setError(err?.message || 'Access denied. Invalid officer credentials.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden flex items-center justify-center p-5 text-white">
      <div aria-hidden="true" className="fixed inset-0 z-0 pointer-events-none">
        <img src="/images/user-water-bg.jpg" alt="" className="w-full h-full object-cover object-center opacity-100" />
        <div className="absolute inset-0 bg-gradient-to-br from-[#020c18]/62 via-[#051d30]/46 to-[#0b2330]/52" />
      </div>

      <div className="relative z-10 w-full max-w-md rounded-3xl bg-[#05192d]/85 border border-sky-400/40 backdrop-blur-2xl shadow-2xl p-6 sm:p-8 space-y-5 page-transition">
        <div className="flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-300 hover:text-white">
            <ArrowLeft className="h-3.5 w-3.5" /> {isTe ? 'వెనుకకు' : 'Welcome'}
          </Link>
          <div className="inline-flex items-center gap-1 p-0.5 rounded-xl bg-white/5 border border-sky-400/25">
            <Languages className="h-3 w-3 text-sky-300 ml-1" />
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`px-2 py-0.5 rounded-lg text-[10px] font-bold cursor-pointer ${!isTe ? 'bg-sky-400 text-slate-950' : 'text-slate-300'}`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLanguage('te')}
              className={`px-2 py-0.5 rounded-lg text-[10px] font-bold cursor-pointer ${isTe ? 'bg-sky-400 text-slate-950' : 'text-slate-300'}`}
            >
              తెలుగు
            </button>
          </div>
        </div>

        <div className="text-center space-y-2">
          <WaterDropLogo size="lg" animated className="mx-auto" />
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-400/15 border border-sky-400/40 text-sky-200 text-[10px] font-extrabold uppercase tracking-wider">
            <ShieldCheck className="h-3 w-3" /> {isTe ? 'అధికారి ధృవీకరణ' : 'Authorised Officer Access'}
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            {isTe ? 'అధికారి లాగిన్' : 'Officer Login'}
          </h1>
          <p className="text-xs text-slate-300 leading-relaxed">
            {isTe
              ? 'అధికారిక ఖాతా రోల్ సర్వర్ ద్వారా ధృవీకరించబడుతుంది. పౌర ఖాతాలకు అనుమతి లేదు.'
              : 'Officer role is verified server-side. Citizen accounts cannot access the Officer Portal.'}
          </p>
        </div>

        {(error || sessionNotice) && (
          <div className="p-3 rounded-xl bg-rose-500/20 border border-rose-400/45 text-rose-100 text-xs flex items-start gap-2 font-medium">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-rose-300" />
            <span>{error || sessionNotice}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-sky-100 mb-1">
              {isTe ? 'అధికారి ఈమెయిల్' : 'Official Email Address'}
            </label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="officer@aquasentry.gov.in"
              className="w-full rounded-xl border border-sky-400/35 bg-[#0a2744]/85 px-3.5 py-2.5 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400"
            />
          </div>
          <div>
            <label className="block font-semibold text-sky-100 mb-1">
              {isTe ? 'పాస్‌వర్డ్' : 'Password'}
            </label>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••"
              className="w-full rounded-xl border border-sky-400/35 bg-[#0a2744]/85 px-3.5 py-2.5 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400"
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-sky-400 via-cyan-400 to-teal-400 text-slate-950 font-extrabold text-sm hover:brightness-110 disabled:opacity-50 cursor-pointer shadow-lg shadow-sky-500/20 shimmer-sweep inline-flex items-center justify-center gap-2"
          >
            <Lock className="h-4 w-4" />
            <span>{busy ? (isTe ? 'ధృవీకరిస్తున్నాము...' : 'Verifying credentials...') : isTe ? 'అధికారి లాగిన్' : 'Sign In to Officer Portal'}</span>
          </button>
        </form>

        <div className="rounded-xl p-3 bg-sky-500/10 border border-sky-400/20 text-[11px] text-sky-200/90 leading-relaxed">
          <strong className="text-sky-200">{isTe ? 'భద్రతా గమనిక:' : 'Security Policy:'}</strong>{' '}
          {isTe
            ? 'అధికారి ఖాతాలను సిస్టమ్ అడ్మినిస్ట్రేటర్ మాత్రమే సృష్టించగలరు.'
            : 'Officer accounts can only be provisioned by an authorised administrator from Settings / Admin.'}
        </div>

        <p className="text-center text-[11px] text-slate-400">
          {isTe ? 'పౌరులు లేదా రైతా?' : 'Citizen or farmer?'}{' '}
          <Link to="/login/citizen" className="text-cyan-300 font-bold hover:underline">
            {isTe ? 'పౌర లాగిన్' : 'Citizen Login'}
          </Link>
        </p>
      </div>
    </div>
  );
};
