import { useState, useCallback, useEffect } from "react";
import {
  AlertCircle,
  Send,
  CheckCircle,
  Users,
  Copy,
  Upload,
  X,
  Plus,
  Minus,
  Settings,
  ExternalLink,
  Lock,
  Eye,
  EyeOff,
  Activity,
} from "lucide-react";
import { fromBase64 } from "@creatajs/encoding";
import { makeMultisignedTx, SigningCreataClient } from "@creatajs/stargate";
import { TxRaw } from "creatajs-types/creata/tx/v1beta1/tx";
import { pubkeyToAddress } from "@creatajs/amino";
import CryptoJS from "crypto-js";

const CHAIN_ID = "local-testnet";
const REST = "https://node.testnet.creatachain.com";
const RPC = "https://testnet.zen.ry.srv.creatachain.com";
const EXPLORER_URL = "https://explorer.testnet.creatachain.com/txs";
const DEFAULT_RECIPIENT = "creata12eecqmz9dpuc5r2dmye5h88y66ag3ja5vdxffu";

// Helper for pubkey object
const pubkeySecp = (key) => ({ type: "augusteum/PubKeySecp256k1", value: key });
const formatBal = (b) =>
  b?.length ? (parseInt(b[0]?.amount || 0) / 1e6).toFixed(6) : null;

// Updated Button Component for Light Theme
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

