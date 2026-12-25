import React, { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, CloudRain, Info, Lightbulb, RefreshCw, Waves } from 'lucide-react';
import { useVillage } from '../../hooks/useVillageContext';
import { useVoiceGuidance } from '../../hooks/useVoiceGuidance';
import { portalApi } from '../../services/portalApi';
import { v2Api } from '../../services/v2Api';
import { v3Api } from '../../services/v3Api';
import { DataLabelBadge } from '../../components/DataLabelBadge';
import { ModuleHeroBanner } from '../../components/ModuleHeroBanner';
import { PortalTabs, type PortalTabItem, usePortalTab } from '../../components/PortalTabs';
import { PredictPage } from '../PredictPage';
import { AquaWaterLivePanel } from '../../components/StatewidePanels';
import { Phase3AIPanel } from '../../components/Phase3AIPanel';

const SCARCITY_THRESHOLD_PCT = 30;
const WATER_SYNC_KEY = 'aquasentry_aquawater_last_sync';

function buildScarcitySolutions(daysUntil: number, rain7d: number | null, sm30: number | null): string[] {
  const list: string[] = [];
  if (daysUntil <= 14) {
    list.push('Prioritize remaining storage strictly for drinking water and livestock before non-essential irrigation.');
    list.push('Inspect and repair leaking village pipelines, overhead tank valves, and standposts immediately to stop daily losses.');
    list.push('Enforce rotational water-supply scheduling and prepare backup tanker / emergency storage plans for high-risk wards.');
  } else {
    list.push('Schedule staggered irrigation turns now to slow reservoir drawdown before storage drops below 30%.');
    list.push('Clear canal blockages, desilt feeder channels, and ready check-dams / percolation pits to capture incoming runoff.');
  }
  if (sm30 !== null && sm30 < 35) {
    list.push(`Root-zone soil is dry (${sm30}%): switch farmers to low-water crops (millets, pulses, groundnut), drip irrigation, and mulching.`);
  } else {
    list.push('Encourage drip/sprinkler irrigation and limit flood irrigation for water-heavy crops like paddy and sugarcane.');
  }
  if (rain7d !== null && rain7d < 10) {
    list.push(`Very low rainfall expected (${rain7d} mm in 7 days): pause new groundwater-heavy sowing and notify Gram Panchayat water committees.`);
  }
  list.push('Run quick rooftop rainwater harvesting and recharge-pit checks near schools and Panchayat buildings.');
  return list;
}

