import { useState, useCallback, useEffect } from "react";
import {
  AlertCircle,
  Send,
  CheckCircle,
  Users,
  Copy,
  Upload,
  X,
  Download,
  FileText,
} from "lucide-react";
import { fromBase64 } from "@creatajs/encoding";
import { makeMultisignedTx, SigningCreataClient } from "@creatajs/stargate";
import { TxRaw } from "creatajs-types/creata/tx/v1beta1/tx";
import { pubkeyToAddress } from "@creatajs/amino";

const CHAIN_ID = "local-testnet";
const REST = "/rest";
const RPC = "https://testnet.zen.ry.srv.creatachain.com";
const DEFAULT_RECIPIENT = "creata12eecqmz9dpuc5r2dmye5h88y66ag3ja5vdxffu";
const THRESHOLD = 2;

const pubkeySecp = (key) => ({ type: "augusteum/PubKeySecp256k1", value: key });
const formatBal = (b) =>
  b?.length ? (parseInt(b[0]?.amount || 0) / 1e6).toFixed(6) : null;

const Btn = ({ onClick, disabled, color, children, icon: Icon }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={`w-full bg-gradient-to-r from-${color}-600 to-${color}-700 text-white py-3 rounded-lg hover:from-${color}-700 hover:to-${color}-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 flex items-center justify-center mb-2 gap-2 shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] font-medium`}
  >
    {Icon && <Icon className="w-5 h-5" />}
    {children}
  </button>
);

