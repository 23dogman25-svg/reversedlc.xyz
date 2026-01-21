import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect } from "react";

import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import SignUp from "@/pages/signup";
import SignIn from "@/pages/signin";
import Profile from "@/pages/profile";
import FAQ from "@/pages/faq";
import Purchase from "@/pages/purchase";
import Admin from "@/pages/admin";
import YoutubeCabinet from "@/pages/youtube";
import CustomCursor from "@/components/CustomCursor";

const PageWrapper = ({ children }: { children: React.ReactNode }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.99 }}
    animate={{ opacity: 1, scale: 1 }}
    exit={{ opacity: 0, scale: 1.01 }}
    transition={{ duration: 0.3 }}
  >
    {children}
  </motion.div>
);

export default function App() {
  useEffect(() => {
    // --- ГЛОБАЛЬНАЯ ЗАЩИТА (РАБОТАЕТ ВЕЗДЕ) ---

    const preventDevTools = (e: KeyboardEvent) => {
      if (
        e.key === "F12" ||
        (e.ctrlKey && e.shiftKey && (e.key === "I" || e.key === "J" || e.key === "C")) ||
        (e.ctrlKey && e.key === "u")
      ) {
        e.preventDefault();
      }
    };

    const preventContextMenu = (e: MouseEvent) => e.preventDefault();

    window.addEventListener("keydown", preventDevTools);
    window.addEventListener("contextmenu", preventContextMenu);

    // Анти-дебаггер
    const intervalId = setInterval(() => {
      (function() { 
        (function a() { 
          try { 
            (function b(i) { 
              if (("" + (i / i)).length !== 1 || i % 20 === 0) { 
                (function() { }).constructor("debugger")() 
              } else { debugger } 
              b(++i) 
            })(0) 
          } catch (e) { setTimeout(a, 50) } 
        })() 
      })();
    }, 1000);

    return () => {
      window.removeEventListener("keydown", preventDevTools);
      window.removeEventListener("contextmenu", preventContextMenu);
      clearInterval(intervalId);
    };
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="md:cursor-none">
          <CustomCursor />
          <Toaster />
          <Router />
        </div>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

function Router() {
  const [location] = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Switch location={location} key={location}>
        <Route path="/"><PageWrapper><Landing /></PageWrapper></Route>
        <Route path="/signup"><PageWrapper><SignUp /></PageWrapper></Route>
        <Route path="/signin"><PageWrapper><SignIn /></PageWrapper></Route>
        <Route path="/profile"><PageWrapper><Profile /></PageWrapper></Route>
        <Route path="/faq"><PageWrapper><FAQ /></PageWrapper></Route>
        <Route path="/purchase"><PageWrapper><Purchase /></PageWrapper></Route>
        <Route path="/admin"><PageWrapper><Admin /></PageWrapper></Route>
        <Route path="/youtube"><PageWrapper><YoutubeCabinet /></PageWrapper></Route>
        <Route><PageWrapper><NotFound /></PageWrapper></Route>
      </Switch>
    </AnimatePresence>
  );
}