// components/TransactionCreator.jsx
import { Send, Lock, Eye, EyeOff, Copy } from "lucide-react";

export const TransactionCreator = ({
  recipient,
  setRecipient,
  amount,
  setAmount,
  generateTx,
  loading,
  unsignedTx,
  encPassword,
  setEncPassword,
  showPassword,
  setShowPassword,
  downloadUnsignedTx,
  copyUnsignedTx,
  Btn,
}) => {
  return (
    <div className="border border-slate-200 rounded-2xl p-6 bg-white shadow-sm animate-slide-in">
      <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2 text-lg">
        <Send className="w-5 h-5 text-[#007FC1]" />
        Transaction Details
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1 ml-1">
            Recipient
          </label>
          <input
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            placeholder="creata1..."
            className="w-full px-4 py-2.5 border border-slate-300 rounded-lg bg-white text-slate-900 text-sm focus:ring-2 focus:ring-[#007FC1] outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1 ml-1">
            Amount (UCTA)
          </label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="1000"
            className="w-full px-4 py-2.5 border border-slate-300 rounded-lg bg-white text-slate-900 text-sm focus:ring-2 focus:ring-[#007FC1] outline-none"
          />
        </div>
      </div>
      <Btn onClick={generateTx} disabled={loading || unsignedTx} color="brand">
        {unsignedTx ? "Tx Generated" : "Generate Transaction"}
      </Btn>

      {unsignedTx && (
        <div className="mt-6 bg-slate-50 p-5 rounded-xl border border-slate-200">
          <div className="flex items-center gap-2 mb-3 text-slate-800">
            <Lock className="w-4 h-4 text-[#007FC1]" />
            <span className="font-bold text-sm">Secure Download</span>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <input
                type={showPassword ? "text" : "password"}
                value={encPassword}
                onChange={(e) => setEncPassword(e.target.value)}
                placeholder="Encryption Password"
                className="w-full px-4 py-2.5 pr-10 border border-slate-300 rounded-lg bg-white text-slate-900 text-sm focus:ring-2 focus:ring-[#007FC1] outline-none placeholder-slate-400"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>

            <button
              onClick={downloadUnsignedTx}
              className="px-6 py-2.5 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 rounded-lg text-white text-sm font-medium flex items-center justify-center gap-2 shadow-lg shadow-orange-500/20 transition-all"
            >
              <Lock className="w-4 h-4" />
              Encrypt & Download
            </button>

            <button
              onClick={copyUnsignedTx}
              className="px-4 py-2.5 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg text-slate-600 hover:text-[#007FC1] text-sm flex items-center justify-center transition-colors"
              title="Copy Plain JSON"
            >
              <Copy className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
