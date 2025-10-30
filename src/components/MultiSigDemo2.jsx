import React, { useState, useEffect } from "react";
import {
  Wallet,
  Users,
  FileText,
  CheckCircle,
  AlertCircle,
  Plus,
  Send,
  ExternalLink,
} from "lucide-react";

export default function CosmosMultisigReal() {
  const [keplrConnected, setKeplrConnected] = useState(false);
  const [currentAccount, setCurrentAccount] = useState(null);
  const [chainId, setChainId] = useState("cosmoshub-4");
  const [activeTab, setActiveTab] = useState("create");

  // Multisig creation
  const [multisigName, setMultisigName] = useState("");
  const [threshold, setThreshold] = useState(2);
  const [signers, setSigners] = useState(["", ""]);
  const [createdMultisig, setCreatedMultisig] = useState(null);

  // Transaction creation
  const [txMultisigAddress, setTxMultisigAddress] = useState("");
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("");
  const [memo, setMemo] = useState("");
  const [unsignedTx, setUnsignedTx] = useState(null);

  // Signing
  const [txToSign, setTxToSign] = useState("");
  const [signedTxs, setSignedTxs] = useState([]);

  // Broadcasting
  const [txsToBroadcast, setTxsToBroadcast] = useState("");
  const [broadcastResult, setBroadcastResult] = useState(null);

  useEffect(() => {
    checkKeplr();
  }, []);

  const checkKeplr = async () => {
    if (window.keplr) {
      setKeplrConnected(true);
    }
  };

  const connectKeplr = async () => {
    if (!window.keplr) {
      alert("Please install Keplr extension first!");
      window.open("https://www.keplr.app/download", "_blank");
      return;
    }

    try {
      await window.keplr.enable(chainId);
      const offlineSigner = window.keplr.getOfflineSigner(chainId);
      const accounts = await offlineSigner.getAccounts();
      setCurrentAccount(accounts[0]);
      alert("Keplr connected successfully!");
    } catch (error) {
      alert("Failed to connect Keplr: " + error.message);
    }
  };

  const addSignerField = () => {
    setSigners([...signers, ""]);
  };

  const updateSigner = (index, value) => {
    const updated = [...signers];
    updated[index] = value;
    setSigners(updated);
  };

  const removeSignerField = (index) => {
    if (signers.length > 2) {
      setSigners(signers.filter((_, i) => i !== index));
    }
  };

  const generateMultisigAddress = () => {
    if (!multisigName || signers.some((s) => !s.trim())) {
      alert("Please fill all fields with valid addresses");
      return;
    }

    const validSigners = signers.filter((s) => s.trim());

    if (threshold > validSigners.length) {
      alert("Threshold cannot be greater than number of signers");
      return;
    }

    const multisig = {
      name: multisigName,
      threshold: parseInt(threshold),
      signers: validSigners,
      createdAt: new Date().toISOString(),
    };

    setCreatedMultisig(multisig);

    // Show instructions for CLI
    alert(
      "Multisig configuration created! Use the CLI command shown below to generate the actual address."
    );
  };

  const createTransaction = () => {
    if (!txMultisigAddress || !recipient || !amount) {
      alert("Please fill all required fields");
      return;
    }

    const tx = {
      multisigAddress: txMultisigAddress,
      recipient,
      amount: amount,
      denom: "uatom",
      memo: memo || "",
      createdAt: new Date().toISOString(),
    };

    setUnsignedTx(tx);
    alert(
      "Transaction created! Use the CLI command below to generate the unsigned transaction file."
    );
  };

  const addSignedTx = () => {
    if (!txToSign.trim()) {
      alert("Please paste a signed transaction JSON");
      return;
    }

    try {
      JSON.parse(txToSign);
      setSignedTxs([...signedTxs, txToSign]);
      setTxToSign("");
      alert("Signed transaction added successfully!");
    } catch (error) {
      alert("Invalid JSON format");
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert("Copied to clipboard!");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 p-4">
      <div className="max-w-5xl mx-auto">
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/20 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Wallet className="w-8 h-8 text-white" />
                <div>
                  <h1 className="text-3xl font-bold text-white">
                    Cosmos Multisig
                  </h1>
                  <p className="text-purple-100 text-sm">
                    Real transactions with Keplr
                  </p>
                </div>
              </div>
              <button
                onClick={connectKeplr}
                className="bg-white/20 hover:bg-white/30 text-white px-6 py-2 rounded-lg font-semibold transition-all border border-white/30"
              >
                {currentAccount
                  ? `${currentAccount.address.slice(0, 10)}...`
                  : "Connect Keplr"}
              </button>
            </div>
          </div>

          {/* Keplr Status */}
          {!keplrConnected && (
            <div className="bg-yellow-500/20 border-l-4 border-yellow-500 p-4 m-4 rounded">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-yellow-300" />
                <div>
                  <p className="text-yellow-100 font-semibold">
                    Keplr Not Detected
                  </p>
                  <p className="text-yellow-200 text-sm">
                    Please install Keplr extension to continue
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Tabs */}
          <div className="flex border-b border-white/20 bg-white/5 overflow-x-auto">
            {["create", "transaction", "sign", "broadcast"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 px-4 py-3 font-semibold transition-colors whitespace-nowrap ${
                  activeTab === tab
                    ? "bg-white/20 text-white border-b-2 border-purple-400"
                    : "text-white/70 hover:bg-white/10"
                }`}
              >
                {tab === "create" && "1. Create Multisig"}
                {tab === "transaction" && "2. Create TX"}
                {tab === "sign" && "3. Sign TX"}
                {tab === "broadcast" && "4. Broadcast"}
              </button>
            ))}
          </div>

          <div className="p-6">
            {/* Step 1: Create Multisig */}
            {activeTab === "create" && (
              <div className="space-y-6">
                <div className="bg-blue-500/20 border border-blue-500/30 rounded-lg p-4">
                  <h3 className="text-blue-200 font-semibold mb-2">
                    📘 Step 1: Create Multisig Wallet
                  </h3>
                  <p className="text-blue-100 text-sm">
                    Configure your multisig parameters and get the CLI command
                    to generate the address.
                  </p>
                </div>

                <div className="bg-white/10 rounded-xl p-6 border border-white/20">
                  <h2 className="text-xl font-bold text-white mb-4">
                    Multisig Configuration
                  </h2>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-white/90 mb-2">
                        Multisig Name
                      </label>
                      <input
                        type="text"
                        value={multisigName}
                        onChange={(e) => setMultisigName(e.target.value)}
                        className="w-full px-4 py-2 rounded-lg bg-white/20 border border-white/30 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-purple-400"
                        placeholder="my-team-wallet"
                      />
                    </div>

                    <div>
                      <label className="block text-white/90 mb-2">
                        Threshold (signatures required)
                      </label>
                      <input
                        type="number"
                        min="1"
                        max={signers.length}
                        value={threshold}
                        onChange={(e) => setThreshold(e.target.value)}
                        className="w-full px-4 py-2 rounded-lg bg-white/20 border border-white/30 text-white focus:outline-none focus:ring-2 focus:ring-purple-400"
                      />
                    </div>

                    <div>
                      <label className="block text-white/90 mb-2">
                        Signer Addresses
                      </label>
                      {signers.map((signer, idx) => (
                        <div key={idx} className="flex gap-2 mb-2">
                          <input
                            type="text"
                            value={signer}
                            onChange={(e) => updateSigner(idx, e.target.value)}
                            className="flex-1 px-4 py-2 rounded-lg bg-white/20 border border-white/30 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-purple-400 font-mono text-sm"
                            placeholder="cosmos1..."
                          />
                          {signers.length > 2 && (
                            <button
                              onClick={() => removeSignerField(idx)}
                              className="px-3 py-2 bg-red-500/30 text-red-200 rounded-lg hover:bg-red-500/40"
                            >
                              Remove
                            </button>
                          )}
                        </div>
                      ))}
                      <button
                        onClick={addSignerField}
                        className="flex items-center gap-2 text-purple-300 hover:text-purple-200 transition-colors mt-2"
                      >
                        <Plus className="w-4 h-4" />
                        Add Signer
                      </button>
                    </div>

                    <button
                      onClick={generateMultisigAddress}
                      className="w-full bg-gradient-to-r from-purple-500 to-blue-500 text-white py-3 rounded-lg font-semibold hover:from-purple-600 hover:to-blue-600 transition-all"
                    >
                      Generate Multisig Configuration
                    </button>
                  </div>
                </div>

                {createdMultisig && (
                  <div className="bg-white/10 rounded-xl p-6 border border-white/20">
                    <h3 className="text-lg font-bold text-white mb-3">
                      CLI Command
                    </h3>
                    <p className="text-white/70 text-sm mb-3">
                      Run this command to generate your multisig address:
                    </p>
                    <div className="bg-black/30 rounded-lg p-4 font-mono text-sm text-green-300 overflow-x-auto relative">
                      <button
                        onClick={() =>
                          copyToClipboard(
                            `gaiad keys add ${multisigName} --multisig=${signers
                              .filter((s) => s.trim())
                              .join(",")} --multisig-threshold=${threshold}`
                          )
                        }
                        className="absolute top-2 right-2 bg-white/10 hover:bg-white/20 px-3 py-1 rounded text-xs text-white"
                      >
                        Copy
                      </button>
                      <pre className="whitespace-pre-wrap break-all">
                        {`gaiad keys add ${multisigName} \\
  --multisig=${signers.filter((s) => s.trim()).join(",")} \\
  --multisig-threshold=${threshold}`}
                      </pre>
                    </div>
                    <p className="text-white/60 text-xs mt-2">
                      💡 Replace 'gaiad' with your chain's CLI binary (e.g.,
                      osmosisd, junod)
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Step 2: Create Transaction */}
            {activeTab === "transaction" && (
              <div className="space-y-6">
                <div className="bg-blue-500/20 border border-blue-500/30 rounded-lg p-4">
                  <h3 className="text-blue-200 font-semibold mb-2">
                    📝 Step 2: Create Transaction
                  </h3>
                  <p className="text-blue-100 text-sm">
                    Create an unsigned transaction from your multisig wallet.
                  </p>
                </div>

                <div className="bg-white/10 rounded-xl p-6 border border-white/20">
                  <h2 className="text-xl font-bold text-white mb-4">
                    Transaction Details
                  </h2>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-white/90 mb-2">
                        Multisig Address (from)
                      </label>
                      <input
                        type="text"
                        value={txMultisigAddress}
                        onChange={(e) => setTxMultisigAddress(e.target.value)}
                        className="w-full px-4 py-2 rounded-lg bg-white/20 border border-white/30 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-purple-400 font-mono text-sm"
                        placeholder="cosmos1..."
                      />
                    </div>

                    <div>
                      <label className="block text-white/90 mb-2">
                        Recipient Address
                      </label>
                      <input
                        type="text"
                        value={recipient}
                        onChange={(e) => setRecipient(e.target.value)}
                        className="w-full px-4 py-2 rounded-lg bg-white/20 border border-white/30 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-purple-400 font-mono text-sm"
                        placeholder="cosmos1..."
                      />
                    </div>

                    <div>
                      <label className="block text-white/90 mb-2">
                        Amount (in uatom, 1 ATOM = 1,000,000 uatom)
                      </label>
                      <input
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        className="w-full px-4 py-2 rounded-lg bg-white/20 border border-white/30 text-white focus:outline-none focus:ring-2 focus:ring-purple-400"
                        placeholder="1000000"
                      />
                      {amount && (
                        <p className="text-white/60 text-sm mt-1">
                          ≈ {(amount / 1000000).toFixed(6)} ATOM
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-white/90 mb-2">
                        Memo (optional)
                      </label>
                      <input
                        type="text"
                        value={memo}
                        onChange={(e) => setMemo(e.target.value)}
                        className="w-full px-4 py-2 rounded-lg bg-white/20 border border-white/30 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-purple-400"
                        placeholder="Payment for..."
                      />
                    </div>

                    <button
                      onClick={createTransaction}
                      className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white py-3 rounded-lg font-semibold hover:from-blue-600 hover:to-cyan-600 transition-all flex items-center justify-center gap-2"
                    >
                      <Send className="w-5 h-5" />
                      Generate Transaction
                    </button>
                  </div>
                </div>

                {unsignedTx && (
                  <div className="bg-white/10 rounded-xl p-6 border border-white/20">
                    <h3 className="text-lg font-bold text-white mb-3">
                      CLI Command to Generate Unsigned TX
                    </h3>
                    <div className="bg-black/30 rounded-lg p-4 font-mono text-sm text-green-300 overflow-x-auto relative">
                      <button
                        onClick={() =>
                          copyToClipboard(
                            `gaiad tx bank send ${unsignedTx.multisigAddress} ${
                              unsignedTx.recipient
                            } ${unsignedTx.amount}${unsignedTx.denom} --from=${
                              unsignedTx.multisigAddress
                            } --generate-only --chain-id=${chainId}${
                              unsignedTx.memo
                                ? ` --memo="${unsignedTx.memo}"`
                                : ""
                            } > unsigned.json`
                          )
                        }
                        className="absolute top-2 right-2 bg-white/10 hover:bg-white/20 px-3 py-1 rounded text-xs text-white"
                      >
                        Copy
                      </button>
                      <pre className="whitespace-pre-wrap break-all">
                        {`gaiad tx bank send \\
  ${unsignedTx.multisigAddress} \\
  ${unsignedTx.recipient} \\
  ${unsignedTx.amount}${unsignedTx.denom} \\
  --from=${unsignedTx.multisigAddress} \\
  --generate-only \\
  --chain-id=${chainId}${
                          unsignedTx.memo
                            ? ` \\\n  --memo="${unsignedTx.memo}"`
                            : ""
                        } \\
  > unsigned.json`}
                      </pre>
                    </div>
                    <p className="text-white/60 text-xs mt-2">
                      💡 This creates an unsigned.json file that each signer
                      will sign
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Step 3: Sign Transaction */}
            {activeTab === "sign" && (
              <div className="space-y-6">
                <div className="bg-blue-500/20 border border-blue-500/30 rounded-lg p-4">
                  <h3 className="text-blue-200 font-semibold mb-2">
                    ✍️ Step 3: Sign Transaction
                  </h3>
                  <p className="text-blue-100 text-sm">
                    Each signer must sign the unsigned transaction. Collect all
                    signatures.
                  </p>
                </div>

                <div className="bg-white/10 rounded-xl p-6 border border-white/20">
                  <h3 className="text-lg font-bold text-white mb-3">
                    CLI Command for Each Signer
                  </h3>
                  <p className="text-white/70 text-sm mb-3">
                    Each signer runs this command with their key:
                  </p>
                  <div className="bg-black/30 rounded-lg p-4 font-mono text-sm text-green-300 overflow-x-auto relative">
                    <button
                      onClick={() =>
                        copyToClipboard(
                          `gaiad tx sign unsigned.json --from=<signer-key-name> --multisig=<multisig-address> --chain-id=${chainId} --output-document=signature-<signer-name>.json`
                        )
                      }
                      className="absolute top-2 right-2 bg-white/10 hover:bg-white/20 px-3 py-1 rounded text-xs text-white"
                    >
                      Copy
                    </button>
                    <pre className="whitespace-pre-wrap break-all">
                      {`gaiad tx sign unsigned.json \\
  --from=<signer-key-name> \\
  --multisig=<multisig-address> \\
  --chain-id=${chainId} \\
  --output-document=signature-<signer-name>.json`}
                    </pre>
                  </div>
                  <p className="text-white/60 text-xs mt-2">
                    💡 Each signer creates their own signature file
                  </p>
                </div>

                <div className="bg-white/10 rounded-xl p-6 border border-white/20">
                  <h3 className="text-lg font-bold text-white mb-3">
                    Collect Signatures
                  </h3>
                  <p className="text-white/70 text-sm mb-3">
                    Paste each signed transaction JSON:
                  </p>
                  <textarea
                    value={txToSign}
                    onChange={(e) => setTxToSign(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg bg-white/20 border border-white/30 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-purple-400 font-mono text-xs h-32"
                    placeholder="Paste signature JSON here..."
                  />
                  <button
                    onClick={addSignedTx}
                    className="w-full mt-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white py-2 rounded-lg font-semibold hover:from-green-600 hover:to-emerald-600 transition-all"
                  >
                    Add Signature ({signedTxs.length} collected)
                  </button>
                </div>

                {signedTxs.length > 0 && (
                  <div className="bg-white/10 rounded-xl p-6 border border-white/20">
                    <h3 className="text-lg font-bold text-white mb-3">
                      Signatures Collected: {signedTxs.length}
                    </h3>
                    <p className="text-white/70 text-sm mb-3">
                      Once you have enough signatures, combine them:
                    </p>
                    <div className="bg-black/30 rounded-lg p-4 font-mono text-sm text-green-300 overflow-x-auto relative">
                      <button
                        onClick={() =>
                          copyToClipboard(
                            `gaiad tx multisign unsigned.json <multisig-name> signature-1.json signature-2.json ... --chain-id=${chainId} > signed.json`
                          )
                        }
                        className="absolute top-2 right-2 bg-white/10 hover:bg-white/20 px-3 py-1 rounded text-xs text-white"
                      >
                        Copy
                      </button>
                      <pre className="whitespace-pre-wrap break-all">
                        {`gaiad tx multisign unsigned.json \\
  <multisig-name> \\
  signature-1.json \\
  signature-2.json \\
  ... \\
  --chain-id=${chainId} \\
  > signed.json`}
                      </pre>
                    </div>
                    <p className="text-white/60 text-xs mt-2">
                      💡 This combines all signatures into one signed
                      transaction
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Step 4: Broadcast */}
            {activeTab === "broadcast" && (
              <div className="space-y-6">
                <div className="bg-blue-500/20 border border-blue-500/30 rounded-lg p-4">
                  <h3 className="text-blue-200 font-semibold mb-2">
                    📡 Step 4: Broadcast Transaction
                  </h3>
                  <p className="text-blue-100 text-sm">
                    Broadcast the fully signed transaction to the network.
                  </p>
                </div>

                <div className="bg-white/10 rounded-xl p-6 border border-white/20">
                  <h3 className="text-lg font-bold text-white mb-3">
                    Broadcast Signed Transaction
                  </h3>
                  <p className="text-white/70 text-sm mb-3">
                    Use the CLI to broadcast:
                  </p>
                  <div className="bg-black/30 rounded-lg p-4 font-mono text-sm text-green-300 overflow-x-auto relative">
                    <button
                      onClick={() =>
                        copyToClipboard(
                          `gaiad tx broadcast signed.json --chain-id=${chainId}`
                        )
                      }
                      className="absolute top-2 right-2 bg-white/10 hover:bg-white/20 px-3 py-1 rounded text-xs text-white"
                    >
                      Copy
                    </button>
                    <pre className="whitespace-pre-wrap break-all">
                      {`gaiad tx broadcast signed.json \\
  --chain-id=${chainId}`}
                    </pre>
                  </div>
                  <p className="text-white/60 text-xs mt-2">
                    💡 This sends the transaction to the blockchain
                  </p>
                </div>

                <div className="bg-green-500/20 border border-green-500/30 rounded-lg p-4">
                  <h4 className="text-green-200 font-semibold mb-2">
                    ✅ Success!
                  </h4>
                  <p className="text-green-100 text-sm">
                    After broadcasting, you'll receive a transaction hash. You
                    can verify it on a block explorer.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Footer with Resources */}
          <div className="bg-white/5 border-t border-white/20 p-4">
            <div className="flex flex-wrap gap-4 justify-center text-sm">
              <a
                href="https://docs.cosmos.network/main/user/run-node/txs#signing-with-multiple-signers"
                target="_blank"
                rel="noopener noreferrer"
                className="text-purple-300 hover:text-purple-200 flex items-center gap-1"
              >
                <ExternalLink className="w-4 h-4" />
                Cosmos Docs
              </a>
              <a
                href="https://www.keplr.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-purple-300 hover:text-purple-200 flex items-center gap-1"
              >
                <ExternalLink className="w-4 h-4" />
                Keplr Wallet
              </a>
              <a
                href="https://github.com/cosmos/gaia"
                target="_blank"
                rel="noopener noreferrer"
                className="text-purple-300 hover:text-purple-200 flex items-center gap-1"
              >
                <ExternalLink className="w-4 h-4" />
                Gaia (Cosmos Hub)
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
