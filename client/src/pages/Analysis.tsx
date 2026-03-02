import { useAnalysis } from "@/hooks/use-analysis";
import { BrainCircuit, Loader2, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

export default function Analysis() {
  const analyzeMutation = useAnalysis();

  const handleAnalyze = () => {
    analyzeMutation.mutate();
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">AI Pattern Analysis</h1>
        <p className="mt-2 text-slate-500">Analyze your recent journal entries for behavioral patterns and risk assessment.</p>
      </div>

      <div className="glass-card bg-white rounded-[2rem] p-8 border border-slate-100 relative overflow-hidden">
        {/* Decorative background element */}
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-primary/5 rounded-full blur-3xl" />
        
        <div className="relative z-10 flex flex-col items-center text-center py-8">
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-6">
            <BrainCircuit className="w-10 h-10 text-primary" />
          </div>
          
          <h2 className="text-2xl font-bold text-slate-800 mb-4">Identify Hidden Patterns</h2>
          <p className="text-slate-600 max-w-lg mb-8 leading-relaxed">
            Our secure AI will analyze your last 10 journal entries to identify escalating behaviors, providing an objective viewpoint on your situation.
          </p>
          
          <button
            onClick={handleAnalyze}
            disabled={analyzeMutation.isPending}
            className="group relative flex items-center justify-center gap-3 px-8 py-4 bg-slate-900 text-white rounded-2xl font-semibold text-lg hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/10 active:scale-95 disabled:opacity-70 disabled:active:scale-100"
          >
            {analyzeMutation.isPending ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Sparkles className="w-5 h-5 text-primary group-hover:animate-pulse" />
            )}
            {analyzeMutation.isPending ? "Analyzing Data..." : "Run Analysis"}
          </button>
        </div>
      </div>

      {analyzeMutation.data && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card bg-white rounded-3xl p-8 border border-primary/20 shadow-lg shadow-primary/5"
        >
          <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            Analysis Results
          </h3>
          <div className="prose prose-slate prose-p:leading-relaxed max-w-none text-slate-700">
            {/* Split by newlines and render paragraphs for basic markdown support */}
            {analyzeMutation.data.analysis.split('\n').map((paragraph, idx) => (
              <p key={idx} className="mb-4 last:mb-0">
                {paragraph}
              </p>
            ))}
          </div>
        </motion.div>
      )}

      {analyzeMutation.isError && (
        <div className="bg-destructive/10 text-destructive-foreground p-4 rounded-2xl border border-destructive/20 text-center text-red-600 font-medium">
          Failed to complete analysis. Please try again later.
        </div>
      )}
    </div>
  );
}
