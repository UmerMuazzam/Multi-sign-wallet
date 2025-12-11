import { useState } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Link,
  useLocation,
} from "react-router-dom";
import {
  FileSignature,
  Key,
  Users,
  FileText,
  Wallet,
  Menu,
  X,
  Activity,
} from "lucide-react";
import KeplrMultiSign from "./components/MultiSigDemo";
import CreataMultiSig from "./components/CreataMultiSig";
import LocalySignTx from "./components/LocalySignTx";
import CreataWithMultiMnemonics from "./components/CreataLagacyTxMultiMnemonics";
import SignTheTxDoc from "./components/SignTheTxDoc";

function Navigation() {
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { path: "/", label: "Keplr MultiSig", icon: Users },
    { path: "/local-sign", label: "Cosmos Localy MultiSig", icon: FileSignature },
    { path: "/creata-multisig", label: "Creata Localy MultiSig", icon: Wallet },
    { path: "/creatamultiple-account", label: "Creata Distributed Multisig", icon: Key },
    { path: "/sign-tx-doc", label: "Sign Tx Doc", icon: FileText },
  ];

  return (
    <nav className="bg-white/80 border-b border-slate-200 sticky top-0 z-50 backdrop-blur-xl transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo Section */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 bg-gradient-to-br from-[#007FC1] to-[#00B8EC] rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform duration-200">
                <Activity className="w-6 h-6 text-white" />
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-bold text-slate-900 leading-none">
                  CREATACHAIN
                </span>
                <span className="text-[10px] font-bold tracking-widest text-[#007FC1] uppercase mt-0.5">
                  MultiSig Hub
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:block">
            <div className="flex items-center space-x-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;

                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`
                      relative px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
                      flex items-center gap-2 group
                      ${
                        isActive
                          ? "bg-[#007FC1]/10 text-[#007FC1]"
                          : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                      }
                    `}
                  >
                    <Icon
                      className={`w-4 h-4 transition-colors ${
                        isActive
                          ? "text-[#007FC1]"
                          : "text-slate-400 group-hover:text-slate-600"
                      }`}
                    />
                    <span>{item.label}</span>
                    {isActive && (
                      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-[#00B8EC] rounded-full translate-y-2.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-lg text-slate-500 hover:text-[#007FC1] hover:bg-slate-50 transition-colors"
            >
              {isMobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu Dropdown */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-slate-100 bg-white/95 backdrop-blur-xl absolute w-full shadow-xl">
          <div className="px-4 pt-2 pb-4 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`
                    px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200
                    flex items-center gap-3
                    ${
                      isActive
                        ? "bg-[#007FC1]/10 text-[#007FC1] border-l-4 border-[#007FC1]"
                        : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                    }
                  `}
                >
                  <Icon
                    className={`w-5 h-5 ${
                      isActive ? "text-[#007FC1]" : "text-slate-400"
                    }`}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </nav>
  );
}

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-slate-50 relative">
        {/* Global Background Blobs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none fixed">
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-50/50 via-slate-50 to-slate-50"></div>
          <div className="absolute top-20 left-10 w-96 h-96 bg-[#007FC1] rounded-full mix-blend-multiply filter blur-[128px] opacity-5 animate-blob"></div>
          <div className="absolute top-40 right-10 w-96 h-96 bg-[#00B8EC] rounded-full mix-blend-multiply filter blur-[128px] opacity-5 animate-blob animation-delay-2000"></div>
        </div>

        <Navigation />

        <main className="relative z-10">
          <Routes>
            <Route path="/" element={<KeplrMultiSign />} />
            <Route path="/creata-multisig" element={<CreataMultiSig />} />
            <Route path="/local-sign" element={<LocalySignTx />} />
            <Route
              path="/creatamultiple-account"
              element={<CreataWithMultiMnemonics />}
            />
            <Route path="/sign-tx-doc" element={<SignTheTxDoc />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
