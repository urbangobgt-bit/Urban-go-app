import { useEffect, useRef, useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { AlertTriangle, MapPin, X, Info, Layers, Compass, CheckCircle2 } from 'lucide-react';
import { useI18n } from '../i18nContext';
import { CAPAS_MAPA_METRO } from '../data/metroOfficialData';

// === CONSTANTS & HELPERS ===
const DISPATCH_INTERVAL_MS = 30000;  // Despacho exacto cada 30 segundos
const JOURNEY_DURATION_MS = 180000; // Recorrido completo por las 16 estaciones en 3 minutos (180s)

const TRAIN_COLORS = [
  { bg: 'linear-gradient(135deg,#B30000,#E53935)', shadow: 'rgba(179,0,0,0.5)', solid: '#B30000', name: 'Rojo' },
  { bg: 'linear-gradient(135deg,#1565C0,#42A5F5)', shadow: 'rgba(21,101,192,0.5)', solid: '#1565C0', name: 'Azul' },
  { bg: 'linear-gradient(135deg,#2E7D32,#66BB6A)', shadow: 'rgba(46,125,50,0.5)', solid: '#2E7D32', name: 'Verde' },
  { bg: 'linear-gradient(135deg,#6A1B9A,#AB47BC)', shadow: 'rgba(106,27,154,0.5)', solid: '#6A1B9A', name: 'Morado' },
  { bg: 'linear-gradient(135deg,#E65100,#FF9800)', shadow: 'rgba(230,81,0,0.5)', solid: '#E65100', name: 'Naranja' },
  { bg: 'linear-gradient(135deg,#00838F,#26C6DA)', shadow: 'rgba(0,131,143,0.5)', solid: '#00838F', name: 'Cyan' },
];

const DEFAULT_16_STATIONS = [
  { id: 1,  code: 'E1',  name: 'E1 - Patio Taller Bosa / Gibraltar', loc: 'st_loc_bosa',      lat: 4.6095, lng: -74.1780, status: 'En obra', progress: '91%', alert: false },
  { id: 2,  code: 'E2',  name: 'E2 - Av. Villavicencio',              loc: 'st_loc_kennedy',   lat: 4.6180, lng: -74.1680, status: 'En obra', progress: '37%', alert: false },
  { id: 3,  code: 'E3',  name: 'E3 - Av. Boyacá',                     loc: 'st_loc_kennedy',   lat: 4.6230, lng: -74.1580, status: 'En obra', progress: '34%', alert: false },
  { id: 4,  code: 'E4',  name: 'E4 - Américas',                       loc: 'st_loc_kennedy',   lat: 4.6260, lng: -74.1460, status: 'En obra', progress: '31%', alert: false },
  { id: 5,  code: 'E5',  name: 'E5 - Av. Las Américas',               loc: 'st_loc_kennedy',   lat: 4.6290, lng: -74.1340, status: 'En obra', progress: '28%', alert: false },
  { id: 6,  code: 'E6',  name: 'E6 - Américas / NQS',                 loc: 'st_loc_kennedy',   lat: 4.6310, lng: -74.1200, status: 'En obra', progress: '25%', alert: false },
  { id: 7,  code: 'E7',  name: 'E7 - Av. Primero de Mayo',            loc: 'st_loc_puente',    lat: 4.6260, lng: -74.1060, status: 'En obra', progress: '22%', alert: false },
  { id: 8,  code: 'E8',  name: 'E8 - Puente Aranda',                  loc: 'st_loc_puente',    lat: 4.6240, lng: -74.0940, status: 'En obra', progress: '20%', alert: false },
  { id: 9,  code: 'E9',  name: 'E9 - Ferrocarril',                    loc: 'st_loc_puente',    lat: 4.6210, lng: -74.0820, status: 'En obra', progress: '18%', alert: false },
  { id: 10, code: 'E10', name: 'E10 - Calle 1 / Caracas',             loc: 'st_loc_martires',  lat: 4.6180, lng: -74.0720, status: 'En obra', progress: '17%', alert: false },
  { id: 11, code: 'E11', name: 'E11 - Calle 3 / Caracas',             loc: 'st_loc_martires',  lat: 4.6210, lng: -74.0700, status: 'Cerrada', progress: '16%', alert: false },
  { id: 12, code: 'E12', name: 'E12 - Av. Jiménez',                   loc: 'st_loc_santafe',   lat: 4.6270, lng: -74.0660, status: 'Cerrada', progress: '15%', alert: false },
  { id: 13, code: 'E13', name: 'E13 - Calle 26',                      loc: 'st_loc_santafe',   lat: 4.6360, lng: -74.0640, status: 'Cerrada', progress: '14%', alert: false },
  { id: 14, code: 'E14', name: 'E14 - Calle 39 / Caracas',            loc: 'st_loc_teusaquillo', lat: 4.6470, lng: -74.0630, status: 'Cerrada', progress: '13%', alert: false },
  { id: 15, code: 'E15', name: 'E15 - Calle 57 / Caracas',            loc: 'st_loc_chapinero', lat: 4.6560, lng: -74.0620, status: 'Cerrada', progress: '13%', alert: false },
  { id: 16, code: 'E16', name: 'E16 - Intercambiador Calle 72',       loc: 'st_loc_barrios',   lat: 4.6640, lng: -74.0610, status: 'Cerrada', progress: '93%', alert: false },
];

const TRAIN_PULSE_CSS = `
  @keyframes trainPulse {
    0%, 100% { box-shadow: 0 4px 15px rgba(179,0,0,0.5); }
    50% { box-shadow: 0 4px 25px rgba(179,0,0,0.8), 0 0 40px rgba(229,57,53,0.3); }
  }
`;

// Helper: Calculate normalized proportional progress times between stations
const calculateNormalizedTimes = (stations) => {
  const dists = [];
  let totalDist = 0;
  for (let i = 0; i < stations.length - 1; i++) {
    const dx = stations[i + 1].lat - stations[i].lat;
    const dy = stations[i + 1].lng - stations[i].lng;
    const d = Math.sqrt(dx * dx + dy * dy);
    dists.push(d);
    totalDist += d;
  }
  const times = [0];
  let acc = 0;
  for (let i = 0; i < dists.length; i++) {
    acc += dists[i];
    times.push(totalDist > 0 ? acc / totalDist : (i + 1) / (stations.length - 1));
  }
  return { dists, totalDist, times };
};

// === COMPONENTE MARCADOR DE TREN FLUIDO CON FRAMER MOTION ===
const TrainMotionMarker = ({
  train,
  stations,
  map,
  mapVersion,
  onComplete,
  onSelect,
  dark
}) => {
  const { pathPoints, times, duration } = useMemo(() => {
    if (!map || !stations || stations.length < 2) {
      return { pathPoints: [], times: [0, 1], duration: JOURNEY_DURATION_MS / 1000 };
    }

    const elapsed = Date.now() - train.startTime;
    const progress = Math.min(0.999, Math.max(0, elapsed / JOURNEY_DURATION_MS));
    const remDur = Math.max(0.5, (JOURNEY_DURATION_MS - elapsed) / 1000);

    const { times: fullTimes } = calculateNormalizedTimes(stations);

    // If train has just spawned (or initial mount with low elapsed)
    if (progress <= 0.02) {
      const pts = stations.map(s => map.latLngToLayerPoint([s.lat, s.lng]));
      return { pathPoints: pts, times: fullTimes, duration: JOURNEY_DURATION_MS / 1000 };
    }

    // If map was zoomed/panned during flight, resume from interpolated coordinate
    let segIdx = 0;
    for (let i = 0; i < fullTimes.length - 1; i++) {
      if (progress >= fullTimes[i] && progress <= fullTimes[i + 1]) {
        segIdx = i;
        break;
      }
    }

    const span = fullTimes[segIdx + 1] - fullTimes[segIdx] || 0.001;
    const tSeg = Math.max(0, Math.min(1, (progress - fullTimes[segIdx]) / span));
    const curLat = stations[segIdx].lat + (stations[segIdx + 1].lat - stations[segIdx].lat) * tSeg;
    const curLng = stations[segIdx].lng + (stations[segIdx + 1].lng - stations[segIdx].lng) * tSeg;

    const remainingCoords = [{ lat: curLat, lng: curLng }, ...stations.slice(segIdx + 1)];
    const pts = remainingCoords.map(c => map.latLngToLayerPoint([c.lat, c.lng]));
    const { times: remTimes } = calculateNormalizedTimes(remainingCoords);

    return { pathPoints: pts, times: remTimes, duration: remDur };
  }, [train.startTime, stations, map, mapVersion]);

  if (pathPoints.length < 2) return null;

  // Offset by half marker size (18px) to mathematically center the train on the viaduct line
  const xs = pathPoints.map(p => p.x - 18);
  const ys = pathPoints.map(p => p.y - 18);

  const c = TRAIN_COLORS[train.colorIdx % TRAIN_COLORS.length];

  return (
    <motion.div
      key={`${train.id}-${mapVersion}`}
      initial={{
        x: xs[0],
        y: ys[0],
        opacity: 0,
        scale: 0.7,
      }}
      animate={{
        x: xs,
        y: ys,
        opacity: 1,
        scale: 1,
      }}
      exit={{
        opacity: 0,
        scale: 0.3,
        transition: { duration: 0.6 }
      }}
      transition={{
        x: { duration: duration, ease: 'linear', times: times },
        y: { duration: duration, ease: 'linear', times: times },
        opacity: { duration: 0.8, ease: 'easeOut' },
        scale: { duration: 0.8, ease: 'easeOut' },
      }}
      onAnimationComplete={() => onComplete(train.id)}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(train);
      }}
      className="absolute cursor-pointer pointer-events-auto select-none group"
      style={{
        left: 0,
        top: 0,
        width: 36,
        height: 36,
        zIndex: 650,
      }}
      title={`Tren M-${String(train.num).padStart(2, '0')} (Gibraltar ➔ Calle 72)`}
    >
      {/* Outer Pulse Wave */}
      <motion.div
        animate={{ scale: [1, 1.7, 1], opacity: [0.5, 0, 0.5] }}
        transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute inset-0 rounded-full bg-red-600/40 pointer-events-none"
      />

      {/* Main Train Body */}
      <div
        className="relative w-9 h-9 rounded-full border-2 border-white shadow-[0_4px_14px_rgba(179,0,0,0.65)] flex items-center justify-center text-white transition-transform group-hover:scale-110"
        style={{ background: c.bg }}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="white"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4 15.5V5a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v10.5"/>
          <path d="m4 15.5 3.5 3.5h9l3.5-3.5"/>
          <path d="M9 22v-3"/>
          <path d="M15 22v-3"/>
          <rect x="7" y="5" width="10" height="6" rx="1"/>
        </svg>

        {/* Headlights LED */}
        <span className="absolute bottom-1.5 left-2 w-1.5 h-1.5 bg-yellow-300 rounded-full shadow-[0_0_5px_#FFEE58]" />
        <span className="absolute bottom-1.5 right-2 w-1.5 h-1.5 bg-yellow-300 rounded-full shadow-[0_0_5px_#FFEE58]" />
      </div>

      {/* Floating Tag */}
      <div className="absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap bg-zinc-950/90 text-white border border-red-500/40 text-[9px] font-black px-2 py-0.5 rounded-full shadow-lg pointer-events-none flex items-center gap-1 opacity-90 group-hover:opacity-100 transition-opacity">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
        <span>M-{String(train.num).padStart(2, '0')} ➔ C72</span>
      </div>
    </motion.div>
  );
};

