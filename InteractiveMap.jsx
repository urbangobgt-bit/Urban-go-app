import { useEffect, useRef, useState, useMemo } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { AlertTriangle, MapPin, X } from 'lucide-react';
import { useI18n } from '../i18nContext';

// === CONSTANTS & HELPERS ===
const JOURNEY_DURATION_MS = 15 * 60 * 1000;
const SPAWN_INTERVAL_MS = 3 * 60 * 1000;
const DWELL_FIRST_MS = 15000;
const DWELL_STATION_MS = 8000;

const TRAIN_COLORS = [
  { bg: 'linear-gradient(135deg,#B30000,#E53935)', shadow: 'rgba(179,0,0,0.5)', solid: '#B30000', name: 'Rojo' },
  { bg: 'linear-gradient(135deg,#1565C0,#42A5F5)', shadow: 'rgba(21,101,192,0.5)', solid: '#1565C0', name: 'Azul' },
  { bg: 'linear-gradient(135deg,#2E7D32,#66BB6A)', shadow: 'rgba(46,125,50,0.5)', solid: '#2E7D32', name: 'Verde' },
  { bg: 'linear-gradient(135deg,#6A1B9A,#AB47BC)', shadow: 'rgba(106,27,154,0.5)', solid: '#6A1B9A', name: 'Morado' },
  { bg: 'linear-gradient(135deg,#E65100,#FF9800)', shadow: 'rgba(230,81,0,0.5)', solid: '#E65100', name: 'Naranja' },
  { bg: 'linear-gradient(135deg,#00838F,#26C6DA)', shadow: 'rgba(0,131,143,0.5)', solid: '#00838F', name: 'Cyan' },
];

const trainSvgStr = (stroke) => `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15.5V5a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v10.5"/><path d="m4 15.5 3.5 3.5h9l3.5-3.5"/><path d="M9 22v-3"/><path d="M15 22v-3"/><rect x="7" y="5" width="10" height="6" rx="1"/></svg>`;

const TRAIN_PULSE_CSS = `
  @keyframes trainPulse {
    0%, 100% { box-shadow: 0 4px 15px rgba(179,0,0,0.5); }
    50% { box-shadow: 0 4px 25px rgba(179,0,0,0.8), 0 0 40px rgba(229,57,53,0.3); }
  }
`;

const buildRouteTimeline = (stations) => {
  const dists = [];
  let totalDist = 0;
  for (let i = 0; i < stations.length - 1; i++) {
    const dx = stations[i + 1].lat - stations[i].lat;
    const dy = stations[i + 1].lng - stations[i].lng;
    dists.push(Math.sqrt(dx * dx + dy * dy));
    totalDist += dists[i];
  }
  const totalDwell = DWELL_FIRST_MS + (stations.length - 1) * DWELL_STATION_MS;
  const totalTravel = JOURNEY_DURATION_MS - totalDwell;
  const segs = [];
  let t = 0;
  for (let i = 0; i < stations.length; i++) {
    const dwell = i === 0 ? DWELL_FIRST_MS : DWELL_STATION_MS;
    segs.push({ s: t, e: t + dwell, type: 'dwell', idx: i });
    t += dwell;
    if (i < stations.length - 1) {
      const travel = (dists[i] / totalDist) * totalTravel;
      segs.push({ s: t, e: t + travel, type: 'travel', from: i, to: i + 1 });
      t += travel;
    }
  }
  return segs;
};

const getTrainState = (timeline, stations, elapsed) => {
  if (elapsed < 0 || elapsed >= JOURNEY_DURATION_MS) return null;
  for (const seg of timeline) {
    if (elapsed >= seg.s && elapsed < seg.e) {
      if (seg.type === 'dwell') {
        const st = stations[seg.idx];
        return { pos: [st.lat, st.lng], stIdx: seg.idx, phase: 'stopped', progress: elapsed / JOURNEY_DURATION_MS };
      } else {
        const t = (elapsed - seg.s) / (seg.e - seg.s);
        const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        const f = stations[seg.from], dest = stations[seg.to];
        return {
          pos: [f.lat + (dest.lat - f.lat) * eased, f.lng + (dest.lng - f.lng) * eased],
          stIdx: seg.from, nextIdx: seg.to, phase: 'moving',
          progress: elapsed / JOURNEY_DURATION_MS
        };
      }
    }
  }
  return null;
};

