import { BrowserRouter, Routes, Route, Link, useLocation } from "react-router-dom";
import TasksPage from "./pages/TasksPage";
import TaskDetails from "./pages/TaskDetails";
import { Sun, Coffee, Home, ListTodo, ArrowLeft, Sparkles } from "lucide-react";

// Navigation Bar Component
const NavigationBar = () => {
  const location = useLocation();
  
  return (
    <nav className="sticky top-0 z-50 backdrop-blur-md bg-gradient-to-r from-amber-50/90 to-yellow-50/90 border-b border-amber-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link 
            to="/" 
            className="flex items-center gap-3 group transition-all duration-300 hover:scale-105"
          >
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-amber-600 to-yellow-500 rounded-xl blur-md opacity-50 group-hover:opacity-70 transition-opacity"></div>
              <div className="relative p-2.5 bg-gradient-to-br from-amber-800 via-amber-700 to-yellow-700 rounded-xl shadow-lg group-hover:shadow-xl transition-shadow">
                <Sun className="w-6 h-6 text-amber-200 group-hover:text-yellow-200 transition-colors" />
              </div>
            </div>
            <div className="flex flex-col">
              <h1 className="text-2xl font-bold bg-gradient-to-r from-amber-900 via-yellow-800 to-amber-700 bg-clip-text text-transparent">
                TaskCraft
              </h1>
              <div className="flex items-center gap-1">
                <div className="w-4 h-1 bg-gradient-to-r from-amber-500 to-yellow-400 rounded-full"></div>
                <Coffee className="w-3 h-3 text-amber-600" />
                <div className="w-4 h-1 bg-gradient-to-r from-yellow-400 to-amber-500 rounded-full"></div>
              </div>
            </div>
          </Link>

          {/* Navigation Links */}
          <div className="flex items-center gap-2">
            <Link
              to="/"
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all duration-200 ${
                location.pathname === "/"
                  ? "bg-gradient-to-r from-amber-100 to-yellow-100 text-amber-900 border-2 border-amber-300 shadow-inner"
                  : "text-amber-800 hover:bg-amber-50 hover:text-amber-900 border-2 border-transparent"
              }`}
            >
              <Home className="w-4 h-4" />
              <span className="font-medium">Home</span>
              {location.pathname === "/" && (
                <div className="w-2 h-2 bg-gradient-to-r from-amber-600 to-yellow-500 rounded-full animate-pulse"></div>
              )}
            </Link>
            
            {location.pathname.includes("/tasks/") && (
              <Link
                to="/"
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-amber-800 hover:text-amber-900 hover:bg-amber-50 transition-all duration-200 border-2 border-amber-200 hover:border-amber-300 font-medium"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Tasks
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

// Main Layout Component
const MainLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-yellow-50/30 to-amber-50/30">
      {/* Background Decorative Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-amber-200/20 to-yellow-100/20 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-tl from-amber-300/10 to-yellow-200/10 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/4 w-40 h-40 bg-gradient-to-r from-amber-200/15 to-yellow-100/15 rounded-full blur-2xl"></div>
      </div>

      <NavigationBar />
      
      <main className="relative z-10 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {children}
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-amber-200/50 bg-gradient-to-r from-amber-50/80 to-yellow-50/80">
        <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-amber-500 to-yellow-500 rounded-lg shadow-sm">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="font-medium text-amber-900">TaskCraft Pro</p>
                <p className="text-sm text-amber-700/70">Organize with warmth & efficiency</p>
              </div>
            </div>
            
            <div className="flex items-center gap-6 text-sm">
              <div className="flex items-center gap-2 text-amber-700/70">
                <div className="w-1.5 h-1.5 bg-gradient-to-r from-amber-600 to-yellow-500 rounded-full"></div>
                <span>v1.0.0</span>
              </div>
              <div className="hidden md:block text-amber-600/60">•</div>
              <div className="text-amber-700/70">
                Craft your productivity
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

// App Component
function App() {
  return (
    <BrowserRouter>
      <MainLayout>
        <Routes>
          <Route path="/" element={<TasksPage />} />
          <Route path="/tasks/:id" element={<TaskDetails />} />
        </Routes>
      </MainLayout>
    </BrowserRouter>
  );
}

export default App;