// === CAPA DE TRENES PORTALIZADA EN EL PANE DE LEAFLET ===
const FramerTrainsLayer = ({
  map,
  stations,
  activeTrains,
  onTrainComplete,
  onSelectTrain,
  dark,
  mapVersion
}) => {
  if (!map || !stations || stations.length < 2) return null;
  const pane = map.getPane('framerTrainsPane');
  if (!pane) return null;

  return createPortal(
    <div className="absolute inset-0 pointer-events-none" style={{ width: '100%', height: '100%' }}>
      <AnimatePresence>
        {activeTrains.map(train => (
          <TrainMotionMarker
            key={train.id}
            train={train}
            stations={stations}
            map={map}
            mapVersion={mapVersion}
            onComplete={onTrainComplete}
            onSelect={onSelectTrain}
            dark={dark}
          />
        ))}
      </AnimatePresence>
    </div>,
    pane
  );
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

  // Estaciones de la Línea 1 (desde E1 Gibraltar hasta E16 Calle 72)
  const metroStations = useMemo(() => {
    if (stations && stations.length >= 16) {
      return stations.slice(0, 16);
    }
    return DEFAULT_16_STATIONS;
  }, [stations]);

  // Train Simulation States - Inicia con un solo tren y luego aparecen los demás sucesivamente cada 30s
  const [activeTrains, setActiveTrains] = useState(() => {
    const now = Date.now();
    return [
      {
        id: `train-1-${now}`,
        num: 1,
        colorIdx: 0,
        startTime: now, // Sale primero un solo tren desde Estación Gibraltar (E1)
        origin: 'Estación Gibraltar (E1)',
        destination: 'Calle 72 (E16)'
      }
    ];
  });
  const trainCounterRef = useRef(1);
  const [countdown, setCountdown] = useState(30);
  const [selectedTrain, setSelectedTrain] = useState(null);
  const [mapReady, setMapReady] = useState(false);
  const [mapVersion, setMapVersion] = useState(0);

  const [selectedStation, setSelectedStation] = useState(null);
  const [liveStation, setLiveStation] = useState(null);
  const prevStIdxRef = useRef(null);
  
  const [showDisclaimer, setShowDisclaimer] = useState(true);
  const [layers, setLayers] = useState({ 
    linea1: true, 
    linea2: true, 
    extensionL1: true, 
    redRegional: true, 
    cierres: true, 
    desvios: false, 
    obras: true 
  });
  const [selectedClosure, setSelectedClosure] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);

  const cierresLines = [
    { id: 'c1', name: 'map_closure_caracas_name', desc: 'map_closure_caracas_desc', date: '2024-05-01', time: '24 hrs', detour: 'map_closure_caracas_detour', color: '#B30000', dash: '10, 10', positions: [[4.6470, -74.0630], [4.6640, -74.0610]] },
    { id: 'c2', name: 'map_closure_mayo_name', desc: 'map_closure_mayo_desc', date: '2024-06-15', time: '10pm - 4am', detour: 'map_closure_mayo_detour', color: '#B30000', dash: '10, 10', positions: [[4.580, -74.140], [4.590, -74.130]] }
  ];
  const desviosLines = [
    { id: 'd1', name: 'Desvío NQS', color: '#2D8B3C', positions: [[4.6470, -74.0730], [4.6640, -74.0710]] }
  ];

  // Bucle de despacho continuo: un tren nuevo desde Estación Gibraltar (E1) cada 30 segundos
  // Duración del recorrido completo: 3 minutos (180 segundos)
  useEffect(() => {
    const spawnTrain = () => {
      trainCounterRef.current += 1;
      const num = trainCounterRef.current;
      const now = Date.now();
      const newTrain = {
        id: `train-${num}-${now}`,
        num: num,
        colorIdx: (num - 1) % TRAIN_COLORS.length,
        startTime: now,
        origin: 'Estación Gibraltar (E1)',
        destination: 'Calle 72 (E16)'
      };
      setActiveTrains(prev => [...prev, newTrain]);
      setCountdown(30);
    };

    const spawner = setInterval(spawnTrain, DISPATCH_INTERVAL_MS);

    const countdownTimer = setInterval(() => {
      setCountdown(prev => (prev <= 1 ? 30 : prev - 1));
    }, 1000);

    // Limpieza de seguridad para trenes que superen los 3 minutos de trayecto
    const safetyCleanup = setInterval(() => {
      const now = Date.now();
      setActiveTrains(prev => prev.filter(t => (now - t.startTime) < (JOURNEY_DURATION_MS + 2000)));
    }, 3000);

    return () => {
      clearInterval(spawner);
      clearInterval(countdownTimer);
      clearInterval(safetyCleanup);
    };
  }, []);

  // Remover el tren del estado al completar el recorrido en Calle 72 (E16)
  const handleTrainComplete = (trainId) => {
    setActiveTrains(prev => prev.filter(t => t.id !== trainId));
  };

  // Monitoreo de estación actual según avance del tren líder
  useEffect(() => {
    if (activeTrains.length === 0 || metroStations.length === 0) return;
    const interval = setInterval(() => {
      const leading = activeTrains[0];
      if (!leading) return;
      const elapsed = Date.now() - leading.startTime;
      const progress = Math.min(0.99, Math.max(0, elapsed / JOURNEY_DURATION_MS));
      const stIdx = Math.min(metroStations.length - 1, Math.floor(progress * metroStations.length));
      if (stIdx !== prevStIdxRef.current && metroStations[stIdx]) {
        prevStIdxRef.current = stIdx;
        setLiveStation(metroStations[stIdx]);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [activeTrains, metroStations]);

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
      center: [4.6350, -74.1150],
      zoom: 12,
      zoomControl: false,
      attributionControl: false
    });
    
    // Pane exclusivo para marcadores de trenes animados con Framer Motion
    if (!map.getPane('framerTrainsPane')) {
      const pane = map.createPane('framerTrainsPane');
      pane.style.zIndex = '620';
      pane.style.pointerEvents = 'none';
    }

    mapInstance.current = map;
    setMapReady(true);

    const onMapChange = () => setMapVersion(v => v + 1);
    map.on('zoomend', onMapChange);
    map.on('moveend', onMapChange);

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
        mapInstance.current.off('zoomend', onMapChange);
        mapInstance.current.off('moveend', onMapChange);
        mapInstance.current.remove();
        mapInstance.current = null;
      }
      setMapReady(false);
    };
  }, []);

  // === RENDER LAYERS ON MAP ===
  useEffect(() => {
    const map = mapInstance.current;
    if (!map) return;

    // Clear previous markers/lines
    markersRef.current.forEach(layer => map.removeLayer(layer));
    markersRef.current = [];

    // 1. Línea 1 (L1MB - Viaducto)
    if (layers.linea1) {
      const line1 = stations.map(s => [s.lat, s.lng]);
      if (line1.length > 0) {
        const mainLine = L.polyline(line1, { color: '#B30000', weight: 6, opacity: 0.95 }).addTo(map);
        mainLine.on('click', () => setSelectedProject(CAPAS_MAPA_METRO.linea1));
        markersRef.current.push(mainLine);
      }

      // Estaciones L1MB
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
    }

    // 2. Línea 2 (L2MB - Subterráneo 15.5 km, 11 estaciones)
    if (layers.linea2 && CAPAS_MAPA_METRO.linea2) {
      const l2 = CAPAS_MAPA_METRO.linea2;
      const l2Coords = l2.estaciones.map(e => [e.lat, e.lng]);
      const l2Line = L.polyline(l2Coords, { color: '#0070F3', weight: 6, opacity: 0.9, dashArray: '6, 8' }).addTo(map);
      l2Line.on('click', () => setSelectedProject(l2));
      markersRef.current.push(l2Line);

      l2.estaciones.forEach((e, idx) => {
        const iconHtml = `<div class="relative" style="cursor:pointer;"><div style="width:26px;height:26px;border-radius:50%;border:3px solid white;box-shadow:0 3px 10px rgba(0,112,243,0.5);display:flex;align-items:center;justify-content:center;background:#0070F3;color:white;font-size:9px;font-weight:900;">${idx + 1}</div></div>`;
        const icon = L.divIcon({
          className: 'custom-l2-marker',
          html: iconHtml,
          iconSize: [26, 26],
          iconAnchor: [13, 13]
        });
        const marker = L.marker([e.lat, e.lng], { icon }).addTo(map);
        marker.on('click', () => {
          setSelectedStation({
            name: e.name,
            code: e.code,
            loc: e.localidad,
            desc: `Estación ${e.tipo} de la Línea 2 del Metro (Subterránea). ${e.conexion}. En proceso de licitación pública internacional con respaldo del BID.`,
            status: 'Licitación Internacional',
            progress: '35% (Licitación)',
            alert: false,
            img: '/Linea 1 del metro de bogora.png'
          });
        });
        markersRef.current.push(marker);
      });
    }

    // 3. Extensión Línea 1 (Calle 100 - 3.25 km)
    if (layers.extensionL1 && CAPAS_MAPA_METRO.extensionL1) {
      const ext = CAPAS_MAPA_METRO.extensionL1;
      const extCoords = [
        [4.6582, -74.0625], // Conexión Calle 72
        ...ext.estaciones.map(e => [e.lat, e.lng])
      ];
      const extLine = L.polyline(extCoords, { color: '#8E24AA', weight: 5, opacity: 0.85, dashArray: '4, 6' }).addTo(map);
      extLine.on('click', () => setSelectedProject(ext));
      markersRef.current.push(extLine);

      ext.estaciones.forEach((e) => {
        const iconHtml = `<div class="relative" style="cursor:pointer;"><div style="width:24px;height:24px;border-radius:50%;border:2px solid white;box-shadow:0 2px 8px rgba(142,36,170,0.5);display:flex;align-items:center;justify-content:center;background:#8E24AA;color:white;font-size:8px;font-weight:900;">★</div></div>`;
        const icon = L.divIcon({
          className: 'custom-ext-marker',
          html: iconHtml,
          iconSize: [24, 24],
          iconAnchor: [12, 12]
        });
        const marker = L.marker([e.lat, e.lng], { icon }).addTo(map);
        marker.on('click', () => {
          setSelectedStation({
            name: e.name,
            code: e.code,
            loc: e.localidad,
            desc: `Extensión Norte L1MB (Calle 72 a Calle 100). ${e.conexion}. Conectará con Regiotram del Norte y Troncal Av. 68.`,
            status: 'Factibilidad APP',
            progress: '25% (Estudios)',
            alert: false,
            img: '/Caracas.jfif'
          });
        });
        markersRef.current.push(marker);
      });
    }

    // 4. Red Regional y Línea 3 (Soacha)
    if (layers.redRegional && CAPAS_MAPA_METRO.redRegionalL3) {
      const reg = CAPAS_MAPA_METRO.redRegionalL3;
      const regLine = L.polyline(reg.trazado, { color: '#FF6D00', weight: 5, opacity: 0.85, dashArray: '8, 8' }).addTo(map);
      regLine.on('click', () => setSelectedProject(reg));
      markersRef.current.push(regLine);

      // Nodos principales regionales
      const nodos = [
        { name: 'Terminal Férrea Soacha Centro', lat: 4.5800, lng: -74.2250 },
        { name: 'Nodo Férreo San Mateo', lat: 4.5950, lng: -74.2050 },
        { name: 'Conexión Metro Portal Sur', lat: 4.6280, lng: -74.1650 }
      ];
      nodos.forEach(n => {
        const iconHtml = `<div class="relative" style="cursor:pointer;"><div style="width:22px;height:22px;border-radius:50%;border:2px solid white;box-shadow:0 2px 6px rgba(255,109,0,0.5);display:flex;align-items:center;justify-content:center;background:#FF6D00;color:white;font-size:9px;">🚆</div></div>`;
        const icon = L.divIcon({
          className: 'custom-reg-marker',
          html: iconHtml,
          iconSize: [22, 22],
          iconAnchor: [11, 11]
        });
        const marker = L.marker([n.lat, n.lng], { icon }).addTo(map);
        marker.on('click', () => {
          setSelectedProject({
            nombre: n.name,
            tipo: 'Integración Férrea Regional',
            color: '#FF6D00',
            estado: 'En estructuración técnica',
            descripcion: 'Conexión intermodal con el municipio de Soacha y la Red Férrea Regional de Cundinamarca (Regiotram).'
          });
        });
        markersRef.current.push(marker);
      });
    }

    // 5. Cierres viales
    if (layers.cierres) {
      cierresLines.forEach(c => {
        const poly = L.polyline(c.positions, { color: c.color, weight: 8, dashArray: c.dash }).addTo(map);
        poly.on('click', () => setSelectedClosure(c));
        markersRef.current.push(poly);
      });
    }

    // 6. Desvíos
    if (layers.desvios) {
      desviosLines.forEach(d => {
        const poly = L.polyline(d.positions, { color: d.color, weight: 6, opacity: 0.8 }).addTo(map);
        markersRef.current.push(poly);
      });
    }

  }, [stations, layers.linea1, layers.linea2, layers.extensionL1, layers.redRegional, layers.cierres, layers.desvios, layers.obras]);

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

      {/* ── FRAMER MOTION CONTINUOUS TRAINS LAYER (PORTAL TO MAP PANE) ── */}
      {mapReady && mapInstance.current && (
        <FramerTrainsLayer
          map={mapInstance.current}
          stations={metroStations}
          activeTrains={activeTrains}
          onTrainComplete={handleTrainComplete}
          onSelectTrain={setSelectedTrain}
          dark={dark}
          mapVersion={mapVersion}
        />
      )}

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
            <span>🚇 {activeTrains.length} {activeTrains.length === 1 ? 'tren' : 'trenes'}</span>
            <span className="hidden sm:inline">· {countdown}s</span>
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
              <span className="text-[9px] font-black uppercase tracking-widest text-zinc-400">Despacho Continuo L1</span>
              <button onClick={() => setIsTrainsInfoOpen(false)} className="text-zinc-400 text-xs hover:text-white">✕</button>
            </div>
            <div className="flex justify-between items-center text-[10px] font-bold">
              <span>Próximo despacho (Gibraltar E1):</span>
              <span className="text-[#B30000] font-black">{countdown}s</span>
            </div>
            <div className="space-y-1.5 max-h-48 overflow-y-auto no-scroll pt-1">
              {activeTrains.map(train => {
                const elapsed = Math.max(0, Date.now() - train.startTime);
                const pct = Math.min(100, Math.round((elapsed / JOURNEY_DURATION_MS) * 100));
                const curIdx = Math.min(metroStations.length - 1, Math.floor((pct / 100) * metroStations.length));
                const nextIdx = Math.min(metroStations.length - 1, curIdx + 1);
                const c = TRAIN_COLORS[train.colorIdx % TRAIN_COLORS.length];
                return (
                  <div 
                    key={train.id} 
                    onClick={() => setSelectedTrain(train)}
                    className={`rounded-xl px-2.5 py-1.5 border flex items-center gap-2 cursor-pointer transition-colors ${dark ? 'bg-zinc-900 hover:bg-zinc-800 border-zinc-800' : 'bg-zinc-50 hover:bg-zinc-100 border-zinc-200'}`}
                  >
                    <div className="w-2.5 h-2.5 rounded-full flex-shrink-0 animate-pulse" style={{ background: c.solid }} />
                    <div className="min-w-0 flex-1 flex justify-between items-center">
                      <span className="text-[9px] font-black uppercase">Tren M-{String(train.num).padStart(2, '0')}</span>
                      <span className={`text-[8px] font-bold ${dark ? 'text-zinc-400' : 'text-zinc-600'}`}>
                        {pct >= 98 ? '🏁 Llegando C72' : `🚆 ➔ ${metroStations[nextIdx]?.code || 'C72'}`} · {pct}%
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
          <div className={`pointer-events-auto self-end p-3 rounded-2xl backdrop-blur-xl border shadow-2xl popup-in flex flex-col gap-1.5 max-w-[240px] w-60 ${dark ? 'bg-zinc-950/95 border-zinc-800' : 'bg-white/95 border-zinc-200'}`}>
            <div className="flex justify-between items-center pb-1 border-b border-zinc-500/20">
              <span className="text-[9px] font-black uppercase tracking-widest text-zinc-400">Capas Red Metro</span>
              <button onClick={() => setIsLayersOpen(false)} className="text-zinc-400 text-xs hover:text-white">✕</button>
            </div>
            
            {/* Línea 1 */}
            <button
              onClick={() => setLayers(l => ({...l, linea1: !l.linea1}))}
              className={`px-2.5 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-wider text-left transition-colors border flex items-center justify-between ${layers.linea1 ? (dark ? 'bg-red-950/40 text-red-400 border-red-500/40' : 'bg-red-50 text-red-700 border-red-300') : (dark ? 'bg-zinc-900 text-zinc-500 border-zinc-800' : 'bg-zinc-100 text-zinc-400 border-zinc-200')}`}
            >
              <span>🔴 Línea 1 (L1MB Viaducto)</span>
              <span>{layers.linea1 ? '✓' : ''}</span>
            </button>

            {/* Línea 2 */}
            <button
              onClick={() => setLayers(l => ({...l, linea2: !l.linea2}))}
              className={`px-2.5 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-wider text-left transition-colors border flex items-center justify-between ${layers.linea2 ? (dark ? 'bg-blue-950/40 text-blue-400 border-blue-500/40' : 'bg-blue-50 text-blue-700 border-blue-300') : (dark ? 'bg-zinc-900 text-zinc-500 border-zinc-800' : 'bg-zinc-100 text-zinc-400 border-zinc-200')}`}
            >
              <span>🔵 Línea 2 (L2MB Subterráneo)</span>
              <span>{layers.linea2 ? '✓' : ''}</span>
            </button>

            {/* Extensión Calle 100 */}
            <button
              onClick={() => setLayers(l => ({...l, extensionL1: !l.extensionL1}))}
              className={`px-2.5 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-wider text-left transition-colors border flex items-center justify-between ${layers.extensionL1 ? (dark ? 'bg-purple-950/40 text-purple-400 border-purple-500/40' : 'bg-purple-50 text-purple-700 border-purple-300') : (dark ? 'bg-zinc-900 text-zinc-500 border-zinc-800' : 'bg-zinc-100 text-zinc-400 border-zinc-200')}`}
            >
              <span>🟣 Extensión L1 (Calle 100)</span>
              <span>{layers.extensionL1 ? '✓' : ''}</span>
            </button>

            {/* Red Regional y L3 */}
            <button
              onClick={() => setLayers(l => ({...l, redRegional: !l.redRegional}))}
              className={`px-2.5 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-wider text-left transition-colors border flex items-center justify-between ${layers.redRegional ? (dark ? 'bg-amber-950/40 text-amber-400 border-amber-500/40' : 'bg-amber-50 text-amber-700 border-amber-300') : (dark ? 'bg-zinc-900 text-zinc-500 border-zinc-800' : 'bg-zinc-100 text-zinc-400 border-zinc-200')}`}
            >
              <span>🟠 Red Regional & L3 Soacha</span>
              <span>{layers.redRegional ? '✓' : ''}</span>
            </button>

            <div className="border-t border-zinc-500/20 my-0.5" />

            {/* Cierres */}
            <button
              onClick={() => setLayers(l => ({...l, cierres: !l.cierres}))}
              className={`px-2.5 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-wider text-left transition-colors border flex items-center justify-between ${layers.cierres ? (dark ? 'bg-red-950/40 text-red-400 border-red-500/40' : 'bg-red-50 text-red-700 border-red-300') : (dark ? 'bg-zinc-900 text-zinc-500 border-zinc-800' : 'bg-zinc-100 text-zinc-400 border-zinc-200')}`}
            >
              <span>🚧 {translate('map_active_closures')}</span>
              <span>{layers.cierres ? '✓' : ''}</span>
            </button>

            {/* Desvíos */}
            <button
              onClick={() => setLayers(l => ({...l, desvios: !l.desvios}))}
              className={`px-2.5 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-wider text-left transition-colors border flex items-center justify-between ${layers.desvios ? (dark ? 'bg-green-950/40 text-green-400 border-green-500/40' : 'bg-green-50 text-green-700 border-green-300') : (dark ? 'bg-zinc-900 text-zinc-500 border-zinc-800' : 'bg-zinc-100 text-zinc-400 border-zinc-200')}`}
            >
              <span>🟢 {translate('map_alternate_routes')}</span>
              <span>{layers.desvios ? '✓' : ''}</span>
            </button>

            {/* Estaciones en obra */}
            <button
              onClick={() => setLayers(l => ({...l, obras: !l.obras}))}
              className={`px-2.5 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-wider text-left transition-colors border flex items-center justify-between ${layers.obras ? (dark ? 'bg-amber-950/40 text-amber-400 border-amber-500/40' : 'bg-amber-50 text-amber-700 border-amber-300') : (dark ? 'bg-zinc-900 text-zinc-500 border-zinc-800' : 'bg-zinc-100 text-zinc-400 border-zinc-200')}`}
            >
              <span>🏗️ {translate('map_stations_under_construction')}</span>
              <span>{layers.obras ? '✓' : ''}</span>
            </button>
          </div>
        )}

        {/* Floating Expandable: Legend Panel */}
        {isLegendOpen && (
          <div className={`pointer-events-auto self-end p-3 rounded-2xl backdrop-blur-xl border shadow-2xl popup-in text-[9px] font-black uppercase space-y-2 max-w-[220px] ${dark ? 'bg-zinc-950/95 text-zinc-200 border-zinc-800' : 'bg-white/95 text-zinc-900 border-zinc-200'}`}>
            <div className="flex justify-between items-center pb-1 border-b border-zinc-500/20">
              <span className="text-[9px] font-black uppercase tracking-widest text-zinc-400">Convenciones Red</span>
              <button onClick={() => setIsLegendOpen(false)} className="text-zinc-400 text-xs hover:text-white">✕</button>
            </div>
            <div className="flex items-center gap-2"><div className="w-3 h-1 bg-[#B30000] rounded-full flex-shrink-0" /><span>L1 Viaducto (16 est.)</span></div>
            <div className="flex items-center gap-2"><div className="w-3 h-1 bg-[#0070F3] rounded-full flex-shrink-0" /><span>L2 Subterráneo (11 est.)</span></div>
            <div className="flex items-center gap-2"><div className="w-3 h-1 bg-[#8E24AA] rounded-full flex-shrink-0" /><span>Ext. Calle 100 (3.25 km)</span></div>
            <div className="flex items-center gap-2"><div className="w-3 h-1 bg-[#FF6D00] rounded-full flex-shrink-0" /><span>Red Regiotram / Soacha</span></div>
            <div className="flex items-center gap-2 pt-1 border-t border-zinc-500/20">
              <div className="w-2.5 h-2.5 bg-[#B30000] rounded-full animate-pulse flex-shrink-0" />
              <span>{activeTrains.length} {translate('map_trains')} L1</span>
            </div>
          </div>
        )}
      </div>

      {/* ── INDICADOR FLOTANTE DE FRECUENCIA DE DESPACHO REQUERIDO ── */}
      <div
        id="floating-dispatch-indicator"
        className={`absolute bottom-3 right-3 sm:bottom-4 sm:right-4 z-[1000] pointer-events-auto backdrop-blur-xl border shadow-2xl rounded-2xl p-2.5 sm:p-3.5 flex items-center gap-2.5 sm:gap-3 transition-all max-w-[92vw] sm:max-w-sm ${
          dark ? 'bg-zinc-950/90 border-zinc-800 text-white' : 'bg-white/95 border-zinc-200 text-zinc-900'
        }`}
      >
        <div className="relative flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-[#B30000] to-[#E53935] text-white shadow-md flex-shrink-0">
          <span className="text-sm sm:text-base">🚆</span>
          <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500 border border-white dark:border-zinc-950"></span>
          </span>
        </div>

        <div className="flex flex-col min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[10px] sm:text-xs font-black tracking-tight leading-tight">
              Frecuencia de Despacho: Cada 30 s (Simulación Operativa)
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-[9px] sm:text-[10px] font-bold text-zinc-500 dark:text-zinc-400 mt-0.5">
            <span className="truncate">Trayecto: ~3 min · Gibraltar (E1) ➔ Calle 72 (E16)</span>
            <span>•</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-extrabold flex items-center gap-1 flex-shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Próximo: {countdown}s
            </span>
          </div>
        </div>
      </div>

      {/* ── MODAL TELEMETRÍA DE TREN EN TRÁNSITO ── */}
      {selectedTrain && (
        <div 
          className="absolute inset-0 z-[2200] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedTrain(null)}
        >
          <div 
            className={`w-full max-w-sm rounded-3xl p-5 border shadow-2xl popup-in ${
              dark ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white border-zinc-200 text-zinc-900'
            }`}
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs font-black uppercase tracking-wider text-emerald-500">En Tránsito Activo</span>
              </div>
              <button 
                onClick={() => setSelectedTrain(null)}
                className={`w-7 h-7 rounded-full flex items-center justify-center ${
                  dark ? 'bg-zinc-800 text-zinc-400 hover:text-white' : 'bg-zinc-100 text-zinc-600 hover:text-black'
                }`}
              >
                <X size={14} />
              </button>
            </div>

            <div className="flex items-center gap-3 mb-4">
              <div 
                className="w-12 h-12 rounded-2xl flex items-center justify-center text-white text-xl shadow-lg"
                style={{ background: TRAIN_COLORS[selectedTrain.colorIdx % TRAIN_COLORS.length].bg }}
              >
                🚆
              </div>
              <div>
                <h3 className="text-base font-black italic">
                  Tren L1 · M-{String(selectedTrain.num).padStart(2, '0')}
                </h3>
                <p className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400">
                  Modelo CRRC Alstom · 6 Coches 100% Eléctricos
                </p>
              </div>
            </div>

            <div className="space-y-2 mb-4 text-xs font-bold">
              <div className={`p-2.5 rounded-2xl flex justify-between items-center ${dark ? 'bg-zinc-800/80' : 'bg-zinc-50'}`}>
                <span className="text-zinc-400">Origen</span>
                <span className="font-black text-[#B30000]">Estación Gibraltar (E1)</span>
              </div>
              <div className={`p-2.5 rounded-2xl flex justify-between items-center ${dark ? 'bg-zinc-800/80' : 'bg-zinc-50'}`}>
                <span className="text-zinc-400">Destino</span>
                <span className="font-black text-emerald-600 dark:text-emerald-400">Calle 72 (E16)</span>
              </div>
              <div className={`p-2.5 rounded-2xl flex justify-between items-center ${dark ? 'bg-zinc-800/80' : 'bg-zinc-50'}`}>
                <span className="text-zinc-400">Duración del Viaje</span>
                <span className="font-black text-amber-500">3 minutos (180 s)</span>
              </div>
              <div className={`p-2.5 rounded-2xl flex justify-between items-center ${dark ? 'bg-zinc-800/80' : 'bg-zinc-50'}`}>
                <span className="text-zinc-400">Frecuencia de Salida</span>
                <span className="font-black text-emerald-500">Cada 30 segundos</span>
              </div>
              <div className={`p-2.5 rounded-2xl flex justify-between items-center ${dark ? 'bg-zinc-800/80' : 'bg-zinc-50'}`}>
                <span className="text-zinc-400">Velocidad Comercial</span>
                <span className="font-black text-blue-500">42.5 km/h (Max 80 km/h)</span>
              </div>
            </div>

            <button
              onClick={() => setSelectedTrain(null)}
              className="w-full py-2.5 rounded-xl font-black text-xs uppercase tracking-wider text-white bg-[#B30000] hover:bg-[#8E0000] shadow-md transition-transform active:scale-95"
            >
              Seguir Monitoreando
            </button>
          </div>
        </div>
      )}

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

      {/* Modal Ficha Proyecto / Línea */}
      {selectedProject && (
        <div 
          className="absolute inset-0 z-[2100] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedProject(null)}
        >
          <div 
            className={`w-full max-w-md rounded-3xl p-5 border shadow-2xl popup-in ${
              dark ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white border-zinc-200 text-zinc-900'
            }`}
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <span 
                className="text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full text-white"
                style={{ backgroundColor: selectedProject.color || '#B30000' }}
              >
                {selectedProject.tipo}
              </span>
              <button 
                onClick={() => setSelectedProject(null)}
                className={`w-7 h-7 rounded-full flex items-center justify-center ${
                  dark ? 'bg-zinc-800 text-zinc-400 hover:text-white' : 'bg-zinc-100 text-zinc-600 hover:text-black'
                }`}
              >
                <X size={14} />
              </button>
            </div>

            <h3 className="text-lg font-black italic mb-1">
              {selectedProject.nombre}
            </h3>
            <span className="text-[10px] font-black uppercase tracking-wider block text-emerald-500 mb-3">
              {selectedProject.estado}
            </span>

            <p className={`text-xs font-medium mb-4 leading-relaxed ${dark ? 'text-zinc-300' : 'text-zinc-600'}`}>
              {selectedProject.descripcion}
            </p>

            {selectedProject.longitudKm && (
              <div className="grid grid-cols-2 gap-2 mb-4 text-xs font-bold">
                <div className={`p-2.5 rounded-2xl ${dark ? 'bg-zinc-800/80' : 'bg-zinc-50'}`}>
                  <span className="text-[8px] font-black uppercase block text-zinc-400">Longitud</span>
                  <span className="text-sm font-black">{selectedProject.longitudKm} km</span>
                </div>
                <div className={`p-2.5 rounded-2xl ${dark ? 'bg-zinc-800/80' : 'bg-zinc-50'}`}>
                  <span className="text-[8px] font-black uppercase block text-zinc-400">Estaciones</span>
                  <span className="text-sm font-black">{selectedProject.estacionesCount || selectedProject.estaciones?.length || '4-11'} estaciones</span>
                </div>
              </div>
            )}

            <button
              onClick={() => setSelectedProject(null)}
              className="w-full py-2.5 rounded-xl font-black text-xs uppercase tracking-wider text-white shadow-md transition-transform active:scale-95"
              style={{ backgroundColor: selectedProject.color || '#B30000' }}
            >
              Entendido
            </button>
          </div>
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