function evaluateWaterScarcity(forecast: any, rain30d: number | null) {
  if (!forecast || !forecast.baseline) return null;
  const dist = forecast.district || 'Selected District';
  const fill = forecast.baseline.combined_fill_pct as number | null;
  const rain7d = forecast.baseline.forecast_rain_7d_mm as number | null;
  const sm30 = forecast.baseline.soil_moisture_30cm_pct as number | null;
  const series = (forecast.projection_30d || []) as Array<{
    day: number;
    projected_fill_pct: number | null;
    expected_rain_mm: number | null;
  }>;

  // Next 3–4 day rainfall window (Open-Meteo real daily forecast)
  const first4 = series.slice(0, 4);
  const rain4dRaw = first4.reduce((acc, p) => acc + (p.expected_rain_mm ?? 0), 0);
  const rain4d = first4.length > 0 ? Number(rain4dRaw.toFixed(1)) : rain7d;
  const day4Fill = series.length >= 4 ? series[3]?.projected_fill_pct : series[series.length - 1]?.projected_fill_pct ?? fill;

  const rainCtxParts = [
    rain4d != null ? `${rain4d} mm rain forecast over the next 3–4 days` : null,
    rain30d != null ? `${rain30d} mm observed in the past 30 days` : null,
    sm30 != null ? `30 cm soil moisture is ${sm30}%` : null,
  ].filter(Boolean);
  const rainCtx = rainCtxParts.join('; ');

  // Even if storage % is unavailable, give an honest rainfall-based 3–4 day assessment
  if (fill === null || fill === undefined) {
    const veryDry = (rain4d != null && rain4d < 2) && (rain30d != null && rain30d < 25);
    return {
      status: veryDry ? ('scarcity' as const) : ('unavailable' as const),
      headline: veryDry
        ? `Water scarcity watch in the next 3–4 days (rainfall-based) in ${dist} District.`
        : `No immediate rainfall-driven scarcity signal in the next 3–4 days in ${dist} District.`,
      reason: `Verified surface storage % is unavailable for ${dist}. Assessment uses rainfall data only${rainCtx ? `: ${rainCtx}.` : '.'}`,
      solutions: veryDry ? buildScarcitySolutions(4, rain4d ?? rain7d, sm30) : ([] as string[]),
    };
  }

  // Immediate scarcity (<30% storage today)
  if (fill < SCARCITY_THRESHOLD_PCT) {
    return {
      status: 'scarcity' as const,
      headline: `Water scarcity is predicted within 1–2 days in ${dist} District.`,
      reason: `Surface storage is already at ${fill}% (below the ${SCARCITY_THRESHOLD_PCT}% critical threshold)${day4Fill != null ? `, projected ${day4Fill}% by Day 4` : ''}${rainCtx ? `. Based on rainfall data: ${rainCtx}.` : '.'}`,
      solutions: buildScarcitySolutions(2, rain4d ?? rain7d, sm30),
    };
  }

  // Storage crosses below 30% within the next 4 days
  const earlyBreach = first4.find((p) => p.projected_fill_pct !== null && p.projected_fill_pct < SCARCITY_THRESHOLD_PCT);
  if (earlyBreach) {
    return {
      status: 'scarcity' as const,
      headline: `Water scarcity is predicted within ${earlyBreach.day} day(s) in ${dist} District.`,
      reason: `With limited incoming rain, surface storage is projected to drop from ${fill}% today to ${earlyBreach.projected_fill_pct}% on Day ${earlyBreach.day} (below ${SCARCITY_THRESHOLD_PCT}%)${rainCtx ? `. Rainfall data: ${rainCtx}.` : '.'}`,
      solutions: buildScarcitySolutions(earlyBreach.day, rain4d ?? rain7d, sm30),
    };
  }

  // Rainfall-driven 3–4 day scarcity watch (low recent rain + dry forecast + moderate/low storage or dry soil)
  const dryForecast = rain4d != null && rain4d < 2.0;
  const dryRecent = rain30d != null && rain30d < 25.0;
  if (dryForecast && dryRecent && (fill < 55 || (sm30 != null && sm30 < 40))) {
    return {
      status: 'scarcity' as const,
      headline: `Water scarcity risk is predicted within 3–4 days in ${dist} District (low rainfall).`,
      reason: `Rainfall is very low (${rainCtx}) while surface storage is at ${fill}%${day4Fill != null ? ` (projected ${day4Fill}% on Day 4)` : ''}. Dry conditions may trigger short-term local stress.`,
      solutions: buildScarcitySolutions(4, rain4d ?? rain7d, sm30),
    };
  }

  // Safe over the next 3–4 days
  return {
    status: 'safe' as const,
    headline: `No water scarcity is predicted in the next 3–4 days in ${dist} District.`,
    reason: `Based on rainfall and storage data: surface storage is ${fill}%${day4Fill != null ? ` (projected ${day4Fill}% on Day 4)` : ''}${rainCtx ? `; ${rainCtx}.` : '.'}`,
    solutions: [] as string[],
  };
}

const AQUAWATER_TABS: PortalTabItem[] = [
  { id: 'budget', label: 'Water Budget', icon: Waves },
  { id: 'predict', label: 'AquaPredict', icon: CloudRain, badge: 'AI' },
];

const REMOVED_METRIC_KEYS = new Set([
  'estimated_daily_demand_kl',
  'calibrated_storage_kl',
  'rainfall_30d_mm',
  'estimated_buffer_days',
]);

