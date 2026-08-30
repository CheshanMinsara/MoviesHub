import { ErrorBoundary } from "react-error-boundary";
import { HelmetProvider } from "react-helmet-async";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import React, { Suspense, useEffect } from "react";
import { AuthProvider } from "@/lib/auth-context";

import Index from "./pages/Index";
import Movies from "./pages/Movies";
import Series from "./pages/Series";
import Anime from "./pages/Anime";
import Details from "./pages/Details";
import Search from "./pages/Search";
import History from "./pages/History";
import MyList from "./pages/MyList";
import Contact from "./pages/Contact";
import Terms from "./pages/Terms";
import Disclaimer from "./pages/Disclaimer";
import ScrollToTop from "./components/ScrollToTop";
import { Footer } from "./components/Footer";
import BackToTop from "./components/BackToTop";
import ScrollProgress from "./components/ScrollProgress";
const NotFound = React.lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes caching
      gcTime: 1000 * 60 * 10, // 10 minutes garbage collection
      refetchOnWindowFocus: false,
    },
  },
});

const AppContent = () => {
  useEffect(() => {
    // Prevent right click (context menu)
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    // Prevent inspection keyboard shortcuts
    const handleKeyDown = (e: KeyboardEvent) => {
      // F12 key
      if (e.key === "F12" || e.keyCode === 123) {
        e.preventDefault();
        return;
      }

      const isCtrlOrCmd = e.ctrlKey || e.metaKey;
      const isShift = e.shiftKey;
      const isAltOrOpt = e.altKey;

      if (isCtrlOrCmd) {
        // Ctrl+Shift+I / Cmd+Opt+I (Developer Tools)
        // Ctrl+Shift+J / Cmd+Opt+J (Console)
        // Ctrl+Shift+C / Cmd+Opt+C (Inspect Element)
        // Ctrl+U / Cmd+Opt+U (View Source)
        const keyUpper = e.key.toUpperCase();
        if (isShift && (keyUpper === "I" || keyUpper === "J" || keyUpper === "C")) {
          e.preventDefault();
          return;
        }
        if (isAltOrOpt && (keyUpper === "I" || keyUpper === "J" || keyUpper === "C")) {
          e.preventDefault();
          return;
        }
        if (keyUpper === "U") {
          e.preventDefault();
          return;
        }

        // Key code fallback
        const keyCode = e.keyCode || e.which;
        if (isShift && (keyCode === 73 || keyCode === 74 || keyCode === 67)) { // 73=I, 74=J, 67=C
          e.preventDefault();
          return;
        }
        if (isAltOrOpt && (keyCode === 73 || keyCode === 74 || keyCode === 67)) {
          e.preventDefault();
          return;
        }
        if (keyCode === 85) { // 85=U
          e.preventDefault();
          return;
        }
      }
    };

    document.addEventListener("contextmenu", handleContextMenu);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("contextmenu", handleContextMenu);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <BrowserRouter>
      <ScrollToTop />
      <ScrollProgress />
      <BackToTop />
      <Suspense fallback={
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background gap-4">
          <div className="relative">
            <div className="w-16 h-16 rounded-full border-4 border-primary/20" />
            <div className="absolute inset-0 w-16 h-16 rounded-full border-4 border-transparent border-t-primary animate-spin" />
          </div>
          <p className="text-sm text-muted-foreground tracking-wide animate-pulse">Loading...</p>
        </div>
      }>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/movies" element={<Movies />} />
          <Route path="/series" element={<Series />} />
          <Route path="/anime" element={<Anime />} />
          <Route path="/my-list" element={<MyList />} />
          <Route path="/history" element={<History />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/disclaimer" element={<Disclaimer />} />
          <Route path="/:type/:id/:slug" element={<Details />} />
          <Route path="/search" element={<Search />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        <Footer />
      </Suspense>
    </BrowserRouter>
  );
};

const App = () => (
  <AuthProvider>
    <QueryClientProvider client={queryClient}>
      <HelmetProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <ErrorBoundary fallback={<div className="p-8 text-center"><h2 className="text-2xl font-bold mb-4">Something went wrong</h2><p className="text-muted-foreground mb-4">The application encountered an unexpected error.</p><button onClick={() => window.location.reload()} className="bg-primary text-primary-foreground px-4 py-2 rounded-md font-medium">Reload Page</button></div>}>
          <AppContent />
        </ErrorBoundary>
      </TooltipProvider>
        </HelmetProvider>
    </QueryClientProvider>
  </AuthProvider>
);

export default App;
