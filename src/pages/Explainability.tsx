import { Brain, BarChart3, Target, RefreshCw, Trophy, Database, Layers, TrendingUp, TrendingDown, Minus, Search } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { PageHeader } from "@/components/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";

interface ShapFeature {
  feature: string;
  raw_value: number;
  shap_value: number;
  direction: "positive" | "negative";
  rank: number;
}

interface ShapData {
  base_value: number;
  predicted_value: number;
  features: ShapFeature[];
}


interface LatestResults {
  run_id: string;
  dataset: string;
  target: string;
  best_model: string;
  results: {
    classification_report: Record<string, any>;
    roc_auc_score: number | null;
    confusion_matrix: number[][];
  };
  automl_leaderboard: Record<string, any>;
}

const MetricRing = ({ value, label, color }: { value: number; label: string; color: string }) => {
  const pct = Math.min(Math.max(value, 0), 100);
  const circumference = 2 * Math.PI * 38;
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative h-20 w-20">
        <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
          <circle cx="50" cy="50" r="38" fill="none" stroke="hsl(var(--muted))" strokeWidth="9" />
          <circle
            cx="50" cy="50" r="38" fill="none"
            stroke={color}
            strokeWidth="9"
            strokeDasharray={`${(pct / 100) * circumference} ${circumference}`}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-base font-bold">{value.toFixed(1)}%</span>
        </div>
      </div>
      <p className="text-xs text-muted-foreground text-center">{label}</p>
    </div>
  );
};

