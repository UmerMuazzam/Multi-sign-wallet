import { useState, useEffect, useCallback } from "react";
import { AlertCircle, Send, CheckCircle, Users, Copy } from "lucide-react";
import { fromBase64, toBase64 } from "@creatajs/encoding";
import { makeMultisignedTx, SigningCreataClient } from "@creatajs/stargate";
import { TxRaw } from "creatajs-types/creata/tx/v1beta1/tx";
import { Secp256k1HdWallet } from "@creatajs/amino";
import { stringToPath } from "@creatajs/crypto";
import { generateMultisigAddress } from "../utils/generateMultisigAddress";

const CHAIN_ID = "local-testnet";
const REST = "/rest";
const RPC = "https://testnet.zen.ry.srv.creatachain.com";
const DEFAULT_RECIPIENT = "creata12eecqmz9dpuc5r2dmye5h88y66ag3ja5vdxffu";
const MNEMONICS =
  "burst clown inch secret adapt fan girl liquid hover immune squirrel sadness nurse impact mammal you fly food jaguar monkey scare family message hospital";
const THRESHOLD = 2;
const ACCOUNT_NAMES = ["account_1", "account_2", "account_3"];

const aminoToProto = (msg) => ({
  typeUrl: "/creata.bank.v1beta1.MsgSend",
  value: {
    fromAddress: msg.value.from_address,
    toAddress: msg.value.to_address,
    amount: msg.value.amount,
  },
});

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
  const [wallets, setWallets] = useState({});
  const [balances, setBalances] = useState({});
  const [status, setStatus] = useState("Ready to initialize wallets");
  const [loading, setLoading] = useState(false);
  const [pubKeys, setPubKeys] = useState({ acc1: "", acc2: "", acc3: "" });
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

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        setStatus("Initializing wallets from master mnemonic...");
        const walletInstances = {};
        for (let i = 0; i < ACCOUNT_NAMES.length; i++) {
          const wallet = await Secp256k1HdWallet.fromMnemonic(MNEMONICS, {
            prefix: "creata",
            hdPaths: [stringToPath(`m/44'/118'/${i}'/0/0`)],
          });
          const [account] = await wallet.getAccounts();
          walletInstances[ACCOUNT_NAMES[i]] = {
            wallet,
            address: account.address,
            pubKey: toBase64(account.pubkey),
          };
          await fetchBalance(account.address);
        }
        setWallets(walletInstances);
        setStatus(
          `✓ ${
            Object.keys(walletInstances).length
          } accounts derived! Select ${THRESHOLD} for multisig.`
        );
      } catch (error) {
        setStatus(`❌ Error initializing wallets: ${error.message}`);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const selectWallet = (num, name) => {
    const w = wallets[name];
    if (!w) return;
    const key = `acc${num}`;
    if (pubKeys[key] === w.pubKey)
      return setStatus(`⚠️ Account ${num} already has this key`);
    for (let i = 1; i <= THRESHOLD; i++) {
      if (i !== num && pubKeys[`acc${i}`] === w.pubKey) {
        return setStatus(`⚠️ "${name}" is already selected for Account ${i}`);
      }
    }
    setPubKeys((p) => ({
      ...p,
      [key]: w.pubKey,
      [`${key}_address`]: w.address,
      [`${key}_wallet`]: name,
    }));
    setStatus(`✓ "${name}" selected for Account ${num}`);
  };

  const createMultisig = useCallback(async () => {
    const selectedKeys = [pubKeys.acc1, pubKeys.acc2, pubKeys.acc3];
    if (selectedKeys.some((k) => !k))
      return setStatus("❌ Select all 3 accounts first");
    if (new Set(selectedKeys).size !== 3)
      return setStatus("❌ All accounts must be different");

    try {
      setLoading(true);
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
      const address = await generateMultisigAddress(
        [pubKeys.acc1, pubKeys.acc2, pubKeys.acc3],
        THRESHOLD,
        "creata"
      );
      setPubKeys((p) => ({ ...p, multisigPubkey }));
      setMultisigAddr(address);
      setStatus(`✓ Multisig (${THRESHOLD}-of-3): ${address}`);
      setTimeout(() => fetchBalance(address), 1000);
    } catch (e) {
      setStatus(`❌ ${e.message}`);
    } finally {
      setLoading(false);
    }
  }, [pubKeys]);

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
      setUnsignedTx({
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
      });
      setStatus("✓ Transaction generated!");
    } catch (e) {
      setStatus(`❌ ${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  const signTx = useCallback(
    async (num) => {
      if (!unsignedTx) return setStatus("❌ Generate transaction first");
      const wName = pubKeys[`acc${num}_wallet`];
      const wInfo = wallets[wName];
      if (!wInfo) return setStatus(`❌ Wallet not found`);
      if (signedTxs.find((s) => s.signer === wInfo.address))
        return setStatus(`⚠️ Already signed!`);
      try {
        setLoading(true);
        const client = await SigningCreataClient.offline(wInfo.wallet);
        const { bodyBytes, signatures } = await client.sign(
          wInfo.address,
          unsignedTx.msgs.map(aminoToProto),
          unsignedTx.fee,
          unsignedTx.memo || "",
          {
            accountNumber: +unsignedTx.account_number,
            sequence: +unsignedTx.sequence,
            chainId: unsignedTx.chain_id,
          }
        );
        setSignedTxs((p) => [
          ...p,
          {
            signer: wInfo.address,
            pubKey: wInfo.pubKey,
            signature: toBase64(signatures[0]),
            bodyBytes,
            signedDoc: unsignedTx,
          },
        ]);
        setStatus(
          `✓ Signed by ${wName} (${signedTxs.length + 1}/${THRESHOLD})`
        );
      } catch (e) {
        setStatus(`❌ ${e.message}`);
      } finally {
        setLoading(false);
      }
    },
    [unsignedTx, pubKeys, wallets, signedTxs]
  );

  const broadcastTx = useCallback(async () => {
    if (signedTxs.length < THRESHOLD)
      return setStatus(`❌ Need ${THRESHOLD} signatures`);
    try {
      setLoading(true);
      setToast({ type: "info", message: "Broadcasting transaction..." });
      const client = await SigningCreataClient.connect(RPC);
      const { account } = await (
        await fetch(`${REST}/creata/auth/v1beta1/accounts/${multisigAddr}`)
      ).json();
      const sigMap = new Map(
        signedTxs.map((t) => [t.signer, fromBase64(t.signature)])
      );
      const tx = makeMultisignedTx(
        pubKeys.multisigPubkey,
        +account.sequence,
        signedTxs[0].signedDoc.fee,
        signedTxs[0].bodyBytes,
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
      setSignedTxs([]);
      setUnsignedTx(null);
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
  }, [signedTxs, multisigAddr, pubKeys, recipient]);

  const hasSigned = (num) =>
    signedTxs.some(
      (s) => s.signer === wallets[pubKeys[`acc${num}_wallet`]]?.address
    );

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

          {!Object.keys(wallets).length ? (
            <div className="text-center py-8">
              <p className="text-gray-300 animate-pulse">Initializing...</p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="bg-white/5 backdrop-blur-sm p-4 rounded-xl border border-white/10 hover:border-white/20 transition-all duration-300 animate-slide-in">
                <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
                  <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                  Available Accounts
                </h3>
                <div className="space-y-2">
                  {Object.entries(wallets).map(([name, info], idx) => (
                    <div
                      key={name}
                      className="bg-white/10 p-3 rounded-lg border border-white/10 hover:bg-white/15 hover:scale-[1.02] transition-all duration-300 group"
                      style={{ animationDelay: `${idx * 100}ms` }}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-semibold text-white">{name}</span>
                        <button
                          onClick={() =>
                            navigator.clipboard.writeText(info.address)
                          }
                          className="p-1 hover:bg-white/20 rounded transition-all duration-200 group-hover:scale-110"
                        >
                          <Copy className="w-4 h-4 text-gray-300" />
                        </button>
                      </div>
                      <p className="text-xs font-mono text-gray-300 break-all">
                        {info.address}
                      </p>
                      <p
                        className={`text-sm mt-1 ${
                          formatBal(balances[info.address])
                            ? "text-green-400"
                            : "text-orange-400"
                        }`}
                      >
                        {formatBal(balances[info.address])
                          ? `Balance: ${formatBal(balances[info.address])} cta`
                          : "No balance"}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div
                className="border-2 border-purple-500/30 rounded-xl p-4 bg-gradient-to-br from-purple-500/10 to-transparent backdrop-blur-sm hover:border-purple-500/50 transition-all duration-300 animate-slide-in"
                style={{ animationDelay: "200ms" }}
              >
                <h3 className="font-semibold text-white mb-3">
                  Step 1: Select 3 Accounts (Threshold: {THRESHOLD})
                </h3>
                {[1, 2, 3].map((num) => (
                  <div
                    key={num}
                    className="bg-white/5 p-3 rounded-lg mb-2 hover:bg-white/10 transition-all duration-300"
                  >
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Account {num}
                    </label>
                    <div className="flex gap-2 flex-wrap">
                      {Object.keys(wallets).map((name) => (
                        <button
                          key={name}
                          onClick={() => selectWallet(num, name)}
                          disabled={pubKeys[`acc${num}_wallet`] === name}
                          className={`px-4 py-2 rounded-lg transition-all duration-300 transform hover:scale-105 ${
                            pubKeys[`acc${num}_wallet`] === name
                              ? "bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg"
                              : "bg-white/10 border border-purple-400/30 text-purple-200 hover:bg-white/20 hover:border-purple-400/50"
                          }`}
                        >
                          {name}
                        </button>
                      ))}
                    </div>
                    {pubKeys[`acc${num}`] && (
                      <p className="mt-2 text-xs text-green-300 bg-green-500/20 p-2 rounded break-all animate-fade-in">
                        Selected: {pubKeys[`acc${num}_wallet`]}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              <div
                className="border-2 border-blue-500/30 rounded-xl p-4 bg-gradient-to-br from-blue-500/10 to-transparent backdrop-blur-sm hover:border-blue-500/50 transition-all duration-300 animate-slide-in"
                style={{ animationDelay: "400ms" }}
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
                  style={{ animationDelay: "600ms" }}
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
                </div>
              )}

              {unsignedTx && (
                <div
                  className="border-2 border-orange-500/30 rounded-xl p-4 bg-gradient-to-br from-orange-500/10 to-transparent backdrop-blur-sm hover:border-orange-500/50 transition-all duration-300 animate-slide-in"
                  style={{ animationDelay: "800ms" }}
                >
                  <h3 className="font-semibold text-white mb-3">
                    Step 4: Sign Transaction
                  </h3>
                  {[1, 2, 3].map((num) => (
                    <Btn
                      key={num}
                      onClick={() => signTx(num)}
                      disabled={loading || hasSigned(num)}
                      color="orange"
                    >
                      {hasSigned(num)
                        ? `✓ Account ${num} Signed`
                        : `Sign with ${pubKeys[`acc${num}_wallet`]}`}
                    </Btn>
                  ))}
                  {signedTxs.length > 0 && (
                    <div className="mt-3 animate-fade-in">
                      <p className="text-sm font-medium text-white">
                        Signatures: {signedTxs.length}/{THRESHOLD}
                      </p>
                      {signedTxs.map((s, i) => (
                        <p
                          key={i}
                          className="flex items-center gap-2 text-xs text-green-300 animate-slide-in"
                          style={{ animationDelay: `${i * 100}ms` }}
                        >
                          <CheckCircle className="w-4 h-4" />
                          {s.signer}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {signedTxs.length >= THRESHOLD && (
                <div
                  className="border-2 border-green-500/30 rounded-xl p-4 bg-gradient-to-br from-green-500/10 to-transparent backdrop-blur-sm hover:border-green-500/50 transition-all duration-300 animate-slide-in animate-pulse-glow"
                  style={{ animationDelay: "1000ms" }}
                >
                  <h3 className="font-semibold text-white mb-3">
                    Step 5: Broadcast
                  </h3>
                  <Btn
                    onClick={broadcastTx}
                    disabled={loading}
                    color="green"
                    icon={Send}
                  >
                    {loading ? "Broadcasting..." : "Broadcast"}
                  </Btn>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

<style>{`
@keyframes blob {
  0%, 100% { transform: translate(0, 0) scale(1); }
  33% { transform: translate(30px, -50px) scale(1.1); }
  66% { transform: translate(-20px, 20px) scale(0.9); }
}
@keyframes fade-in {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes slide-in {
  from { opacity: 0; transform: translateX(-20px); }
  to { opacity: 1; transform: translateX(0); }
}
@keyframes pulse-glow {
  0%, 100% { box-shadow: 0 0 20px rgba(34, 197, 94, 0.3); }
  50% { box-shadow: 0 0 40px rgba(34, 197, 94, 0.6); }
}
.animate-blob {
  animation: blob 7s infinite;
}
.animation-delay-2000 {
  animation-delay: 2s;
}
.animation-delay-4000 {
  animation-delay: 4s;
}
.animate-fade-in {
  animation: fade-in 0.5s ease-out;
}
.animate-slide-in {
  animation: slide-in 0.6s ease-out;
}
.animate-pulse-glow {
  animation: pulse-glow 2s ease-in-out infinite;
}
`}</style>;
