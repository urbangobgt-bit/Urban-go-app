/* eslint-disable */
const fs = require('fs');

const FILE_PATH = "src/App.jsx";
let content = fs.readFileSync(FILE_PATH, 'utf-8');

// 1. Update STATIONS array
const new_stations = `const STATIONS = [
  { id: 1,  code: 'E1',  name: 'E1 - Patio Taller Bosa',       loc: 'Localidad: Bosa',           lat: 4.6095, lng: -74.1780, status: 'En obra', progress: '37%', alert: false, desc: 'Centro de ensamble y pruebas de trenes CRRC.' },
  { id: 2,  code: 'E2',  name: 'E2 - Av. Villavicencio',       loc: 'Localidad: Kennedy',        lat: 4.6180, lng: -74.1680, status: 'En obra', progress: '35%', alert: false, desc: 'Estación de alto flujo en Kennedy y conexión vial rápida.' },
  { id: 3,  code: 'E3',  name: 'E3 - Av. Boyacá',              loc: 'Localidad: Kennedy',        lat: 4.6230, lng: -74.1580, status: 'En obra', progress: '34%', alert: false, desc: 'Intersección clave con Avenida Boyacá.' },
  { id: 4,  code: 'E4',  name: 'E4 - Américas',                loc: 'Localidad: Kennedy',        lat: 4.6260, lng: -74.1460, status: 'En obra', progress: '32%', alert: false, desc: 'Corredor de las Américas. Conexión modal con sistema SITP.' },
  { id: 5,  code: 'E5',  name: 'E5 - Av. Las Américas',        loc: 'Localidad: Kennedy',        lat: 4.6290, lng: -74.1340, status: 'En obra', progress: '30%', alert: false, desc: 'Eje central de la localidad de Kennedy.' },
  { id: 6,  code: 'E6',  name: 'E6 - Américas / NQS',          loc: 'Localidad: Kennedy / Puente Aranda', lat: 4.6310, lng: -74.1200, status: 'En obra', progress: '28%', alert: false, desc: 'Confluencia con la Troncal NQS. Piloteadoras activas.' },
  { id: 7,  code: 'E7',  name: 'E7 - Av. Primero de Mayo',     loc: 'Localidad: Puente Aranda',  lat: 4.6260, lng: -74.1060, status: 'En obra', progress: '27%', alert: true,  desc: 'La Av. Primero de Mayo presenta cierres parciales por la megaobra.' },
  { id: 8,  code: 'E8',  name: 'E8 - Puente Aranda',           loc: 'Localidad: Puente Aranda',  lat: 4.6240, lng: -74.0940, status: 'En obra', progress: '25%', alert: false, desc: 'Zona industrial de Puente Aranda con cimentación avanzada.' },
  { id: 9,  code: 'E9',  name: 'E9 - Ferrocarril',             loc: 'Localidad: Puente Aranda',  lat: 4.6210, lng: -74.0820, status: 'En obra', progress: '24%', alert: false, desc: 'Sector Ferrocarril del Sur. Excavación de columnas.' },
  { id: 10, code: 'E10', name: 'E10 - Calle 1 / Caracas',      loc: 'Localidad: Mártires',       lat: 4.6180, lng: -74.0720, status: 'En obra', progress: '22%', alert: true,  desc: 'Inicio del corredor central de la Caracas sur. Cierres viales.' },
  { id: 11, code: 'E11', name: 'E11 - Calle 3 / Caracas',      loc: 'Localidad: Mártires',       lat: 4.6210, lng: -74.0700, status: 'En obra', progress: '20%', alert: true,  desc: 'Obras de cimentación profunda. Cierres viales activos.' },
  { id: 12, code: 'E12', name: 'E12 - Av. Jiménez',            loc: 'Localidad: Santa Fe',       lat: 4.6270, lng: -74.0660, status: 'En obra', progress: '18%', alert: true,  desc: 'Demolición de Estación TransMilenio. Impacto comercial y vial.' },
  { id: 13, code: 'E13', name: 'E13 - Calle 26',               loc: 'Localidad: Santa Fe',       lat: 4.6360, lng: -74.0640, status: 'En obra', progress: '17%', alert: true,  desc: 'Demolición de estación y obras de pilotes profundos completada.' },
  { id: 14, code: 'E14', name: 'E14 - Calle 39 / Caracas',     loc: 'Localidad: Teusaquillo',    lat: 4.6470, lng: -74.0630, status: 'En obra', progress: '15%', alert: true,  desc: 'Caracas totalmente cerrada. Obras activas en zona universitaria.' },
  { id: 15, code: 'E15', name: 'E15 - Calle 57 / Caracas',     loc: 'Localidad: Chapinero',      lat: 4.6560, lng: -74.0620, status: 'En obra', progress: '13%', alert: true,  desc: 'Sector Chapinero central con desvíos y paso a un carril.' },
  { id: 16, code: 'E16', name: 'E16 - Intercambiador Calle 72',loc: 'Localidad: Barrios Unidos / Chapinero', lat: 4.6640, lng: -74.0610, status: 'En obra', progress: '93%', alert: true,  desc: 'Intercambiador norte al 93%. Demolición completada y cierre de vía.' },
];`;

