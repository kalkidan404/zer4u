import { useState } from "react";
import { useEvidence, useCreateEvidence } from "@/hooks/use-evidence";
import { format } from "date-fns";
import { Upload, File, Image as ImageIcon, Loader2, ShieldCheck } from "lucide-react";

export default function Evidence() {
  const { data: evidence, isLoading } = useEvidence();
  const createMutation = useCreateEvidence();
  const [isDragging, setIsDragging] = useState(false);

  const handleSimulatedUpload = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    
    const file = fileList[0];
    
    // In a real app, this would upload to S3/GCS
    // Here we mock the upload process and create a DB record
    const fakeUrl = `https://mock-storage.local/${Date.now()}-${file.name}`;
    
    await createMutation.mutateAsync({
      filename: file.name,
      fileType: file.type || "application/octet-stream",
      url: fakeUrl,
    });
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => setIsDragging(false);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleSimulatedUpload(e.dataTransfer.files);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Evidence Vault</h1>
        <p className="mt-2 text-slate-500">Securely store photos, documents, and audio recordings.</p>
      </div>

      {/* Upload Zone */}
      <div 
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        className={`
          relative overflow-hidden rounded-3xl border-2 border-dashed transition-all duration-300
          ${isDragging ? "border-primary bg-primary/5 scale-[1.02]" : "border-slate-200 bg-white hover:border-primary/50 hover:bg-slate-50"}
        `}
      >
        <div className="p-12 text-center flex flex-col items-center justify-center">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4 text-slate-400">
            {createMutation.isPending ? (
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            ) : (
              <Upload className="w-8 h-8" />
            )}
          </div>
          <h3 className="text-lg font-semibold text-slate-800">
            {createMutation.isPending ? "Encrypting and Uploading..." : "Drag and drop files here"}
          </h3>
          <p className="text-sm text-slate-500 mt-2 mb-6">or click to browse your device</p>
          
          <label className="relative cursor-pointer">
            <span className="px-6 py-3 bg-slate-900 text-white rounded-xl font-semibold hover:bg-slate-800 transition-colors inline-block">
              Select Files
            </span>
            <input 
              type="file" 
              className="hidden" 
              onChange={(e) => handleSimulatedUpload(e.target.files)}
              disabled={createMutation.isPending}
            />
          </label>
        </div>
      </div>

      {/* File List */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-green-500" />
          Secured Files
        </h3>
        
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map(i => <div key={i} className="h-24 bg-white rounded-2xl animate-pulse" />)}
          </div>
        ) : evidence?.length === 0 ? (
          <div className="p-8 text-center bg-white rounded-3xl border border-slate-100 text-slate-500">
            No evidence uploaded yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {evidence?.map((file) => (
              <div key={file.id} className="glass-card bg-white p-4 rounded-2xl flex items-start gap-4 hover-lift">
                <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center shrink-0">
                  {file.fileType.includes("image") ? (
                    <ImageIcon className="w-6 h-6 text-indigo-500" />
                  ) : (
                    <File className="w-6 h-6 text-slate-500" />
                  )}
                </div>
                <div className="overflow-hidden">
                  <p className="font-semibold text-slate-800 truncate text-sm" title={file.filename}>
                    {file.filename}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {format(new Date(file.createdAt), "MMM d, yyyy")}
                  </p>
                  <p className="text-[10px] text-slate-400 mt-1 uppercase tracking-wider">
                    {file.fileType.split('/')[1] || 'FILE'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
