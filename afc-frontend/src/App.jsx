import React, { useEffect, useState, useRef, useCallback } from 'react';
import api from './services/api';
import AnalisisCanvas from './components/AnalisisCanvas';
import NuevoSujetoModal from './components/NuevoSujetoModal';
import {
  UserPlus, Activity, BrainCircuit, Search, Users, Dna,
  BookOpen, Network, Heart, GitBranch, ArrowRight,
  HelpCircle, FileText, CheckCircle, Info, ChevronRight, Sparkles, X
} from 'lucide-react';

function App() {
  const [sujetos, setSujetos] = useState([]);
  const [selectedSujeto, setSelectedSujeto] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [activeTab, setActiveTab] = useState('sujetos'); // 'sujetos' | 'tutorial' | 'genogramas' | 'tratamiento' | 'cadenas'

  // Genograma State
  const [selectedGenNode, setSelectedGenNode] = useState(null);
  const [genPopover, setGenPopover] = useState(null); // { key, x, y }
  const svgRef = useRef(null);
  const familyMembers = {
    'Justin (Cliente)':  { age: 7,  sex: 'm', ip: true,  relation: 'Cliente / Paciente',   notes: 'Presenta conductas desafiantes en clase. Sensibilidad al ruido.',                              status: 'En terapia activa' },
    'Padre (Carlos)':   { age: 39, sex: 'm', ip: false, relation: 'Padre',                  notes: 'Trabaja tiempo completo. Comunicación distante pero cariñoso. Suele usar castigos.',        status: 'Padre biológico' },
    'Madre (Sofía)':    { age: 36, sex: 'f', ip: false, relation: 'Madre',                  notes: 'Principal encargada de la crianza. Alto nivel de estrés y sobrecarga percibida.',           status: 'Madre biológica' },
    'Hermano (Mateo)':  { age: 10, sex: 'm', ip: false, relation: 'Hermano Mayor',           notes: 'Relación competitiva. A veces actúa como disparador indirecto de rabietas.',               status: 'Estudiante de primaria' },
    'Abuela (Elena)':   { age: 64, sex: 'f', ip: false, relation: 'Abuela Materna',          notes: 'Apoya en el cuidado vespertino. Suele ceder ante los caprichos del niño.',                 status: 'Cuidadora de apoyo' },
  };

  const openGenPopover = useCallback((key, svgX, svgY) => {
    // Convert SVG coords to screen coords relative to the SVG element
    const svg = svgRef.current;
    if (!svg) return;
    const pt = svg.createSVGPoint();
    pt.x = svgX; pt.y = svgY;
    const screen = pt.matrixTransform(svg.getScreenCTM());
    const containerRect = svg.closest('.gen-svg-container').getBoundingClientRect();
    setGenPopover({ key, x: screen.x - containerRect.left, y: screen.y - containerRect.top });
    setSelectedGenNode(key);
  }, []);

  const closeGenPopover = useCallback(() => {
    setGenPopover(null);
    setSelectedGenNode(null);
  }, []);

  // Cadenas Mock State
  const [chainSteps, setChainSteps] = useState([
    { title: 'Vulnerabilidad', desc: 'Fatiga física por dormir mal la noche anterior.', color: 'border-slate-300 bg-slate-50 text-slate-700' },
    { title: 'Disparador', desc: 'Madre le solicita apagar la tablet y hacer la tarea de matemáticas.', color: 'border-amber-300 bg-amber-50 text-amber-800' },
    { title: 'Pensamiento', desc: '"Es muy difícil y no quiero hacerlo."', color: 'border-blue-300 bg-blue-50 text-blue-800' },
    { title: 'Conducta', desc: 'Arroja el lápiz al suelo y grita "¡No quiero!".', color: 'border-rose-300 bg-rose-50 text-rose-800' },
    { title: 'Consecuencia', desc: 'Madre retira la tarea temporalmente para calmarlo.', color: 'border-emerald-300 bg-emerald-50 text-emerald-800' },
    { title: 'Efecto Largo Plazo', desc: 'Se refuerza la conducta de escape ante demandas académicas.', color: 'border-violet-300 bg-violet-50 text-violet-800' }
  ]);
  const [editingChainIdx, setEditingChainIdx] = useState(null);
  const [editChainText, setEditChainText] = useState('');

  useEffect(() => {
    api.get('/sujetos/').then(res => setSujetos(res.data)).catch(err => console.error(err));
  }, []);

  // Filtro de búsqueda
  const filtered = sujetos.filter(s =>
    s.nombre_codigo.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSujetoCreated = (nuevoSujeto) => {
    setSujetos(prev => [nuevoSujeto, ...prev]);
  };

  const handleEditChainStep = (idx) => {
    setEditingChainIdx(idx);
    setEditChainText(chainSteps[idx].desc);
  };

  const saveChainStep = (idx) => {
    setChainSteps(prev => prev.map((step, i) => i === idx ? { ...step, desc: editChainText } : step));
    setEditingChainIdx(null);
  };

  // ─── Vista de Análisis ─────────────────────────────────────
  if (selectedSujeto) {
    return (
      <AnalisisCanvas
        sujetoId={selectedSujeto.id}
        sujetoNombre={selectedSujeto.nombre_codigo}
        onBack={() => setSelectedSujeto(null)}
      />
    );
  }

  // Tratamiento Mock Data
  const tratamientos = [
    {
      funcion: 'Escape/Evitación',
      procedimiento: 'Entrenamiento en Comunicación Funcional (FCT)',
      descripcion: 'Enseñar al sujeto una respuesta de comunicación alternativa equivalente (como entregar una tarjeta de "Pausa" o decir "necesito un descanso") antes de que ocurra la conducta disruptiva para evitar la tarea de forma adaptativa.',
      pasos: [
        'Identificar el nivel de dificultad que dispara el escape.',
        'Enseñar proactivamente el gesto o tarjeta de descanso en momentos de calma.',
        'Reforzar inmediatamente la solicitud de descanso dándole 2 minutos libres.',
        'Ignorar/mantener la demanda si ocurre la conducta de rabieta (Extinción).'
      ]
    },
    {
      funcion: 'Atención',
      procedimiento: 'Reforzamiento Diferencial de Conductas Alternativas (DRA) + Extinción',
      descripcion: 'Retirar toda atención (visual, verbal, física) ante la conducta disruptiva y proveer abundante atención positiva contingente a conductas adecuadas.',
      pasos: [
        'Ignorar por completo rabietas leves (no mirar, no hablar, no regañar).',
        'Reforzar activamente cuando el sujeto esté trabajando en silencio o cooperando.',
        'Enseñar formas verbales o gestuales adecuadas para pedir atención.',
        'Asegurar un flujo constante de atención positiva programada no contingente.'
      ]
    },
    {
      funcion: 'Tangible',
      procedimiento: 'Economía de Fichas y Espera Tolerada',
      descripcion: 'Evitar la entrega inmediata del objeto reforzador. Enseñar al sujeto a tolerar la demora y a ganar fichas que pueda canjear posteriormente.',
      pasos: [
        'Definir claramente los reforzadores tangibles deseados.',
        'Establecer un tablero de fichas simple (ej: 3 fichas para ganar el juguete).',
        'Entregar fichas inmediatamente al cumplir conductas deseadas.',
        'Enseñar y moldear la respuesta verbal "espera por favor".'
      ]
    },
    {
      funcion: 'Sensorial/Automático',
      procedimiento: 'Dieta Sensorial y Redirección Conductual',
      descripcion: 'Proporcionar estímulos sensoriales equivalentes en horarios programados para reducir la necesidad de obtenerlos mediante autoestimulación disruptiva.',
      pasos: [
        'Identificar el canal sensorial buscado (propioceptivo, vestibular, táctil).',
        'Ofrecer juguetes sensoriales alternativos (masticables, pelotas antiestrés).',
        'Establecer pausas activas de estimulación física coordinada.',
        'Bloquear de forma no invasiva la estereotipia autolesiva y redirigir.'
      ]
    }
  ];

  // ─── Vista de Lista (Dashboard) ────────────────────────────
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* Hero Header */}
      <header className="relative overflow-hidden border-b border-slate-200/80 bg-white">
        {/* Soft light gradient */}
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 via-purple-500/5 to-emerald-500/5" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[250px] bg-blue-400/5 blur-[100px] rounded-full" />

        <div className="relative max-w-7xl mx-auto px-8 py-8">
          <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center shadow-md shadow-blue-500/20">
                <Dna className="text-white" size={24} />
              </div>
              <div>
                <h1 className="text-3xl font-extrabold tracking-tight text-slate-800">
                  Sistema
                  <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent"> AFC</span>
                </h1>
                <p className="text-slate-500 text-sm font-medium">Análisis Funcional de Conducta · Automatizado</p>
              </div>
            </div>

            <button
              onClick={() => setShowModal(true)}
              className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white 
                px-5 py-2.5 rounded-xl transition-all shadow-md shadow-blue-600/10 
                hover:shadow-lg hover:shadow-blue-500/20 font-semibold text-sm self-start md:self-auto"
              id="btn-new-subject"
            >
              <UserPlus size={18} /> Nuevo Sujeto
            </button>
          </div>

          {/* Controls / Tabs Row */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mt-8 pt-4 border-t border-slate-100">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2.5 bg-slate-100 border border-slate-200/80 rounded-xl px-4 py-2">
                <Users size={16} className="text-blue-600" />
                <div>
                  <p className="text-sm font-bold text-slate-800 leading-none">{sujetos.length}</p>
                  <p className="text-[10px] text-slate-500 font-medium">Sujetos</p>
                </div>
              </div>

              {/* Search */}
              <div className="w-full sm:w-80 relative">
                <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Buscar sujeto por código..."
                  value={searchTerm}
                  onChange={e => {
                    setSearchTerm(e.target.value);
                    if (activeTab !== 'sujetos') setActiveTab('sujetos');
                  }}
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 
                    rounded-xl text-sm text-slate-850 placeholder-slate-400 focus:outline-none focus:border-blue-500 
                    focus:ring-2 focus:ring-blue-500/10 transition-all shadow-sm"
                  id="search-subjects"
                />
              </div>
            </div>

            {/* Pestañas / Viñetas */}
            <div className="flex flex-wrap bg-slate-100/80 p-1.5 rounded-xl gap-1 border border-slate-200/50 shadow-sm self-start lg:self-auto">
              <button
                onClick={() => { setActiveTab('sujetos'); setSearchTerm(''); }}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'sujetos'
                    ? 'bg-white text-blue-600 shadow-sm border border-slate-200/20'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/40'
                }`}
              >
                <Users size={14} /> Sujetos
              </button>
              <button
                onClick={() => setActiveTab('tutorial')}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'tutorial'
                    ? 'bg-white text-blue-600 shadow-sm border border-slate-200/20'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/40'
                }`}
              >
                <BookOpen size={14} /> Tutorial
              </button>
              <button
                onClick={() => setActiveTab('genogramas')}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'genogramas'
                    ? 'bg-white text-blue-600 shadow-sm border border-slate-200/20'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/40'
                }`}
              >
                <Network size={14} /> Genogramas
              </button>
              <button
                onClick={() => setActiveTab('tratamiento')}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'tratamiento'
                    ? 'bg-white text-blue-600 shadow-sm border border-slate-200/20'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/40'
                }`}
              >
                <Heart size={14} /> Tratamiento
              </button>
              <button
                onClick={() => setActiveTab('cadenas')}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'cadenas'
                    ? 'bg-white text-blue-600 shadow-sm border border-slate-200/20'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/40'
                }`}
              >
                <GitBranch size={14} /> Cadenas
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Grid / Content */}
      <main className="max-w-7xl mx-auto px-8 py-8">
        
        {/* TAB 1: SUJETOS */}
        {activeTab === 'sujetos' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map(s => (
              <div
                key={s.id}
                className="group relative bg-white border border-slate-200/80 
                  rounded-2xl p-6 hover:border-blue-300 hover:bg-white
                  transition-all duration-300 hover:shadow-lg hover:shadow-slate-200/40"
              >
                {/* Subtle Hover Glow */}
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-blue-500/2 to-purple-500/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

                <div className="relative">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500/10 to-purple-500/10 border border-blue-500/10 flex items-center justify-center shadow-sm">
                        <Activity className="text-blue-600" size={18} />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-slate-800 group-hover:text-blue-600 transition-colors">
                          {s.nombre_codigo}
                        </h3>
                        <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                          Creado: {new Date(s.created_at).toLocaleDateString('es-ES', {
                            year: 'numeric', month: 'short', day: 'numeric'
                          })}
                        </p>
                      </div>
                    </div>

                    {/* Sexo badge */}
                    {s.sexo && (
                      <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${
                        s.sexo === 'M'
                          ? 'bg-blue-50 text-blue-700 border-blue-200'
                          : s.sexo === 'F'
                          ? 'bg-pink-50 text-pink-700 border-pink-200'
                          : 'bg-slate-100 text-slate-600 border-slate-200'
                      }`}>
                        {s.sexo === 'M' ? '♂ Masc.' : s.sexo === 'F' ? '♀ Fem.' : '⚥ Otro'}
                      </span>
                    )}
                  </div>

                  {/* Edad + descripción */}
                  <div className="flex items-center gap-3 mb-3">
                    {s.edad != null && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100 rounded-lg text-xs font-bold text-slate-600 border border-slate-200">
                        {s.edad} años
                      </span>
                    )}
                    <p className="text-sm text-slate-500 line-clamp-1 flex-1">
                      {s.descripcion_base || 'Sin descripción clínica'}
                    </p>
                  </div>

                  <button
                    onClick={() => setSelectedSujeto(s)}
                    className="w-full flex justify-center items-center gap-2 py-2.5 rounded-xl 
                      bg-slate-50 border border-slate-200 text-slate-650 font-semibold text-sm
                      hover:bg-blue-600 hover:border-blue-600 hover:text-white 
                      transition-all duration-300 group/btn"
                    id={`btn-analyze-${s.id}`}
                  >
                    <BrainCircuit size={16} />
                    Analizar Ruta de Inteligencia
                  </button>
                </div>
              </div>
            ))}

            {filtered.length === 0 && (
              <div className="col-span-full text-center py-16 bg-white border border-slate-200 rounded-2xl">
                <Users className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-600 text-lg font-semibold">
                  {searchTerm ? 'No se encontraron resultados' : 'No hay sujetos registrados aún'}
                </p>
                <p className="text-slate-400 text-sm mt-1">
                  {searchTerm ? 'Prueba con otro término de búsqueda' : 'Comienza creando un nuevo sujeto para analizar su conducta'}
                </p>
                {!searchTerm && (
                  <button
                    onClick={() => setShowModal(true)}
                    className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl 
                      bg-gradient-to-r from-blue-600 to-purple-600 text-white text-sm font-semibold
                      hover:from-blue-500 hover:to-purple-500 transition-all shadow-md shadow-blue-500/10"
                  >
                    <UserPlus size={16} /> Crear Primer Sujeto
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: TUTORIAL */}
        {activeTab === 'tutorial' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 max-w-4xl mx-auto shadow-sm">
            <h2 className="text-2xl font-extrabold text-slate-800 mb-2 flex items-center gap-2.5">
              <BookOpen className="text-blue-600" size={24} />
              Guía de Uso: Sistema AFC
            </h2>
            <p className="text-slate-500 mb-8 font-medium">Aprende a realizar un Análisis Funcional de Conducta automatizado paso a paso.</p>
            
            <div className="space-y-6">
              <div className="flex gap-4 p-5 rounded-xl bg-slate-50 border border-slate-200/50 hover:border-blue-200 transition-all hover:bg-white hover:shadow-sm">
                <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center shrink-0 font-extrabold shadow-sm">1</div>
                <div>
                  <h3 className="font-bold text-slate-800 mb-1">Registrar un Sujeto</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">Comienza haciendo clic en el botón <strong>"Nuevo Sujeto"</strong> arriba a la derecha. Asigna un nombre código o ID clínico y una descripción básica del caso para resguardar la identidad del paciente.</p>
                </div>
              </div>

              <div className="flex gap-4 p-5 rounded-xl bg-slate-50 border border-slate-200/50 hover:border-purple-200 transition-all hover:bg-white hover:shadow-sm">
                <div className="w-10 h-10 rounded-lg bg-purple-100 text-purple-600 flex items-center justify-center shrink-0 font-extrabold shadow-sm">2</div>
                <div>
                  <h3 className="font-bold text-slate-800 mb-1">Agregar Registros ABC (Antecedente-Conducta-Consecuente)</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">Entra al perfil del sujeto y usa el panel <strong>"Nuevo Registro ABC"</strong>. El linter conductual te avisará en tiempo real si usás términos no observables (como "frustrado", "triste" o "ansioso") en vez de descripciones físicas observables.</p>
                </div>
              </div>

              <div className="flex gap-4 p-5 rounded-xl bg-slate-50 border border-slate-200/50 hover:border-emerald-200 transition-all hover:bg-white hover:shadow-sm">
                <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 font-extrabold shadow-sm">3</div>
                <div>
                  <h3 className="font-bold text-slate-800 mb-1">Analizar la Ruta de Inteligencia</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">El sistema creará un grafo interactivo conectando tus registros. Verás la <strong>función predominante</strong> de la conducta calculada automáticamente según el análisis de keywords de las consecuencias registradas.</p>
                </div>
              </div>

              <div className="flex gap-4 p-5 rounded-xl bg-slate-50 border border-slate-200/50 hover:border-amber-200 transition-all hover:bg-white hover:shadow-sm">
                <div className="w-10 h-10 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center shrink-0 font-extrabold shadow-sm">4</div>
                <div>
                  <h3 className="font-bold text-slate-800 mb-1">Simular Refactoring de Conducta</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">Entrá al <strong>Modo Simulación</strong> para editar los antecedentes o consecuentes. Podrás ver en tiempo real cómo cambia la distribución de las funciones y proponer un plan de intervención basado en evidencia.</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: GENOGRAMAS */}
        {activeTab === 'genogramas' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 max-w-5xl mx-auto shadow-sm">
            <div className="flex items-center gap-3 mb-2">
              <Network className="text-blue-600 animate-pulse" size={24} />
              <h2 className="text-2xl font-extrabold text-slate-800">Genograma Familiar Interactivo</h2>
            </div>
            <p className="text-slate-500 mb-6 font-medium">Visualiza las dinámicas familiares del caso de estudio. Haz clic en un miembro para ver sus datos clínicos.</p>

            {/* Legend */}
            <div className="flex flex-wrap items-center gap-5 mb-6 px-4 py-3 bg-slate-50 rounded-xl border border-slate-200 text-[11px] font-semibold text-slate-500">
              <span className="flex items-center gap-2">
                <svg width="18" height="18"><rect x="1" y="1" width="16" height="16" rx="2" fill="none" stroke="#64748b" strokeWidth="2"/></svg>
                Hombre
              </span>
              <span className="flex items-center gap-2">
                <svg width="18" height="18"><circle cx="9" cy="9" r="8" fill="none" stroke="#64748b" strokeWidth="2"/></svg>
                Mujer
              </span>
              <span className="flex items-center gap-2">
                <svg width="22" height="22"><rect x="1" y="1" width="20" height="20" rx="3" fill="none" stroke="#6d28d9" strokeWidth="2"/><rect x="4" y="4" width="14" height="14" rx="1" fill="none" stroke="#6d28d9" strokeWidth="1.5"/></svg>
                Paciente Identificado (IP)
              </span>
              <span className="flex items-center gap-2">
                <svg width="40" height="10"><line x1="0" y1="5" x2="40" y2="5" stroke="#ef4444" strokeWidth="2" strokeDasharray="5 3"/></svg>
                Relación conflictiva
              </span>
              <span className="flex items-center gap-2">
                <svg width="40" height="10"><line x1="0" y1="5" x2="40" y2="5" stroke="#94a3b8" strokeWidth="2" strokeDasharray="4 3"/></svg>
                Unión / Consanguinidad
              </span>
            </div>

            {/* SVG Genogram — full width with popover */}
            <div
              className="gen-svg-container relative bg-slate-50 border border-slate-200 rounded-2xl overflow-hidden"
              onClick={(e) => { if (e.target === e.currentTarget || e.target.tagName === 'svg') closeGenPopover(); }}
            >
              <svg
                ref={svgRef}
                width="100%"
                height="310"
                viewBox="0 0 560 310"
                className="drop-shadow-sm block"
                onClick={(e) => { if (e.target.tagName === 'svg') closeGenPopover(); }}
              >
                {/* ── Connectors ── */}
                {/* Marriage bar: Carlos — Sofía */}
                <line x1="175" y1="80" x2="335" y2="80" stroke="#94a3b8" strokeWidth="2.5" />
                {/* Drop to children */}
                <line x1="255" y1="80" x2="255" y2="160" stroke="#94a3b8" strokeWidth="2.5" />
                {/* Horizontal sibling bar */}
                <line x1="110" y1="160" x2="400" y2="160" stroke="#94a3b8" strokeWidth="2.5" />
                {/* Children drops */}
                <line x1="110" y1="160" x2="110" y2="185" stroke="#94a3b8" strokeWidth="2.5" />
                <line x1="255" y1="160" x2="255" y2="185" stroke="#94a3b8" strokeWidth="2.5" />
                <line x1="400" y1="160" x2="400" y2="185" stroke="#94a3b8" strokeWidth="2.5" />
                {/* Elena dashed to Sofía (maternal) */}
                <line x1="390" y1="62" x2="460" y2="62" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4 3" />
                {/* Conflict line: Sofía → Justin */}
                <line x1="335" y1="95" x2="270" y2="185" stroke="#ef4444" strokeWidth="2.5" strokeDasharray="7 4" />

                {/* ── NODES ── */}

                {/* Carlos ♂ — square */}
                <g cursor="pointer" onClick={(e) => { e.stopPropagation(); openGenPopover('Padre (Carlos)', 175, 60); }}>
                  <rect x="100" y="42" width="75" height="40" rx="4"
                    fill={selectedGenNode === 'Padre (Carlos)' ? '#2563eb' : '#fff'}
                    stroke={selectedGenNode === 'Padre (Carlos)' ? '#1d4ed8' : '#2563eb'}
                    strokeWidth="2.5"
                  />
                  <text x="137" y="58" fill={selectedGenNode === 'Padre (Carlos)' ? '#fff' : '#1e293b'} fontSize="10" fontWeight="700" textAnchor="middle">Carlos</text>
                  <text x="137" y="75" fill={selectedGenNode === 'Padre (Carlos)' ? '#dbeafe' : '#64748b'} fontSize="10" textAnchor="middle">39 años</text>
                </g>

                {/* Sofía ♀ — circle */}
                <g cursor="pointer" onClick={(e) => { e.stopPropagation(); openGenPopover('Madre (Sofía)', 370, 62); }}>
                  <ellipse cx="370" cy="62" rx="38" ry="22"
                    fill={selectedGenNode === 'Madre (Sofía)' ? '#2563eb' : '#fff'}
                    stroke={selectedGenNode === 'Madre (Sofía)' ? '#1d4ed8' : '#2563eb'}
                    strokeWidth="2.5"
                  />
                  <text x="370" y="58" fill={selectedGenNode === 'Madre (Sofía)' ? '#fff' : '#1e293b'} fontSize="10" fontWeight="700" textAnchor="middle">Sofía</text>
                  <text x="370" y="73" fill={selectedGenNode === 'Madre (Sofía)' ? '#dbeafe' : '#64748b'} fontSize="10" textAnchor="middle">36 años</text>
                </g>

                {/* Elena ♀ — circle (abuela materna) */}
                <g cursor="pointer" onClick={(e) => { e.stopPropagation(); openGenPopover('Abuela (Elena)', 498, 62); }}>
                  <ellipse cx="498" cy="62" rx="34" ry="22"
                    fill={selectedGenNode === 'Abuela (Elena)' ? '#2563eb' : '#fff'}
                    stroke={selectedGenNode === 'Abuela (Elena)' ? '#1d4ed8' : '#2563eb'}
                    strokeWidth="2"
                  />
                  <text x="498" y="58" fill={selectedGenNode === 'Abuela (Elena)' ? '#fff' : '#1e293b'} fontSize="10" fontWeight="700" textAnchor="middle">Elena</text>
                  <text x="498" y="73" fill={selectedGenNode === 'Abuela (Elena)' ? '#dbeafe' : '#64748b'} fontSize="10" textAnchor="middle">64 años</text>
                </g>

                {/* Mateo ♂ — square */}
                <g cursor="pointer" onClick={(e) => { e.stopPropagation(); openGenPopover('Hermano (Mateo)', 110, 185); }}>
                  <rect x="72" y="185" width="75" height="40" rx="4"
                    fill={selectedGenNode === 'Hermano (Mateo)' ? '#2563eb' : '#fff'}
                    stroke={selectedGenNode === 'Hermano (Mateo)' ? '#1d4ed8' : '#2563eb'}
                    strokeWidth="2.5"
                  />
                  <text x="109" y="201" fill={selectedGenNode === 'Hermano (Mateo)' ? '#fff' : '#1e293b'} fontSize="10" fontWeight="700" textAnchor="middle">Mateo</text>
                  <text x="109" y="218" fill={selectedGenNode === 'Hermano (Mateo)' ? '#dbeafe' : '#64748b'} fontSize="10" textAnchor="middle">10 años</text>
                </g>

                {/* Justin ♂ IP — double-border square (violet) */}
                <g cursor="pointer" onClick={(e) => { e.stopPropagation(); openGenPopover('Justin (Cliente)', 255, 185); }}>
                  {/* outer border */}
                  <rect x="215" y="185" width="80" height="44" rx="5"
                    fill="none"
                    stroke="#6d28d9"
                    strokeWidth="2"
                  />
                  {/* inner fill */}
                  <rect x="220" y="190" width="70" height="34" rx="3"
                    fill={selectedGenNode === 'Justin (Cliente)' ? '#6d28d9' : '#faf5ff'}
                    stroke="#6d28d9"
                    strokeWidth="2"
                  />
                  <text x="255" y="205" fill={selectedGenNode === 'Justin (Cliente)' ? '#fff' : '#4c1d95'} fontSize="10" fontWeight="700" textAnchor="middle">Justin ✦</text>
                  <text x="255" y="219" fill={selectedGenNode === 'Justin (Cliente)' ? '#ddd6fe' : '#7c3aed'} fontSize="10" textAnchor="middle">7 años</text>
                </g>

                {/* Elena (placeholder third child — empty for future) */}
                {/* placeholder slot at x=400 is unoccupied */}
              </svg>

              {/* ── Floating Popover ── */}
              {genPopover && familyMembers[genPopover.key] && (() => {
                const m = familyMembers[genPopover.key];
                // Keep popover inside container: nudge left if near right edge
                const leftPos = Math.min(genPopover.x + 12, 420);
                const topPos = Math.max(genPopover.y - 10, 8);
                return (
                  <div
                    className="absolute z-30 w-64 bg-white border border-slate-200 rounded-2xl shadow-xl p-4 animate-fadeIn"
                    style={{ left: leftPos, top: topPos }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    {/* Header */}
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <p className="text-sm font-extrabold text-slate-800 leading-tight">{genPopover.key}</p>
                        <p className="text-[11px] text-blue-600 font-semibold mt-0.5">{m.relation}</p>
                      </div>
                      <button
                        onClick={closeGenPopover}
                        className="ml-2 p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors shrink-0"
                      >
                        <X size={14} />
                      </button>
                    </div>

                    <div className="h-px bg-slate-100 mb-3" />

                    {/* Data grid */}
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Edad</span>
                        <span className="text-xs font-bold text-slate-700">{m.age} años</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Género</span>
                        <span className="text-xs font-bold text-slate-700">{m.sex === 'm' ? 'Masculino ♂' : 'Femenino ♀'}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Estado</span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          m.ip ? 'bg-violet-100 text-violet-700' : 'bg-slate-100 text-slate-600'
                        }`}>{m.status}</span>
                      </div>
                    </div>

                    <div className="h-px bg-slate-100 my-3" />

                    <p className="text-[11px] text-slate-500 font-semibold uppercase tracking-wider mb-1">Notas clínicas</p>
                    <p className="text-xs text-slate-600 leading-relaxed">{m.notes}</p>

                    {m.ip && (
                      <div className="mt-3 flex items-center gap-1.5 px-2.5 py-1.5 bg-violet-50 border border-violet-200 rounded-lg">
                        <span className="text-violet-600 text-[10px] font-bold">✦ Paciente Identificado (IP)</span>
                      </div>
                    )}
                  </div>
                );
              })()}

              <p className="text-[11px] text-slate-400 px-6 py-3 font-medium">
                ✦ Paciente Identificado (IP) · ♂ cuadrado · ♀ círculo · línea roja punteada = conflicto
              </p>
            </div>
          </div>
        )}

        {/* TAB 4: TRATAMIENTO */}
        {activeTab === 'tratamiento' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 max-w-5xl mx-auto shadow-sm">
            <h2 className="text-2xl font-extrabold text-slate-800 mb-2 flex items-center gap-2">
              <Heart className="text-blue-600" size={24} />
              Modelos de Tratamiento de Conducta (Intervenciones)
            </h2>
            <p className="text-slate-500 mb-8 font-medium">Revisa las estrategias basadas en evidencia aplicadas a cada una de las funciones conductuales detectadas.</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {tratamientos.map((t, idx) => (
                <div key={idx} className="bg-slate-50 border border-slate-200 rounded-2xl p-6 hover:shadow-md transition-all">
                  <div className="flex items-center justify-between mb-3">
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-200 shadow-xs">
                      Función: {t.funcion}
                    </span>
                    <Sparkles className="text-amber-500" size={16} />
                  </div>
                  
                  <h3 className="text-lg font-bold text-slate-800 mb-2">{t.procedimiento}</h3>
                  <p className="text-xs text-slate-600 mb-4 leading-relaxed">{t.descripcion}</p>
                  
                  <div className="h-px bg-slate-200 my-4" />
                  
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5">Paso a paso de la intervención</h4>
                  <ul className="space-y-2">
                    {t.pasos.map((paso, pIdx) => (
                      <li key={pIdx} className="flex gap-2 text-xs text-slate-650 leading-relaxed font-medium">
                        <span className="text-blue-600 font-bold">•</span>
                        {paso}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: CADENAS */}
        {activeTab === 'cadenas' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 max-w-5xl mx-auto shadow-sm">
            <div className="flex justify-between items-start mb-2">
              <div className="flex items-center gap-3">
                <GitBranch className="text-blue-600" size={24} />
                <h2 className="text-2xl font-extrabold text-slate-800">Análisis de Cadena Conductual</h2>
              </div>
            </div>
            <p className="text-slate-500 mb-8 font-medium">Identifica la secuencia de eslabones que culminan en la conducta disruptiva y sus efectos. Hace clic en un eslabón para editar su descripción.</p>

            {/* Horizontal connected flowchart */}
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 relative">
              {chainSteps.map((step, idx) => (
                <div key={idx} className="relative flex flex-col">
                  {/* Card link connector for larger screens */}
                  {idx < chainSteps.length - 1 && (
                    <div className="hidden lg:block absolute top-12 -right-4 translate-x-1/2 z-10 bg-white p-1 rounded-full border border-slate-200 shadow-xs">
                      <ChevronRight size={14} className="text-slate-400" />
                    </div>
                  )}

                  <div
                    onClick={() => handleEditChainStep(idx)}
                    className={`flex-1 border-2 rounded-2xl p-4 cursor-pointer hover:shadow-md hover:scale-[1.02] transition-all min-h-[160px] flex flex-col justify-between ${step.color}`}
                  >
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider opacity-60">Eslabón {idx + 1}</span>
                      <h4 className="text-sm font-extrabold mt-1">{step.title}</h4>
                    </div>

                    {editingChainIdx === idx ? (
                      <textarea
                        value={editChainText}
                        onChange={e => setEditChainText(e.target.value)}
                        onBlur={() => saveChainStep(idx)}
                        onKeyDown={e => { if (e.key === 'Enter') saveChainStep(idx); }}
                        autoFocus
                        className="w-full text-xs text-slate-700 bg-white border border-blue-400 rounded-lg p-1.5 focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none nodrag mt-2"
                        rows={3}
                      />
                    ) : (
                      <p className="text-xs font-semibold leading-relaxed mt-3">{step.desc}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 mt-8 flex gap-3">
              <Info size={18} className="text-blue-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-bold text-slate-800">¿Para qué sirve el análisis de cadena?</h4>
                <p className="text-xs text-slate-550 leading-relaxed mt-1">
                  Permite identificar <strong>eslabones débiles</strong> donde podemos romper la secuencia. Por ejemplo, al intervenir en la vulnerabilidad (garantizando un buen sueño) o en el pensamiento alternativo, evitamos que se dispare la conducta final.
                </p>
              </div>
            </div>
          </div>
        )}

      </main>

      {/* Modal de Nuevo Sujeto */}
      <NuevoSujetoModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onCreated={handleSujetoCreated}
      />
    </div>
  );
}

export default App;
