import { useJournal } from "@/hooks/use-journal";
import { useEvidence } from "@/hooks/use-evidence";
import { Link } from "wouter";
import { ShieldAlert, FileText, UploadCloud, Activity } from "lucide-react";
import { format } from "date-fns";

export default function Dashboard() {
  const { data: entries, isLoading: loadingEntries } = useJournal();
  const { data: evidence, isLoading: loadingEvidence } = useEvidence();

  const totalEntries = entries?.length || 0;
  const totalFiles = evidence?.length || 0;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Overview</h1>
        <p className="mt-2 text-slate-500">Your secure workspace is active and encrypted.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link href="/vault/journal">
          <div className="glass-card rounded-3xl p-6 hover-lift cursor-pointer group">
            <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
              <FileText className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-xl font-semibold text-slate-800">Journal Entries</h3>
            <p className="text-slate-500 mt-1">{totalEntries} entries recorded</p>
          </div>
        </Link>

        <Link href="/vault/evidence">
          <div className="glass-card rounded-3xl p-6 hover-lift cursor-pointer group">
            <div className="w-12 h-12 bg-indigo-500/10 rounded-2xl flex items-center justify-center mb-4 group-hover:bg-indigo-500/20 transition-colors">
              <UploadCloud className="w-6 h-6 text-indigo-500" />
            </div>
            <h3 className="text-xl font-semibold text-slate-800">Evidence Vault</h3>
            <p className="text-slate-500 mt-1">{totalFiles} files secured</p>
          </div>
        </Link>
      </div>

      <div className="glass-card rounded-3xl p-6 border border-slate-100">
        <div className="flex items-center gap-3 mb-6">
          <Activity className="w-5 h-5 text-slate-400" />
          <h3 className="text-lg font-semibold text-slate-800">Recent Activity</h3>
        </div>
        
        {loadingEntries ? (
          <div className="animate-pulse space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-16 bg-slate-100 rounded-2xl w-full" />
            ))}
          </div>
        ) : entries && entries.length > 0 ? (
          <div className="space-y-4">
            {entries.slice(0, 3).map((entry) => (
              <div key={entry.id} className="flex items-start justify-between p-4 rounded-2xl bg-slate-50 hover:bg-slate-100 transition-colors">
                <div className="max-w-[70%]">
                  <p className="text-slate-800 font-medium truncate">{entry.content}</p>
                  <p className="text-xs text-slate-500 mt-1">
                    {format(new Date(entry.createdAt), "MMM d, yyyy 'at' h:mm a")}
                  </p>
                </div>
                <div className="px-3 py-1 bg-white rounded-full text-xs font-medium text-slate-500 shadow-sm">
                  Note
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-10">
            <p className="text-slate-500">No activity yet. Your vault is empty.</p>
          </div>
        )}
      </div>
    </div>
  );
}
