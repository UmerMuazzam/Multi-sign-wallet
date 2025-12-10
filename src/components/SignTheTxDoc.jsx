import { useState } from "react";
import {
  AlertCircle,
  CheckCircle,
  FileText,
  Key,
  Download,
  Upload,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  Activity,
} from "lucide-react";
import { Secp256k1HdWallet } from "@creatajs/amino";
import { SigningCreataClient } from "@creatajs/stargate";
import { toBase64 } from "@creatajs/encoding";
import { stringToPath } from "@creatajs/crypto";
import CryptoJS from "crypto-js";

const aminoToProto = (msg) => ({
  typeUrl: "/creata.bank.v1beta1.MsgSend",
  value: {
    fromAddress: msg.value.from_address,
    toAddress: msg.value.to_address,
    amount: msg.value.amount,
  },
});

// Updated Button Component for Light Theme & Brand Colors
const Btn = ({ onClick, disabled, color = "brand", children, icon: Icon }) => {
  const getColors = () => {
    switch (color) {
      case "brand":
        return "bg-gradient-to-r from-[#007FC1] to-[#006096] hover:from-[#00B8EC] hover:to-[#007FC1] text-white shadow-[#007FC1]/20";
      case "green":
        return "bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white shadow-emerald-500/20";
      case "blue": // Used for Download
        return "bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white shadow-blue-500/20";
      case "indigo": // Used for Copy
        return "bg-white border border-slate-300 hover:bg-slate-50 text-slate-700";
      case "purple": // Used for Parse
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
      {Icon && <Icon className="w-5 h-5" />}
      {children}
    </button>
  );
};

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

  // Encryption State
  const [isEncrypted, setIsEncrypted] = useState(false);
  const [encryptedContent, setEncryptedContent] = useState(null);
  const [decryptionPassword, setDecryptionPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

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

  const validateAndSetTx = (txObj) => {
    try {
      if (
        !txObj.chain_id ||
        !txObj.account_number ||
        !txObj.sequence ||
        !txObj.fee ||
        !txObj.msgs
      ) {
        throw new Error("Invalid transaction format. Missing required fields.");
      }
      setParsedTx(txObj);
      setUnsignedTxJson(JSON.stringify(txObj, null, 2)); // Update the text area with clean JSON
      setIsEncrypted(false); // Reset encryption state
      setStatus("✓ Transaction decrypted, validated and ready to sign!");
      showToast("success", "Transaction ready to sign");
    } catch (e) {
      throw e;
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Reset states
    setParsedTx(null);
    setIsEncrypted(false);
    setEncryptedContent(null);
    setDecryptionPassword("");

    try {
      const text = await file.text();
      setUnsignedTxJson(text);
      showToast("success", "File uploaded successfully!");

      try {
        const json = JSON.parse(text);

        // Check if file is encrypted (matches structure from previous step)
        if (json.ciphertext && json.algo === "AES") {
          setIsEncrypted(true);
          setEncryptedContent(json.ciphertext);
          setStatus("🔒 Encrypted file detected. Please enter password.");
          showToast("info", "File is encrypted. Password required.");
          return;
        }

        // If not encrypted, try to parse as normal transaction
        validateAndSetTx(json);
      } catch (parseError) {
        // If it fails validation but was valid JSON
        if (parseError.message.includes("Invalid transaction format")) {
          setStatus(`❌ Invalid Format: ${parseError.message}`);
          showToast("error", parseError.message);
        } else {
          // If it fails JSON parsing entirely
          setStatus(`❌ Error parsing JSON: ${parseError.message}`);
          showToast("error", "Invalid JSON file");
        }
      }
    } catch (error) {
      showToast("error", `Failed to read file: ${error.message}`);
    }
  };

  const decryptTransaction = () => {
    if (!decryptionPassword) {
      showToast("error", "Please enter the password");
      return;
    }

    try {
      const bytes = CryptoJS.AES.decrypt(encryptedContent, decryptionPassword);
      const originalText = bytes.toString(CryptoJS.enc.Utf8);

      if (!originalText) {
        throw new Error("Wrong password or corrupted file");
      }

      const tx = JSON.parse(originalText);
      validateAndSetTx(tx);
    } catch (error) {
      setStatus("❌ Decryption failed. Wrong password?");
      showToast("error", "Decryption failed. Check password.");
    }
  };

  const parseTransactionManual = () => {
    if (!unsignedTxJson.trim()) {
      setStatus("❌ Please paste the unsigned transaction JSON");
      showToast("error", "Transaction JSON is required");
      return;
    }

    try {
      const tx = JSON.parse(unsignedTxJson);

      // Handle pasted encrypted JSON
      if (tx.ciphertext && tx.algo === "AES") {
        setIsEncrypted(true);
        setEncryptedContent(tx.ciphertext);
        setStatus("🔒 Encrypted content detected. Please enter password.");
        return;
      }

      validateAndSetTx(tx);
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
    navigator.clipboard.writeText(JSON.stringify(signature, null, 2));
    showToast("success", "Signature copied to clipboard!");
  };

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

      {/* Background Blobs (Themed for Light Mode) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-96 h-96 bg-[#007FC1] rounded-full mix-blend-multiply filter blur-3xl opacity-5 animate-blob"></div>
        <div className="absolute top-40 right-10 w-96 h-96 bg-[#00B8EC] rounded-full mix-blend-multiply filter blur-3xl opacity-5 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-96 h-96 bg-[#007FC1] rounded-full mix-blend-multiply filter blur-3xl opacity-5 animate-blob animation-delay-4000"></div>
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
                <Activity className="w-4 h-4 text-[#007FC1]" />
                {status}
              </p>
            </div>
          </div>

          <div className="space-y-6">
            {/* Step 1: Load Wallet */}
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 animate-slide-in">
              <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2 text-lg">
                <Key className="w-5 h-5 text-[#007FC1]" />
                Step 1: Load Your Wallet
              </h3>
              <p className="text-sm text-slate-500 mb-3">
                Enter your mnemonic phrase (12 or 24 words) to load your wallet
                for signing.
              </p>
              <textarea
                value={mnemonic}
                onChange={(e) => setMnemonic(e.target.value)}
                placeholder="Enter your mnemonic phrase here..."
                rows={3}
                className="w-full px-4 py-3 mb-4 border border-slate-300 rounded-lg bg-white text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-[#007FC1] focus:border-transparent outline-none transition-all font-mono text-sm"
              />
              <Btn
                onClick={loadWallet}
                disabled={loading || wallet}
                color="brand"
                icon={Key}
              >
                {wallet ? `✓ Wallet Loaded: ${walletAddress}` : "Load Wallet"}
              </Btn>
            </div>

            {/* Step 2: Upload & Decrypt */}
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 animate-slide-in">
              <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2 text-lg">
                <FileText className="w-5 h-5 text-purple-600" />
                Step 2: Upload Unsigned Transaction
              </h3>

              {!parsedTx ? (
                <>
                  {/* File Upload */}
                  <div className="mb-4">
                    <label className="block w-full cursor-pointer group">
                      <div className="flex items-center justify-center w-full px-4 py-6 border-2 border-dashed border-purple-200 rounded-xl bg-white hover:bg-purple-50 transition-all">
                        <Upload className="w-6 h-6 text-purple-400 mr-2 group-hover:scale-110 transition-transform" />
                        <span className="text-sm font-medium text-slate-600">
                          Click to upload (JSON or .enc.json)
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

                  {/* Decryption Interface */}
                  {isEncrypted && (
                    <div className="mb-6 p-5 bg-orange-50 border border-orange-200 rounded-xl animate-fade-in shadow-sm">
                      <div className="flex items-center gap-2 mb-3 text-orange-800">
                        <Lock className="w-4 h-4 text-orange-600" />
                        <span className="text-sm font-bold">
                          Encrypted File Detected
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <input
                            type={showPassword ? "text" : "password"}
                            value={decryptionPassword}
                            onChange={(e) =>
                              setDecryptionPassword(e.target.value)
                            }
                            placeholder="Enter encryption password"
                            className="w-full px-4 py-2.5 pr-10 border border-orange-300 rounded-lg bg-white text-slate-900 text-sm focus:ring-2 focus:ring-orange-500 outline-none placeholder-slate-400"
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
                          onClick={decryptTransaction}
                          className="px-6 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-lg text-sm font-medium flex items-center gap-2 transition-all shadow-md shadow-orange-500/20"
                        >
                          <Unlock className="w-4 h-4" /> Decrypt
                        </button>
                      </div>
                    </div>
                  )}

                  {!isEncrypted && (
                    <>
                      <div className="relative mb-4">
                        <div className="absolute inset-0 flex items-center">
                          <div className="w-full border-t border-slate-300"></div>
                        </div>
                        <div className="relative flex justify-center text-xs">
                          <span className="px-3 bg-slate-50 text-slate-500 font-medium">
                            OR PASTE JSON
                          </span>
                        </div>
                      </div>
                      <textarea
                        value={unsignedTxJson}
                        onChange={(e) => setUnsignedTxJson(e.target.value)}
                        placeholder='{"chain_id": "local-testnet", ...}'
                        rows={6}
                        className="w-full px-4 py-3 mb-4 border border-slate-300 rounded-lg bg-white text-slate-900 font-mono text-xs focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all placeholder-slate-400"
                      />
                      <Btn
                        onClick={parseTransactionManual}
                        disabled={loading || !unsignedTxJson.trim()}
                        color="purple"
                        icon={FileText}
                      >
                        Parse Transaction
                      </Btn>
                    </>
                  )}
                </>
              ) : (
                <div className="mt-4 p-4 bg-emerald-50 rounded-xl border border-emerald-200 animate-fade-in flex flex-col gap-2">
                  <div className="flex justify-between items-center mb-2 border-b border-emerald-100 pb-2">
                    <p className="text-sm text-emerald-800 font-bold flex items-center gap-2">
                      <CheckCircle className="w-4 h-4" /> Transaction Ready
                    </p>
                    <button
                      onClick={() => {
                        setParsedTx(null);
                        setUnsignedTxJson("");
                      }}
                      className="text-xs text-red-500 hover:text-red-700 font-medium underline"
                    >
                      Clear / Upload New
                    </button>
                  </div>
                  <div className="space-y-1.5 text-xs text-emerald-900 font-mono">
                    <p>
                      <span className="text-emerald-600 font-sans font-semibold w-16 inline-block">
                        Chain ID:
                      </span>{" "}
                      {parsedTx.chain_id}
                    </p>
                    <p>
                      <span className="text-emerald-600 font-sans font-semibold w-16 inline-block">
                        Amount:
                      </span>{" "}
                      {parsedTx.msgs[0]?.value?.amount?.[0]?.amount}{" "}
                      {parsedTx.msgs[0]?.value?.amount?.[0]?.denom}
                    </p>
                    <p>
                      <span className="text-emerald-600 font-sans font-semibold w-16 inline-block">
                        From:
                      </span>{" "}
                      {parsedTx.msgs[0]?.value?.from_address}
                    </p>
                    <p>
                      <span className="text-emerald-600 font-sans font-semibold w-16 inline-block">
                        To:
                      </span>{" "}
                      {parsedTx.msgs[0]?.value?.to_address}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Step 3: Sign Transaction */}
            {wallet && parsedTx && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm animate-slide-in">
                <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2 text-lg">
                  <CheckCircle className="w-5 h-5 text-emerald-600" />
                  Step 3: Sign Transaction
                </h3>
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
              <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 animate-slide-in">
                <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2 text-lg">
                  <Download className="w-5 h-5 text-blue-600" />
                  Step 4: Export Signature
                </h3>
                <div className="grid grid-cols-2 gap-3">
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
