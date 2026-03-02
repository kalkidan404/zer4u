import { Link, useLocation } from "wouter";
import { BookText, Shield, BrainCircuit, Users, LogOut, ChevronLeft } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { motion } from "framer-motion";

export function VaultLayout({ children }: { children: React.ReactNode }) {
  const [, setLocation] = useLocation();
  const { user, logout } = useAuth();

  const handleQuickExit = () => {
    // Instantly replace URL without history
    window.location.replace("/");
  };

  const navItems = [
    { icon: BookText, label: "Journal", href: "/vault/journal" },
    { icon: Shield, label: "Evidence", href: "/vault/evidence" },
    { icon: BrainCircuit, label: "Analysis", href: "/vault/analysis" },
    { icon: Users, label: "Contact", href: "/vault/contact" },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Sidebar (Desktop) / Topbar (Mobile) */}
      <nav className="bg-white border-b md:border-b-0 md:border-r border-slate-200 w-full md:w-64 flex-shrink-0 z-10 flex flex-col justify-between">
        <div>
          <div className="p-6 flex items-center justify-between">
            <Link href="/vault" className="text-xl font-bold text-slate-800 tracking-tight flex items-center gap-2 cursor-pointer">
              <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center">
                <Shield className="w-5 h-5 text-primary" />
              </div>
              SafeVault
            </Link>
          </div>

          <div className="px-4 pb-4 md:py-4 flex md:flex-col gap-2 overflow-x-auto no-scrollbar">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href} className="flex-shrink-0">
                <div className="flex items-center gap-3 px-4 py-3 rounded-2xl text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors font-medium cursor-pointer">
                  <item.icon className="w-5 h-5" />
                  <span className="hidden md:block">{item.label}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="hidden md:block p-6 border-t border-slate-100">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
              {user?.email?.[0].toUpperCase() || "U"}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-semibold text-slate-800 truncate">{user?.email}</p>
              <button onClick={() => logout()} className="text-xs text-slate-500 hover:text-slate-700">Sign out</button>
            </div>
          </div>
          <button 
            onClick={handleQuickExit}
            className="w-full flex items-center justify-center gap-2 py-3 bg-slate-800 hover:bg-slate-900 text-white rounded-2xl font-semibold transition-all hover:shadow-lg active:scale-95"
          >
            <LogOut className="w-4 h-4" />
            Quick Exit
          </button>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 relative overflow-y-auto">
        {/* Mobile Quick Exit Floating Button */}
        <div className="md:hidden absolute top-4 right-4 z-50">
          <button 
            onClick={handleQuickExit}
            className="w-10 h-10 flex items-center justify-center bg-slate-800 text-white rounded-full shadow-lg active:scale-90 transition-transform"
          >
            <LogOut className="w-4 h-4 ml-1" />
          </button>
        </div>

        <div className="p-4 md:p-8 lg:p-12 max-w-5xl mx-auto pb-24 md:pb-12">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {children}
          </motion.div>
        </div>
      </main>
    </div>
  );
}