const Explainability = () => {
  const [explainImg, setExplainImg] = useState<string | null>(null);
  const [localImg, setLocalImg] = useState<string | null>(null);
  const [latestResults, setLatestResults] = useState<LatestResults | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"shap" | "corr">("shap");
  const [shapData, setShapData] = useState<ShapData | null>(null);
  const [correlationMatrix, setCorrelationMatrix] = useState<Record<string, Record<string, number>> | null>(null);
  const [modelMetrics, setModelMetrics] = useState<{
    accuracy: number;
    f1: number;
    roc: number | null;
    precision: number;
    recall: number;
  } | null>(null);

  const fetchExplanations = async () => {
    setLoading(true);
    try {
      // Step 1: Get latest results to know the real run_id and model metrics
      const latestRes = await fetch("http://127.0.0.1:8000/results/latest");
      const latest = await latestRes.json();

      if (!latest || latest.status === "Error" || !latest.run_id) {
        setLoading(false);
        return;
      }

      setLatestResults(latest);

      // Extract real model performance metrics
      const report = latest.results?.classification_report;
      if (report) {
        const weighted = report["weighted avg"] || report["macro avg"] || {};
        const accuracy = report["accuracy"] != null
          ? report["accuracy"] * 100
          : (weighted["f1-score"] || 0) * 100;
        setModelMetrics({
          accuracy: parseFloat(accuracy.toFixed(1)),
          f1: parseFloat(((weighted["f1-score"] || 0) * 100).toFixed(1)),
          roc: latest.results.roc_auc_score != null
            ? parseFloat((latest.results.roc_auc_score * 100).toFixed(1))
            : null,
          precision: parseFloat(((weighted["precision"] || 0) * 100).toFixed(1)),
          recall: parseFloat(((weighted["recall"] || 0) * 100).toFixed(1)),
        });
      }

      // Step 2: Fetch SHAP plots using the real run_id
      const explainRes = await fetch(`http://127.0.0.1:8000/explain/${latest.run_id}`);
      const explainData = await explainRes.json();

      if (explainData.global_shap || explainData.base64_str) {
        setExplainImg(`data:image/png;base64,${explainData.global_shap || explainData.base64_str}`);
      }
      if (explainData.local_base64_str) {
        setLocalImg(`data:image/png;base64,${explainData.local_base64_str}`);
      }
      if (explainData.shap_data) {
        setShapData(explainData.shap_data);
      }
      if (explainData.correlation_matrix) {
        setCorrelationMatrix(explainData.correlation_matrix);
      }
    } catch (e) {
      console.error("Failed to load explainability data:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExplanations();
  }, []);

  // Clean dataset name (strip UUID prefix from filename)
  const cleanDataset = latestResults?.dataset
    ? latestResults.dataset.split("_").slice(1).join("_") || latestResults.dataset
    : null;

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader title="Model Explainability" description="Understand why models make their predictions">
        <div className="flex items-center gap-2">
          {latestResults && (
            <Badge variant="outline" className="gap-1 font-mono text-xs">
              <Trophy className="h-3 w-3 text-warning" />
              {latestResults.best_model}
            </Badge>
          )}
          <Button size="sm" variant="outline" onClick={fetchExplanations} disabled={loading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
            {loading ? "Refreshing..." : "Refresh Insights"}
          </Button>
        </div>
      </PageHeader>

      <div className="flex p-1 bg-muted/30 border border-border rounded-lg w-fit">
        <button 
          onClick={() => setActiveTab("shap")}
          className={`px-4 py-1.5 rounded-md text-xs font-semibold transition-all ${activeTab === "shap" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
        >
          Individual Predictions (SHAP)
        </button>
        <button 
          onClick={() => setActiveTab("corr")}
          className={`px-4 py-1.5 rounded-md text-xs font-semibold transition-all ${activeTab === "corr" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
        >
          Dataset Correlations
        </button>
      </div>

      {/* ── Correlation Matrix Section ── */}
      {activeTab === "corr" && (
        <div className="glass-card rounded-2xl p-6 min-h-[500px] animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex items-center gap-2 mb-6 border-b border-border pb-4">
            <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center">
              <Layers className="h-5 w-5 text-purple-500" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-card-foreground">Dataset Correlation Heatmap</h3>
              <p className="text-[10px] text-muted-foreground">Statistical relationships between all numerical features</p>
            </div>
          </div>

          {!correlationMatrix ? (
            <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
              <Search className="h-10 w-10 text-muted-foreground/30" />
              <div>
                <p className="text-sm font-medium text-muted-foreground">Correlation data not found for this run</p>
                <p className="text-xs text-muted-foreground/60 mt-1 max-w-xs">
                  Please re-run the AutoML pipeline to generate the newest correlation insights for your current dataset.
                </p>
              </div>
              <Button size="sm" variant="secondary" onClick={fetchExplanations}>
                <RefreshCw className="h-3.5 w-3.5 mr-2" />
                Retry Fetch
              </Button>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto pb-4">
                <div className="min-w-max">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr>
                        <th className="p-2 bg-muted/40 border border-border first:rounded-tl-lg"></th>
                        {Object.keys(correlationMatrix).map(col => (
                          <th key={col} className="p-3 bg-muted/40 border border-border text-[10px] font-bold text-center uppercase tracking-tighter w-24">
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {Object.entries(correlationMatrix).map(([row, cols]) => (
                        <tr key={row}>
                          <td className="p-3 bg-muted/40 border border-border text-[10px] font-bold uppercase tracking-tighter sticky left-0 z-10 w-32">
                            {row}
                          </td>
                          {Object.entries(cols).map(([col, val]) => {
                            const abs = Math.abs(val);
                            const color = val > 0 ? "rgba(34, 211, 238," : "rgba(168, 85, 247,";
                            return (
                              <td 
                                key={`${row}-${col}`} 
                                className="p-4 border border-border text-[11px] font-mono font-bold text-center relative group"
                                style={{ backgroundColor: `${color} ${abs * 0.4})` }}
                              >
                                 <span className={abs > 0.5 ? "text-white" : "text-foreground"}>
                                   {val.toFixed(2)}
                                 </span>
                                 {/* Tooltip on hover */}
                                 <div className="absolute inset-0 ring-2 ring-primary opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20 flex items-center justify-center">
                                    <div className="bg-popover text-popover-foreground px-2 py-1 rounded shadow-lg text-[10px] border border-border whitespace-nowrap">
                                      {row} x {col}: {val}
                                    </div>
                                 </div>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              
              <div className="mt-8 flex flex-wrap items-center justify-between gap-6 px-4 py-3 rounded-xl bg-muted/20 border border-border">
                 <div className="flex gap-6">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-sm bg-purple-500/60 border border-purple-500/20" />
                      <span className="text-[10px] font-medium text-muted-foreground">Negative Correlation</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-sm bg-cyan-500/60 border border-cyan-500/20" />
                      <span className="text-[10px] font-medium text-muted-foreground">Positive Correlation</span>
                    </div>
                 </div>
                 <p className="text-[10px] text-muted-foreground italic max-w-sm">
                   Diagonal values (1.00) represent perfect self-correlation. High correlation between independent features may indicate multicollinearity.
                 </p>
              </div>
            </>
          )}
        </div>
      )}

      {/* ── Individual Predictions Section ── */}
      {activeTab === "shap" && (
        <div className="space-y-6 animate-in fade-in duration-500">
          {/* Group previous cards here */}
          {(latestResults || loading) && (
            <div className="glass-card rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <BarChart3 className="h-4 w-4 text-muted-foreground" />
                <h3 className="text-sm font-semibold text-card-foreground">Global SHAP Feature Importance</h3>
              </div>
              {/* Existing Global SHAP content... */}
              {loading ? (
                <div className="flex items-center justify-center h-[300px]">
                  <RefreshCw className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : explainImg ? (
                <>
                  <img
                    src={explainImg}
                    alt="Global SHAP Summary Plot"
                    className="w-full object-contain rounded-md border border-border"
                  />
                  <p className="text-xs text-muted-foreground mt-3">
                    Each dot is one training sample. Red = pushes prediction higher, Blue = pushes it lower.
                  </p>
                </>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-10">Global SHAP plot not available</p>
              )}
            </div>
          )}

          {(latestResults || loading) && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="glass-card rounded-2xl p-5">
                <h3 className="text-sm font-semibold text-card-foreground mb-4">Local Explanation — Waterfall</h3>
                {loading ? (
                  <div className="flex items-center justify-center h-[240px]">
                    <RefreshCw className="h-5 w-5 animate-spin text-muted-foreground" />
                  </div>
                ) : localImg ? (
                  <img
                    src={localImg}
                    alt="Local SHAP Waterfall"
                    className="w-full h-auto rounded-md border border-border"
                  />
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-10">Local SHAP plot not available</p>
                )}
              </div>

              <div className="glass-card rounded-2xl p-5">
                <div className="flex items-center gap-2 mb-5">
                  <Target className="h-4 w-4 text-muted-foreground" />
                  <h3 className="text-sm font-semibold text-card-foreground">Champion Model Performance</h3>
                </div>
                {modelMetrics ? (
                   <div className="space-y-6">
                      <div className="flex justify-around">
                        <MetricRing value={modelMetrics.accuracy} label="Accuracy" color="hsl(var(--primary))" />
                        <MetricRing value={modelMetrics.f1} label="F1 Score" color="#22c55e" />
                        {modelMetrics.roc && <MetricRing value={modelMetrics.roc} label="ROC-AUC" color="#f59e0b" />}
                      </div>
                   </div>
                ) : loading ? (
                  <div className="flex items-center justify-center h-[200px]">
                    <RefreshCw className="h-5 w-5 animate-spin text-muted-foreground" />
                  </div>
                ) : (
                   <p className="text-xs text-muted-foreground text-center py-20">Metrics not available</p>
                )}
              </div>
            </div>
          )}

          {shapData && (
            <div className="glass-card rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-6 uppercase tracking-widest text-[10px] font-bold text-muted-foreground">
                <Brain className="h-4 w-4 text-primary" />
                Why did the model make this prediction?
              </div>
              
              <div className="flex items-center gap-4 mb-8 p-4 rounded-xl bg-muted/20 border border-border">
                <div className="text-center">
                  <p className="text-[10px] text-muted-foreground uppercase font-bold">Baseline</p>
                  <p className="text-sm font-mono font-bold">{(shapData.base_value * 100).toFixed(1)}%</p>
                </div>
                <div className="flex-1 h-2 bg-muted rounded-full relative overflow-hidden">
                  <motion.div 
                    initial={{ width: `${(shapData.base_value * 100)}%` }}
                    animate={{ width: `${(shapData.predicted_value * 100)}%` }}
                    className={`absolute h-full rounded-full transition-all duration-1000 ${
                       shapData.predicted_value > shapData.base_value ? "bg-green-500" : "bg-red-400"
                    }`}
                  />
                </div>
                <div className="text-center">
                  <p className="text-[10px] text-muted-foreground uppercase font-bold">Final</p>
                  <p className={`text-sm font-mono font-bold ${
                    shapData.predicted_value > shapData.base_value ? "text-green-500" : "text-red-400"
                  }`}>
                    {(shapData.predicted_value * 100).toFixed(1)}%
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {shapData.features.slice(0, 10).map((f, i) => {
                  const isPos = f.direction === "positive";
                  return (
                    <div key={f.feature} className="group">
                      <div className="flex items-center gap-3">
                        <div className={`shrink-0 w-8 h-8 rounded-lg flex items-center justify-center ${isPos ? "bg-green-500/10" : "bg-red-400/10"}`}>
                          {isPos ? <TrendingUp className="h-4 w-4 text-green-500" /> : <TrendingDown className="h-4 w-4 text-red-500" />}
                        </div>
                        <div className="flex-1">
                          <div className="flex justify-between items-baseline mb-1">
                            <span className="text-sm font-semibold">{f.feature}</span>
                            <span className={`text-[11px] font-mono font-bold ${isPos ? "text-green-500" : "text-red-400"}`}>
                              {isPos ? "+" : ""}{f.shap_value.toFixed(4)}
                            </span>
                          </div>
                          <div className="w-full h-1 bg-muted rounded-full overflow-hidden">
                             <div className={`h-full ${isPos ? "bg-green-500" : "bg-red-500"}`} style={{ 
                               width: `${Math.min(Math.abs(f.shap_value) * 200, 100)}%` 
                             }} />
                          </div>
                          <p className="text-[10px] text-muted-foreground mt-1">
                             {isPos ? "Pushed probability higher" : "Pulled probability lower"} (Value: {f.raw_value})
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Explainability;
