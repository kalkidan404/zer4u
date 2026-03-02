import { useState, useEffect } from "react";
import { useTrustedContact, useUpdateTrustedContact, useTriggerContact } from "@/hooks/use-contact";
import { ShieldAlert, Users, BellRing, Loader2, CheckCircle2 } from "lucide-react";

export default function Contact() {
  const { data: contact, isLoading } = useTrustedContact();
  const updateMutation = useUpdateTrustedContact();
  const triggerMutation = useTriggerContact();

  const [email, setEmail] = useState("");
  const [days, setDays] = useState(7);

  // Sync form with loaded data
  useEffect(() => {
    if (contact) {
      setEmail(contact.email);
      setDays(contact.inactivityPeriodDays);
    }
  }, [contact]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate({ email, inactivityPeriodDays: days });
  };

  const handleSimulate = () => {
    if(confirm("This will simulate the inactivity trigger. In a real scenario, this would send an email containing a secure link to your trusted contact. Continue?")) {
      triggerMutation.mutate();
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Trusted Contact</h1>
        <p className="mt-2 text-slate-500">Configure a fail-safe contact who receives access if you go missing.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Form Section */}
        <div className="glass-card bg-white rounded-3xl p-6 border border-slate-100">
          <div className="flex items-center gap-3 mb-6 pb-6 border-b border-slate-100">
            <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
              <Users className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-800">Dead Man's Switch</h3>
              <p className="text-sm text-slate-500">Configure your safety net</p>
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Trusted Contact Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="trust@example.com"
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 text-slate-800 transition-all"
              />
              <p className="text-xs text-slate-500 mt-2">They will only be notified if the trigger condition is met.</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Inactivity Trigger (Days)
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min="1"
                  max="30"
                  value={days}
                  onChange={(e) => setDays(Number(e.target.value))}
                  className="flex-1 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-primary"
                />
                <span className="w-16 text-center font-semibold text-slate-800 bg-slate-100 py-1 rounded-lg">
                  {days} d
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={updateMutation.isPending || isLoading}
              className="w-full flex items-center justify-center gap-2 py-3.5 bg-slate-900 text-white rounded-xl font-semibold hover:bg-slate-800 transition-all active:scale-95 disabled:opacity-50 mt-4"
            >
              {updateMutation.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : "Save Configuration"}
            </button>
            
            {updateMutation.isSuccess && (
              <div className="flex items-center gap-2 text-sm text-green-600 justify-center mt-2">
                <CheckCircle2 className="w-4 h-4" /> Configuration saved securely
              </div>
            )}
          </form>
        </div>

        {/* Info/Simulation Section */}
        <div className="space-y-6">
          <div className="bg-slate-800 rounded-3xl p-6 text-white shadow-xl">
            <h3 className="text-lg font-semibold flex items-center gap-2 mb-4">
              <ShieldAlert className="w-5 h-5 text-yellow-400" />
              How it works
            </h3>
            <ul className="space-y-3 text-slate-300 text-sm leading-relaxed">
              <li className="flex gap-3"><span className="text-slate-500">1.</span> You log in to SafeVault regularly. This resets your activity timer.</li>
              <li className="flex gap-3"><span className="text-slate-500">2.</span> If you fail to log in for the configured {days} days, the system triggers.</li>
              <li className="flex gap-3"><span className="text-slate-500">3.</span> Your trusted contact receives a secure, time-limited link to access your vault data.</li>
            </ul>
          </div>

          <div className="glass-card bg-white rounded-3xl p-6 border border-slate-100">
            <h3 className="font-semibold text-slate-800 mb-2">Testing & Simulation</h3>
            <p className="text-sm text-slate-500 mb-6">
              Manually trigger the alert process to verify the system works without waiting for the inactivity period.
            </p>
            <button
              onClick={handleSimulate}
              disabled={triggerMutation.isPending || !contact?.email}
              className="w-full flex items-center justify-center gap-2 py-3 bg-red-50 text-red-600 hover:bg-red-100 rounded-xl font-semibold transition-all active:scale-95 disabled:opacity-50"
            >
              {triggerMutation.isPending ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <BellRing className="w-5 h-5" />
              )}
              Simulate Inactivity Trigger
            </button>
            {!contact?.email && (
              <p className="text-xs text-center text-slate-400 mt-3">Save a contact email first.</p>
            )}
            {triggerMutation.isSuccess && (
              <p className="text-sm text-green-600 text-center mt-3 font-medium">Trigger simulated successfully!</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
