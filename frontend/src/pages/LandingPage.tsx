import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  ArrowRight,
  Droplets,
  Languages,
  Lock,
  Moon,
  ShieldCheck,
  Sprout,
  Sun,
  Users,
  Waves,
} from 'lucide-react';
import { usePortal } from '../hooks/usePortalContext';
import { useTheme } from '../hooks/useThemeContext';
import { WaterDropLogo } from '../components/WaterDropLogo';
import { WaterLoader } from '../components/WaterLoader';

export const LandingPage: React.FC = () => {
  const { authUser, authChecking, isOfficer, language, setLanguage, sessionNotice } = usePortal();
  const { isDark, toggleTheme } = useTheme();

  if (authChecking) {
    return <WaterLoader fullScreen label="Loading AquaSentry AI..." />;
  }

  if (authUser) {
    return <Navigate to={isOfficer ? '/officer/dashboard' : '/citizen/dashboard'} replace />;
  }

  const isTe = language === 'te';

  return (
    <div className="relative min-h-screen w-full overflow-hidden flex flex-col text-white">
      {/* Full-bleed rural water-scarcity landscape background */}
      <div aria-hidden="true" className="fixed inset-0 z-0 pointer-events-none">
        <img
          src="/images/user-water-bg.jpg"
          alt=""
          className="w-full h-full object-cover object-center opacity-100"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#030f1d]/58 via-[#051d30]/42 to-[#0b2330]/48" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#03101e]/78 via-transparent to-[#03101e]/38" />
      </div>

      {/* Minimal Top Bar */}
      <header className="relative z-10 w-full max-w-6xl mx-auto px-5 sm:px-8 pt-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <WaterDropLogo size="sm" animated />
          <span className="font-extrabold text-sm tracking-tight text-white/95">
            AquaSentry <span className="text-[#00C8E8]">AI</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div
            className="inline-flex items-center gap-1 p-1 rounded-2xl bg-[#071f35]/80 border border-cyan-400/30 backdrop-blur-md"
            role="group"
            aria-label="Choose language"
          >
            <Languages className="h-3.5 w-3.5 text-cyan-300 ml-1.5 mr-0.5" />
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`px-2.5 py-1 rounded-xl text-[11px] font-bold cursor-pointer transition-all ${
                !isTe ? 'bg-cyan-400 text-slate-950' : 'text-slate-200 hover:bg-white/10'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLanguage('te')}
              className={`px-2.5 py-1 rounded-xl text-[11px] font-bold cursor-pointer transition-all ${
                isTe ? 'bg-cyan-400 text-slate-950' : 'text-slate-200 hover:bg-white/10'
              }`}
            >
              తెలుగు
            </button>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="p-2 rounded-2xl bg-[#071f35]/80 border border-cyan-400/30 text-cyan-300 hover:bg-white/10 backdrop-blur-md cursor-pointer"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Center Welcome & Role Selection */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-5 sm:px-8 py-12 max-w-5xl mx-auto w-full text-center page-transition">
        {sessionNotice && (
          <div className="mb-6 max-w-lg w-full rounded-2xl px-4 py-3 bg-amber-500/20 border border-amber-400/50 text-amber-100 text-xs font-semibold backdrop-blur-md">
            {sessionNotice}
          </div>
        )}

        <div className="mb-5">
          <WaterDropLogo size="xl" animated />
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-400/15 border border-cyan-300/35 text-cyan-200 text-[11px] font-bold uppercase tracking-wider backdrop-blur-md mb-4">
          <Waves className="h-3.5 w-3.5 text-cyan-300" />
          <span>{isTe ? 'ఆంధ్రప్రదేశ్ జల మేధస్సు వేదిక' : 'Andhra Pradesh Water Intelligence Platform'}</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.08] bg-gradient-to-r from-white via-cyan-200 to-teal-200 bg-clip-text text-transparent animate-gradient-text drop-shadow-sm">
          AquaSentry AI
        </h1>

        <p className="mt-3 text-sm sm:text-lg font-bold tracking-widest uppercase text-cyan-300/95">
          {isTe
            ? 'అంచనా · వివరణ · నివారణ · స్థిరత్వం'
            : 'Predict · Explain · Prevent · Sustain'}
        </p>

        <p className="mt-3 max-w-2xl text-sm sm:text-base text-slate-200/95 leading-relaxed">
          {isTe
            ? 'ఆంధ్రప్రదేశ్ గ్రామాల కోసం సమీకృత నీటి మేధస్సు మరియు స్థిరమైన వ్యవసాయ వేదిక.'
            : 'Integrated Village Water Intelligence and Sustainable Agriculture Platform.'}
        </p>

        {/* Two Login Choices */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-5 w-full max-w-3xl text-left">
          {/* Citizen Login Card */}
          <Link
            to="/login/citizen"
            className="group relative overflow-hidden rounded-3xl p-6 sm:p-7 bg-[#061e33]/75 hover:bg-[#082945]/85 border border-cyan-400/30 hover:border-cyan-300/80 backdrop-blur-xl shadow-2xl transition-all duration-300 hover:-translate-y-1.5 flex flex-col justify-between gap-5 shimmer-sweep"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-cyan-400/25 to-teal-400/25 border border-cyan-300/40 flex items-center justify-center text-cyan-300 group-hover:scale-105 transition-transform">
                  <Users className="h-6 w-6" />
                </div>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-emerald-400/15 text-emerald-200 border border-emerald-400/30">
                  {isTe ? 'పౌరులు & రైతులు' : 'Citizens & Farmers'}
                </span>
              </div>
              <h2 className="text-xl font-extrabold text-white group-hover:text-cyan-200 transition-colors">
                {isTe ? 'పౌర లాగిన్' : 'Citizen Login'}
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                {isTe
                  ? 'మీ గ్రామ నీటి స్థితి, అనువైన పంటల సలహాలు, భూగర్భ జలాలు, ఫిర్యాదుల నమోదు మరియు తెలుగు సహాయకుడు.'
                  : 'Access village water overview, smart crop guidance, groundwater summary, complaints tracking, and Telugu assistant.'}
              </p>
              <div className="flex flex-wrap gap-2 pt-1 text-[10px] font-semibold text-cyan-200/90">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/5 border border-white/10">
                  <Sprout className="h-3 w-3 text-emerald-300" /> AquaAgri
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/5 border border-white/10">
                  <Droplets className="h-3 w-3 text-cyan-300" /> {isTe ? 'నీటి వివరాలు' : 'Water Summary'}
                </span>
              </div>
            </div>
            <div className="inline-flex items-center justify-between w-full pt-3 border-t border-white/10 text-xs font-extrabold text-cyan-300">
              <span>{isTe ? 'పౌర పోర్టల్‌లో ప్రవేశించండి' : 'Continue to Citizen Login'}</span>
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Officer Login Card */}
          <Link
            to="/login/officer"
            className="group relative overflow-hidden rounded-3xl p-6 sm:p-7 bg-[#06182c]/80 hover:bg-[#082442]/90 border border-sky-400/35 hover:border-sky-300/85 backdrop-blur-xl shadow-2xl transition-all duration-300 hover:-translate-y-1.5 flex flex-col justify-between gap-5 shimmer-sweep"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-sky-500/30 to-indigo-500/25 border border-sky-300/45 flex items-center justify-center text-sky-300 group-hover:scale-105 transition-transform">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-sky-400/15 text-sky-200 border border-sky-400/35">
                  <Lock className="h-3 w-3" /> {isTe ? 'అధికారులకు మాత్రమే' : 'Authorised Only'}
                </span>
              </div>
              <h2 className="text-xl font-extrabold text-white group-hover:text-sky-200 transition-colors">
                {isTe ? 'అధికారి లాగిన్' : 'Officer Login'}
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                {isTe
                  ? 'ఆక్వావాటర్, ఆక్వాగ్రౌండ్, ఆక్వాఅగ్రి విశ్లేషణలు, ఫిర్యాదుల నిర్వహణ మరియు డేటా సింక్రొనైజేషన్.'
                  : 'Secure access to AquaWater, AquaGround, AquaAgri analytics, complaint escalation, data sync, and administration.'}
              </p>
              <div className="flex flex-wrap gap-2 pt-1 text-[10px] font-semibold text-sky-200/90">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/5 border border-white/10">
                  <ShieldCheck className="h-3 w-3 text-sky-300" /> {isTe ? 'సర్వర్ ధృవీకరణ' : 'Role-Verified'}
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/5 border border-white/10">
                  <Waves className="h-3 w-3 text-teal-300" /> 26 AP Districts
                </span>
              </div>
            </div>
            <div className="inline-flex items-center justify-between w-full pt-3 border-t border-white/10 text-xs font-extrabold text-sky-300">
              <span>{isTe ? 'అధికారి లాగిన్ తెరవండి' : 'Continue to Officer Login'}</span>
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        </div>
      </main>

      <footer className="relative z-10 pb-6 px-5 text-center text-[11px] text-slate-300/75">
        AquaSentry AI · Government Water Intelligence Platform · Andhra Pradesh
      </footer>
    </div>
  );
};
