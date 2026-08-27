import re
import os

FILE_PATH = "src/App.jsx"

with open(FILE_PATH, "r", encoding="utf-8") as f:
    content = f.read()

# 1. Update STATIONS array
new_stations = """const STATIONS = [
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
];"""

content = re.sub(r'const STATIONS = \[.*?\];', new_stations, content, flags=re.DOTALL)

# 2. Cleanup typographic errors in NEWS and FALLBACK (like 'bogora' -> 'bogota')
content = content.replace('bogora', 'bogota')

# 3. Update Inputs and Textareas
input_classes = "bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white border border-zinc-300 dark:border-zinc-700 focus:outline-none placeholder-zinc-500 dark:placeholder-zinc-400"
# Search input
content = re.sub(r'<input autoFocus value=\{searchQuery\}[^>]*?className="([^"]*?)"',
                 lambda m: m.group(0).replace(m.group(1), f"{input_classes} " + re.sub(r'bg-.*? dark:bg-.*? |text-.*? dark:text-.*? |border-.*? dark:border-.*? |focus:outline-none |placeholder-.*? dark:placeholder-.*? ', '', m.group(1))),
                 content)
# Chat input
content = re.sub(r'<input value=\{input\} onChange=\{e => setInput\(e\.target\.value\)\}[^>]*?className="([^"]*?)"',
                 lambda m: m.group(0).replace(m.group(1), f"{input_classes} " + re.sub(r'bg-.*? dark:bg-.*? |text-.*? dark:text-.*? |border-.*? dark:border-.*? |focus:outline-none |placeholder-.*? dark:placeholder-.*? ', '', m.group(1))),
                 content)
# Textarea Foro
content = re.sub(r'<textarea value=\{text\}[^>]*?className="([^"]*?)"',
                 lambda m: m.group(0).replace(m.group(1), f"{input_classes} " + re.sub(r'bg-.*? dark:bg-.*? |text-.*? dark:text-.*? |border-.*? dark:border-.*? |focus:outline-none |placeholder-.*? dark:placeholder-.*? ', '', m.group(1))),
                 content)
# Auth inputs
content = re.sub(r'const inpClass = "[^"]*?";', f'const inpClass = "{input_classes} w-full p-5 rounded-2xl focus:ring-2 focus:ring-[#B30000] transition-all font-semibold shadow-inner";', content)
# Edit Name input
content = re.sub(r'<input value=\{editName\} onChange=\{e => setEditName\(e\.target\.value\)\}[^>]*?className="([^"]*?)"',
                 lambda m: m.group(0).replace(m.group(1), f"{input_classes} " + re.sub(r'bg-.*? dark:bg-.*? |text-.*? dark:text-.*? |border-.*? dark:border-.*? |focus:outline-none |placeholder-.*? dark:placeholder-.*? ', '', m.group(1))),
                 content)