// === SUBCOMPONENTS ===
const StationPopup = ({ station, onClose, onShowDetail, dark, t: propT }) => {
  const { t: contextT } = useI18n();
  const t = propT || contextT;

  if (!station) return null;

  const statusColor = station.alert
    ? { bg: '#FFD600', text: '#1a1a1a' }
    : station.status === 'Cerrada'
      ? { bg: '#B30000', text: '#ffffff' }
      : { bg: '#2D8B3C', text: '#ffffff' };

  const locText = t(station.loc) || station.loc;
  const descText = t(station.desc) || station.desc;

  return (
    <div
      className="absolute inset-0 z-[2000] flex items-end justify-center pb-4 px-3"
      onClick={onClose}
    >
      <div
        className={`w-full rounded-[1.75rem] overflow-hidden shadow-2xl border popup-in transition-colors ${dark ? 'bg-zinc-900 border-zinc-700' : 'bg-white border-zinc-200'}`}
        onClick={e => e.stopPropagation()}
      >
        <div className="relative h-36 overflow-hidden bg-zinc-200 dark:bg-zinc-800">
          <img
            src={station.img || '/Corredor central.jfif'}
            className="absolute inset-0 w-full h-full object-cover block"
            alt={station.name}
            onError={e => { if(!e.target.dataset.fallback) { e.target.dataset.fallback = "true"; e.target.src = '/Corredor central.jfif'; } }}
            style={{ filter: 'brightness(0.92)' }}
          />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.3) 50%, rgba(0,0,0,0.05) 100%)' }} />
          <button onClick={onClose} className="absolute top-3 right-3 w-7 h-7 bg-black/50 rounded-full flex items-center justify-center text-white backdrop-blur-sm hover:bg-black/70 transition-colors">
            <X size={14} />
          </button>
          <div className="absolute bottom-3 left-4 right-14">
            <span className="text-[9px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest shadow-md" style={{ background: statusColor.bg, color: statusColor.text }}>
              {station.alert ? '⚠️ ' : ''}{station.status}
            </span>
            <p className="font-black text-white text-sm mt-1.5 leading-tight drop-shadow-md">{station.name}</p>
          </div>
          <div className="absolute top-3 left-4 bg-black/55 backdrop-blur-sm rounded-xl px-3 py-1.5 flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-[#B30000] rounded-full animate-pulse" />
            <span className="text-white font-black text-sm leading-none">{station.progress}</span>
            <span className="text-white/70 text-[9px] font-bold uppercase tracking-widest">{t("map_progress", "AVANCE")}</span>
          </div>
        </div>
        <div className="p-4 space-y-3">
          <div className="flex items-center gap-2">
            <MapPin size={13} className="text-[#B30000] flex-shrink-0" />
            <span className={`text-xs font-bold ${dark ? 'text-zinc-300' : 'text-zinc-600'}`}>{locText}</span>
          </div>
          <p className={`text-xs font-medium leading-relaxed ${dark ? 'text-zinc-300' : 'text-zinc-600'}`}>{descText}</p>
          <div>
            <div className={`w-full h-2 rounded-full overflow-hidden ${dark ? 'bg-zinc-700' : 'bg-zinc-200'}`}>
              <div className="h-full bg-gradient-to-r from-[#B30000] to-[#E53935] rounded-full transition-all duration-700" style={{ width: station.progress }} />
            </div>
          </div>
          <button onClick={() => { onShowDetail(station); onClose(); }} className="w-full bg-gradient-to-r from-[#B30000] to-[#8E0000] text-white py-3 rounded-xl font-black text-[10px] uppercase tracking-widest active:scale-95 transition-transform shadow-md flex items-center justify-center gap-2">
            Ver Ficha Completa
          </button>
        </div>
      </div>
    </div>
  );
};