export const OfficerAquaWaterPage: React.FC = () => {
  const { activeTab, setActiveTab } = usePortalTab(AQUAWATER_TABS, 'budget');
  const { selectedVillage, selectedVillageId } = useVillage();
  const { guideAction } = useVoiceGuidance();
  const [data, setData] = useState<any>(null);
  const [forecast, setForecast] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(() => {
    try {
      return localStorage.getItem(WATER_SYNC_KEY);
    } catch {
      return null;
    }
  });
  const [refreshTick, setRefreshTick] = useState(0);

  const dist = selectedVillage?.location?.district || 'Srikakulam';

  const loadData = useCallback(async () => {
    if (!selectedVillageId) return;
    setError(null);
    const [b, f] = await Promise.all([
      portalApi.getAquaWaterBudget(selectedVillageId).catch((e: any) => {
        setError(e?.message || 'Unable to load AquaWater budget.');
        return null;
      }),
      v3Api.getWaterForecast(dist).catch(() => null),
    ]);
    setData(b);
    setForecast(f);
  }, [selectedVillageId, dist]);

  useEffect(() => {
    if (activeTab !== 'budget') return;
    loadData();
  }, [activeTab, loadData]);

  const handleSynchronise = async () => {
    setSyncing(true);
    setSyncMsg(null);
    guideAction('sync_started');
    try {
      let ok = true;
      const notes: string[] = [];
      try {
        const res = await v2Api.syncOpenMeteo(6);
        const wOk = res?.status === 'SYNC_SUCCESS' || res?.status === 'SYNC_PARTIAL';
        ok = ok && wOk;
        notes.push(wOk ? `Forecast synced (${res.synced_rows ?? 0} rows)` : `Forecast sync ${res?.status || 'FAILED'}`);
      } catch {
        ok = false;
        notes.push('Forecast API unreachable');
      }
      try {
        const gRes = await v2Api.syncGdacs();
        const gOk = gRes?.status === 'SYNC_SUCCESS';
        notes.push(gOk ? `Alerts checked (+${gRes.inserted_new ?? 0} new)` : `Alerts sync ${gRes?.status || 'FAILED'}`);
      } catch {
        notes.push('Alerts API unreachable');
      }
      await loadData();
      setRefreshTick((n) => n + 1);
      const stamp = new Date().toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      });
      setLastSyncedAt(stamp);
      try {
        localStorage.setItem(WATER_SYNC_KEY, stamp);
      } catch {}
      setSyncMsg({ ok, text: `${notes.join(' · ')} at ${stamp}.` });
      guideAction(ok ? 'sync_success' : 'sync_failed');
    } catch (e: any) {
      setSyncMsg({ ok: false, text: `Synchronise failed: ${e?.message || 'Unknown error'}` });
      guideAction('sync_failed');
    } finally {
      setSyncing(false);
    }
  };

  const rain30dVal: number | null =
    data?.metrics?.find((m: any) => m.key === 'rainfall_30d_mm')?.value ?? null;
  const scarcity = evaluateWaterScarcity(forecast, rain30dVal);
  const visibleMetrics = (data?.metrics || []).filter((m: any) => !REMOVED_METRIC_KEYS.has(m.key));

  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <ModuleHeroBanner
          image="river"
          eyebrow="Officer Portal · AquaWater"
          title="Water Budget & Forecast"
          subtitle={`${selectedVillage?.name || 'Village'} · Surface reservoirs, conservation structures, irrigation projects & forecasting.`}
          rightSlot={
            <div className="flex flex-col items-end gap-1">
              <button
                type="button"
                onClick={handleSynchronise}
                disabled={syncing}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-extrabold shadow-lg transition-colors cursor-pointer disabled:opacity-60"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
                {syncing ? 'Synchronising...' : 'Synchronise'}
              </button>
              <span className="text-[11px] text-cyan-100/90">
                Last synced: <strong className="text-white">{lastSyncedAt || 'Not synced yet'}</strong>
              </span>
            </div>
          }
        />
        {syncMsg && (
          <div
            className={`rounded-xl border px-3.5 py-2.5 text-xs flex items-center gap-2 ${
              syncMsg.ok
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                : 'border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300'
            }`}
          >
            {syncMsg.ok ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <AlertTriangle className="h-4 w-4 shrink-0" />}
            <span>{syncMsg.text}</span>
          </div>
        )}
        <PortalTabs tabs={AQUAWATER_TABS} activeTab={activeTab} onChange={setActiveTab} ariaLabel="AquaWater sections" />
      </div>

      {activeTab === 'predict' && <PredictPage />}

      {activeTab === 'budget' && (
        <div className="space-y-6">
          {scarcity && (
            <div
              className={`rounded-2xl p-5 border-2 shadow-lg transition-colors ${
                scarcity.status === 'scarcity'
                  ? 'bg-rose-500/15 border-rose-500/60 text-rose-950 dark:text-rose-100'
                  : scarcity.status === 'safe'
                  ? 'bg-emerald-500/15 border-emerald-500/60 text-emerald-950 dark:text-emerald-100'
                  : 'bg-amber-500/15 border-amber-500/50 text-amber-950 dark:text-amber-100'
              }`}
              role="status"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-start gap-3">
                  {scarcity.status === 'scarcity' ? (
                    <AlertTriangle className="h-6 w-6 text-rose-500 shrink-0 mt-0.5" />
                  ) : scarcity.status === 'safe' ? (
                    <CheckCircle2 className="h-6 w-6 text-emerald-500 shrink-0 mt-0.5" />
                  ) : (
                    <Info className="h-6 w-6 text-amber-500 shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-1">
                    <p className="text-[11px] font-bold uppercase tracking-wider opacity-80">
                      Water Scarcity Outlook (30-Day Projection)
                    </p>
                    <p className="text-base sm:text-lg font-extrabold leading-snug">
                      {scarcity.headline}
                    </p>
                    <p className="text-xs sm:text-sm opacity-90 leading-relaxed">
                      <strong>Reason:</strong> {scarcity.reason}
                    </p>
                  </div>
                </div>
                <DataLabelBadge label={scarcity.status === 'unavailable' ? 'Unavailable' : 'Model estimate'} />
              </div>

              {scarcity.status === 'scarcity' && scarcity.solutions.length > 0 && (
                <div className="mt-4 pt-3.5 border-t border-rose-500/30 space-y-2">
                  <p className="text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5 text-rose-800 dark:text-rose-200">
                    <Lightbulb className="h-4 w-4 text-amber-500 shrink-0" />
                    Possible Solutions to Prevent / Reduce Water Scarcity
                  </p>
                  <ul className="space-y-1.5 text-xs sm:text-[13px]">
                    {scarcity.solutions.map((sol, i) => (
                      <li key={i} className="flex items-start gap-2 leading-relaxed">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        <span>{sol}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {scarcity.status === 'safe' && (
                <p className="mt-3 pt-2.5 border-t border-emerald-500/30 text-[11px] opacity-85">
                  <strong>Preventive Tip:</strong> Continue regular leak checks, tank maintenance, and drip irrigation to keep reserves healthy.
                </p>
              )}
            </div>
          )}

          <Phase3AIPanel key={`water-ai-${refreshTick}`} mode="water" />
          <AquaWaterLivePanel key={`water-live-${refreshTick}`} initialDistrict={dist} />

          {error && (
            <div className="rounded-2xl border border-amber-400/60 bg-amber-50 dark:bg-amber-950/40 p-4 text-xs flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" /> {error}
            </div>
          )}

          {data && (
            <>
              {visibleMetrics.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {visibleMetrics.map((m: any) => (
                    <div key={m.key} className="rounded-2xl p-4 bg-white/85 dark:bg-[#0D253A]/90 border border-slate-200 dark:border-cyan-900/50">
                      <DataLabelBadge label={m.label} className="mb-2" />
                      <p className="text-[11px] font-semibold text-slate-500 dark:text-[#A7BACB] capitalize">{m.key.replace(/_/g, ' ')}</p>
                      <p className="text-xl font-extrabold mt-0.5">{m.value ?? '—'} {m.value != null ? m.unit : ''}</p>
                      <p className="text-[10px] text-slate-500 mt-1">{m.source}</p>
                    </div>
                  ))}
                </div>
              )}

              <div className="rounded-2xl p-5 bg-white/85 dark:bg-[#0D253A]/90 border border-slate-200 dark:border-cyan-900/50 text-xs">
                <h3 className="font-bold text-sm mb-2">Reservoirs & Conservation Structures Readiness</h3>
                <p className="text-slate-600 dark:text-[#A7BACB]">{data.phase_note}</p>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};