content = content.replace(/const STATIONS = \[[\s\S]*?\];/, new_stations);

// 2. Cleanup typographic errors in NEWS and FALLBACK (like 'bogora' -> 'bogota', and '?')
content = content.replace(/bogora/g, 'bogota');

// 3. Update Inputs and Textareas
const input_classes = "bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white border border-zinc-300 dark:border-zinc-700 focus:outline-none placeholder-zinc-500 dark:placeholder-zinc-400";

const inputRegex = /<input[^>]*?className="([^"]*?)"/g;
content = content.replace(inputRegex, (match, classes) => {
  const withoutColors = classes.replace(/bg-[^\s]+ dark:bg-[^\s]+ /g, '')
    .replace(/text-[^\s]+ dark:text-[^\s]+ /g, '')
    .replace(/border-[^\s]+ dark:border-[^\s]+ /g, '')
    .replace(/focus:outline-none /g, '')
    .replace(/placeholder-[^\s]+ dark:placeholder-[^\s]+ /g, '')
    .replace(/bg-[^\s]+ /g, '')
    .replace(/text-[^\s]+ /g, '');
  return match.replace(classes, `${input_classes} ${withoutColors}`);
});

const textareaRegex = /<textarea[^>]*?className="([^"]*?)"/g;
content = content.replace(textareaRegex, (match, classes) => {
  const withoutColors = classes.replace(/bg-[^\s]+ dark:bg-[^\s]+ /g, '')
    .replace(/text-[^\s]+ dark:text-[^\s]+ /g, '')
    .replace(/border-[^\s]+ dark:border-[^\s]+ /g, '')
    .replace(/focus:outline-none /g, '')
    .replace(/placeholder-[^\s]+ dark:placeholder-[^\s]+ /g, '')
    .replace(/bg-[^\s]+ /g, '')
    .replace(/text-[^\s]+ /g, '');
  return match.replace(classes, `${input_classes} ${withoutColors}`);
});