export default function App() {
  const [balances, setBalances] = useState({});
  const [status, setStatus] = useState("Enter 3 addresses to start");
  const [loading, setLoading] = useState(false);
  const [addresses, setAddresses] = useState({ acc1: "", acc2: "", acc3: "" });
  const [pubKeys, setPubKeys] = useState({ acc1: "", acc2: "", acc3: "" });
  const [activeTab, setActiveTab] = useState("generate");
  const [multisigAddr, setMultisigAddr] = useState("");
  const [unsignedTx, setUnsignedTx] = useState(null);
  const [signedTxs, setSignedTxs] = useState([]);
  const [recipient, setRecipient] = useState(DEFAULT_RECIPIENT);
  const [amount, setAmount] = useState("1000");
  const [showConfetti, setShowConfetti] = useState(false);
  const [toast, setToast] = useState(null);

  const fetchBalance = async (addr) => {
    try {
      const res = await fetch(`${REST}/creata/bank/v1beta1/balances/${addr}`);
      const data = res.ok ? await res.json() : {};
      setBalances((p) => ({ ...p, [addr]: data.balances || [] }));
    } catch {
      setBalances((p) => ({ ...p, [addr]: [] }));
    }
  };

  const fetchPubKeyFromChain = async (address, accNum) => {
    try {
      setLoading(true);
      setStatus(`Fetching pubkey for ${address}...`);

      const res = await fetch(
        `${REST}/creata/auth/v1beta1/accounts/${address}`
      );

      if (!res.ok) {
        throw new Error("Account not found on chain");
      }

      const data = await res.json();

      // Navigate through the response structure
      const accountInfo =
        data.account?.base_account ||
        data.account ||
        data.result?.value ||
        data.result;

      if (!accountInfo?.pub_key?.key) {
        setToast({
          type: "error",
          message:
            "⚠️ To create the multisig address you should have already done at least one transaction with this address",
        });
        setTimeout(() => setToast(null), 5000);
        setStatus(
          `❌ No pubkey found for ${address}. Account needs to do at least one transaction.`
        );
        return false;
      }

      const pubKeyBase64 = accountInfo.pub_key.key;

      setPubKeys((p) => ({ ...p, [`acc${accNum}`]: pubKeyBase64 }));
      await fetchBalance(address);

      setStatus(`✓ Pubkey fetched for account ${accNum}`);
      setToast({
        type: "success",
        message: `✓ Successfully fetched pubkey for account ${accNum}`,
      });
      setTimeout(() => setToast(null), 3000);

      return true;
    } catch (error) {
      setToast({
        type: "error",
        message:
          "⚠️ To create the multisig address you should have already done at least one transaction with this address",
      });
      setTimeout(() => setToast(null), 5000);
      setStatus(`❌ Error fetching pubkey: ${error.message}`);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const handleAddressInput = (accNum, value) => {
    setAddresses((p) => ({ ...p, [`acc${accNum}`]: value.trim() }));
    // Clear pubkey when address changes
    if (pubKeys[`acc${accNum}`]) {
      setPubKeys((p) => ({ ...p, [`acc${accNum}`]: "" }));
    }
  };

  const createMultisig = useCallback(async () => {
    // Validate all addresses are entered
    const allAddresses = [addresses.acc1, addresses.acc2, addresses.acc3];
    if (allAddresses.some((addr) => !addr))
      return setStatus("❌ Enter all 3 addresses first");

    // Check for duplicate addresses
    if (new Set(allAddresses).size !== 3)
      return setStatus("❌ All addresses must be different");

    // Validate all pubkeys are fetched
    const selectedKeys = [pubKeys.acc1, pubKeys.acc2, pubKeys.acc3];
    if (selectedKeys.some((k) => !k))
      return setStatus("❌ Fetch pubkeys for all addresses first");

    try {
      setLoading(true);
      setToast({ type: "info", message: "Creating multisig address..." });
      const multisigPubkey = {
        type: "augusteum/PubKeyMultisigThreshold",
        value: {
          threshold: String(THRESHOLD),
          pubkeys: [
            pubkeySecp(pubKeys.acc1),
            pubkeySecp(pubKeys.acc2),
            pubkeySecp(pubKeys.acc3),
          ],
        },
      };

      const address = pubkeyToAddress(multisigPubkey, "creata");
      setPubKeys((p) => ({ ...p, multisigPubkey }));
      setMultisigAddr(address);
      setStatus(`✓ Multisig (${THRESHOLD}-of-3): ${address}`);
      setToast({
        type: "success",
        message: "🎉 Multisig address created successfully!",
      });
      setTimeout(() => setToast(null), 4000);
      setTimeout(() => fetchBalance(address), 1000);
    } catch (e) {
      setStatus(`❌ ${e.message}`);
      setToast({
        type: "error",
        message: `Failed to create multisig: ${e.message}`,
      });
      setTimeout(() => setToast(null), 4000);
    } finally {
      setLoading(false);
    }
  }, [addresses, pubKeys]);

  const generateTx = async () => {
    if (!multisigAddr) return setStatus("❌ Create multisig first");
    try {
      setLoading(true);
      const res = await fetch(`${REST}/auth/accounts/${multisigAddr}`);
      const data = await res.json();
      if (!data.height)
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
        memo: "Multisig transaction",
      };
      setUnsignedTx(txDoc);
      setStatus("✓ Transaction generated!");
      setToast({
        type: "success",
        message: "✓ Transaction generated! Copy and share with signers.",
      });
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
    setToast({
      type: "success",
      message: "✓ Unsigned transaction copied to clipboard!",
    });
    setTimeout(() => setToast(null), 3000);
  };

  const downloadUnsignedTx = () => {
    if (!unsignedTx) return;
    const dataStr = JSON.stringify(unsignedTx, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `unsigned-tx-${multisigAddr.substring(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setToast({
      type: "success",
      message: "✓ Unsigned transaction downloaded!",
    });
    setTimeout(() => setToast(null), 3000);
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

        // Validate signature structure
        if (!sigData.signer || !sigData.signature || !sigData.bodyBytes) {
          throw new Error(`Invalid signature file: ${file.name}`);
        }

        // Check if already added
        if (signedTxs.find((s) => s.signer === sigData.signer)) {
          setStatus(`⚠️ Signature from ${sigData.signer} already uploaded`);
          continue;
        }

        newSignatures.push({
          signer: sigData.signer,
          signature: sigData.signature,
          bodyBytes: sigData.bodyBytes,
          pubKey: sigData.pub_key_base64,
        });
      }

      if (newSignatures.length > 0) {
        setSignedTxs((prev) => [...prev, ...newSignatures]);
        setStatus(
          `✓ Uploaded ${newSignatures.length} signature(s). Total: ${
            signedTxs.length + newSignatures.length
          }/${THRESHOLD}`
        );
        setToast({
          type: "success",
          message: `✓ ${newSignatures.length} signature(s) uploaded successfully!`,
        });
        setTimeout(() => setToast(null), 3000);

        if (signedTxs.length + newSignatures.length >= THRESHOLD) {
          setToast({
            type: "success",
            message: `🎉 Collected ${THRESHOLD} signatures! Ready to broadcast.`,
          });
          setTimeout(() => setToast(null), 4000);
        }
      }
    } catch (error) {
      setStatus(`❌ Error uploading signatures: ${error.message}`);
      setToast({
        type: "error",
        message: `Failed to upload: ${error.message}`,
      });
      setTimeout(() => setToast(null), 4000);
    } finally {
      setLoading(false);
      // Reset file input
      event.target.value = "";
    }
  };

  const removeSignature = (signer) => {
    setSignedTxs((prev) => prev.filter((s) => s.signer !== signer));
    setStatus(`Removed signature from ${signer}`);
  };

  const broadcastTx = useCallback(async () => {
    if (signedTxs.length < THRESHOLD)
      return setStatus(
        `❌ Need ${THRESHOLD} signatures (currently have ${signedTxs.length})`
      );

    if (!unsignedTx) {
      return setStatus(`❌ Unsigned transaction data is missing`);
    }

    try {
      setLoading(true);
      setToast({ type: "info", message: "Broadcasting transaction..." });

      const client = await SigningCreataClient.connect(RPC);
      const { account } = await (
        await fetch(`${REST}/creata/auth/v1beta1/accounts/${multisigAddr}`)
      ).json();

      // Create signature map
      const sigMap = new Map(
        signedTxs.map((t) => [t.signer, fromBase64(t.signature)])
      );

      // Get bodyBytes from first signature (they should all be the same)
      const bodyBytes = fromBase64(signedTxs[0].bodyBytes);
      // Create multisigned transaction
      const tx = makeMultisignedTx(
        pubKeys.multisigPubkey,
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
      setTimeout(() => setShowConfetti(false), 5000);
      setTimeout(() => setToast(null), 4000);

      // Reset state
      setSignedTxs([]);
      setUnsignedTx(null);

      // Refresh balances
      setTimeout(() => {
        fetchBalance(multisigAddr);
        fetchBalance(recipient);
      }, 3000);
    } catch (e) {
      setStatus(`❌ ${e.message}`);
      setToast({ type: "error", message: `Transaction failed: ${e.message}` });
      setTimeout(() => setToast(null), 4000);
    } finally {
      setLoading(false);
    }
  }, [signedTxs, multisigAddr, pubKeys, recipient, unsignedTx]);

  const handleExistngMultisig = async (e) => {
    const address = e.target.value.trim();
    setMultisigAddr(address);

    if (!address) return;

    setStatus("Checking existing multisig...");
    setLoading(true);

    try {
      // 1️⃣ Get multisig pubkey from chain
      const res = await fetch(
        `${REST}/creata/auth/v1beta1/accounts/${address}`
      );
      const data = await res.json();

      const account = data.account;

      if (!account || !account.pub_key) {
        setStatus("❌ Invalid multisig OR pubkey not revealed");
        return;
      }

      const multisigPubkey = {
        type: "augusteum/PubKeyMultisigThreshold",
        value: {
          threshold: String(THRESHOLD),
          pubkeys: [
            pubkeySecp(account.pub_key.public_keys[0].key),
            pubkeySecp(account.pub_key.public_keys[1].key),
            pubkeySecp(account.pub_key.public_keys[2].key),
          ],
        },
      };

      // 4️⃣ Set the same state as createMultisig() sets
      setPubKeys((prev) => ({
        ...prev,
        multisigPubkey,
      }));

      // 5️⃣ Call fetchBalance same as createMultisig
      setTimeout(() => fetchBalance(address), 500);

      setStatus(`✓ Loaded existing multisig: ${address}`);
      setToast({
        type: "success",
        message: "Existing multisig loaded successfully!",
      });

      setTimeout(() => setToast(null), 3500);
    } catch (err) {
      console.error(err);
      setStatus("❌ Failed to load existing multisig");
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4 sm:p-8 relative overflow-hidden">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-4 right-4 z-50 p-4 rounded-xl shadow-2xl backdrop-blur-xl border-2 min-w-[300px] animate-toast-in ${
            toast.type === "success"
              ? "bg-green-500/20 border-green-400/50"
              : toast.type === "error"
              ? "bg-red-500/20 border-red-400/50"
              : "bg-blue-500/20 border-blue-400/50"
          }`}
        >
          <div className="flex items-center gap-3">
            {toast.type === "success" && (
              <CheckCircle className="w-6 h-6 text-green-400 animate-bounce" />
            )}
            {toast.type === "error" && (
              <AlertCircle className="w-6 h-6 text-red-400 animate-pulse" />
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

      {/* Confetti Effect */}
      {showConfetti && (
        <div className="fixed inset-0 pointer-events-none z-40">
          {[...Array(50)].map((_, i) => (
            <div
              key={i}
              className="absolute w-3 h-3 animate-confetti"
              style={{
                left: `${Math.random() * 100}%`,
                top: "-10%",
                backgroundColor: [
                  "#ef4444",
                  "#f59e0b",
                  "#10b981",
                  "#3b82f6",
                  "#8b5cf6",
                  "#ec4899",
                ][Math.floor(Math.random() * 6)],
                animationDelay: `${Math.random() * 0.5}s`,
                animationDuration: `${2 + Math.random() * 2}s`,
                transform: `rotate(${Math.random() * 360}deg)`,
              }}
            />
          ))}
        </div>
      )}

      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
        <div className="absolute top-40 right-10 w-72 h-72 bg-indigo-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      <div className="max-w-5xl mx-auto relative z-10">
        <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-2xl p-6 sm:p-8 border border-white/20">
          <div className="flex items-center gap-3 mb-6 animate-fade-in">
            <div className="p-3 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl shadow-lg">
              <Users className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white drop-shadow-lg">
              CreataChain Multisig ({THRESHOLD}-of-3)
            </h1>
          </div>
          <div
            className={`mb-6 p-4 rounded-xl border backdrop-blur-sm transition-all duration-500 animate-slide-in ${
              status.txHash
                ? "bg-green-500/20 border-green-400/50"
                : "bg-blue-500/20 border-blue-400/50"
            }`}
          >
            <div className="flex items-start gap-3">
              {status.txHash ? (
                <CheckCircle className="w-5 h-5 text-green-300 mt-0.5 animate-bounce" />
              ) : (
                <AlertCircle className="w-5 h-5 text-blue-300 mt-0.5 animate-pulse" />
              )}
              {status.txHash ? (
                <div className="text-sm text-green-100">
                  <p className="font-semibold">✅ Success!</p>
                  <p className="mt-1 font-mono break-all">
                    TxHash:{" "}
                    <a
                      href={`https://explorer.testnet.creatachain.com/txs/${status.txHash}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline text-blue-300 hover:text-blue-200 transition-colors"
                    >
                      {status.txHash}
                    </a>
                  </p>
                  <p>Height: {status.height}</p>
                </div>
              ) : (
                <p className="text-sm text-blue-100 whitespace-pre-wrap break-words">
                  {status}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white/5 backdrop-blur-sm p-4 rounded-xl border border-white/10 hover:border-white/20 transition-all duration-300 animate-slide-in">
              <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
                <span className="w-2 h-2 bg-purple-400 rounded-full animate-pulse"></span>
                Multisig Setup
              </h3>

              {/* Tabs */}
              <div className="flex gap-2 mb-4">
                <button
                  onClick={() => setActiveTab("generate")}
                  className={`flex-1 px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
                    activeTab === "generate"
                      ? "bg-purple-600 text-white shadow-lg shadow-purple-500/30"
                      : "bg-white/5 text-gray-300 hover:bg-white/10"
                  }`}
                >
                  Generate New
                </button>
                <button
                  onClick={() => setActiveTab("existing")}
                  className={`flex-1 px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
                    activeTab === "existing"
                      ? "bg-purple-600 text-white shadow-lg shadow-purple-500/30"
                      : "bg-white/5 text-gray-300 hover:bg-white/10"
                  }`}
                >
                  Use Existing
                </button>
              </div>

              {/* Generate New Multisig */}
              {activeTab === "generate" && (
                <div>
                  <p className="text-sm text-gray-300 mb-4">
                    Enter 3 different addresses. Each address must have done at
                    least one transaction on the chain to have a pubkey.
                  </p>
                  <div className="space-y-3">
                    {[1, 2, 3].map((num) => (
                      <div
                        key={num}
                        className="bg-white/5 p-3 rounded-lg border border-white/10 hover:bg-white/10 transition-all duration-300"
                      >
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Account {num} Address
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={addresses[`acc${num}`]}
                            onChange={(e) =>
                              handleAddressInput(num, e.target.value)
                            }
                            placeholder={`creata1...`}
                            className="flex-1 px-3 py-2 border border-white/20 rounded-lg text-xs font-mono bg-white/5 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:bg-white/10 transition-all duration-300"
                          />
                          <button
                            onClick={() =>
                              fetchPubKeyFromChain(addresses[`acc${num}`], num)
                            }
                            disabled={
                              !addresses[`acc${num}`] ||
                              loading ||
                              pubKeys[`acc${num}`]
                            }
                            className={`px-4 py-2 rounded-lg transition-all duration-300 font-medium ${
                              pubKeys[`acc${num}`]
                                ? "bg-green-500/20 text-green-300 border border-green-400/30"
                                : "bg-purple-600 hover:bg-purple-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
                            }`}
                          >
                            {pubKeys[`acc${num}`] ? "✓ Fetched" : "Fetch"}
                          </button>
                        </div>
                        {pubKeys[`acc${num}`] && (
                          <div className="mt-2 p-2 bg-green-500/20 rounded border border-green-400/30 animate-fade-in">
                            <p className="text-xs text-green-300 break-all">
                              Pubkey: {pubKeys[`acc${num}`].substring(0, 20)}...
                            </p>
                            {balances[addresses[`acc${num}`]] && (
                              <p className="text-xs text-green-300 mt-1">
                                Balance:{" "}
                                {formatBal(balances[addresses[`acc${num}`]])}{" "}
                                cta
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Use Existing Multisig */}
              {activeTab === "existing" && (
                <div>
                  <p className="text-sm text-gray-300 mb-4">
                    Enter your existing multisig address to view balance and
                    create transactions.
                  </p>
                  <div className="bg-white/5 p-3 rounded-lg border border-white/10">
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Multisig Address
                    </label>
                    <input
                      type="text"
                      value={multisigAddr}
                      onChange={handleExistngMultisig}
                      placeholder="creata1..."
                      className="w-full px-3 py-2 border border-white/20 rounded-lg text-xs font-mono bg-white/5 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:bg-white/10 transition-all duration-300"
                    />
                  </div>
                </div>
              )}
            </div>

            <div
              className="border-2 border-blue-500/30 rounded-xl p-4 bg-gradient-to-br from-blue-500/10 to-transparent backdrop-blur-sm hover:border-blue-500/50 transition-all duration-300 animate-slide-in"
              style={{ animationDelay: "200ms" }}
            >
              <h3 className="font-semibold text-white mb-3">
                Step 2: Create Multisig Account
              </h3>
              <Btn
                onClick={createMultisig}
                disabled={
                  loading ||
                  !(pubKeys.acc1 && pubKeys.acc2 && pubKeys.acc3) ||
                  multisigAddr
                }
                color="blue"
              >
                {multisigAddr
                  ? "✓ Created"
                  : `Create Multisig (${THRESHOLD}-of-3)`}
              </Btn>
              {multisigAddr && (
                <div className="mt-3 p-3 bg-green-500/20 rounded-lg border border-green-400/30 animate-fade-in">
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-mono text-green-200 break-all flex-1">
                      {multisigAddr}
                    </p>
                    <button
                      onClick={() =>
                        navigator.clipboard.writeText(multisigAddr)
                      }
                      className="p-2 hover:bg-green-500/30 rounded transition-all duration-200 hover:scale-110"
                    >
                      <Copy className="w-4 h-4 text-green-300" />
                    </button>
                  </div>
                  <p
                    className={`text-sm mt-2 ${
                      formatBal(balances[multisigAddr])
                        ? "text-green-300"
                        : "text-orange-300"
                    }`}
                  >
                    {formatBal(balances[multisigAddr])
                      ? `Balance: ${formatBal(balances[multisigAddr])} cta`
                      : "⚠️ Send tokens!"}
                  </p>
                </div>
              )}
            </div>

            {multisigAddr && (
              <div
                className="border-2 border-indigo-500/30 rounded-xl p-4 bg-gradient-to-br from-indigo-500/10 to-transparent backdrop-blur-sm hover:border-indigo-500/50 transition-all duration-300 animate-slide-in"
                style={{ animationDelay: "400ms" }}
              >
                <h3 className="font-semibold text-white mb-3">
                  Step 3: Generate Transaction
                </h3>
                <input
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                  placeholder="Recipient"
                  className="w-full px-3 py-2 mb-2 border border-white/20 rounded-lg text-xs font-mono bg-white/5 text-white placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:bg-white/10 transition-all duration-300"
                />
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Amount (ucta)"
                  className="w-full px-3 py-2 mb-2 border border-white/20 rounded-lg bg-white/5 text-white placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:bg-white/10 transition-all duration-300"
                />
                <Btn
                  onClick={generateTx}
                  disabled={loading || unsignedTx}
                  color="indigo"
                >
                  {unsignedTx ? "✓ Generated" : "Generate Transaction"}
                </Btn>

                {/* Display Unsigned Transaction */}
                {unsignedTx && (
                  <div className="mt-4 bg-white/5 p-4 rounded-lg border border-white/10 animate-fade-in">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <FileText className="w-5 h-5 text-indigo-400" />
                        <p className="text-sm font-semibold text-white">
                          Unsigned Transaction
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={copyUnsignedTx}
                          className="p-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-all duration-200 hover:scale-105"
                          title="Copy to clipboard"
                        >
                          <Copy className="w-4 h-4 text-white" />
                        </button>
                        <button
                          onClick={downloadUnsignedTx}
                          className="p-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition-all duration-200 hover:scale-105"
                          title="Download as JSON"
                        >
                          <Download className="w-4 h-4 text-white" />
                        </button>
                      </div>
                    </div>

                    <div className="bg-black/30 p-3 rounded border border-white/10 overflow-x-auto">
                      <pre className="text-xs text-gray-300 font-mono">
                        {JSON.stringify(unsignedTx, null, 2)}
                      </pre>
                    </div>

                    <div className="mt-3 bg-blue-500/20 border border-blue-400/30 rounded-lg p-3">
                      <p className="text-xs text-blue-200">
                        📋 <strong>Next Steps:</strong> Share this transaction
                        with the signers. They can use the Multisig Signer tool
                        to sign it.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {unsignedTx && (
              <div
                className="border-2 border-orange-500/30 rounded-xl p-4 bg-gradient-to-br from-orange-500/10 to-transparent backdrop-blur-sm hover:border-orange-500/50 transition-all duration-300 animate-slide-in"
                style={{ animationDelay: "600ms" }}
              >
                <h3 className="font-semibold text-white mb-3">
                  Step 4: Upload Signatures
                </h3>
                <div className="bg-yellow-500/20 border border-yellow-400/30 rounded-lg p-3 mb-3">
                  <p className="text-sm text-yellow-200">
                    ℹ️ Upload the signature JSON files from each signer. You
                    need at least {THRESHOLD} signatures to broadcast.
                  </p>
                </div>

                {/* File Upload */}
                <div className="mb-4">
                  <label className="block w-full">
                    <div className="border-2 border-dashed border-orange-400/50 rounded-lg p-6 text-center hover:border-orange-400 hover:bg-white/5 transition-all duration-300 cursor-pointer">
                      <Upload className="w-8 h-8 text-orange-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-300 mb-1">
                        Click to upload signature files
                      </p>
                      <p className="text-xs text-gray-400">
                        You can select multiple files at once
                      </p>
                    </div>
                    <input
                      type="file"
                      multiple
                      accept=".json"
                      onChange={handleSignatureUpload}
                      className="hidden"
                      disabled={loading}
                    />
                  </label>
                </div>

                {/* Uploaded Signatures List */}
                {signedTxs.length > 0 && (
                  <div className="bg-white/5 p-3 rounded-lg mb-3">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm font-medium text-white">
                        Signatures: {signedTxs.length}/{THRESHOLD}
                      </p>
                      {signedTxs.length >= THRESHOLD && (
                        <CheckCircle className="w-5 h-5 text-green-400" />
                      )}
                    </div>
                    <div className="space-y-2">
                      {signedTxs.map((sig, i) => (
                        <div
                          key={i}
                          className="flex items-center justify-between bg-white/5 p-2 rounded border border-white/10"
                        >
                          <div className="flex items-center gap-2 flex-1 min-w-0">
                            <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />
                            <p className="text-xs text-green-300 font-mono truncate">
                              {sig.signer}
                            </p>
                          </div>
                          <button
                            onClick={() => removeSignature(sig.signer)}
                            className="p-1 hover:bg-red-500/20 rounded transition-all duration-200 ml-2"
                            disabled={loading}
                          >
                            <X className="w-4 h-4 text-red-400" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Transaction Preview */}
                <div className="bg-white/5 p-3 rounded-lg mb-3">
                  <p className="text-xs text-gray-300 mb-2">
                    Transaction Preview:
                  </p>
                  <div className="text-xs text-gray-300 space-y-1">
                    <p>From: {unsignedTx.msgs[0]?.value?.from_address}</p>
                    <p>To: {unsignedTx.msgs[0]?.value?.to_address}</p>
                    <p>
                      Amount: {unsignedTx.msgs[0]?.value?.amount?.[0]?.amount}{" "}
                      {unsignedTx.msgs[0]?.value?.amount?.[0]?.denom}
                    </p>
                    <p>
                      Fee: {unsignedTx.fee?.amount?.[0]?.amount}{" "}
                      {unsignedTx.fee?.amount?.[0]?.denom}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {signedTxs.length >= THRESHOLD && unsignedTx && (
              <div
                className="border-2 border-green-500/30 rounded-xl p-4 bg-gradient-to-br from-green-500/10 to-transparent backdrop-blur-sm hover:border-green-500/50 transition-all duration-300 animate-slide-in animate-pulse-glow"
                style={{ animationDelay: "800ms" }}
              >
                <h3 className="font-semibold text-white mb-3">
                  Step 5: Broadcast Transaction
                </h3>
                <div className="bg-green-500/20 border border-green-400/30 rounded-lg p-3 mb-3">
                  <p className="text-sm text-green-200">
                    ✓ You have collected {signedTxs.length} signatures. Ready to
                    broadcast!
                  </p>
                </div>
                <Btn
                  onClick={broadcastTx}
                  disabled={loading}
                  color="green"
                  icon={Send}
                >
                  {loading ? "Broadcasting..." : "Broadcast Transaction"}
                </Btn>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
