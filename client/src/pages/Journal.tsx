import { useState } from "react";
import { useJournal, useCreateJournal, useDeleteJournal } from "@/hooks/use-journal";
import { format } from "date-fns";
import { Plus, Trash2, Loader2, BookHeart } from "lucide-react";

export default function Journal() {
  const { data: entries, isLoading } = useJournal();
  const createMutation = useCreateJournal();
  const deleteMutation = useDeleteJournal();
  
  const [newContent, setNewContent] = useState("");
  const [isComposing, setIsComposing] = useState(false);

  const handleSave = async () => {
    if (!newContent.trim()) return;
    await createMutation.mutateAsync({ content: newContent });
    setNewContent("");
    setIsComposing(false);
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Journal</h1>
          <p className="mt-2 text-slate-500">Private, encrypted log of events and thoughts.</p>
        </div>
        {!isComposing && (
          <button
            onClick={() => setIsComposing(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-2xl font-semibold hover:bg-primary/90 transition-all shadow-md shadow-primary/20 hover:shadow-lg active:scale-95"
          >
            <Plus className="w-4 h-4" />
            New Entry
          </button>
        )}
      </div>

      {isComposing && (
        <div className="glass-card rounded-3xl p-6 shadow-lg border-primary/20 bg-white">
          <textarea
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            placeholder="Document what happened today. Be as detailed as possible..."
            className="w-full h-32 p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 resize-none text-slate-800 placeholder:text-slate-400"
            autoFocus
          />
          <div className="flex justify-end gap-3 mt-4">
            <button
              onClick={() => setIsComposing(false)}
              className="px-5 py-2.5 text-slate-500 hover:text-slate-800 font-medium rounded-xl hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={createMutation.isPending || !newContent.trim()}
              className="flex items-center gap-2 px-6 py-2.5 bg-slate-900 text-white rounded-xl font-semibold hover:bg-slate-800 transition-all disabled:opacity-50 disabled:active:scale-100 active:scale-95"
            >
              {createMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Securely"}
            </button>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-white rounded-3xl border border-slate-100 animate-pulse" />
          ))}
        </div>
      ) : entries?.length === 0 && !isComposing ? (
        <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
            <BookHeart className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="text-xl font-semibold text-slate-700">No entries yet</h3>
          <p className="text-slate-500 mt-2 max-w-sm">
            Your journal is empty. Start documenting your experiences safely.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {entries?.map((entry) => (
            <div key={entry.id} className="glass-card bg-white rounded-3xl p-6 group transition-all hover:shadow-md">
              <div className="flex justify-between items-start mb-4">
                <div className="text-sm font-semibold text-primary bg-primary/5 px-3 py-1 rounded-full">
                  {format(new Date(entry.createdAt), "MMMM d, yyyy")}
                  <span className="text-slate-400 font-normal ml-2">
                    {format(new Date(entry.createdAt), "h:mm a")}
                  </span>
                </div>
                <button
                  onClick={() => {
                    if(confirm("Are you sure you want to permanently delete this entry?")) {
                      deleteMutation.mutate(entry.id);
                    }
                  }}
                  className="p-2 text-slate-400 hover:text-destructive hover:bg-destructive/10 rounded-full opacity-0 group-hover:opacity-100 transition-all focus:opacity-100"
                  title="Delete Entry"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">{entry.content}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