content = content.replace(/const inpClass = "[^"]*?";/, `const inpClass = "${input_classes} w-full p-5 rounded-2xl focus:ring-2 focus:ring-[#B30000] transition-all font-semibold shadow-inner";`);


// 4. Redesign selectedStation UI in MapaTab
const new_card = `{/* Station Info Card — shown on marker click */}
        {selectedStation && (
          <div className="absolute bottom-6 left-6 right-6 z-[150] animate-in fade-in slide-in-from-bottom-6 duration-300 pointer-events-none flex justify-center">
            <div className="bg-white dark:bg-zinc-900 rounded-[1.5rem] overflow-hidden shadow-2xl border border-zinc-200 dark:border-zinc-800 w-full max-w-[340px] pointer-events-auto flex flex-col">
              
              {/* Contenedor Multimedia Premium */}
              <div className="relative h-40 w-full overflow-hidden rounded-t-[1.5rem]">
                <img
                  src={\`img/e\${selectedStation.id}.jpg\`}
                  className="w-full h-full object-cover"
                  alt={selectedStation.name}
                  onError={e => { e.target.src = '/Corredor central.jfif'; }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
                
                <button
                  onClick={() => setSelectedStation(null)}
                  className="absolute top-3 right-3 w-8 h-8 bg-black/40 hover:bg-black/60 rounded-full flex items-center justify-center text-zinc-100 dark:text-zinc-100 backdrop-blur-md transition-colors"
                >
                  <X size={16} />
                </button>
                
                {/* Textos superpuestos al degradado (100% legibilidad) */}
                <div className="absolute bottom-3 left-4 right-4 flex flex-col gap-1">
                  <h3 className="font-black text-zinc-100 dark:text-zinc-100 text-lg leading-tight tracking-tight shadow-sm drop-shadow-md">{selectedStation.name}</h3>
                  <p className="text-zinc-100 dark:text-zinc-100 opacity-90 text-[10px] font-bold uppercase tracking-widest flex items-center gap-1 drop-shadow-md">
                    <MapPin size={10} /> {selectedStation.loc}
                  </p>
                </div>
              </div>
              
              {/* Info Ejecutiva */}
              <div className="p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <span className="text-[9px] font-black uppercase tracking-widest text-zinc-500 dark:text-zinc-400">Ejecución de Obra</span>
                    <div className="w-full h-2 bg-zinc-200 dark:bg-zinc-700 rounded-full overflow-hidden mt-1.5 shadow-inner">
                      <div className="h-full bg-gradient-to-r from-[#2D8B3C] to-[#4CAF50] rounded-full" style={{ width: selectedStation.progress }} />
                    </div>
                  </div>
                  <div className="ml-4 flex-shrink-0 text-right">
                    <span className="text-xl font-black text-zinc-900 dark:text-zinc-100 leading-none">{selectedStation.progress}</span>
                  </div>
                </div>
                
                {selectedStation.alert && (
                  <div className="bg-red-50 dark:bg-red-900/20 px-3 py-2 rounded-xl border border-red-100 dark:border-red-900/30 flex items-start gap-2">
                    <AlertTriangle size={14} className="text-red-700 dark:text-red-500 flex-shrink-0 mt-0.5" />
                    <p className="text-[10px] font-black text-red-700 dark:text-red-500 leading-tight">
                      Alerta Vial: Entorno con obras activas, desvíos y cierres vehiculares.
                    </p>
                  </div>
                )}
                
                <button
                  onClick={() => { onShowDetail(selectedStation); setSelectedStation(null); }}
                  className="w-full mt-1 bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest active:scale-95 transition-all shadow-sm border border-zinc-200 dark:border-zinc-700 hover:border-[#B30000] dark:hover:border-[#E53935]"
                >Ver Ficha Técnica</button>
              </div>
            </div>
          </div>
        )}`;

content = content.replace(/\{\/\* Station Info Card — shown on marker click \*\/\}.*?\}\)\}\s*<\/div>\s*<\/div>\s*\)\s*\};/s, new_card + '\\n      </div>\\n    </div>\\n  )\\n};');

// 5. Global text color cleanup.
// Ensure standard classes have their dark mode variant or are replaced.
content = content.replace(/text-zinc-500(?! dark:text-zinc-)/g, "text-zinc-500 dark:text-zinc-400");
content = content.replace(/text-zinc-900(?! dark:text-)/g, "text-zinc-900 dark:text-zinc-100");
content = content.replace(/text-zinc-600(?! dark:text-)/g, "text-zinc-600 dark:text-zinc-300");
content = content.replace(/text-zinc-700(?! dark:text-)/g, "text-zinc-700 dark:text-zinc-300");
content = content.replace(/text-zinc-800(?! dark:text-)/g, "text-zinc-800 dark:text-zinc-200");

// Apply text-zinc-100 wherever there is text-white EXCEPT in elements that have solid backgrounds
content = content.replace(/text-white(?! dark:text-)/g, "text-zinc-100 dark:text-zinc-100");

// Fix buttons/solid backgrounds with text-white
content = content.replace(/(bg-\[#B30000\][^"]*)text-zinc-100 dark:text-zinc-100/g, '$1text-white');
content = content.replace(/(bg-\[#FFD600\][^"]*)text-zinc-100 dark:text-zinc-100/g, '$1text-zinc-900');
content = content.replace(/(bg-[#\w]+[^"]*)text-zinc-100 dark:text-zinc-100/g, '$1text-white');

// Fix red alerts text
content = content.replace(/text-red-800 dark:text-red-300/g, 'text-red-700 dark:text-red-500');

fs.writeFileSync(FILE_PATH, content, 'utf-8');
console.log('Done');