// === MAIN COMPONENT ===
const InteractiveMap = ({ stations = [], onShowDetail, dark, t: propT }) => {
  const { t: contextT } = useI18n();
  const t = propT || contextT;
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const markersRef = useRef([]);

  // States
  const [activeTrains, setActiveTrains] = useState(() => [{ id: 1, num: 1, colorIdx: 0, startTime: Date.now() - 11000 }]);
  const [tick, setTick] = useState(() => Date.now());
  const trainCounterRef = useRef(1);
  const [selectedStation, setSelectedStation] = useState(null);
  const [liveStation, setLiveStation] = useState(null);
  const prevStIdxRef = useRef(null);
  
  const [showDisclaimer, setShowDisclaimer] = useState(true);
  const [layers, setLayers] = useState({ cierres: true, desvios: true, obras: true });
  const [selectedClosure, setSelectedClosure] = useState(null);

  const cierresLines = [
    { id: 'c1', name: 'map_closure_caracas_name', desc: 'map_closure_caracas_desc', date: '2024-05-01', time: '24 hrs', detour: 'map_closure_caracas_detour', color: '#B30000', dash: '10, 10', positions: [[4.6470, -74.0630], [4.6640, -74.0610]] },
    { id: 'c2', name: 'map_closure_mayo_name', desc: 'map_closure_mayo_desc', date: '2024-06-15', time: '10pm - 4am', detour: 'map_closure_mayo_detour', color: '#B30000', dash: '10, 10', positions: [[4.580, -74.140], [4.590, -74.130]] }
  ];
  const desviosLines = [
    { id: 'd1', name: 'Desvío NQS', color: '#2D8B3C', positions: [[4.6470, -74.0730], [4.6640, -74.0710]] }
  ];

  const timeline = useMemo(() => buildRouteTimeline(stations), [stations]);

  // Train Simulation
  useEffect(() => {
    const spawner = setInterval(() => {
      const now = Date.now();
      trainCounterRef.current += 1;
      const num = trainCounterRef.current;
      setActiveTrains(prev => [
        ...prev.filter(t => now - t.startTime < JOURNEY_DURATION_MS),
        { id: num, num, colorIdx: (num - 1) % TRAIN_COLORS.length, startTime: now }
      ]);
    }, SPAWN_INTERVAL_MS);

    const ticker = setInterval(() => {
      const now = Date.now();
      setTick(now);
      setActiveTrains(prev => prev.filter(t => now - t.startTime < JOURNEY_DURATION_MS));
    }, 50);

    return () => { clearInterval(spawner); clearInterval(ticker); };
  }, []);

  const trainStates = activeTrains.map(t => {
    const elapsed = tick - t.startTime;
    const state = getTrainState(timeline, stations, elapsed);
    return state ? { ...t, ...state } : null;
  }).filter(Boolean);

  // Live Station Banner
  useEffect(() => {
    const first = trainStates.find(t => t.phase === 'stopped');
    if (first) {
      const idx = first.stIdx;
      if (idx !== prevStIdxRef.current) {
        prevStIdxRef.current = idx;
        const st = stations[idx];
        if (st) {
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setLiveStation(st);
          const tm = setTimeout(() => setLiveStation(null), 5000);
          return () => clearTimeout(tm);
        }
      }
    }
  }, [trainStates, stations]);

  const lastSpawn = activeTrains.length > 0 ? Math.max(...activeTrains.map(t => t.startTime)) : tick;
  const nextIn = Math.max(0, SPAWN_INTERVAL_MS - (tick - lastSpawn));
  const nextMin = Math.floor(nextIn / 60000);
  const nextSec = Math.floor((nextIn % 60000) / 1000);

  // Fallback map translations if t is not provided
  const translate = t || ((key) => key);

  // === NATIVE LEAFLET MOUNTING ===
  useEffect(() => {
    if (!mapRef.current) return;

    if (mapInstance.current) {
      mapInstance.current.remove();
      mapInstance.current = null;
    }

    // Fix icons globally
    delete L.Icon.Default.prototype._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
      iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    });

    const map = L.map(mapRef.current, {
      center: [4.6097, -74.0817],
      zoom: 13,
      zoomControl: false,
      attributionControl: false
    });
    
    mapInstance.current = map;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { 
      maxZoom: 19, 
      attribution: 'OpenStreetMap' 
    }).addTo(map);

    // Force recalculation
    const ro = new ResizeObserver(() => {
      if (mapInstance.current) {
        mapInstance.current.invalidateSize();
      }
    });
    ro.observe(mapRef.current);

    setTimeout(() => {
      if (mapInstance.current) {
        mapInstance.current.invalidateSize();
      }
    }, 250);

    return () => {
      ro.disconnect();
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, []);

  // === RENDER LAYERS ON MAP ===
  useEffect(() => {
    const map = mapInstance.current;
    if (!map) return;

    // Clear previous markers/lines
    markersRef.current.forEach(layer => map.removeLayer(layer));
    markersRef.current = [];

    // 1. Viaduct Line
    const line1 = stations.map(s => [s.lat, s.lng]);
    if (line1.length > 0) {
      const mainLine = L.polyline(line1, { color: '#B30000', weight: 6, opacity: 0.9 }).addTo(map);
      markersRef.current.push(mainLine);
    }

    // 2. Cierres
    if (layers.cierres) {
      cierresLines.forEach(c => {
        const poly = L.polyline(c.positions, { color: c.color, weight: 8, dashArray: c.dash }).addTo(map);
        poly.on('click', () => setSelectedClosure(c));
        markersRef.current.push(poly);
      });
    }

    // 3. Desvios
    if (layers.desvios) {
      desviosLines.forEach(d => {
        const poly = L.polyline(d.positions, { color: d.color, weight: 6, opacity: 0.8 }).addTo(map);
        markersRef.current.push(poly);
      });
    }

    // 4. Stations
    const visibleStations = layers.obras ? stations : stations.filter(s => s.status !== 'En obra' && s.status !== 'Cerrada');
    visibleStations.forEach(s => {
      const iconHtml = `<div class="relative" style="cursor:pointer; pointer-events: auto;"><div style="width:24px;height:24px;border-radius:50%;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.35);display:flex;align-items:center;justify-content:center;background:${s.alert ? '#FFD600' : s.status === 'Cerrada' ? '#B30000' : '#2D8B3C'}"><div style="width:8px;height:8px;background:white;border-radius:50%"></div></div></div>`;
      
      const icon = L.divIcon({
        className: 'custom-station-marker',
        html: iconHtml,
        iconSize: [24, 24], 
        iconAnchor: [12, 12]
      });

      const marker = L.marker([s.lat, s.lng], { icon }).addTo(map);
      marker.on('click', () => setSelectedStation(s));
      markersRef.current.push(marker);
    });

  }, [stations, layers.cierres, layers.desvios, layers.obras]);

  // === RENDER TRAINS ON MAP (HIGH FREQUENCY) ===
  useEffect(() => {
    const map = mapInstance.current;
    if (!map) return;

    // Remove previous trains
    if (!map._trainMarkers) map._trainMarkers = [];
    map._trainMarkers.forEach(m => map.removeLayer(m));
    map._trainMarkers = [];

    const movingIconsArr = TRAIN_COLORS.map(c => L.divIcon({
      className: '',
      html: `<div style="display:flex;align-items:center;justify-content:center;width:32px;height:32px;background:${c.bg};border-radius:50%;border:3px solid white;box-shadow:0 4px 12px ${c.shadow};animation:trainPulse 1.5s ease-in-out infinite">${trainSvgStr('white')}</div>`,
      iconSize: [32, 32], iconAnchor: [16, 16]
    }));

    const stoppedIconHtml = L.divIcon({
      className: '',
      html: `<div style="display:flex;align-items:center;justify-content:center;width:32px;height:32px;background:linear-gradient(135deg,#FFD600,#FFA000);border-radius:50%;border:3px solid white;box-shadow:0 4px 12px rgba(255,214,0,0.5)">${trainSvgStr('#333')}</div>`,
      iconSize: [32, 32], iconAnchor: [16, 16]
    });

    trainStates.forEach(tState => {
      const icon = tState.phase === 'stopped' ? stoppedIconHtml : movingIconsArr[tState.colorIdx];
      const marker = L.marker(tState.pos, { icon, zIndexOffset: 1000 }).addTo(map);
      map._trainMarkers.push(marker);
    });

  }, [trainStates]);

  const [isLayersOpen, setIsLayersOpen] = useState(false);
  const [isLegendOpen, setIsLegendOpen] = useState(false);
  const [isTrainsInfoOpen, setIsTrainsInfoOpen] = useState(false);
  const [isLiveDismissed, setIsLiveDismissed] = useState(false);

  // Reset dismissal if station changes
  useEffect(() => {
    if (liveStation) {
      setIsLiveDismissed(false);
    }
  }, [liveStation?.name]);

  return (
    <div className="h-[calc(100vh-140px)] md:h-[calc(100vh-120px)] w-full flex flex-col relative rounded-3xl overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500 border shadow-md">
      <style>{TRAIN_PULSE_CSS}</style>
      
      {/* Map Container occupying 100% of the viewport container */}
      <div 
        ref={mapRef} 
        style={{ height: '100%', width: '100%', zIndex: 1, position: 'absolute', top: 0, left: 0 }}
      />

      {/* ── TOP FLOATING BAR: TITLE & TOGGLE PILLS ── */}
      <div className="absolute top-3 left-3 right-3 z-[1000] flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        {/* Title pill */}
        <div className={`pointer-events-auto backdrop-blur-xl px-3 py-1 sm:py-1.5 rounded-full border shadow-lg flex items-center gap-1.5 sm:gap-2 transition-all ${dark ? 'bg-zinc-950/85 border-zinc-800 text-white' : 'bg-white/90 border-zinc-200 text-zinc-900'}`}>
          <div className="w-2 h-2 rounded-full bg-[#B30000] animate-pulse" />
          <span className="text-[11px] sm:text-xs font-black italic tracking-tight">Mapa <span className="text-[#B30000]">L1 2026</span></span>
        </div>

        {/* Action Pills */}
        <div className="pointer-events-auto flex items-center gap-1 sm:gap-1.5 flex-wrap">
          {/* Trains Status Pill */}
          <button
            onClick={() => { setIsTrainsInfoOpen(v => !v); setIsLayersOpen(false); setIsLegendOpen(false); }}
            className={`backdrop-blur-xl px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full border shadow-lg text-[9px] font-black uppercase tracking-wider flex items-center gap-1 sm:gap-1.5 transition-all active:scale-95 ${
              isTrainsInfoOpen
                ? 'bg-[#B30000] text-white border-[#B30000]'
                : dark ? 'bg-zinc-950/85 border-zinc-800 text-zinc-300 hover:text-white' : 'bg-white/90 border-zinc-200 text-zinc-700 hover:text-zinc-900'
            }`}
          >
            <span>🚇 {trainStates.length}</span>
            <span className="hidden sm:inline">· {nextMin}:{String(nextSec).padStart(2, '0')}</span>
          </button>

          {/* Layers Pill */}
          <button
            onClick={() => { setIsLayersOpen(v => !v); setIsTrainsInfoOpen(false); setIsLegendOpen(false); }}
            className={`backdrop-blur-xl px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full border shadow-lg text-[9px] font-black uppercase tracking-wider flex items-center gap-1 sm:gap-1.5 transition-all active:scale-95 ${
              isLayersOpen
                ? 'bg-[#B30000] text-white border-[#B30000]'
                : dark ? 'bg-zinc-950/85 border-zinc-800 text-zinc-300 hover:text-white' : 'bg-white/90 border-zinc-200 text-zinc-700 hover:text-zinc-900'
            }`}
          >
            <span>🥞 <span className="hidden sm:inline">Capas</span></span>
          </button>

          {/* Legend Pill */}
          <button
            onClick={() => { setIsLegendOpen(v => !v); setIsLayersOpen(false); setIsTrainsInfoOpen(false); }}
            className={`backdrop-blur-xl px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full border shadow-lg text-[9px] font-black uppercase tracking-wider flex items-center gap-1 sm:gap-1.5 transition-all active:scale-95 ${
              isLegendOpen
                ? 'bg-[#B30000] text-white border-[#B30000]'
                : dark ? 'bg-zinc-950/85 border-zinc-800 text-zinc-300 hover:text-white' : 'bg-white/90 border-zinc-200 text-zinc-700 hover:text-zinc-900'
            }`}
          >
            <span>ℹ️ <span className="hidden sm:inline">Leyenda</span></span>
          </button>
        </div>
      </div>

      {/* ── FLOATING EXPANDED PANELS (LAYER, LEGEND, TRAIN DETAILS) ── */}
      <div className="absolute top-12 sm:top-14 left-3 right-3 z-[1000] flex flex-col gap-2 pointer-events-none">
        {/* Live station floating alert - Ultra Slim & Minimizable */}
        {liveStation && !isLiveDismissed && (
          <div className="pointer-events-auto self-start backdrop-blur-xl bg-[#B30000]/95 text-white border border-red-400/40 rounded-full py-1 px-3 shadow-xl flex items-center gap-2 max-w-[90vw] sm:max-w-xs popup-in">
            <span className="text-xs flex-shrink-0 animate-pulse">🚉</span>
            <div className="min-w-0 flex-1 flex items-center gap-1.5 overflow-hidden">
              <span className="text-[8px] font-black uppercase tracking-wider text-white/80 shrink-0 hidden sm:inline">{translate('map_train_arriving')}:</span>
              <span className="font-black text-[10px] sm:text-xs leading-tight truncate">{liveStation.name}</span>
            </div>
            <span className="text-[9px] font-black bg-white/20 px-1.5 py-0.5 rounded-md flex-shrink-0">{liveStation.progress}</span>
            <button 
              onClick={() => setIsLiveDismissed(true)} 
              className="w-4 h-4 rounded-full bg-black/20 hover:bg-black/40 flex items-center justify-center text-white/80 hover:text-white transition-colors ml-0.5" 
              title="Ocultar aviso"
            >
              <X size={10} />
            </button>
          </div>
        )}

        {/* Floating Expandable: Trains Info */}
        {isTrainsInfoOpen && (
          <div className={`pointer-events-auto p-3 rounded-2xl backdrop-blur-xl border shadow-2xl popup-in max-w-xs space-y-2 ${dark ? 'bg-zinc-950/95 border-zinc-800 text-white' : 'bg-white/95 border-zinc-200 text-zinc-900'}`}>
            <div className="flex justify-between items-center pb-1 border-b border-zinc-500/20">
              <span className="text-[9px] font-black uppercase tracking-widest text-zinc-400">{translate('simulacion_auto')}</span>
              <button onClick={() => setIsTrainsInfoOpen(false)} className="text-zinc-400 text-xs hover:text-white">✕</button>
            </div>
            <div className="flex justify-between items-center text-[10px] font-bold">
              <span>{translate('map_next_train')}</span>
              <span className="text-[#B30000] font-black">{nextMin}:{String(nextSec).padStart(2, '0')}</span>
            </div>
            <div className="space-y-1.5 max-h-40 overflow-y-auto no-scroll pt-1">
              {trainStates.map(tState => {
                const st = stations[tState.stIdx];
                const c = TRAIN_COLORS[tState.colorIdx];
                const pct = Math.round(tState.progress * 100);
                return (
                  <div key={tState.id} className={`rounded-xl px-2.5 py-1.5 border flex items-center gap-2 ${dark ? 'bg-zinc-900 border-zinc-800' : 'bg-zinc-50 border-zinc-200'}`}>
                    <div className={`w-2 h-2 rounded-full flex-shrink-0 ${tState.phase === 'moving' ? 'animate-pulse' : ''}`} style={{ background: tState.phase === 'stopped' ? '#FFD600' : c.solid }} />
                    <div className="min-w-0 flex-1 flex justify-between items-center">
                      <span className="text-[9px] font-black uppercase">{translate('map_train')} {tState.num}</span>
                      <span className={`text-[8px] font-bold ${dark ? 'text-zinc-400' : 'text-zinc-600'}`}>
                        {tState.phase === 'stopped' ? `🚉 ${st?.code}` : `🚆 → ${stations[tState.nextIdx]?.code || ''}`} · {pct}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Floating Expandable: Layers Panel */}
        {isLayersOpen && (
          <div className={`pointer-events-auto self-end p-3 rounded-2xl backdrop-blur-xl border shadow-2xl popup-in flex flex-col gap-1.5 max-w-[220px] ${dark ? 'bg-zinc-950/95 border-zinc-800' : 'bg-white/95 border-zinc-200'}`}>
            <div className="flex justify-between items-center pb-1 border-b border-zinc-500/20">
              <span className="text-[9px] font-black uppercase tracking-widest text-zinc-400">Capas Visibles</span>
              <button onClick={() => setIsLayersOpen(false)} className="text-zinc-400 text-xs hover:text-white">✕</button>
            </div>
            <button
              onClick={() => setLayers(l => ({...l, cierres: !l.cierres}))}
              className={`px-2.5 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-wider text-left transition-colors border flex items-center justify-between ${layers.cierres ? (dark ? 'bg-red-950/40 text-red-400 border-red-500/40' : 'bg-red-50 text-red-700 border-red-300') : (dark ? 'bg-zinc-900 text-zinc-500 border-zinc-800' : 'bg-zinc-100 text-zinc-400 border-zinc-200')}`}
            >
              <span>🔴 {translate('map_active_closures')}</span>
              <span>{layers.cierres ? '✓' : ''}</span>
            </button>
            <button
              onClick={() => setLayers(l => ({...l, desvios: !l.desvios}))}
              className={`px-2.5 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-wider text-left transition-colors border flex items-center justify-between ${layers.desvios ? (dark ? 'bg-green-950/40 text-green-400 border-green-500/40' : 'bg-green-50 text-green-700 border-green-300') : (dark ? 'bg-zinc-900 text-zinc-500 border-zinc-800' : 'bg-zinc-100 text-zinc-400 border-zinc-200')}`}
            >
              <span>🟢 {translate('map_alternate_routes')}</span>
              <span>{layers.desvios ? '✓' : ''}</span>
            </button>
            <button
              onClick={() => setLayers(l => ({...l, obras: !l.obras}))}
              className={`px-2.5 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-wider text-left transition-colors border flex items-center justify-between ${layers.obras ? (dark ? 'bg-amber-950/40 text-amber-400 border-amber-500/40' : 'bg-amber-50 text-amber-700 border-amber-300') : (dark ? 'bg-zinc-900 text-zinc-500 border-zinc-800' : 'bg-zinc-100 text-zinc-400 border-zinc-200')}`}
            >
              <span>🚧 {translate('map_stations_under_construction')}</span>
              <span>{layers.obras ? '✓' : ''}</span>
            </button>
          </div>
        )}

        {/* Floating Expandable: Legend Panel */}
        {isLegendOpen && (
          <div className={`pointer-events-auto self-end p-3 rounded-2xl backdrop-blur-xl border shadow-2xl popup-in text-[9px] font-black uppercase space-y-2 max-w-[200px] ${dark ? 'bg-zinc-950/95 text-zinc-200 border-zinc-800' : 'bg-white/95 text-zinc-900 border-zinc-200'}`}>
            <div className="flex justify-between items-center pb-1 border-b border-zinc-500/20">
              <span className="text-[9px] font-black uppercase tracking-widest text-zinc-400">Convenciones</span>
              <button onClick={() => setIsLegendOpen(false)} className="text-zinc-400 text-xs hover:text-white">✕</button>
            </div>
            <div className="flex items-center gap-2"><div className="w-2.5 h-2.5 bg-[#2D8B3C] rounded-full flex-shrink-0" /><span>{translate('map_active_work')}</span></div>
            <div className="flex items-center gap-2"><div className="w-2.5 h-2.5 bg-[#FFD600] rounded-full flex-shrink-0" /><span>{translate('map_alert')}</span></div>
            <div className="flex items-center gap-2"><div className="w-2.5 h-2.5 bg-[#B30000] rounded-full flex-shrink-0" /><span>{translate('map_closure')}</span></div>
            <div className="flex items-center gap-2 pt-1 border-t border-zinc-500/20">
              <div className="w-2.5 h-2.5 bg-[#B30000] rounded-full animate-pulse flex-shrink-0" />
              <span>{trainStates.length} {translate('map_trains')}</span>
            </div>
          </div>
        )}
      </div>

      {/* ── BOTTOM OVERLAYS: SIMULATION DISCLAIMER / CLOSURES / BOTTOM SHEET ── */}
      {showDisclaimer && (
        <div className="absolute bottom-3 left-3 right-3 sm:right-auto z-[1000] backdrop-blur-xl bg-zinc-950/85 border border-amber-500/40 rounded-2xl p-2.5 sm:p-3 shadow-xl max-w-sm flex items-start gap-2 text-white">
          <AlertTriangle className="text-amber-500 shrink-0 mt-0.5" size={15} />
          <p className="text-[10px] sm:text-xs text-zinc-200 leading-tight pr-3 break-words">
            <strong className="text-amber-400">{(translate('aviso_simulacion') || '').split(':')[0] || 'Aviso'}:</strong> {(translate('map_sim_warning') || '').split(':').slice(1).join(':').trim() || translate('map_sim_warning')}
          </p>
          <button onClick={() => setShowDisclaimer(false)} className="text-zinc-400 hover:text-white flex-shrink-0">
            <X size={13} />
          </button>
        </div>
      )}

      {/* Cierres Popup Overlay */}
      {selectedClosure && (
        <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[2000] w-[90%] max-w-xs backdrop-blur-xl border rounded-2xl p-4 shadow-2xl popup-in ${dark ? 'bg-zinc-900/95 border-zinc-700' : 'bg-white/95 border-zinc-200'}`}>
          <button onClick={() => setSelectedClosure(null)} className={`absolute top-3 right-3 ${dark ? 'text-zinc-400 hover:text-white' : 'text-zinc-500 hover:text-zinc-900'}`}><X size={16}/></button>
          <h3 className={`font-black text-xs sm:text-sm mb-1 ${dark ? 'text-white' : 'text-zinc-900'}`}>{translate(selectedClosure.name)}</h3>
          <p className={`text-[10px] sm:text-xs mb-3 ${dark ? 'text-zinc-400' : 'text-zinc-600'}`}>{translate(selectedClosure.desc)}</p>
          <div className="space-y-1.5 text-[9px] font-bold uppercase tracking-widest">
            <div className="flex justify-between"><span className={dark ? 'text-zinc-500' : 'text-zinc-400'}>{translate('map_start')}</span><span className={dark ? 'text-zinc-200' : 'text-zinc-700'}>{selectedClosure.date}</span></div>
            <div className="flex justify-between"><span className={dark ? 'text-zinc-500' : 'text-zinc-400'}>{translate('map_schedule')}</span><span className={dark ? 'text-zinc-200' : 'text-zinc-700'}>{selectedClosure.time}</span></div>
            <div className="flex justify-between"><span className={dark ? 'text-zinc-500' : 'text-zinc-400'}>{translate('map_detour')}</span><span className="text-[#2D8B3C] font-black">{translate(selectedClosure.detour)}</span></div>
          </div>
        </div>
      )}

      {/* Station Popup / Bottom Sheet */}
      {selectedStation && (
        <StationPopup
          station={selectedStation}
          onClose={() => setSelectedStation(null)}
          onShowDetail={onShowDetail}
          dark={dark}
          t={translate}
        />
      )}
    </div>
  );
};

export default InteractiveMap;
