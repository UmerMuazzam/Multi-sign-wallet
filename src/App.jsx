import {
  BrowserRouter as Router,
  Routes,
  Route,
  Link,
  useLocation,
} from "react-router-dom";
import { FileSignature, Key, Users, FileText, Wallet } from "lucide-react";
import KeplrMultiSign from "./components/MultiSigDemo";
import CreataMultiSig from "./components/CreataMultiSig";
import LocalySignTx from "./components/LocalySignTx";
import CreataWithMultiMnemonics from "./components/CreataLagacyTxMultiMnemonics";
import SignTheTxDoc from "./components/SignTheTxDoc";

function Navigation() {
  const location = useLocation();

  const navItems = [
    { path: "/", label: "Keplr MultiSig", icon: Users },
    {
      path: "/local-sign",
      label: "Cosmos Locally Sign Tx",
      icon: FileSignature,
    },
    { path: "/creata-multisig", label: "Creata MultiSig", icon: Wallet },
    { path: "/creatamultiple-account", label: "Creata Legacy Tx", icon: Key },
    { path: "/sign-tx-doc", label: "Sign Tx Doc", icon: FileText },
  ];

  return (
    <nav className="bg-gradient-to-r from-slate-900 via-indigo-900 to-slate-900 border-b border-white/10 sticky top-0 z-50 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <div className="flex items-center gap-2 mr-8">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center shadow-lg">
                <Wallet className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-white">MultiSig Hub</span>
            </div>
          </div>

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
                      group relative px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
                      flex items-center gap-2
                      ${
                        isActive
                          ? "bg-white/10 text-white shadow-lg"
                          : "text-gray-300 hover:text-white hover:bg-white/5"
                      }
                    `}
                  >
                    <Icon
                      className={`w-4 h-4 ${
                        isActive
                          ? "text-indigo-400"
                          : "text-gray-400 group-hover:text-indigo-400"
                      }`}
                    />
                    <span>{item.label}</span>
                    {isActive && (
                      <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full" />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button className="text-gray-300 hover:text-white p-2">
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        <div className="md:hidden pb-4">
          <div className="flex flex-col space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`
                    px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200
                    flex items-center gap-3
                    ${
                      isActive
                        ? "bg-white/10 text-white border-l-4 border-indigo-500"
                        : "text-gray-300 hover:text-white hover:bg-white/5"
                    }
                  `}
                >
                  <Icon
                    className={`w-5 h-5 ${
                      isActive ? "text-indigo-400" : "text-gray-400"
                    }`}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
}

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-900">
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