# 4. Redesign selectedStation UI in MapaTab
# Look for {/* Station Info Card — shown on marker click */} and replace the popup div.
old_card_pattern = r'\{\/\* Station Info Card — shown on marker click \*\/\}.*?\{\/\* Station Info Card end \*\/\}'
# Since the end comment is not there, we'll replace between `{/* Station Info Card — shown on marker click */}` and `      </div>\n    </div>\n  )\n};` which is the end of MapaTab.
new_card = """{/* Station Info Card — shown on marker click */}
        {selectedStation && (
          <div className="absolute bottom-6 left-6 right-6 z-[150] animate-in fade-in slide-in-from-bottom-6 duration-300 pointer-events-none flex justify-center">
            <div className="bg-white dark:bg-zinc-900 rounded-[1.5rem] overflow-hidden shadow-2xl border border-zinc-200 dark:border-zinc-800 w-full max-w-[340px] pointer-events-auto flex flex-col">
              
              {/* Contenedor Multimedia Premium */}
              <div className="relative h-40 w-full overflow-hidden rounded-t-[1.5rem]">
                <img
                  src={`img/e${selectedStation.id}.jpg`}
                  className="w-full h-full object-cover"
                  alt={selectedStation.name}
                  onError={e => { e.target.src = '/Corredor central.jfif'; }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
                
                <button
                  onClick={() => setSelectedStation(null)}
                  className="absolute top-3 right-3 w-8 h-8 bg-black/40 hover:bg-black/60 rounded-full flex items-center justify-center text-white backdrop-blur-md transition-colors"
                >
                  <X size={16} />
                </button>
                
                {/* Textos superpuestos al degradado (100% legibilidad) */}
                <div className="absolute bottom-3 left-4 right-4 flex flex-col gap-1">
                  <h3 className="font-black text-white text-lg leading-tight tracking-tight shadow-sm drop-shadow-md">{selectedStation.name}</h3>
                  <p className="text-white/90 text-[10px] font-bold uppercase tracking-widest flex items-center gap-1 drop-shadow-md">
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
                    <AlertTriangle size={14} className="text-[#B30000] dark:text-[#E53935] flex-shrink-0 mt-0.5" />
                    <p className="text-[10px] font-black text-red-700 dark:text-red-400 leading-tight">
                      Alerta Vial: Entorno con obras activas, desvíos y cierres vehiculares.
                    </p>
                  </div>
                )}
                
                <button
                  onClick={() => { onShowDetail(selectedStation); setSelectedStation(null); }}
                  className="w-full mt-1 bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest active:scale-95 transition-all shadow-sm border border-zinc-200 dark:border-zinc-700 hover:border-[#B30000] dark:hover:border-[#E53935]"
                >Ver Ficha Técnica</button>
              </div>
            </div>
          </div>
        )}"""

content = re.sub(r'\{\/\* Station Info Card — shown on marker click \*\/\}.*?\}\)\}\s*<\/div>\s*<\/div>\s*\)\s*\}', new_card + '\n      </div>\n    </div>\n  )\n}', content, flags=re.DOTALL)


# 5. Global text color cleanup.
# Replace static colors with dynamic ones for text elements.
# Be careful not to replace text colors inside buttons or elements with solid colored backgrounds (e.g., bg-[#B30000]).
# For now, let's just make sure typical text elements like p, h1, h2, h3, span that have text-zinc-500 get dark:text-zinc-400 etc.
content = content.replace("text-zinc-500", "text-zinc-500 dark:text-zinc-400")
content = content.replace("text-zinc-400 dark:text-zinc-400", "text-zinc-500 dark:text-zinc-400") # Fix double apply
content = content.replace("text-zinc-900", "text-zinc-900 dark:text-zinc-100")
content = content.replace("text-zinc-900 dark:text-zinc-100 dark:text-white", "text-zinc-900 dark:text-white") # Fix double apply
content = content.replace("text-white dark:text-zinc-100", "text-white") # Fix double apply if it was text-white
content = content.replace("text-zinc-600", "text-zinc-600 dark:text-zinc-300")
content = content.replace("text-zinc-700", "text-zinc-700 dark:text-zinc-300")
content = content.replace("text-zinc-800", "text-zinc-800 dark:text-zinc-200")

# Fix specific strict colors explicitly:
content = content.replace("text-white", "text-zinc-900 dark:text-zinc-100")
# Restore text-white on specific elements like solid buttons and bg-[#B30000] elements
content = re.sub(r'(bg-\[#B30000\][^"]*)text-zinc-900 dark:text-zinc-100', r'\1text-white', content)
content = re.sub(r'(bg-\[#FFD600\][^"]*)text-zinc-900 dark:text-zinc-100', r'\1text-zinc-900', content)
content = re.sub(r'(bg-[#\w+]+[^"]*)text-zinc-900 dark:text-zinc-100', r'\1text-white', content) # General solid backgrounds mostly need white text, wait no, let's be more precise.
# Specifically the popup gradient text
content = content.replace('text-zinc-900 dark:text-zinc-100 text-[10px] font-bold uppercase tracking-widest flex items-center gap-1 drop-shadow-md', 'text-white/90 text-[10px] font-bold uppercase tracking-widest flex items-center gap-1 drop-shadow-md')
content = content.replace('font-black text-zinc-900 dark:text-zinc-100 text-lg leading-tight tracking-tight shadow-sm drop-shadow-md', 'font-black text-white text-lg leading-tight tracking-tight shadow-sm drop-shadow-md')


with open(FILE_PATH, "w", encoding="utf-8") as f:
    f.write(content)
print("Done!")
