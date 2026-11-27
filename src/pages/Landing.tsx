import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Database, ShieldCheck, Cpu, Search, Activity, BarChart, 
  ArrowRight, Layers, Zap, Bot, Box, AlertTriangle, Workflow,
  TrendingUp, TrendingDown, Brain, Grid3X3
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const nodes = [
  { id: "ingestion", label: "Data Ingestion", icon: <Database className="w-5 h-5" />, desc: "Connect & load datasets" },
  { id: "quality", label: "Quality Check", icon: <ShieldCheck className="w-5 h-5" />, desc: "Scoring & validation" },
  { id: "automl", label: "AutoML Engine", icon: <Cpu className="w-5 h-5" />, desc: "Model training & tuning" },
  { id: "explain", label: "Explainability", icon: <Search className="w-5 h-5" />, desc: "SHAP-based insights" },
  { id: "provenance", label: "Provenance", icon: <Activity className="w-5 h-5" />, desc: "Experiment tracking" },
  { id: "benchmark", label: "Benchmarking", icon: <BarChart className="w-5 h-5" />, desc: "Cross-dataset metrics" },
];

const NodeDiagram = () => {
  return (
    <div className="relative w-full max-w-6xl mx-auto py-24 hidden md:block">
      <div className="absolute top-[88px] left-[5%] right-[5%] h-[2px] bg-white/5 rounded-full overflow-hidden">
         <motion.div 
           className="h-full w-1/3 bg-gradient-to-r from-transparent via-cyan-400 to-transparent blur-[1px]"
           initial={{ x: "-150%" }}
           animate={{ x: "350%" }}
           transition={{ duration: 3.5, repeat: Infinity, ease: "linear" }}
         />
      </div>

      <div className="relative z-10 flex justify-between items-start w-full">
        {nodes.map((node, index) => (
          <motion.div 
            key={node.id}
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            whileInView={{ opacity: 1, scale: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ delay: index * 0.1, duration: 0.5, ease: "easeOut" }}
            className="group flex flex-col items-center w-32 cursor-pointer"
          >
            <div className="relative w-16 h-16 mb-4 flex items-center justify-center rounded-2xl bg-[#111116] border border-white/10 shadow-lg group-hover:border-cyan-500/50 transition-all duration-300 group-hover:-translate-y-2 group-hover:shadow-[0_0_30px_rgba(6,182,212,0.3)] z-20">
               <div className="text-white/60 group-hover:text-cyan-400 transition-colors duration-300">
                 {node.icon}
               </div>
               <div className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-cyan-500/0 to-cyan-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </div>
            <h3 className="font-semibold text-[13px] text-white/80 group-hover:text-white transition-colors text-center whitespace-nowrap mb-1">
              {node.label}
            </h3>
            <p className="text-[11px] text-white/40 text-center leading-tight">
              {node.desc}
            </p>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

// --- NEW COMPONENT: THE "CORRECT" SHAP UI ---
const ShapExplainCard = () => {
  const features = [
    { name: "Pregnancies", value: 0.3673, impact: 0.08, raw: "0.3673" },
    { name: "Glucose", value: -0.3303, impact: 0.12, raw: "-0.3303" },
    { name: "Insulin", value: 0.7477, impact: 0.25, raw: "0.7477" },
    { name: "BMI", value: 0.6145, impact: 0.18, raw: "0.6145" },
    { name: "DiabetesPedigreeFunction", value: 0.3575, impact: 0.15, raw: "0.3575" },
    { name: "Age", value: -0.6995, impact: 0.22, raw: "-0.6995" },
  ];

  return (
    <div className="bg-[#0E0E12]/80 backdrop-blur-xl border border-white/10 rounded-3xl p-6 shadow-2xl overflow-hidden relative group">
      <div className="flex items-center gap-2 mb-6">
        <Brain className="w-5 h-5 text-cyan-400" />
        <h3 className="text-sm font-semibold text-white/90 uppercase tracking-wider">Why did the model make this prediction?</h3>
        <span className="ml-auto text-[10px] text-white/30 font-mono italic">diabetes_v1 · first sample</span>
      </div>

      {/* Probability Gauge */}
      <div className="mb-8 p-4 rounded-xl bg-white/5 border border-white/5 flex items-center gap-4">
        <div className="text-center">
          <p className="text-[9px] text-white/40 uppercase mb-1">Baseline</p>
          <p className="text-sm font-bold font-mono">24.4%</p>
        </div>
        <div className="flex-1 h-3 bg-white/5 rounded-full relative overflow-hidden">
          <motion.div 
            initial={{ width: "24.4%" }}
            whileInView={{ width: "84.4%" }}
            transition={{ duration: 1.5, ease: "easeInOut" }}
            className="absolute h-full bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full"
          />
        </div>
        <div className="text-center">
          <p className="text-[9px] text-white/40 uppercase mb-1">Final</p>
          <p className="text-sm font-bold font-mono text-cyan-400">84.4%</p>
        </div>
      </div>

      <div className="space-y-4">
        {features.map((f, i) => (
          <motion.div 
            key={f.name}
            initial={{ opacity: 0, x: -10 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            className="space-y-1.5"
          >
            <div className="flex items-center justify-between text-[13px]">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-cyan-500/10 flex items-center justify-center">
                  <TrendingUp className="w-3.5 h-3.5 text-cyan-400" />
                </div>
                <span className="font-medium text-white/80">{f.name}</span>
              </div>
              <span className="text-cyan-400 font-mono font-bold">+{f.impact.toFixed(4)}</span>
            </div>
            <div className="relative h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
              <div className="absolute h-full w-[0.3px] left-0 bg-white/20 z-10" />
              <motion.div 
                initial={{ width: 0 }}
                whileInView={{ width: `${(f.impact / 0.3) * 100}%` }}
                className="h-full bg-cyan-400/60 shadow-[0_0_8px_rgba(34,211,238,0.5)] rounded-full"
              />
            </div>
            <p className="text-[10px] text-white/40 pl-8 italic tracking-wide font-mono">
              ↑ pushed prediction higher (value: {f.raw})
            </p>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

// --- NEW COMPONENT: THE CORRELATION MATRIX ---
const CorrelationGrid = () => {
  const headers = ["Preg", "Gluc", "Insul", "BMI", "Pedig", "Age"];
  
  // Realistically inspired correlations for Diabetes dataset
  const data = [
    [1.00, 0.13, 0.08, 0.01, -0.03, 0.54],
    [0.13, 1.00, 0.33, 0.22, 0.13, 0.26],
    [0.08, 0.33, 1.00, 0.19, 0.18, -0.04],
    [0.01, 0.22, 0.19, 1.00, 0.14, 0.03],
    [-0.03, 0.13, 0.18, 0.14, 1.00, 0.03],
    [0.54, 0.26, -0.04, 0.03, 0.03, 1.00]
  ];

  return (
    <div className="bg-[#0e0e12]/80 backdrop-blur-xl border border-white/10 rounded-3xl p-6 shadow-2xl relative h-full flex flex-col">
       <div className="flex items-center gap-2 mb-6">
        <Grid3X3 className="w-5 h-5 text-purple-400" />
        <h3 className="text-sm font-semibold text-white/90 uppercase tracking-wider">Feature Correlation Matrix</h3>
      </div>

      <div className="flex-1 grid grid-cols-7 gap-1 h-full min-h-[360px]">
        {/* Empty Corner */}
        <div className="flex items-center justify-center"></div>
        
        {/* Column Headers */}
        {headers.map(h => (
          <div key={h} className="text-[9px] font-bold text-white/40 text-center flex items-center justify-center uppercase tracking-widest">{h}</div>
        ))}

        {headers.map((rowHead, i) => (
          <>
            {/* Row Header */}
            <div key={rowHead} className="text-[9px] font-bold text-white/40 flex items-center pr-2 uppercase tracking-widest">{rowHead}</div>
            
            {/* Row Cells */}
            {data[i].map((val, j) => {
              const opacity = Math.abs(val);
              const color = val > 0 ? "rgba(34, 211, 238," : "rgba(168, 85, 247,";
              return (
                <div 
                  key={`${i}-${j}`}
                  className="relative group aspect-square rounded-md border border-white/5 flex items-center justify-center transition-transform hover:scale-110 hover:z-30 cursor-crosshair"
                  style={{ backgroundColor: `${color} ${opacity * 0.4})` }}
                >
                   <span className="text-[10px] font-mono font-bold text-white/60 group-hover:text-white transition-opacity hidden sm:block">
                     {val === 1 ? "1.0" : val.toFixed(2)}
                   </span>
                   {/* Hover Tooltip Glow */}
                   <div className="absolute inset-0 rounded-md ring-1 ring-white/20 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                </div>
              );
            })}
          </>
        ))}
      </div>
      
      <div className="mt-6 flex justify-between items-center text-[10px] text-white/40 px-2 font-mono">
         <div className="flex items-center gap-2">
           <div className="w-3 h-3 rounded bg-purple-500/40 border border-purple-500/20" />
           <span>Negative Corr.</span>
         </div>
         <div className="flex items-center gap-2">
           <div className="w-3 h-3 rounded bg-cyan-500/40 border border-cyan-500/20" />
           <span>Positive Corr.</span>
         </div>
      </div>
    </div>
  );
};

const FeatureCard = ({ icon, title, desc, delay }: { icon: React.ReactNode, title: string, desc: string, delay: number }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ delay, duration: 0.5 }}
    whileHover={{ y: -5, borderColor: "rgba(255,255,255,0.2)" }}
    className="p-8 rounded-2xl bg-gradient-to-b from-[#111116] to-[#0A0A0C] border border-white/5 hover:bg-white/[0.03] transition-all relative overflow-hidden group"
  >
    <div className="absolute -top-10 -right-10 w-32 h-32 bg-white/5 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
    <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center mb-6 text-white/70 group-hover:text-white transition-colors">
      {icon}
    </div>
    <h4 className="text-lg font-medium text-white mb-3 tracking-tight">{title}</h4>
    <p className="text-sm text-white/40 leading-relaxed">{desc}</p>
  </motion.div>
);

export default function Landing() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<"shap" | "corr">("shap");

  return (
    <div className="min-h-screen bg-[#070709] text-white font-sans overflow-x-hidden selection:bg-cyan-500/30 selection:text-white">
      <div className="fixed inset-0 z-0 pointer-events-none flex justify-center">
         <div className="w-full h-full bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:3rem_3rem] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_0%,#000_100%,transparent_100%)]"></div>
      </div>
      
      <div className="fixed top-[-20%] left-[-10%] w-[50%] h-[50%] bg-purple-600/10 rounded-[100%] blur-[120px] pointer-events-none" />
      <div className="fixed top-[20%] right-[-10%] w-[40%] h-[50%] bg-cyan-600/5 rounded-[100%] blur-[150px] pointer-events-none" />

      <nav className="fixed top-0 left-0 w-full z-50 bg-[#070709]/80 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5 font-bold tracking-tight text-white">
            <div className="w-6 h-6 rounded bg-gradient-to-tr from-cyan-500 to-purple-500 flex items-center justify-center">
               <Workflow className="w-3.5 h-3.5 text-white" />
            </div>
            <span>TrustML Pipeline</span>
          </div>
          <div className="flex gap-4">
            <Button variant="ghost" className="text-white/60 hover:text-white hover:bg-white/5 font-medium" onClick={() => navigate("/auth")}>
              Log in
            </Button>
            <Button className="bg-[#EFEFF0] text-black hover:bg-white border border-white h-9 px-5 rounded-md font-medium shadow-[0_0_15px_rgba(255,255,255,0.15)] transition-shadow hover:shadow-[0_0_20px_rgba(255,255,255,0.3)]" onClick={() => navigate("/auth")}>
              Start Building
            </Button>
          </div>
        </div>
      </nav>

      <main className="pt-40 pb-24 px-6 relative z-10">
        <section className="relative max-w-5xl mx-auto text-center mb-32">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <div className="inline-flex items-center gap-3 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-[11px] font-medium text-white/80 mb-8 tracking-widest uppercase backdrop-blur-sm shadow-[0_0_20px_rgba(0,0,0,0.5)]">
               <span className="flex h-2 w-2 relative">
                 <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                 <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
               </span>
               TrustML v2.0 is Live
            </div>
            
            <h1 className="text-5xl md:text-7xl lg:text-[80px] font-bold tracking-tighter text-white mb-6 pb-2 leading-none">
              Build Explainable AI. <br className="hidden md:block"/>
               <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400">
                 Scale With Confidence.
               </span>
            </h1>
            
            <p className="text-lg md:text-xl text-white/40 max-w-2xl mx-auto mb-10 leading-relaxed font-medium">
              The end-to-end AutoML pipeline with built-in SHAP explainability, data validation, and model tracking. 
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button size="lg" className="bg-white text-black hover:bg-[#EFEFF0] h-14 px-8 rounded-lg text-base font-medium w-full sm:w-auto shadow-[0_0_30px_rgba(255,255,255,0.15)] hover:shadow-[0_0_40px_rgba(255,255,255,0.25)] transition-all hover:-translate-y-0.5" onClick={() => navigate("/auth")}>
                Start Deploying
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
              <Button size="lg" variant="outline" className="border-white/10 bg-white/5 text-white hover:bg-white/10 h-14 px-8 rounded-lg text-base font-medium w-full sm:w-auto backdrop-blur-sm transition-all" onClick={() => document.getElementById("explain")?.scrollIntoView({ behavior: "smooth" })}>
                Interactive Demo
              </Button>
            </div>
          </motion.div>
        </section>

        <section id="architecture" className="relative max-w-[1200px] mx-auto mb-40">
           <div className="text-center mb-16">
             <h2 className="text-3xl font-bold tracking-tight mb-4 text-white">Automated Infrastructure</h2>
             <p className="text-white/40 max-w-xl mx-auto">A seamless, node-based workflow connecting your raw data to explainable insights.</p>
           </div>
           <NodeDiagram />
        </section>

        {/* --- DUAL DASHBOARD SECTION --- */}
        <section id="explain" className="relative max-w-6xl mx-auto mb-52">
           <div className="text-center mb-12">
             <h2 className="text-4xl font-bold tracking-tight mb-4 text-white">Insight Center</h2>
             <p className="text-white/40 max-w-xl mx-auto mb-8">Move beyond black-box models. Understand individual predictions and global correlations in real-time.</p>
             
             {/* Tab Switcher */}
             <div className="inline-flex p-1 bg-white/5 border border-white/10 rounded-full">
                <button 
                  onClick={() => setActiveTab("shap")}
                  className={`px-6 py-2 rounded-full text-xs font-bold transition-all ${activeTab === "shap" ? "bg-cyan-500 text-white shadow-[0_0_20px_rgba(6,182,212,0.4)]" : "text-white/40 hover:text-white"}`}
                >
                  Individual Prediction (SHAP)
                </button>
                <button 
                  onClick={() => setActiveTab("corr")}
                  className={`px-6 py-2 rounded-full text-xs font-bold transition-all ${activeTab === "corr" ? "bg-purple-500 text-white shadow-[0_0_20px_rgba(168,85,247,0.4)]" : "text-white/40 hover:text-white"}`}
                >
                  Feature Correlations
                </button>
             </div>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
              <div className="md:col-span-5 space-y-6">
                <AnimatePresence mode="wait">
                  {activeTab === "shap" ? (
                    <motion.div 
                      key="shap-txt"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      className="space-y-4"
                    >
                      <Badge variant="outline" className="bg-cyan-500/10 text-cyan-400 border-cyan-500/20 px-3 py-1">Local Explanation</Badge>
                      <h3 className="text-3xl font-bold text-white tracking-tight leading-tight">Quantify every <br/>feature's influence.</h3>
                      <p className="text-white/40 leading-relaxed max-w-sm">
                        SHAP values decompose any model prediction into individual contributions. See exactly which feature "pushed" the result higher or pulled it down.
                      </p>
                      <div className="pt-4 space-y-3">
                         <div className="flex items-center gap-3 text-sm text-white/70">
                            <div className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                            Baseline probability tracking
                         </div>
                         <div className="flex items-center gap-3 text-sm text-white/70">
                            <div className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                            Directional push/pull vectors
                         </div>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div 
                      key="corr-txt"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      className="space-y-4"
                    >
                      <Badge variant="outline" className="bg-purple-500/10 text-purple-400 border-purple-500/20 px-3 py-1">Global Patterns</Badge>
                      <h3 className="text-3xl font-bold text-white tracking-tight leading-tight">Uncover hidden <br/>data relationships.</h3>
                      <p className="text-white/40 leading-relaxed max-w-sm">
                        Automatically compute the correlation matrix across your entire dataset. Identify multicollinearity and feature interactions before they affect your model's stability.
                      </p>
                      <div className="pt-4 space-y-3">
                         <div className="flex items-center gap-3 text-sm text-white/70">
                            <div className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                            Neon Heatmap visualization
                         </div>
                         <div className="flex items-center gap-3 text-sm text-white/70">
                            <div className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                            Pearson & Spearman ranking
                         </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="md:col-span-7">
                 <AnimatePresence mode="wait">
                    {activeTab === "shap" ? (
                      <motion.div 
                        key="shap-ui"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 1.05 }}
                        transition={{ duration: 0.4 }}
                      >
                         <ShapExplainCard />
                      </motion.div>
                    ) : (
                      <motion.div 
                         key="corr-ui"
                         initial={{ opacity: 0, scale: 0.95 }}
                         animate={{ opacity: 1, scale: 1 }}
                         exit={{ opacity: 0, scale: 1.05 }}
                         transition={{ duration: 0.4 }}
                      >
                         <CorrelationGrid />
                      </motion.div>
                    )}
                 </AnimatePresence>
              </div>
           </div>
        </section>

        <section className="relative max-w-[1200px] mx-auto mb-32">
          <div className="text-center mb-16">
             <h2 className="text-3xl font-bold tracking-tight mb-4 text-white">Enterprise AI Toolkit</h2>
             <p className="text-white/40 max-w-xl mx-auto">Everything you need to orchestrate data, train models, and manage experiments in one unified platform.</p>
           </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FeatureCard delay={0.1} icon={<Zap className="w-5 h-5" />} title="Zero-Config AutoML" desc="Just upload your dataset. We handle hyperparameter tuning, model selection, and preprocessing automatically." />
            <FeatureCard delay={0.2} icon={<AlertTriangle className="w-5 h-5" />} title="Balanced Sampling" desc="Automated SMOTE and class balancing ensuring high-performance even on imbalanced real-world datasets." />
            <FeatureCard delay={0.3} icon={<Activity className="w-5 h-5" />} title="Immutable Provenance" desc="Every run, metric, and artifact is tracked. Compare experiments with pixel-perfect accuracy." />
            <FeatureCard delay={0.4} icon={<Box className="w-5 h-5" />} title="Container Ready" desc="Export trained models alongside deployment-ready metadata, tailored for production scaling." />
            <FeatureCard delay={0.5} icon={<BarChart className="w-5 h-5" />} title="Data Quality" desc="Monitor missingness, distribution shifts, and outliers before they pollute your training runs." />
            <FeatureCard delay={0.6} icon={<Layers className="w-5 h-5" />} title="Scalable Architecture" desc="Built on top of PostgreSQL and FastAPI for low-latency database interactions and rapid inference." />
          </div>
        </section>

        <section className="relative max-w-4xl mx-auto mt-32 mb-16">
          <div className="rounded-3xl bg-[#111116] border border-white/5 relative overflow-hidden text-center justify-center p-16 md:p-24 shadow-2xl">
            <div className="absolute top-0 inset-x-0 h-px w-3/4 mx-auto bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent"></div>
            <div className="absolute bottom-0 inset-x-0 h-px w-3/4 mx-auto bg-gradient-to-r from-transparent via-purple-500/50 to-transparent"></div>
            
            <div className="relative z-10 flex flex-col items-center">
               <h2 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight text-white">Trust your predictions.</h2>
               <p className="text-white/40 mb-10 text-lg max-w-md">Join leading engineers building explainable and reliable AI workflows with the TrustML Pipeline.</p>
               <Button size="lg" className="bg-white text-black hover:bg-[#EFEFF0] h-14 px-10 rounded-lg text-lg font-semibold w-full sm:w-auto shadow-[0_0_30px_rgba(255,255,255,0.15)] transition-all hover:-translate-y-0.5" onClick={() => navigate("/auth")}>
                 Get Started Now
               </Button>
            </div>
            <div className="absolute top-1/2 left-1/4 w-32 h-32 bg-cyan-500/20 rounded-full blur-[80px] -translate-y-1/2" />
            <div className="absolute top-1/2 right-1/4 w-32 h-32 bg-purple-500/20 rounded-full blur-[80px] -translate-y-1/2" />
          </div>
        </section>
      </main>

      <footer className="border-t border-white/5 py-12 relative z-10 bg-[#070709]">
         <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
             <div className="flex items-center gap-2 font-bold tracking-tight text-white">
                <div className="w-5 h-5 rounded bg-gradient-to-tr from-cyan-500 to-purple-500 flex items-center justify-center">
                   <Workflow className="w-3 h-3 text-white" />
                </div>
                <span className="text-sm">TrustML Pipeline</span>
             </div>
             <p className="text-sm text-white/30 truncate">
               © {new Date().getFullYear()} Explainable AI Engineering.
             </p>
         </div>
      </footer>
    </div>
  );
}
