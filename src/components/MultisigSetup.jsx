// components/MultisigSetup.jsx
import { Settings, Plus, Minus, Copy, CheckCircle } from "lucide-react";
import { formatBal } from "./useMultisig"; // Adjust path as needed

export const MultisigSetup = ({
  activeTab,
  setActiveTab,
  totalSigners,
  setTotalSigners,
  threshold,
  setThreshold,
  participants,
  updateParticipant,
  fetchPubKeyFromChain,
  createMultisig,
  handleExistingMultisig,
  loading,
  multisigAddr,
  multisigBalance,
  multisigPubkeyData,
  Btn, // Passing the generic Button component as a prop or import it directly
}) => {
  return (
    <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 animate-slide-in">
      <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2 text-lg">
        <Settings className="w-5 h-5 text-[#007FC1]" />
        Multisig Configuration
      </h3>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
        <button
          onClick={() => setActiveTab("generate")}
          className={`flex-1 px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
            activeTab === "generate"
              ? "bg-[#007FC1] text-white shadow-md shadow-blue-500/20"
              : "text-slate-500 hover:text-slate-700 hover:bg-slate-50"
          }`}
        >
          Generate New
        </button>
        <button
          onClick={() => setActiveTab("existing")}
          className={`flex-1 px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
            activeTab === "existing"
              ? "bg-[#007FC1] text-white shadow-md shadow-blue-500/20"
              : "text-slate-500 hover:text-slate-700 hover:bg-slate-50"
          }`}
        >
          Use Existing
        </button>
      </div>

      {activeTab === "generate" && (
        <>
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <label className="block text-xs text-[#007FC1] mb-2 font-bold uppercase tracking-wider">
                Total Participants (N)
              </label>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setTotalSigners(Math.max(2, totalSigners - 1))}
                  className="p-1.5 bg-slate-100 rounded-lg hover:bg-[#007FC1] hover:text-white transition-colors text-slate-600"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="text-xl font-bold text-slate-900 w-8 text-center">
                  {totalSigners}
                </span>
                <button
                  onClick={() =>
                    setTotalSigners(Math.min(10, totalSigners + 1))
                  }
                  className="p-1.5 bg-slate-100 rounded-lg hover:bg-[#007FC1] hover:text-white transition-colors text-slate-600"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <label className="block text-xs text-[#007FC1] mb-2 font-bold uppercase tracking-wider">
                Threshold (K)
              </label>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setThreshold(Math.max(1, threshold - 1))}
                  className="p-1.5 bg-slate-100 rounded-lg hover:bg-[#007FC1] hover:text-white transition-colors text-slate-600"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="text-xl font-bold text-slate-900 w-8 text-center">
                  {threshold}
                </span>
                <button
                  onClick={() =>
                    setThreshold(Math.min(totalSigners, threshold + 1))
                  }
                  className="p-1.5 bg-slate-100 rounded-lg hover:bg-[#007FC1] hover:text-white transition-colors text-slate-600"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
            {participants.map((p, i) => (
              <div
                key={i}
                className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:border-[#00B8EC] transition-colors"
              >
                <div className="flex justify-between mb-2">
                  <label className="text-sm font-medium text-slate-700">
                    Participant {i + 1}
                  </label>
                  {p.pubKey && (
                    <span className="text-xs text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                      ✓ PubKey Ready
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={p.address}
                    onChange={(e) =>
                      updateParticipant(i, "address", e.target.value)
                    }
                    placeholder={`creata1...`}
                    className="flex-1 px-4 py-2 border border-slate-300 rounded-lg text-sm font-mono bg-white text-slate-900 focus:ring-2 focus:ring-[#007FC1] outline-none transition-all"
                  />
                  <button
                    onClick={() => fetchPubKeyFromChain(i)}
                    disabled={!p.address || loading || !!p.pubKey}
                    className={`px-4 py-2 rounded-lg text-xs font-bold border transition-all ${
                      p.pubKey
                        ? "bg-emerald-50 text-emerald-600 border-emerald-200"
                        : "bg-[#007FC1]/5 text-[#007FC1] border-[#007FC1]/20 hover:bg-[#007FC1] hover:text-white"
                    }`}
                  >
                    {p.pubKey ? "Fetched" : "Fetch Key"}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-200">
            <Btn
              onClick={createMultisig}
              disabled={loading || participants.some((p) => !p.pubKey)}
              color="brand"
            >
              Create {threshold}-of-{totalSigners} Multisig
            </Btn>
          </div>
        </>
      )}

      {activeTab === "existing" && (
        <div className="space-y-4">
          <input
            type="text"
            value={multisigAddr}
            onChange={handleExistingMultisig}
            placeholder="Enter existing multisig address (creata1...)"
            className="w-full px-4 py-3 border border-slate-300 rounded-lg bg-white text-slate-900 focus:ring-2 focus:ring-[#007FC1] outline-none"
          />
          {multisigAddr && multisigPubkeyData && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center justify-between">
              <div>
                <p className="text-emerald-800 text-sm font-bold">
                  ✓ Found {threshold}-of-{totalSigners} Multisig
                </p>
                <p className="text-slate-500 font-mono text-xs mt-1">
                  Balance:{" "}
                  <span className="text-slate-900 font-medium">
                    {formatBal(multisigBalance) || 0} CTA
                  </span>
                </p>
              </div>
              <CheckCircle className="w-5 h-5 text-emerald-500" />
            </div>
          )}
        </div>
      )}

      {/* Address Display */}
      {multisigAddr && activeTab === "generate" && (
        <div className="mt-6 bg-blue-50 border border-blue-100 p-4 rounded-xl flex items-center justify-between animate-fade-in shadow-sm">
          <div>
            <p className="text-[#007FC1] text-xs uppercase font-bold mb-1">
              Generated Multisig Address
            </p>
            <p className="text-slate-800 font-mono break-all text-sm font-medium">
              {multisigAddr}
            </p>
            <p className="text-slate-500 text-xs mt-1">
              Balance:{" "}
              <span className="text-slate-900">
                {formatBal(multisigBalance) || 0} CTA
              </span>
            </p>
          </div>
          <button
            onClick={() => navigator.clipboard.writeText(multisigAddr)}
            className="p-2 hover:bg-white rounded-lg transition-colors text-[#007FC1]"
          >
            <Copy className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
};
