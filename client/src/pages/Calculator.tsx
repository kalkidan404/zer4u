import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";

export default function Calculator() {
  const [display, setDisplay] = useState("0");
  const [expression, setExpression] = useState("");
  const [, setLocation] = useLocation();
  const { isAuthenticated } = useAuth();

  const handlePress = (val: string) => {
    if (val === "C") {
      setDisplay("0");
      setExpression("");
      return;
    }

    if (val === "=") {
      if (display === "2025") {
        // Trigger secret vault entry
        if (isAuthenticated) {
          setLocation("/vault");
        } else {
          window.location.href = "/api/login";
        }
        return;
      }

      try {
        // Safe evaluation for basic math only
        const sanitized = expression.replace(/[^0-9+\-*/.]/g, '');
        if (sanitized) {
          const result = new Function(`return ${sanitized}`)();
          setDisplay(String(result));
          setExpression(String(result));
        }
      } catch (e) {
        setDisplay("Error");
        setExpression("");
      }
      return;
    }

    if (["+", "-", "*", "/"].includes(val)) {
      setExpression(display + val);
      setDisplay("0");
      return;
    }

    const newDisplay = display === "0" ? val : display + val;
    setDisplay(newDisplay);
    setExpression(expression + val);
  };

  const buttons = [
    "C", "(", ")", "/",
    "7", "8", "9", "*",
    "4", "5", "6", "-",
    "1", "2", "3", "+",
    "0", ".", "=", ""
  ];

  return (
    <div className="min-h-screen bg-[#f3f4f6] flex flex-col items-center justify-center p-4">
      {/* 
        This page intentionally contains no branding, no headers, and no navigation.
        It is designed to look like a generic, uninteresting calculator utility.
      */}
      <div className="w-full max-w-sm bg-white rounded-[2.5rem] shadow-xl overflow-hidden border border-slate-100">
        <div className="p-8 pb-4 bg-slate-50">
          <div className="h-20 flex items-end justify-end text-right overflow-hidden">
            <span className="text-5xl font-light text-slate-800 tracking-tight truncate">
              {display}
            </span>
          </div>
        </div>
        
        <div className="p-6 grid grid-cols-4 gap-4 bg-white">
          {buttons.map((btn, i) => (
            btn ? (
              <button
                key={i}
                onClick={() => handlePress(btn)}
                className={`
                  h-16 rounded-2xl text-2xl font-medium transition-all active:scale-95
                  ${["+", "-", "*", "/", "="].includes(btn) 
                    ? "bg-slate-100 text-slate-800 hover:bg-slate-200" 
                    : btn === "C"
                    ? "bg-slate-50 text-slate-500 hover:bg-slate-100"
                    : "bg-white text-slate-800 hover:bg-slate-50 shadow-sm border border-slate-100"}
                `}
              >
                {btn}
              </button>
            ) : (
              <div key={i} className="h-16" />
            )
          ))}
        </div>
      </div>
    </div>
  );
}
