import { FileText, Activity, CheckCircle, AlertCircle } from "lucide-react";
import { useSigner } from "./useSigner";
// Import your split components here
import { WalletLoader } from "./WalletLoader";
import { TransactionUploader } from "./TransactionUploader";
import { SigningSection } from "./SigningSection";
import { SignatureExport } from "./SignatureExport";

// Reusable Btn (Can also be moved to separate file)
const Btn = ({ onClick, disabled, color = "brand", children, icon: Icon }) => {
  const getColors = () => {
    switch (color) {
      case "brand":
        return "bg-gradient-to-r from-[#007FC1] to-[#006096] hover:from-[#00B8EC] hover:to-[#007FC1] text-white shadow-[#007FC1]/20";
      case "green":
        return "bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white shadow-emerald-500/20";
      case "blue":
        return "bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white shadow-blue-500/20";
      case "indigo":
        return "bg-white border border-slate-300 hover:bg-slate-50 text-slate-700";
      case "purple":
        return "bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-500 hover:to-purple-600 text-white shadow-purple-500/20";
      default:
        return "bg-slate-200 hover:bg-slate-300 text-slate-700";
    }
  };
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`w-full py-3 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 flex items-center justify-center gap-2 shadow-lg hover:shadow-xl hover:scale-[1.01] active:scale-[0.99] font-medium ${getColors()}`}
    >
      {Icon && <Icon className="w-5 h-5" />} {children}
    </button>
  );
};

export default function SignTheTxDoc() {
  const hookData = useSigner();
  const { toast, status } = hookData;

  return (
    <div className="min-h-screen bg-slate-50 relative overflow-hidden text-slate-900 font-sans selection:bg-[#00B8EC] selection:text-white">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-20 right-4 z-50 p-4 rounded-xl shadow-2xl backdrop-blur-xl border border-white/20 min-w-[300px] animate-toast-in ${
            toast.type === "success"
              ? "bg-emerald-50 text-emerald-900 border-emerald-200"
              : toast.type === "error"
              ? "bg-red-50 text-red-900 border-red-200"
              : "bg-blue-50 text-blue-900 border-blue-200"
          }`}
        >
          <div className="flex items-center gap-3">
            {toast.type === "success" && (
              <CheckCircle className="w-5 h-5 text-emerald-600" />
            )}
            {toast.type === "error" && (
              <AlertCircle className="w-5 h-5 text-red-600" />
            )}
            {toast.type === "info" && (
              <Activity className="w-5 h-5 text-blue-600 animate-pulse" />
            )}
            <p className="font-medium">{toast.message}</p>
          </div>
        </div>
      )}

      {/* Background Blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-96 h-96 bg-[#007FC1] rounded-full mix-blend-multiply filter blur-3xl opacity-5 animate-blob"></div>
        <div className="absolute top-40 right-10 w-96 h-96 bg-[#00B8EC] rounded-full mix-blend-multiply filter blur-3xl opacity-5 animate-blob animation-delay-2000"></div>
      </div>

      <div className="max-w-4xl mx-auto relative z-10 p-4 sm:p-8">
        <div className="bg-white rounded-2xl shadow-xl p-6 sm:p-8 border border-slate-200">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-[#007FC1] to-[#00B8EC] rounded-xl shadow-lg shadow-blue-500/20 text-white">
                <FileText className="w-8 h-8" />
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
                  <span className="font-medium">Transaction Signer</span>
                  <span className="text-slate-300">•</span>
                  <span className="font-mono text-xs">
                    Offline Signing Tool
                  </span>
                </div>
              </div>
            </div>
            {/* Status Bar */}
            <div className="px-4 py-3 rounded-xl border bg-blue-50 border-blue-100 transition-all duration-300">
              <p className="text-sm text-slate-700 truncate max-w-[300px] flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#007FC1]" /> {status}
              </p>
            </div>
          </div>

          <div className="space-y-6">
            <WalletLoader {...hookData} Btn={Btn} />
            <TransactionUploader {...hookData} Btn={Btn} />
            <SigningSection {...hookData} Btn={Btn} />
            <SignatureExport {...hookData} Btn={Btn} />
          </div>
        </div>
      </div>
    </div>
  );
}
