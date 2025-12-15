// components/SignatureBroadcaster.jsx
import { Upload, CheckCircle, X, Send } from "lucide-react";

export const SignatureBroadcaster = ({
  signedTxs,
  setSignedTxs,
  threshold,
  handleSignatureUpload,
  broadcastTx,
  loading,
  Btn,
}) => {
  return (
    <div className="border border-orange-200 rounded-2xl p-6 bg-orange-50 animate-slide-in">
      <h3 className="font-semibold text-orange-900 mb-4 flex justify-between items-center">
        <span className="flex items-center gap-2 text-lg">
          <Upload className="w-5 h-5 text-orange-500" />
          Signatures
        </span>
        <span
          className={`text-xs px-2.5 py-1 rounded font-bold border ${
            signedTxs.length >= threshold
              ? "bg-emerald-100 text-emerald-700 border-emerald-200"
              : "bg-white text-orange-600 border-orange-200"
          }`}
        >
          {signedTxs.length} / {threshold} Collected
        </span>
      </h3>

      <label className="block w-full mb-4 cursor-pointer group">
        <div className="border-2 border-dashed border-orange-300 rounded-xl p-6 text-center bg-white hover:bg-orange-50 transition-all">
          <Upload className="w-8 h-8 text-orange-400 mx-auto mb-2 opacity-80 group-hover:scale-110 transition-transform" />
          <p className="text-sm font-medium text-slate-600">
            Click to upload signature JSON files
          </p>
        </div>
        <input
          type="file"
          multiple
          accept=".json"
          onChange={handleSignatureUpload}
          className="hidden"
        />
      </label>

      {/* Signature List */}
      <div className="space-y-2 mb-6">
        {signedTxs.map((sig, i) => (
          <div
            key={i}
            className="flex items-center justify-between bg-white p-3 rounded-lg border border-orange-100 shadow-sm"
          >
            <div className="flex items-center gap-3">
              <CheckCircle className="w-4 h-4 text-emerald-500" />
              <span className="text-xs text-slate-600 font-mono truncate max-w-[200px] bg-slate-100 px-2 py-1 rounded">
                {sig.signer}
              </span>
            </div>
            <button
              onClick={() =>
                setSignedTxs((prev) =>
                  prev.filter((s) => s.signer !== sig.signer)
                )
              }
              className="text-slate-400 hover:text-red-500 hover:bg-red-50 p-1.5 rounded-lg transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      <Btn
        onClick={broadcastTx}
        disabled={loading || signedTxs.length < threshold}
        color="green"
        icon={Send}
      >
        Broadcast Transaction
      </Btn>
    </div>
  );
};
