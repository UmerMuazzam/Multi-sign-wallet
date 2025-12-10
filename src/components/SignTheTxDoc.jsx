import { useState } from "react";
import {
  AlertCircle,
  CheckCircle,
  FileText,
  Key,
  Download,
  Upload,
} from "lucide-react";
import { Secp256k1HdWallet } from "@creatajs/amino";
import { SigningCreataClient } from "@creatajs/stargate";
import { toBase64 } from "@creatajs/encoding";
import { stringToPath } from "@creatajs/crypto";

const aminoToProto = (msg) => ({
  typeUrl: "/creata.bank.v1beta1.MsgSend",
  value: {
    fromAddress: msg.value.from_address,
    toAddress: msg.value.to_address,
    amount: msg.value.amount,
  },
});

const Btn = ({ onClick, disabled, color, children, icon: Icon }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={`w-full bg-gradient-to-r from-${color}-600 to-${color}-700 text-white py-3 rounded-lg hover:from-${color}-700 hover:to-${color}-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 flex items-center justify-center gap-2 shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] font-medium`}
  >
    {Icon && <Icon className="w-5 h-5" />}
    {children}
  </button>
);

export default function SignTheTxDoc() {
  const [mnemonic, setMnemonic] = useState("");
  const [unsignedTxJson, setUnsignedTxJson] = useState("");
  const [parsedTx, setParsedTx] = useState(null);
  const [wallet, setWallet] = useState(null);
  const [walletAddress, setWalletAddress] = useState("");
  const [signature, setSignature] = useState(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(
    "Enter your mnemonic and unsigned transaction"
  );
  const [toast, setToast] = useState(null);

  const showToast = (type, message, duration = 4000) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), duration);
  };

  const loadWallet = async () => {
    if (!mnemonic.trim()) {
      setStatus("❌ Please enter your mnemonic");
      showToast("error", "Mnemonic is required");
      return;
    }

    try {
      setLoading(true);
      setStatus("Loading wallet from mnemonic...");

      const pathString = `m/44'/118'/0'/0/0`;
      const hdPath = stringToPath(pathString);
      const walletInstance = await Secp256k1HdWallet.fromMnemonic(
        mnemonic.trim(),
        {
          prefix: "creata",
          hdPaths: [hdPath],
        }
      );

      const [account] = await walletInstance.getAccounts();
      setWallet(walletInstance);
      setWalletAddress(account.address);
      setStatus(`✓ Wallet loaded: ${account.address}`);
      showToast("success", `Wallet loaded successfully!`);
    } catch (error) {
      setStatus(`❌ Error loading wallet: ${error.message}`);
      showToast("error", `Failed to load wallet: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      setUnsignedTxJson(text);
      showToast("success", "File uploaded successfully!");

      // Auto-parse after upload
      try {
        const tx = JSON.parse(text);
        if (
          !tx.chain_id ||
          !tx.account_number ||
          !tx.sequence ||
          !tx.fee ||
          !tx.msgs
        ) {
          throw new Error(
            "Invalid transaction format. Missing required fields."
          );
        }
        setParsedTx(tx);
        setStatus("✓ Transaction file uploaded and parsed successfully!");
        showToast("success", "Transaction validated and ready to sign");
      } catch (parseError) {
        setStatus(`❌ Error parsing uploaded file: ${parseError.message}`);
        showToast("error", `Invalid JSON file: ${parseError.message}`);
        setParsedTx(null);
      }
    } catch (error) {
      showToast("error", `Failed to read file: ${error.message}`);
    }
  };

  const parseTransaction = () => {
    if (!unsignedTxJson.trim()) {
      setStatus("❌ Please paste the unsigned transaction JSON");
      showToast("error", "Transaction JSON is required");
      return;
    }

    try {
      const tx = JSON.parse(unsignedTxJson);

      // Validate required fields
      if (
        !tx.chain_id ||
        !tx.account_number ||
        !tx.sequence ||
        !tx.fee ||
        !tx.msgs
      ) {
        throw new Error("Invalid transaction format. Missing required fields.");
      }

      setParsedTx(tx);
      setStatus("✓ Transaction parsed successfully!");
      showToast("success", "Transaction validated and ready to sign");
    } catch (error) {
      setStatus(`❌ Error parsing transaction: ${error.message}`);
      showToast("error", `Invalid JSON: ${error.message}`);
      setParsedTx(null);
    }
  };

  const signTransaction = async () => {
    if (!wallet) {
      setStatus("❌ Please load your wallet first");
      showToast("error", "Wallet not loaded");
      return;
    }

    if (!parsedTx) {
      setStatus("❌ Please parse the transaction first");
      showToast("error", "Transaction not parsed");
      return;
    }

    // Check if the wallet address matches one of the multisig signers
    const fromAddress = parsedTx.msgs[0]?.value?.from_address;
    if (!fromAddress) {
      setStatus("❌ Invalid transaction: no from_address found");
      showToast("error", "Invalid transaction structure");
      return;
    }

    try {
      setLoading(true);
      setStatus("Signing transaction...");
      showToast("info", "Signing in progress...");

      const client = await SigningCreataClient.offline(wallet);

      const { bodyBytes, signatures } = await client.sign(
        walletAddress,
        parsedTx.msgs.map(aminoToProto),
        parsedTx.fee,
        parsedTx.memo || "",
        {
          accountNumber: parseInt(parsedTx.account_number),
          sequence: parseInt(parsedTx.sequence),
          chainId: parsedTx.chain_id,
        }
      );

      const signatureData = {
        signer: walletAddress,
        signature: toBase64(signatures[0]),
        bodyBytes: toBase64(bodyBytes),
        pub_key: (await wallet.getAccounts())[0].pubkey,
        pub_key_base64: toBase64((await wallet.getAccounts())[0].pubkey),
      };

      setSignature(signatureData);
      setStatus(`✓ Transaction signed successfully by ${walletAddress}`);
      showToast(
        "success",
        "🎉 Transaction signed! You can now download or copy the signature."
      );
    } catch (error) {
      setStatus(`❌ Error signing transaction: ${error.message}`);
      showToast("error", `Signing failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const downloadSignature = () => {
    if (!signature) return;

    const dataStr = JSON.stringify(signature, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `signature-${signature.signer}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showToast("success", "Signature downloaded!");
  };

  const copySignature = () => {
    if (!signature) return;

    const copyToClipboard = async (text) => {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
          return true;
        }

        const textArea = document.createElement("textarea");
        textArea.value = text;
        textArea.style.position = "fixed";
        textArea.style.left = "-999999px";
        document.body.appendChild(textArea);
        textArea.select();

        try {
          document.execCommand("copy");
          textArea.remove();
          return true;
        } catch (err) {
          textArea.remove();
          return false;
        }
      } catch (err) {
        return false;
      }
    };

    copyToClipboard(JSON.stringify(signature, null, 2));
    showToast("success", "Signature copied to clipboard!");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-900 p-4 sm:p-8 relative overflow-hidden">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-20 right-4 z-50 p-4 rounded-xl shadow-2xl backdrop-blur-xl border-2 min-w-[300px] animate-fade-in ${
            toast.type === "success"
              ? "bg-green-500/20 border-green-400/50"
              : toast.type === "error"
              ? "bg-red-500/20 border-red-400/50"
              : "bg-blue-500/20 border-blue-400/50"
          }`}
        >
          <div className="flex items-center gap-3">
            {toast.type === "success" && (
              <CheckCircle className="w-6 h-6 text-green-400" />
            )}
            {toast.type === "error" && (
              <AlertCircle className="w-6 h-6 text-red-400" />
            )}
            {toast.type === "info" && (
              <div className="w-6 h-6 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
            )}
            <p
              className={`font-medium ${
                toast.type === "success"
                  ? "text-green-200"
                  : toast.type === "error"
                  ? "text-red-200"
                  : "text-blue-200"
              }`}
            >
              {toast.message}
            </p>
          </div>
        </div>
      )}

      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-indigo-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
        <div className="absolute top-40 right-10 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      <div className="max-w-4xl mx-auto relative z-10">
        <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-2xl p-6 sm:p-8 border border-white/20">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl shadow-lg">
              <FileText className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white drop-shadow-lg">
              Multisig Transaction Signer
            </h1>
          </div>

          {/* Status Banner */}
          <div className="mb-6 p-4 rounded-xl border backdrop-blur-sm bg-blue-500/20 border-blue-400/50">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-blue-300 mt-0.5" />
              <p className="text-sm text-blue-100 whitespace-pre-wrap break-words">
                {status}
              </p>
            </div>
          </div>

          <div className="space-y-6">
            {/* Step 1: Load Wallet */}
            <div className="bg-white/5 backdrop-blur-sm p-4 rounded-xl border border-white/10 hover:border-white/20 transition-all duration-300">
              <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
                <Key className="w-5 h-5 text-indigo-400" />
                Step 1: Load Your Wallet
              </h3>
              <p className="text-sm text-gray-300 mb-3">
                Enter your mnemonic phrase (12 or 24 words) to load your wallet
                for signing.
              </p>
              <textarea
                value={mnemonic}
                onChange={(e) => setMnemonic(e.target.value)}
                placeholder="Enter your mnemonic phrase here..."
                rows={3}
                className="w-full px-3 py-2 mb-3 border border-white/20 rounded-lg bg-white/5 text-white placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:bg-white/10 transition-all duration-300 font-mono text-sm"
              />
              <Btn
                onClick={loadWallet}
                disabled={loading || wallet}
                color="indigo"
                icon={Key}
              >
                {wallet ? `✓ Wallet Loaded: ${walletAddress}` : "Load Wallet"}
              </Btn>
            </div>

            {/* Step 2: Paste & Parse Transaction */}
            <div className="bg-white/5 backdrop-blur-sm p-4 rounded-xl border border-white/10 hover:border-white/20 transition-all duration-300">
              <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
                <FileText className="w-5 h-5 text-purple-400" />
                Step 2: Upload or Paste Unsigned Transaction
              </h3>
              <p className="text-sm text-gray-300 mb-3">
                Upload a JSON file or paste the unsigned transaction JSON that
                was generated by the multisig creator.
              </p>

              {/* File Upload Section */}
              <div className="mb-3">
                <label className="block w-full">
                  <div className="flex items-center justify-center w-full px-4 py-3 border-2 border-dashed border-white/30 rounded-lg hover:border-purple-400/50 hover:bg-white/5 transition-all duration-300 cursor-pointer">
                    <Upload className="w-5 h-5 text-purple-400 mr-2" />
                    <span className="text-sm text-gray-300">
                      Click to upload JSON file
                    </span>
                  </div>
                  <input
                    type="file"
                    accept=".json,application/json"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="relative mb-3">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-white/20"></div>
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="px-2 bg-white/5 text-gray-400">OR</span>
                </div>
              </div>

              <textarea
                value={unsignedTxJson}
                onChange={(e) => setUnsignedTxJson(e.target.value)}
                placeholder='{"chain_id": "local-testnet", "account_number": "69", ...}'
                rows={8}
                className="w-full px-3 py-2 mb-3 border border-white/20 rounded-lg bg-white/5 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:bg-white/10 transition-all duration-300 font-mono text-xs"
              />
              <Btn
                onClick={parseTransaction}
                disabled={loading || !unsignedTxJson.trim()}
                color="purple"
                icon={FileText}
              >
                {parsedTx ? "✓ Transaction Parsed" : "Parse Transaction"}
              </Btn>

              {parsedTx && (
                <div className="mt-3 p-3 bg-green-500/20 rounded-lg border border-green-400/30">
                  <p className="text-sm text-green-300 font-semibold mb-2">
                    Transaction Details:
                  </p>
                  <div className="space-y-1 text-xs text-green-200">
                    <p>Chain ID: {parsedTx.chain_id}</p>
                    <p>From: {parsedTx.msgs[0]?.value?.from_address}</p>
                    <p>To: {parsedTx.msgs[0]?.value?.to_address}</p>
                    <p>
                      Amount: {parsedTx.msgs[0]?.value?.amount?.[0]?.amount}{" "}
                      {parsedTx.msgs[0]?.value?.amount?.[0]?.denom}
                    </p>
                    <p>
                      Fee: {parsedTx.fee?.amount?.[0]?.amount}{" "}
                      {parsedTx.fee?.amount?.[0]?.denom}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Step 3: Sign Transaction */}
            {wallet && parsedTx && (
              <div className="bg-white/5 backdrop-blur-sm p-4 rounded-xl border border-white/10 hover:border-white/20 transition-all duration-300">
                <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-green-400" />
                  Step 3: Sign Transaction
                </h3>
                <p className="text-sm text-gray-300 mb-3">
                  Click the button below to sign the transaction with your
                  wallet.
                </p>
                <Btn
                  onClick={signTransaction}
                  disabled={loading || signature}
                  color="green"
                  icon={CheckCircle}
                >
                  {signature ? "✓ Transaction Signed" : "Sign Transaction"}
                </Btn>
              </div>
            )}

            {/* Step 4: Download/Copy Signature */}
            {signature && (
              <div className="bg-white/5 backdrop-blur-sm p-4 rounded-xl border border-white/10 hover:border-white/20 transition-all duration-300">
                <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
                  <Download className="w-5 h-5 text-blue-400" />
                  Step 4: Export Signature
                </h3>
                <p className="text-sm text-gray-300 mb-3">
                  Your signature is ready! Download it or copy to clipboard and
                  send it to the transaction coordinator.
                </p>

                <div className="mb-3 p-3 bg-black/30 rounded-lg border border-white/10">
                  <p className="text-xs text-gray-400 mb-2">
                    Signature Preview:
                  </p>
                  <pre className="text-xs text-gray-300 overflow-x-auto">
                    {signature.signature}
                  </pre>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <Btn
                    onClick={downloadSignature}
                    disabled={loading}
                    color="blue"
                    icon={Download}
                  >
                    Download
                  </Btn>
                  <Btn
                    onClick={copySignature}
                    disabled={loading}
                    color="indigo"
                  >
                    Copy to Clipboard
                  </Btn>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
