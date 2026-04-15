/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Beaker, Thermometer, Clock, ShieldAlert, Droplets, 
  Zap, Activity, FlaskConical, Waves, 
  Flame, HardHat, Info, Target, Scale, 
  AlertTriangle, Save, ChevronRight, Gauge,
  CheckCircle2, TestTube
} from 'lucide-react';

const App = () => {
  // --- ESTADOS DE CONFIGURACIÓN ---
  const [weight, setWeight] = useState(250);
  const [materialType, setMaterialType] = useState('pins'); 
  const [format, setFormat] = useState('concentrado'); 
  const [temp, setTemp] = useState(25);
  const [concs, setConcs] = useState({ hcl: 30, h2o2: 30, h2so4: 33 });
  const [methodBase, setMethodBase] = useState<'ap' | 'sulfuric'>('ap');
  const [methodGold, setMethodGold] = useState<'regia' | 'stripping'>('regia');
  const [activeTab, setActiveTab] = useState(1);
  const [safetyConfirmed, setSafetyConfirmed] = useState(false);

  // --- MOTOR DE CÁLCULO QUÍMICO ---
  const results = useMemo(() => {
    // Rendimientos realistas (gramos de oro por kilo de material)
    const yieldProfiles: Record<string, { au: number, cu: number, ag: number, volRatio: number }> = { 
      ram: { au: 1.5, cu: 150, ag: 2, volRatio: 4 }, 
      cpu: { au: 2.0, cu: 50, ag: 5, volRatio: 2.5 }, 
      pins: { au: 5.0, cu: 800, ag: 1, volRatio: 2 }, 
      scrap: { au: 0.4, cu: 900, ag: 0.5, volRatio: 3 },
      mac_gpu: { au: 1.2, cu: 300, ag: 3, volRatio: 5 },
      boards: { au: 0.5, cu: 400, ag: 1, volRatio: 7 }
    };

    const profile = yieldProfiles[materialType] || yieldProfiles.pins;
    const estAu = (weight * (profile.au / 1000)).toFixed(2);
    
    // Cinética: Regla de Arrhenius simplificada (Q10)
    const speedFactor = Math.pow(1.85, (temp - 25) / 10);
    
    // Volumen base optimizado para borosilicato
    const volBase = weight * profile.volRatio;

    // Cálculo inteligente de ácidos (Sustituimos H2SO4 por proceso AP mejorado)
    const calcVolume = (targetVol: number, availableConc: number, idealConc: number) => {
      const pureNeeded = targetVol * (idealConc / 100);
      const volNeeded = pureNeeded / (availableConc / 100);
      return Math.round(volNeeded);
    };

    const cobreHCl = calcVolume(volBase * 0.85, concs.hcl, 32);
    const estAuNum = Number(estAu);

    // FASE 1: METALES BASE
    const baseData = methodBase === 'ap' ? {
      title: "Limpieza AP (Ácido Clorhídrico + Peróxido)",
      reagents: [
        { l: 'HCl (Ácido Clorhídrico)', v: cobreHCl, u: 'ml', c: 'text-emerald-500', formula: 'HCl', conc: concs.hcl },
        { l: 'H₂O₂ (Peróxido de Hidrógeno)', v: Math.round((volBase * 0.3) * (30 / concs.h2o2)), u: 'ml', c: 'text-blue-400', formula: 'H2O2', conc: concs.h2o2 }
      ],
      steps: [
        `Cubrir material con HCl al ${concs.hcl}%.`,
        `Añadir H2O2 al ${concs.h2o2}% en dosis de 10ml cada 4h.`,
        "Burbujeo constante (opcional) acelera el proceso.",
        "Filtrar cuando el líquido sea verde oscuro y no haya reacción."
      ]
    } : {
      title: "Digestión Sulfúrica (Ácido Sulfúrico + Nitrato)",
      reagents: [
        { l: 'H₂SO₄ (Ácido Sulfúrico)', v: Math.round(volBase * 0.6), u: 'ml', c: 'text-purple-500', formula: 'H2SO4', conc: concs.h2so4 },
        { l: 'KNO₃ (Nitrato de Potasio)', v: Math.round(weight * 0.1), u: 'g', c: 'text-amber-500', formula: 'KNO3' }
      ],
      steps: [
        `Añadir H2SO4 al ${concs.h2so4}% (Cuidado: 33% tiene mucha agua).`,
        "Calentar a 80-90°C.",
        "Añadir KNO3 poco a poco. El cobre se volverá Sulfato de Cobre.",
        "Lavar 5 veces con agua hirviendo (el sulfato es persistente)."
      ]
    };

    // FASE 2: ORO (Cálculos Estequiométricos)
    const kno3Needed = Math.round(weight * 0.15);
    const ureaNeeded = Math.round(kno3Needed * 0.35); // 0.35g Urea por 1g KNO3 aprox.
    
    const goldData = methodGold === 'regia' ? {
      title: "Agua Regia (HCl + KNO₃)",
      reagents: [
        { l: 'HCl (Ácido Clorhídrico)', v: Math.round(weight * 1.2), u: 'ml', formula: 'HCl', conc: concs.hcl },
        { l: 'KNO₃ (Nitrato de Potasio)', v: kno3Needed, u: 'g', formula: 'KNO3' },
        { l: 'UREA (Carbamida)', v: ureaNeeded, u: 'g', formula: 'CH4N2O' },
        { l: 'SMB (Metabisulfito de Sodio)', v: Math.round(estAuNum * 5), u: 'g', formula: 'Na2S2O5' }
      ],
      steps: [
        `DIGESTIÓN: Añadir HCl al ${concs.hcl}% a los sólidos. Calentar a 60°C.`,
        "OXIDACIÓN: Añadir KNO3 en 3 partes. Esperar a que cese el burbujeo.",
        "FILTRACIÓN CRÍTICA: El líquido debe ser ámbar y 100% transparente.",
        "DENITRACIÓN: Añadir Urea hasta que no haya efervescencia.",
        "PRECIPITACIÓN: Añadir SMB disuelto en agua destilada (1:5)."
      ]
    } : {
      title: "Stripping Sulfonítrico (H₂SO₄ + KNO₃)",
      reagents: [
        { l: 'H₂SO₄ (Ácido Sulfúrico)', v: Math.round(volBase * 0.5), u: 'ml', formula: 'H2SO4', conc: concs.h2so4 },
        { l: 'KNO₃ (Nitrato de Potasio)', v: Math.round(weight * 0.2), u: 'g', formula: 'KNO3' }
      ],
      steps: [
        `Usar H2SO4 al ${concs.h2so4}% (98% preferible).`,
        "Calentar a 100°C para 'pelar' el chapado de oro.",
        "El oro se desprende como láminas sólidas sin disolverse.",
        "Recuperar láminas mediante filtrado fino."
      ]
    };

    return {
      speedFactor,
      estAu,
      totalVol: volBase,
      baseData,
      goldData,
      fusion: {
        steps: [
          "LAVADO: 3x Agua hirviendo + 1x HCl caliente.",
          "SECADO: El lodo debe estar 100% seco.",
          "FUSIÓN: Crisol con Bórax. 1064°C."
        ]
      }
    };
  }, [weight, temp, concs, materialType, methodBase, methodGold]);

  return (
    <div className="min-h-screen bg-[#070708] text-slate-300 p-4 md:p-8 font-sans selection:bg-amber-500/30">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* HEADER SISTEMA */}
        <header className="relative overflow-hidden bg-[#111114] border border-white/5 p-6 rounded-[2.5rem] shadow-2xl flex flex-col lg:flex-row justify-between items-center gap-6">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-600 via-orange-500 to-amber-600"></div>
          
          <div className="flex items-center gap-5">
            <div className="relative">
              <div className="absolute inset-0 bg-amber-500 blur-xl opacity-20 animate-pulse"></div>
              <div className="relative p-5 bg-gradient-to-br from-amber-500/20 to-transparent rounded-2xl border border-amber-500/30">
                <FlaskConical className="text-amber-500" size={32} />
              </div>
            </div>
            <div>
              <h1 className="text-2xl font-black text-white tracking-tighter uppercase italic flex items-center gap-2">
                REFINING OS <span className="bg-amber-500 text-black text-[10px] px-2 py-0.5 rounded font-mono not-italic">v8.5 PRO</span>
              </h1>
              <div className="flex items-center gap-3 mt-1 text-[10px] font-bold uppercase tracking-widest">
                <span className="flex items-center gap-1.5 text-emerald-500">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full animate-ping"></div> Hidrometalurgia Activa
                </span>
                <span className="text-slate-600">Protocolo E-Waste</span>
              </div>
            </div>
          </div>

          <div className="flex gap-4">
             <div className="px-5 py-3 bg-white/5 rounded-2xl border border-white/10">
                <p className="text-[8px] text-slate-500 font-bold uppercase mb-1">Retorno Teórico Au</p>
                <p className="text-xl font-mono font-bold text-amber-500">{results.estAu}g</p>
             </div>
             <div className="px-5 py-3 bg-white/5 rounded-2xl border border-white/10">
                <p className="text-[8px] text-slate-500 font-bold uppercase mb-1">Aceleración Química</p>
                <p className="text-xl font-mono font-bold text-blue-400">x{results.speedFactor.toFixed(2)}</p>
             </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* ASIDE: CONTROLES */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="bg-[#111114] p-8 rounded-[2.5rem] border border-white/5 shadow-xl space-y-8">
              <h3 className="text-[10px] font-black text-slate-500 uppercase flex items-center gap-2 tracking-[0.3em]">
                <Gauge size={14} className="text-amber-500"/> Parámetros de Mezcla
              </h3>

              <div className="space-y-6">
                {/* Tipo de Material */}
                <div className="grid grid-cols-2 gap-2">
                  {[
                    {id: 'ram', label: 'RAM'},
                    {id: 'cpu', label: 'CPU'},
                    {id: 'pins', label: 'Pins'},
                    {id: 'mac_gpu', label: 'Mac/GPU'},
                    {id: 'boards', label: 'Placas'},
                    {id: 'scrap', label: 'Scrap'}
                  ].map(m => (
                    <button key={m.id} onClick={() => setMaterialType(m.id)}
                      className={`py-2 px-3 rounded-xl text-[9px] font-black uppercase transition-all border ${materialType === m.id ? 'bg-amber-500 text-black border-amber-500' : 'bg-white/5 text-slate-500 border-transparent hover:border-white/10'}`}>
                      {m.label}
                    </button>
                  ))}
                </div>

                {/* Input Peso */}
                <div className="bg-[#0a0a0c] p-5 rounded-2xl border border-white/10 group focus-within:border-amber-500/50 transition-all">
                  <label className="text-[9px] text-slate-500 block mb-2 font-black uppercase tracking-widest italic">Carga de Material (g)</label>
                  <div className="flex items-center gap-3">
                    <Scale className="text-amber-500" size={20} />
                    <input type="number" value={weight} onChange={e => setWeight(Number(e.target.value))}
                      className="w-full bg-transparent text-3xl font-mono font-bold text-white outline-none" />
                  </div>
                </div>

                {/* Temperatura Slider */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center px-1">
                    <label className="text-[9px] text-slate-500 font-bold uppercase flex items-center gap-2 italic">
                      <Thermometer size={14} className={temp > 60 ? 'text-red-500 animate-pulse' : 'text-blue-400'}/> Reactor Temp
                    </label>
                    <span className={`text-sm font-mono font-bold ${temp > 60 ? 'text-red-500' : 'text-amber-500'}`}>{temp}°C</span>
                  </div>
                  <input type="range" min="20" max="90" value={temp} onChange={e => setTemp(Number(e.target.value))}
                    className="w-full h-1.5 bg-black rounded-lg appearance-none cursor-pointer accent-amber-500" />
                  {temp > 65 && <p className="text-[8px] text-red-500 font-bold animate-pulse text-center uppercase tracking-tighter">⚠️ Alerta: Vapores tóxicos críticos (NOx)</p>}
                </div>

                {/* Concentraciones */}
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-white/5 p-3 rounded-xl border border-white/5 text-center">
                      <label className="text-[7px] text-slate-500 font-black uppercase block mb-1">HCl %</label>
                      <input type="number" value={concs.hcl} onChange={e => setConcs({...concs, hcl: Number(e.target.value)})}
                        className="w-full bg-transparent text-center font-mono font-bold text-xs text-white outline-none" />
                    </div>
                    {methodBase === 'ap' ? (
                      <div className="bg-white/5 p-3 rounded-xl border border-white/5 text-center">
                        <label className="text-[7px] text-slate-500 font-black uppercase block mb-1">H₂O₂ %</label>
                        <input type="number" value={concs.h2o2} onChange={e => setConcs({...concs, h2o2: Number(e.target.value)})}
                          className="w-full bg-transparent text-center font-mono font-bold text-xs text-white outline-none" />
                      </div>
                    ) : (
                      <div className="bg-white/5 p-3 rounded-xl border border-white/5 text-center">
                        <label className="text-[7px] text-slate-500 font-black uppercase block mb-1">H₂SO₄ %</label>
                        <input type="number" value={concs.h2so4} onChange={e => setConcs({...concs, h2so4: Number(e.target.value)})}
                          className="w-full bg-transparent text-center font-mono font-bold text-xs text-white outline-none" />
                      </div>
                    )}
                  </div>
                  
                  {/* Selectores de Método por Fase */}
                  <div className="space-y-2">
                    <label className="text-[7px] text-slate-500 font-black uppercase block">Método Fase 1 (Base)</label>
                    <div className="p-1 bg-black rounded-xl border border-white/5 flex gap-1">
                      <button onClick={() => setMethodBase('ap')}
                        className={`flex-1 py-2 rounded-lg text-[7px] font-black uppercase transition-all ${methodBase === 'ap' ? 'bg-emerald-500 text-black' : 'text-slate-500'}`}>
                        AP (HCl)
                      </button>
                      <button onClick={() => setMethodBase('sulfuric')}
                        className={`flex-1 py-2 rounded-lg text-[7px] font-black uppercase transition-all ${methodBase === 'sulfuric' ? 'bg-purple-600 text-white' : 'text-slate-500'}`}>
                        Sulfúrico
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[7px] text-slate-500 font-black uppercase block">Método Fase 2 (Oro)</label>
                    <div className="p-1 bg-black rounded-xl border border-white/5 flex gap-1">
                      <button onClick={() => setMethodGold('regia')}
                        className={`flex-1 py-2 rounded-lg text-[7px] font-black uppercase transition-all ${methodGold === 'regia' ? 'bg-amber-500 text-black' : 'text-slate-500'}`}>
                        Agua Regia
                      </button>
                      <button onClick={() => setMethodGold('stripping')}
                        className={`flex-1 py-2 rounded-lg text-[7px] font-black uppercase transition-all ${methodGold === 'stripping' ? 'bg-purple-600 text-white' : 'text-slate-500'}`}>
                        Stripping
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* SEGURIDAD Y MATERIALES */}
            <div className={`p-8 rounded-[2.5rem] border transition-all duration-500 ${safetyConfirmed ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-red-500/5 border-red-500/20 shadow-[0_0_30px_rgba(239,68,68,0.1)]'}`}>
              <h4 className="text-[10px] font-black flex items-center gap-2 uppercase tracking-[0.2em] mb-4 text-white">
                <ShieldAlert size={16} className={safetyConfirmed ? 'text-emerald-500' : 'text-red-500 animate-pulse'}/> Protocolo Crítico
              </h4>
              
              <div className="space-y-4 mb-6">
                <div className="p-3 bg-amber-500/10 rounded-xl border border-amber-500/20">
                  <p className="text-[9px] text-amber-500 font-black uppercase mb-1 flex items-center gap-2">
                    <HardHat size={12}/> Material de Contención
                  </p>
                  <p className="text-[8px] text-slate-400 font-medium leading-tight">
                    USAR SOLO BOROSILICATO (PYREX). El plástico se degrada con ácidos calientes y Agua Regia. Máximo 1000ml por vaso.
                  </p>
                </div>

                <div className="space-y-2">
                  {['Máscara de gas industrial', 'Guantes químicos largos', 'Extracción de aire forzada'].map((t, i) => (
                    <div key={i} className="flex items-center gap-3 text-[10px] text-slate-500 font-medium">
                      <CheckCircle2 size={12} className={safetyConfirmed ? 'text-emerald-500' : 'text-slate-800'}/> {t}
                    </div>
                  ))}
                </div>
              </div>

              <button onClick={() => setSafetyConfirmed(!safetyConfirmed)}
                className={`w-full py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all ${safetyConfirmed ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white shadow-lg'}`}>
                {safetyConfirmed ? 'PROTOCOLOS OK' : 'BLOQUEAR SISTEMA'}
              </button>
            </div>
          </aside>

          {/* MAIN: PROCESOS */}
          <main className="lg:col-span-8 space-y-6">
            <nav className="flex p-1.5 bg-[#111114] rounded-3xl border border-white/5 shadow-xl">
              {[
                {id: 1, label: 'Metales Base', icon: <Droplets size={14}/>, color: 'emerald'},
                {id: 2, label: 'Oro', icon: <Target size={14}/>, color: 'amber'},
                {id: 3, label: 'Fusión', icon: <Flame size={14}/>, color: 'orange'}
              ].map(tab => (
                <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === tab.id ? `bg-white/10 text-white shadow-xl border border-${tab.color}-500/30` : 'text-slate-500 hover:text-slate-300'}`}>
                  {tab.icon} {tab.label}
                </button>
              ))}
            </nav>

            <div className="relative">
              {!safetyConfirmed && (
                <div className="absolute inset-0 z-50 backdrop-blur-md bg-black/60 rounded-[2.5rem] flex flex-col items-center justify-center text-center p-8 border border-white/5">
                  <div className="p-6 bg-red-500/10 rounded-full mb-6 border border-red-500/20">
                    <AlertTriangle size={48} className="text-red-500" />
                  </div>
                  <h3 className="text-2xl font-black text-white uppercase mb-3 italic tracking-tighter">Acceso Denegado</h3>
                  <p className="max-w-xs text-xs text-slate-400 font-medium leading-relaxed uppercase">Confirma los protocolos de seguridad para ver las dosis químicas y tiempos de reacción.</p>
                </div>
              )}

              <div className={`transition-all duration-700 ${!safetyConfirmed ? 'blur-2xl grayscale' : ''}`}>
                {/* E1: METALES BASE */}
                {activeTab === 1 && (
                  <div className="bg-[#111114] p-10 rounded-[2.5rem] border border-emerald-500/20 shadow-2xl space-y-8 animate-in fade-in zoom-in-95 duration-500">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className={`text-[9px] font-black uppercase tracking-[0.3em] mb-2 block ${methodBase === 'ap' ? 'text-emerald-500' : 'text-purple-500'}`}>
                          {results.baseData.title}
                        </span>
                        <h2 className="text-4xl font-black text-white italic uppercase tracking-tighter">Limpieza Química</h2>
                        <p className="text-xs text-slate-500 font-medium mt-1 uppercase tracking-widest italic">Eliminación de Cobre y Aleaciones</p>
                      </div>
                      <div className={`p-5 rounded-[2rem] border text-center min-w-[120px] ${methodBase === 'ap' ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-purple-500/5 border-purple-500/20'}`}>
                        <Clock className={methodBase === 'ap' ? 'text-emerald-500 mx-auto mb-2' : 'text-purple-500 mx-auto mb-2'} size={24}/>
                        <span className="text-2xl font-mono font-bold text-white leading-none">
                          {methodBase === 'ap' ? (24 / results.speedFactor).toFixed(1) : (12 / results.speedFactor).toFixed(1)}
                          <small className="text-xs ml-1 italic font-normal">h</small>
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {results.baseData.reagents.map((r, i) => (
                        <div key={i} className="bg-black/40 p-8 rounded-[2.5rem] border border-white/5 group hover:border-emerald-500/30 transition-all">
                          <div className={`flex justify-between items-center mb-4 ${r.c || 'text-slate-400'}/40`}>
                            <p className="text-[10px] font-black uppercase tracking-widest">{r.l} {r.conc ? `(${r.conc}%)` : ''}</p>
                            <span className="text-[10px] font-mono font-bold text-slate-600">{r.formula}</span>
                          </div>
                          <p className="text-4xl font-mono font-bold text-white">{r.v}<small className="text-lg font-normal text-slate-600 ml-2 italic">{r.u}</small></p>
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                      <div className="space-y-4">
                        <h4 className="text-[10px] font-black text-white uppercase tracking-widest flex items-center gap-2">
                          <Activity size={14} className="text-emerald-500"/> Workflow Fase 1
                        </h4>
                        <div className="grid grid-cols-1 gap-3">
                          {results.baseData.steps.map((step, i) => (
                            <div key={i} className="flex items-start gap-4 p-4 bg-black/20 rounded-2xl border border-white/5">
                              <span className="w-6 h-6 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-[10px] font-bold text-slate-500 shrink-0">{i+1}</span>
                              <p className="text-[11px] text-slate-400 font-medium leading-relaxed">{step}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-4">
                        <h4 className="text-[10px] font-black text-white uppercase tracking-widest flex items-center gap-2">
                          <Info size={14} className="text-amber-500"/> Recomendación Experta
                        </h4>
                        <div className="p-6 bg-amber-500/5 rounded-3xl border border-amber-500/10 space-y-4">
                          <p className="text-[10px] text-slate-400 font-bold uppercase leading-relaxed italic">
                            {methodBase === 'ap' 
                              ? "El AP es ideal para RAM y placas donde el oro es una lámina fina. Es más limpio pero lento. No calientes a más de 40°C."
                              : "Para pines macizos de CPU antigua, el Sulfúrico caliente es superior. El HCl no penetra igual en aleaciones pesadas."}
                          </p>
                          <div className="h-px bg-white/5 w-full"></div>
                          <p className="text-[9px] text-slate-500 font-medium italic">
                            {methodBase === 'ap' ? "Tip: Usa un aireador de pecera para acelerar el AP." : "Tip: El sulfato de cobre puede cristalizar al enfriar, mantén el agua de lavado muy caliente."}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* E2: ORO */}
                {activeTab === 2 && (
                  <div className="bg-[#111114] p-10 rounded-[2.5rem] border border-amber-500/20 shadow-2xl space-y-8 animate-in fade-in zoom-in-95 duration-500">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className={`text-[9px] font-black uppercase tracking-[0.3em] mb-2 block ${methodGold === 'regia' ? 'text-amber-500' : 'text-purple-500'}`}>
                          {results.goldData.title}
                        </span>
                        <h2 className="text-4xl font-black text-white italic uppercase tracking-tighter">Refinado Final</h2>
                        <p className="text-xs text-slate-500 font-medium mt-1 uppercase tracking-widest italic">Recuperación de Oro Puro</p>
                      </div>
                      <div className={`p-5 rounded-[2rem] border text-center min-w-[120px] ${methodGold === 'regia' ? 'bg-amber-500/5 border-amber-500/20' : 'bg-purple-500/5 border-purple-500/20'}`}>
                        <Clock className={methodGold === 'regia' ? 'text-amber-500 mx-auto mb-2' : 'text-purple-500 mx-auto mb-2'} size={24}/>
                        <span className="text-2xl font-mono font-bold text-white leading-none">
                          {methodGold === 'regia' ? (4 / results.speedFactor).toFixed(1) : (2 / results.speedFactor).toFixed(1)}
                          <small className="text-xs ml-1 italic font-normal">h</small>
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {results.goldData.reagents.map((r, i) => (
                        <div key={i} className="bg-black/40 p-5 rounded-3xl border border-white/5 text-center">
                          <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1">{r.l}</p>
                          <p className="text-[7px] font-mono text-slate-600 mb-2">{r.formula} {r.conc ? `(${r.conc}%)` : ''}</p>
                          <p className="text-xl font-mono font-bold text-white">{r.v}<span className="text-[10px] ml-1">{r.u}</span></p>
                          {r.note && <p className="text-[7px] text-amber-500 font-black uppercase mt-1">{r.note}</p>}
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                      <div className="space-y-4">
                        <h4 className="text-[10px] font-black text-white uppercase tracking-widest flex items-center gap-2">
                          <Activity size={14} className="text-amber-500"/> Workflow Fase 2
                        </h4>
                        <div className="grid grid-cols-1 gap-3">
                          {results.goldData.steps.map((step, i) => (
                            <div key={i} className="flex items-start gap-4 p-4 bg-black/20 rounded-2xl border border-white/5">
                              <span className="w-6 h-6 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-[10px] font-bold text-slate-500 shrink-0">{i+1}</span>
                              <p className="text-[11px] text-slate-400 font-medium leading-relaxed">{step}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-4">
                        <h4 className="text-[10px] font-black text-white uppercase tracking-widest flex items-center gap-2">
                          <Info size={14} className="text-amber-500"/> Chuleta de Potencia
                        </h4>
                        <div className="p-6 bg-amber-500/5 rounded-3xl border border-amber-500/10 space-y-4">
                          <p className="text-[10px] text-slate-400 font-bold uppercase leading-relaxed italic">
                            {methodGold === 'regia' 
                              ? `La Urea neutraliza el exceso de Ácido Nítrico. Si no neutralizas bien (especialmente con tu HCl al ${concs.hcl}%), el SMB no podrá precipitar el oro.`
                              : `El Stripping requiere H2SO4 al 98%. Con tu ácido al ${concs.h2so4}%, el stripping será muy ineficiente y actuará más como una digestión lenta.`}
                          </p>
                          <div className="h-px bg-white/5 w-full"></div>
                          <p className="text-[9px] text-slate-500 font-medium italic">
                            {methodGold === 'regia' ? "Tip: Si el líquido es verde tras AR, aún hay mucho cobre. Repite Fase 1." : "Tip: El oro recuperado por stripping suele ser de menor pureza que por precipitación."}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* E3: FUSION */}
                {activeTab === 3 && (
                  <div className="bg-[#111114] p-10 rounded-[2.5rem] border border-orange-500/20 shadow-2xl space-y-8 animate-in fade-in zoom-in-95 duration-500">
                    <div className="flex items-center gap-6">
                      <div className="p-6 bg-orange-500/10 rounded-[2rem] border border-orange-500/30">
                        <Flame className="text-orange-500 animate-pulse" size={40}/>
                      </div>
                      <div>
                        <h2 className="text-4xl font-black text-white italic uppercase tracking-tighter italic">Paso 3: Lavado y Fusión</h2>
                        <p className="text-xs text-orange-500/70 font-bold uppercase tracking-widest italic">Acabado 24K - Pureza 99.9%</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                      <div className="space-y-4">
                        <h4 className="text-[10px] font-black text-white uppercase tracking-widest flex items-center gap-2">
                          <Activity size={14} className="text-orange-500"/> Workflow Final
                        </h4>
                        <div className="grid grid-cols-1 gap-3">
                          {results.fusion.steps.map((step, i) => (
                            <div key={i} className="flex items-start gap-4 p-4 bg-black/20 rounded-2xl border border-white/5">
                              <span className="w-6 h-6 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-[10px] font-bold text-slate-500 shrink-0">{i+1}</span>
                              <p className="text-[11px] text-slate-400 font-medium leading-relaxed">{step}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-4">
                        <h4 className="text-[10px] font-black text-white uppercase tracking-widest flex items-center gap-2">
                          <Info size={14} className="text-orange-500"/> Chuleta de Fundición
                        </h4>
                        <div className="space-y-3">
                          {[
                            "LAVADO HCL: Si el lodo es negro, lávalo con HCl caliente. El negro es hierro/plomo.",
                            "BÓRAX: No escatimes. Ayuda a que el oro fluya y atrapa impurezas en la escoria.",
                            "NITRATO: Si el oro fundido no brilla como un espejo, añade una pizca de KNO3 al crisol.",
                            "ENFRIADO: No metas el oro caliente en agua fría de golpe si quieres una perla bonita."
                          ].map((tip, i) => (
                            <div key={i} className="p-4 bg-orange-500/5 rounded-2xl border border-orange-500/10 flex gap-3">
                              <div className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-1.5 shrink-0"></div>
                              <p className="text-[10px] text-slate-400 font-bold uppercase leading-tight italic">{tip}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="p-8 bg-gradient-to-br from-orange-500/10 to-transparent rounded-[2rem] border border-orange-500/20 flex flex-col justify-center text-center">
                      <p className="text-[10px] text-orange-400 font-black uppercase tracking-widest mb-4">Reactivo Fundente</p>
                      <p className="text-4xl font-black text-white mb-2">BÓRAX</p>
                      <p className="text-[9px] text-slate-500 font-bold italic uppercase">Pureza Garantizada mediante Lavados Químicos</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* BARRA INFERIOR */}
            <footer className="bg-[#111114] p-6 rounded-[2rem] border border-white/5 flex flex-col md:flex-row justify-between items-center gap-4">
               <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center border border-white/10">
                    <Save className="text-slate-500" size={20}/>
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-white uppercase tracking-widest">Lote {new Date().getFullYear()}-001</p>
                    <p className="text-[9px] font-bold text-slate-500 uppercase tracking-tighter">Preparado para {weight}g de {materialType}</p>
                  </div>
               </div>
               <button onClick={() => window.print()} className="px-10 py-4 bg-white text-black text-[10px] font-black uppercase tracking-[0.2em] rounded-2xl hover:bg-amber-500 transition-all flex items-center gap-2 shadow-xl">
                 Imprimir Batch Log <ChevronRight size={14}/>
               </button>
            </footer>
          </main>
        </div>
      </div>
    </div>
  );
};

export default App;
