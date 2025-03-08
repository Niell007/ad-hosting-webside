import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { AuthProvider } from "./contexts/AuthContext";
import { useEffect, lazy, Suspense } from "react";
import { configService } from "./services/ConfigService";
import { memoryService } from "./services/MemoryService";
import { initializeStorage } from "./supabase/storage-setup";

// Lazy load components
const Index = lazy(() => import("./pages/Index"));
const Auth = lazy(() => import("./pages/Auth"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Migration = lazy(() => import("./pages/Migration"));
const Admin = lazy(() => import("./pages/Admin"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const AdminDashboard = lazy(() => import("./pages/admin/Dashboard"));
const Content = lazy(() => import("./pages/admin/Content"));
const Files = lazy(() => import("./pages/admin/Files"));
const Settings = lazy(() => import("./pages/admin/Settings"));

// Loading fallback component
const LoadingFallback = () => (
  <div className="flex items-center justify-center min-h-screen">
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
  </div>
);

const queryClient = new QueryClient();

const App = () => {
  // Initialize services and track app startup
  useEffect(() => {
    // Log app initialization
    console.log('App initializing...');
    
    // Load configuration
    configService.loadConfigState().then(loaded => {
      console.log(`Configuration ${loaded ? 'loaded' : 'initialized with defaults'}`);
      
      // Track app startup
      memoryService.trackActivity('app_started', {
        env: configService.getConfig().environment,
        platform: configService.getConfig().platformInfo.type
      });
    });

    // Initialize Supabase storage
    initializeStorage().catch(err => {
      console.error('Failed to initialize storage:', err);
    });

    return () => {
      // Clean up services when app unmounts
      memoryService.trackActivity('app_closed');
    };
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
        <TooltipProvider>
          <AuthProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <Suspense fallback={<LoadingFallback />}>
                <Routes>
                  <Route path="/" element={<Index />} />
                  <Route path="/auth" element={<Auth />} />
                  <Route path="/migration" element={<Migration />} />
                  
                  {/* User Dashboard */}
                  <Route path="/dashboard" element={<Dashboard />} />
                  
                  {/* Admin routes */}
                  <Route path="/admin" element={<Admin />}>
                    <Route path="dashboard" element={<AdminDashboard />} />
                    <Route path="content" element={<Content />} />
                    <Route path="files" element={<Files />} />
                    <Route path="settings" element={<Settings />} />
                  </Route>
                  
                  {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
            </BrowserRouter>
          </AuthProvider>
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
};

export default App;
