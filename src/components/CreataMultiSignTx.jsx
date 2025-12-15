import {
  AlertCircle,
  CheckCircle,
  Users,
  ExternalLink,
  Activity,
} from "lucide-react";
import { useMultisig } from "./useMultisig";
// Import the new components here if they are in separate files
import { MultisigSetup } from "./MultisigSetup";
import { TransactionCreator } from "./TransactionCreator";
import { SignatureBroadcaster } from "./SignatureBroadcaster";

const EXPLORER_URL = "https://explorer.testnet.creatachain.com/txs";

// Reusing your Btn in App or moving it to separate file
const Btn = ({ onClick, disabled, color = "brand", children, icon: Icon }) => {
  const getColors = () => {
    switch (color) {
      case "brand":
        return "bg-gradient-to-r from-[#007FC1] to-[#006096] hover:from-[#00B8EC] hover:to-[#007FC1] text-white shadow-[#007FC1]/20";
      case "green":
        return "bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white shadow-emerald-500/20";
      case "red":
        return "bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white shadow-red-500/20";
      case "orange":
        return "bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 text-white shadow-orange-500/20";
      default:
        return "bg-slate-200 hover:bg-slate-300 text-slate-700";
    }
  };
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`w-full py-3 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 flex items-center justify-center mb-2 gap-2 shadow-lg hover:shadow-xl hover:scale-[1.01] active:scale-[0.99] font-medium ${getColors()}`}
    >
      {Icon && <Icon className="w-5 h-5" />}
      {children}
    </button>
  );
};

export default function CreataMultiSignTx() {
  // Destructure hook
  const hookData = useMultisig();

  // Destructure for Header usage specifically
  const {
    status,
    threshold,
    totalSigners,
    toast,
    showConfetti,
    multisigAddr,
    unsignedTx,
  } = hookData;

  return (
    <div className="min-h-screen bg-slate-50 relative overflow-hidden text-slate-900 font-sans selection:bg-[#00B8EC] selection:text-white">
      {/* Toast */}
      {toast && (
        <div
          className={`fixed top-20 right-4 z-50 p-4 rounded-xl shadow-2xl backdrop-blur-xl border border-white/20 min-w-[300px] animate-toast-in ${
            toast.type === "error"
              ? "bg-red-50 text-red-900 border-red-200"
              : "bg-emerald-50 text-emerald-900 border-emerald-200"
          }`}
        >
          <p className="font-medium flex items-center gap-2">
            {toast.type === "error" ? (
              <AlertCircle className="w-5 h-5 text-red-600" />
            ) : (
              <CheckCircle className="w-5 h-5 text-emerald-600" />
            )}
            {toast.message}
          </p>
        </div>
      )}
      {showConfetti && (
        <div className="fixed inset-0 pointer-events-none z-40 bg-transparent" />
      )}

      {/* Background Blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-96 h-96 bg-[#007FC1] rounded-full mix-blend-multiply filter blur-3xl opacity-5 animate-blob"></div>
        <div className="absolute top-40 right-10 w-96 h-96 bg-[#00B8EC] rounded-full mix-blend-multiply filter blur-3xl opacity-5 animate-blob animation-delay-2000"></div>
      </div>

      <div className="max-w-5xl mx-auto relative z-10 p-4 sm:p-8">
        <div className="bg-white rounded-2xl shadow-xl p-6 sm:p-8 border border-slate-200">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-[#007FC1] to-[#00B8EC] rounded-xl shadow-lg shadow-blue-500/20 text-white">
                <Users className="w-8 h-8" />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                    CREATACHAIN
                  </h1>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold tracking-widest bg-[#00B8EC]/10 text-[#007FC1] border border-[#00B8EC]/20 uppercase">
                    ZENITH
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <span className="font-medium">Multisig Manager</span>
                  <span className="text-slate-300">•</span>
                  <span className="font-mono bg-slate-100 px-2 py-0.5 rounded text-slate-600 border border-slate-200">
                    {threshold}-of-{totalSigners} Config
                  </span>
                </div>
              </div>
            </div>

            {/* Status Bar */}
            <div
              className={`px-4 py-3 rounded-xl border transition-all duration-300 ${
                status.txHash
                  ? "bg-emerald-50 border-emerald-200"
                  : "bg-blue-50 border-blue-100"
              }`}
            >
              {status.txHash ? (
                <div className="flex flex-col text-sm">
                  <div className="flex items-center gap-2 mb-1 text-emerald-900">
                    <span className="font-bold">✓ Success!</span>
                    <span className="bg-white/50 px-2 rounded text-xs font-mono border border-emerald-100">
                      Block: {status.height}
                    </span>
                  </div>
                  <a
                    href={`${EXPLORER_URL}/${status.txHash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 hover:text-[#007FC1] text-slate-600 underline decoration-dotted transition-colors"
                  >
                    <span>
                      Tx: {status.txHash.slice(0, 10)}...
                      {status.txHash.slice(-4)}
                    </span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              ) : (
                <p className="text-sm text-slate-700 truncate max-w-[300px] flex items-center gap-2">
                  <Activity className="w-4 h-4 text-[#007FC1]" />
                  {typeof status === "string" ? status : ""}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <MultisigSetup {...hookData} Btn={Btn} />

            {multisigAddr && <TransactionCreator {...hookData} Btn={Btn} />}

            {unsignedTx && <SignatureBroadcaster {...hookData} Btn={Btn} />}
          </div>
        </div>
      </div>
    </div>
  );
}