export default function App() {
  // Config State
  const [totalSigners, setTotalSigners] = useState(3);
  const [threshold, setThreshold] = useState(2);

  // Participants State
  const [participants, setParticipants] = useState([
    { address: "", pubKey: "", balance: null },
    { address: "", pubKey: "", balance: null },
    { address: "", pubKey: "", balance: null },
  ]);

  const [status, setStatus] = useState("Configure participants to start");
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("generate");
  const [multisigAddr, setMultisigAddr] = useState("");
  const [multisigPubkeyData, setMultisigPubkeyData] = useState(null);
  const [unsignedTx, setUnsignedTx] = useState(null);
  const [signedTxs, setSignedTxs] = useState([]);
  const [recipient, setRecipient] = useState(DEFAULT_RECIPIENT);
  const [amount, setAmount] = useState("1000");
  const [showConfetti, setShowConfetti] = useState(false);
  const [toast, setToast] = useState(null);
  const [multisigBalance, setMultisigBalance] = useState([]);

  // Encryption State
  const [encPassword, setEncPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Handle resizing of participants array
  useEffect(() => {
    setParticipants((prev) => {
      const currentLen = prev.length;
      if (totalSigners > currentLen) {
        const newItems = Array(totalSigners - currentLen).fill({
          address: "",
          pubKey: "",
          balance: null,
        });
        return [...prev, ...newItems];
      } else if (totalSigners < currentLen) {
        return prev.slice(0, totalSigners);
      }
      return prev;
    });

    if (threshold > totalSigners) {
      setThreshold(totalSigners);
    }
  }, [totalSigners, threshold]);

  const updateParticipant = (index, field, value) => {
    setParticipants((prev) => {
      const newArr = [...prev];
      newArr[index] = { ...newArr[index], [field]: value };
      if (field === "address") {
        newArr[index].pubKey = "";
        newArr[index].balance = null;
      }
      return newArr;
    });
  };

  const fetchBalance = async (addr) => {
    try {
      const res = await fetch(`${REST}/creata/bank/v1beta1/balances/${addr}`);
      const data = res.ok ? await res.json() : {};
      return data.balances || [];
    } catch {
      return [];
    }
  };

  const fetchPubKeyFromChain = async (index) => {
    const address = participants[index].address;
    if (!address) return;

    try {
      setLoading(true);
      setStatus(`Fetching pubkey for ${address}...`);

      const res = await fetch(
        `${REST}/creata/auth/v1beta1/accounts/${address}`
      );
      if (!res.ok) throw new Error("Account not found on chain");

      const data = await res.json();
      const accountInfo =
        data.account?.base_account ||
        data.account ||
        data.result?.value ||
        data.result;

      if (!accountInfo?.pub_key?.key) {
        throw new Error("No transaction history found, do atleast one tx (Pubkey not revealed)");
      }

      const pubKeyBase64 = accountInfo.pub_key.key;
      const balances = await fetchBalance(address);

      setParticipants((prev) => {
        const newArr = [...prev];
        newArr[index] = {
          ...newArr[index],
          pubKey: pubKeyBase64,
          balance: balances,
        };
        return newArr;
      });

      setStatus(`✓ Pubkey fetched for participant ${index + 1}`);
      setToast({ type: "success", message: "✓ Pubkey fetched successfully" });
      setTimeout(() => setToast(null), 3000);
    } catch (error) {
      setToast({ type: "error", message: error.message });
      setStatus(`❌ Error: ${error.message}`);
      setTimeout(() => setToast(null), 4000);
    } finally {
      setLoading(false);
    }
  };

  const createMultisig = useCallback(async () => {
    const missingInfo = participants.some((p) => !p.address || !p.pubKey);
    if (missingInfo)
      return setStatus("❌ Fetch pubkeys for all participants first");

    const uniqueAddrs = new Set(participants.map((p) => p.address));
    if (uniqueAddrs.size !== participants.length)
      return setStatus("❌ Addresses must be unique");

    try {
      setLoading(true);
      setToast({ type: "info", message: "Creating multisig address..." });

      const pubKeyObjects = participants.map((p) => pubkeySecp(p.pubKey));

      const multisigPubkey = {
        type: "augusteum/PubKeyMultisigThreshold",
        value: {
          threshold: String(threshold),
          pubkeys: pubKeyObjects,
        },
      };

      const address = pubkeyToAddress(multisigPubkey, "creata");
      setMultisigPubkeyData(multisigPubkey);
      setMultisigAddr(address);

      const bal = await fetchBalance(address);
      setMultisigBalance(bal);

      setStatus(`✓ Multisig (${threshold}-of-${totalSigners}): ${address}`);
      setToast({ type: "success", message: "🎉 Multisig created!" });
      setTimeout(() => setToast(null), 4000);
    } catch (e) {
      setStatus(`❌ ${e.message}`);
    } finally {
      setLoading(false);
    }
  }, [participants, threshold, totalSigners]);

  const generateTx = async () => {
    if (!multisigAddr) return setStatus("❌ Create multisig first");
    try {
      setLoading(true);
      const res = await fetch(`${REST}/auth/accounts/${multisigAddr}`);
      const data = await res.json();

      if (!data.result && !data.account)
        return setStatus("❌ Account not found. Send tokens first!");

      const v =
        data.result?.value || data.account?.base_account || data.result || {};

      const txDoc = {
        chain_id: CHAIN_ID,
        account_number: String(v.account_number || "0"),
        sequence: String(v.sequence || "0"),
        fee: { amount: [{ denom: "ucta", amount: "5000" }], gas: "200000" },
        msgs: [
          {
            type: "creata-sdk/MsgSend",
            value: {
              from_address: multisigAddr,
              to_address: recipient,
              amount: [{ denom: "ucta", amount }],
            },
          },
        ],
        memo: `Multisig ${threshold}-of-${totalSigners} tx`,
      };
      setUnsignedTx(txDoc);
      setStatus("✓ Transaction generated!");
      setToast({ type: "success", message: "✓ Transaction generated!" });
      setTimeout(() => setToast(null), 4000);
    } catch (e) {
      setStatus(`❌ ${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  const copyUnsignedTx = () => {
    if (!unsignedTx) return;
    navigator.clipboard.writeText(JSON.stringify(unsignedTx, null, 2));
    setToast({ type: "success", message: "✓ Copied to clipboard!" });
    setTimeout(() => setToast(null), 3000);
  };

  const downloadUnsignedTx = () => {
    if (!unsignedTx) return;

    if (!encPassword) {
      setToast({
        type: "error",
        message: "⚠️ Please enter a password to encrypt",
      });
      setStatus("⚠️ Password required for secure download");
      return;
    }

    try {
      const jsonString = JSON.stringify(unsignedTx, null, 2);
      const encrypted = CryptoJS.AES.encrypt(
        jsonString,
        encPassword
      ).toString();

      const fileContent = JSON.stringify({
        algo: "AES",
        ciphertext: encrypted,
      });

      const dataBlob = new Blob([fileContent], { type: "application/json" });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `unsigned-tx-${multisigAddr.substring(0, 8)}.enc.json`;
      link.click();
      URL.revokeObjectURL(url);

      setToast({ type: "success", message: "🔒 Encrypted file downloaded!" });
      setStatus("✓ Downloaded encrypted transaction");
    } catch (e) {
      setToast({ type: "error", message: "Encryption failed" });
      console.error(e);
    }
  };

 
  const handleSignatureUpload = async (event) => {
  const files = Array.from(event.target.files);
  if (!files.length) return;

  try {
    setLoading(true);
    const newSignatures = [];

    for (const file of files) {
      const text = await file.text();
      const sigData = JSON.parse(text);

      if (!sigData.signer || !sigData.signature || !sigData.bodyBytes)
        continue;

      // 1️⃣ Check if signer already exists
      if (signedTxs.find((s) => s.signer === sigData.signer)) {
        setToast({ type: "error", message: "Signer already uploaded" });
        continue;
      }

      // 2️⃣ Check if signature already exists
      if (signedTxs.find((s) => s.signature === sigData.signature)) {
        setToast({ type: "error", message: "This signature already uploaded" });
        continue;
      }

      // 3️⃣ Also avoid duplicates inside the same upload batch
      if (newSignatures.find((s) => s.signature === sigData.signature)) {
        setToast({ type: "error", message: "Duplicate signature in upload batch" });
        continue;
      }

      newSignatures.push({
        signer: sigData.signer,
        signature: sigData.signature,
        bodyBytes: sigData.bodyBytes,
        pubKey: sigData.pub_key_base64,
      });
    }

    if (newSignatures.length === 0) return;

    setSignedTxs((prev) => [...prev, ...newSignatures]);

    const currentCount = signedTxs.length + newSignatures.length;
    setStatus(`✓ Signatures: ${currentCount}/${threshold}`);

    if (currentCount >= threshold) {
      setToast({ type: "success", message: "🎉 Ready to broadcast!" });
    }
  } catch (error) {
    setStatus(`❌ Error: ${error.message}`);
  } finally {
    setLoading(false);
    event.target.value = "";
  }
};


  const broadcastTx = useCallback(async () => {
    if (signedTxs.length < threshold)
      return setStatus(`❌ Need ${threshold} signatures`);

    try {
      setLoading(true);
      setToast({ type: "info", message: "Broadcasting..." });

      const client = await SigningCreataClient.connect(RPC);
      const { account } = await (
        await fetch(`${REST}/creata/auth/v1beta1/accounts/${multisigAddr}`)
      ).json();

      const sigMap = new Map(
        signedTxs.map((t) => [t.signer, fromBase64(t.signature)])
      );

      const bodyBytes = fromBase64(signedTxs[0].bodyBytes);

      const tx = makeMultisignedTx(
        multisigPubkeyData,
        +account.sequence,
        unsignedTx.fee,
        bodyBytes,
        sigMap
      );

      const res = await client.broadcastTx(TxRaw.encode(tx).finish());

      setStatus({
        success: true,
        txHash: res.transactionHash,
        height: res.height,
      });
      setToast({ type: "success", message: "🎉 Transaction successful!" });
      setShowConfetti(true);

      setSignedTxs([]);
      setUnsignedTx(null);
      setTimeout(() => setShowConfetti(false), 5000);

      const newBal = await fetchBalance(multisigAddr);
      setMultisigBalance(newBal);
    } catch (e) {
      setStatus(`❌ ${e.message}`);
      setToast({ type: "error", message: e.message });
    } finally {
      setLoading(false);
    }
  }, [signedTxs, multisigAddr, multisigPubkeyData, unsignedTx, threshold]);

  const handleExistingMultisig = async (e) => {
    const address = e.target.value.trim();
    setMultisigAddr(address);
    if (!address) return;

    setStatus("Checking chain data...");
    setLoading(true);

    try {
      const res = await fetch(
        `${REST}/creata/auth/v1beta1/accounts/${address}`
      );
      const data = await res.json();
      const account = data.account;

      if (!account || !account.pub_key) {
        throw new Error("Invalid multisig or pubkey not revealed");
      }

      const chainThreshold = parseInt(
        account.pub_key.threshold || account.pub_key.value?.threshold || 2
      );
      const chainKeys =
        account.pub_key.public_keys || account.pub_key.value?.pubkeys || [];
      const chainN = chainKeys.length;

      setTotalSigners(chainN);
      setThreshold(chainThreshold);

      const multisigPubkey = {
        type: "augusteum/PubKeyMultisigThreshold",
        value: {
          threshold: String(chainThreshold),
          pubkeys: chainKeys.map((k) => pubkeySecp(k.key || k.value)),
        },
      };

      setMultisigPubkeyData(multisigPubkey);
      const bal = await fetchBalance(address);
      setMultisigBalance(bal);

      setStatus(`✓ Loaded: ${chainThreshold}-of-${chainN} Multisig`);
      setToast({ type: "success", message: "Multisig loaded!" });
    } catch (err) {
      setStatus("❌ Failed to load multisig details");
    } finally {
      setLoading(false);
    }
  };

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

      {/* Background Blobs (Themed for Light Mode - using Multiply to blend) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-96 h-96 bg-[#007FC1] rounded-full mix-blend-multiply filter blur-3xl opacity-5 animate-blob"></div>
        <div className="absolute top-40 right-10 w-96 h-96 bg-[#00B8EC] rounded-full mix-blend-multiply filter blur-3xl opacity-5 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-96 h-96 bg-[#007FC1] rounded-full mix-blend-multiply filter blur-3xl opacity-5 animate-blob animation-delay-4000"></div>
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
            {/* Step 1: Config & Participants */}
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
                          onClick={() =>
                            setTotalSigners(Math.max(2, totalSigners - 1))
                          }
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
                          onClick={() =>
                            setThreshold(Math.max(1, threshold - 1))
                          }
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
                            className="flex-1 px-4 py-2 border border-slate-300 rounded-lg text-sm font-mono bg-white text-slate-900 focus:ring-2 focus:ring-[#007FC1] focus:border-transparent outline-none transition-all placeholder-slate-400"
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
            </div>

            {/* Address Display */}
            {multisigAddr && activeTab === "generate" && (
              <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl flex items-center justify-between animate-fade-in shadow-sm">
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
                  className="p-2 hover:bg-white rounded-lg transition-colors border border-transparent hover:border-blue-200 text-[#007FC1]"
                >
                  <Copy className="w-5 h-5" />
                </button>
              </div>
            )}

            {/* Step 3: Transaction Generation */}
            {multisigAddr && (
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
                <Btn
                  onClick={generateTx}
                  disabled={loading || unsignedTx}
                  color="brand"
                >
                  {unsignedTx ? "Tx Generated" : "Generate Transaction"}
                </Btn>

                {unsignedTx && (
                  <div className="mt-6 bg-slate-50 p-5 rounded-xl border border-slate-200">
                    <div className="flex items-center gap-2 mb-3 text-slate-800">
                      <Lock className="w-4 h-4 text-[#007FC1]" />
                      <span className="font-bold text-sm">Secure Download</span>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3">
                      {/* Password Input */}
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

                      {/* Download Actions */}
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
            )}

            {/* Step 4: Signing & Broadcasting */}
            {unsignedTx && (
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
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
