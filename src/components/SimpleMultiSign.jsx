import React, { useState } from "react";
import { AlertCircle, CheckCircle, Loader2 } from "lucide-react";

const SimpleMultiSign = () => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [multisigAddress, setMultisigAddress] = useState("");
  const [txHash, setTxHash] = useState("");
  const [error, setError] = useState("");
  const [logs, setLogs] = useState([]);

  // Static configuration
  const TESTNET_CHAIN_ID = "local-testnet";
  const TESTNET_RPC = "https://node.testnet.creatachain.com";
  const TESTNET_REST = "https://node.testnet.creatachain.com";

  // Single mnemonic with three accounts (deterministic wallet)
  const MNEMONIC =
    "must toilet green moral dilemma layer vacant home bomb ready leader say";

  const accounts = {
    account1: "creata1yr0mfycrgf7w569h3zlk43szf8304y6kl9vyhd",
    account2: "creata1gfxmdusg3pz2szggzjp0rr8g5e40vsw9ahz5zs",
    account3: "creata12eecqmz9dpuc5r2dmye5h88y66ag3ja5vdxffu",
  };

  // Three signers from same mnemonic but different derivation paths
  const signers = [
    {
      name: "Account 1",
      path: "m/44'/118'/0'/0/0",
      address: accounts.account1,
    },
    {
      name: "Account 2",
      path: "m/44'/118'/0'/0/1",
      address: accounts.account2,
    },
    {
      name: "Account 3",
      path: "m/44'/118'/0'/0/2",
      address: accounts.account3,
    },
  ];

  const addLog = (message) => {
    setLogs((prev) => [
      ...prev,
      `${new Date().toLocaleTimeString()}: ${message}`,
    ]);
  };

  const generateMultisigAddress = async () => {
    setLoading(true);
    setError("");
    addLog("Starting multisig address generation...");

    try {
      // Import required libraries
      const { pubkeyToAddress, encodeSecp256k1Pubkey } = await import(
        "@cosmjs/amino"
      );
      const { stringToPath, Slip10RawIndex } = await import("@cosmjs/crypto");
      const { Secp256k1HdWallet } = await import("@cosmjs/amino");

      addLog("Creating HD wallet from mnemonic...");

      // Collect public keys from all three accounts
      addLog("Collecting public keys from accounts...");
      const pubkeys = [];

      for (let i = 0; i < signers.length; i++) {
        // Create wallet with specific HD path
        const wallet = await Secp256k1HdWallet.fromMnemonic(MNEMONIC, {
          prefix: "creata",
          hdPaths: [stringToPath(signers[i].path)],
        });

        const [account] = await wallet.getAccounts();

        // Create amino-style pubkey
        const aminoPubkey = encodeSecp256k1Pubkey(account.pubkey);
        pubkeys.push(aminoPubkey);

        addLog(
          `✓ Collected pubkey from ${signers[i].name}: ${account.address}`
        );

        // Verify address matches
        if (account.address !== signers[i].address) {
          addLog(
            `⚠ Warning: Generated address doesn't match expected for ${signers[i].name}`
          );
        }
      }

      // Create multisig pubkey (2 of 3 threshold)
      addLog("Creating 2-of-3 multisig pubkey...");
      const multisigPubkey = {
        type: "tendermint/PubKeyMultisigThreshold",
        value: {
          threshold: "2",
          pubkeys: pubkeys,
        },
      };

      // Generate multisig address from pubkey
      const multisigAddr = pubkeyToAddress(multisigPubkey, "creata");

      setMultisigAddress(multisigAddr);
      addLog(`✓ Multisig address created: ${multisigAddr}`);
      addLog("✓ Step 1 complete! This is a real multisig address.");

      setStep(2);
    } catch (err) {
      setError(`Error generating multisig: ${err.message}`);
      addLog(`ERROR: ${err.message}`);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const createAndSignTransaction = async () => {
    setLoading(true);
    setError("");
    addLog("Creating transaction from multisig address...");

    try {
      const ioCreata = await import("io-creata-js");
      const { makeMultisignedTx } = await import("@cosmjs/stargate");
      const {
        encodeSecp256k1Pubkey,
        makeSignDoc,
        serializeSignDoc,
        Secp256k1HdWallet,
      } = await import("@cosmjs/amino");
      const { sha256, stringToPath } = await import("@cosmjs/crypto");
      const { toBase64 } = await import("@cosmjs/encoding");

      const creata = ioCreata.network(TESTNET_RPC, TESTNET_CHAIN_ID);

      // Get account info for the multisig address
      addLog("Fetching multisig account information...");
      let accountData;
      try {
        accountData = await creata.getAccounts(multisigAddress);
      } catch (err) {
        addLog("⚠ Multisig account not initialized on chain, using defaults");
        accountData = {
          result: {
            value: {
              account_number: "0",
              sequence: "0",
            },
          },
        };
      }

      // Create the transaction message to send to Account 3
      addLog(
        `Creating send transaction to ${signers[2].name} (${accounts.account3})...`
      );
      const amount = "100"; // 100 ucta

      const msg = {
        type: "creata-sdk/MsgSend",
        value: {
          from_address: multisigAddress,
          to_address: accounts.account3,
          amount: [
            {
              amount: amount,
              denom: "ucta",
            },
          ],
        },
      };

      const fee = {
        amount: [{ amount: "20000", denom: "ucta" }],
        gas: "200000",
      };

      const signDoc = makeSignDoc(
        [msg],
        fee,
        TESTNET_CHAIN_ID,
        "Multisig 2-of-3 transaction",
        accountData.result.value.account_number,
        accountData.result.value.sequence || 0
      );

      addLog("Transaction created, collecting signatures...");

      // Collect signatures from first two accounts
      const signatures = [];
      const signerPubkeys = [];

      for (let i = 0; i < 2; i++) {
        // Only sign with first 2 accounts (2-of-3)
        addLog(`Signing with ${signers[i].name}...`);

        // Create wallet with specific HD path
        const wallet = await Secp256k1HdWallet.fromMnemonic(MNEMONIC, {
          prefix: "creata",
          hdPaths: [stringToPath(signers[i].path)],
        });

        const [account] = await wallet.getAccounts();

        // Get pubkey
        const aminoPubkey = encodeSecp256k1Pubkey(account.pubkey);
        signerPubkeys.push(aminoPubkey);

        // Use wallet's signAmino method to sign the transaction
        const signedTx = await wallet.signAmino(account.address, signDoc);

        signatures.push({
          signature: signedTx.signature.signature,
          pub_key: aminoPubkey,
        });

        addLog(`✓ Signature collected from ${signers[i].name}`);
      }

      addLog("✓ Collected 2 signatures (2-of-3 threshold met)");

      // Build the signed transaction
      addLog("Building multisig transaction...");
      const signedTx = {
        msg: [msg],
        fee: fee,
        signatures: signatures,
        memo: "Multisig 2-of-3 transaction",
        account_number:String(accountData.result.value.account_number),
        sequence: String(accountData.result.value.sequence || 0)
      };

      console.log(accountData.result.value.account_number)

      // Broadcast transaction
      addLog("Broadcasting transaction to Creatachain...");
      console.log("signedTx", signedTx);

      const response = await creata.broadcast(signedTx);

      if (response.txhash) {
        setTxHash(response.txhash);
        addLog(`✓ Transaction broadcast successful!`);
        addLog(`TX Hash: ${response.txhash}`);
        addLog(`✓ Sent ${amount} ucta to ${signers[2].name}`);
        setStep(3);
      } else if (response.code) {
        throw new Error(
          `Transaction failed: ${response.raw_log || response.code}`
        );
      } else {
        throw new Error("No transaction hash received");
      }
    } catch (err) {
      setError(`Error creating/signing transaction: ${err.message}`);
      addLog(`ERROR: ${err.message}`);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setStep(1);
    setMultisigAddress("");
    setTxHash("");
    setError("");
    setLogs([]);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-xl p-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            Creatachain Multisig (2-of-3)
          </h1>
          <p className="text-gray-600 mb-6">
            Real multisig address generation and transaction broadcasting
          </p>

          {/* Progress Steps */}
          <div className="flex items-center justify-between mb-8">
            <div
              className={`flex items-center ${
                step >= 1 ? "text-indigo-600" : "text-gray-400"
              }`}
            >
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                  step >= 1 ? "bg-indigo-600 text-white" : "bg-gray-300"
                }`}
              >
                1
              </div>
              <span className="ml-2 font-medium">Generate Multisig</span>
            </div>

            <div className="flex-1 h-1 mx-4 bg-gray-300">
              <div
                className={`h-full ${
                  step >= 2 ? "bg-indigo-600" : "bg-gray-300"
                } transition-all`}
              />
            </div>

            <div
              className={`flex items-center ${
                step >= 2 ? "text-indigo-600" : "text-gray-400"
              }`}
            >
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                  step >= 2 ? "bg-indigo-600 text-white" : "bg-gray-300"
                }`}
              >
                2
              </div>
              <span className="ml-2 font-medium">Sign & Broadcast</span>
            </div>

            <div className="flex-1 h-1 mx-4 bg-gray-300">
              <div
                className={`h-full ${
                  step >= 3 ? "bg-indigo-600" : "bg-gray-300"
                } transition-all`}
              />
            </div>

            <div
              className={`flex items-center ${
                step >= 3 ? "text-indigo-600" : "text-gray-400"
              }`}
            >
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                  step >= 3 ? "bg-indigo-600 text-white" : "bg-gray-300"
                }`}
              >
                3
              </div>
              <span className="ml-2 font-medium">Complete</span>
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start">
              <AlertCircle
                className="text-red-500 mr-3 flex-shrink-0 mt-0.5"
                size={20}
              />
              <div className="text-red-700 text-sm">{error}</div>
            </div>
          )}

          {/* Step 1: Generate Multisig */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-semibold text-blue-900 mb-2">
                  Step 1: Generate Real Multisig Address
                </h3>
                <p className="text-blue-700 text-sm mb-4">
                  This will create a real 2-of-3 multisig address from your
                  three accounts using CosmJS.
                </p>
                <div className="bg-white p-3 rounded border border-blue-200 mb-4">
                  <p className="text-xs font-semibold text-gray-600 mb-2">
                    Participating Accounts:
                  </p>
                  {signers.map((signer, idx) => (
                    <p
                      key={idx}
                      className="text-xs text-gray-700 font-mono mb-1"
                    >
                      {signer.name}: {signer.address}
                    </p>
                  ))}
                </div>
                <button
                  onClick={generateMultisigAddress}
                  disabled={loading}
                  className="w-full bg-indigo-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
                >
                  {loading ? (
                    <>
                      <Loader2 className="animate-spin mr-2" size={20} />
                      Generating...
                    </>
                  ) : (
                    "Generate Multisig Address"
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Sign and Broadcast */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
                <CheckCircle className="text-green-600 inline mr-2" size={20} />
                <span className="text-green-800 font-medium">
                  Multisig address created successfully!
                </span>
                <div className="mt-2 text-sm text-green-700 font-mono break-all bg-white p-2 rounded border border-green-300">
                  {multisigAddress}
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-semibold text-blue-900 mb-2">
                  Step 2: Create and Sign Transaction
                </h3>
                <p className="text-blue-700 text-sm mb-4">
                  This will create a transaction sending 100 ucta from the
                  multisig to Account 3, sign it with Account 1 & 2, and
                  broadcast it.
                </p>
                <div className="bg-white p-3 rounded border border-blue-200 mb-4">
                  <p className="text-xs text-gray-600 mb-2">
                    <span className="font-semibold">From:</span> Multisig
                    Address
                  </p>
                  <p className="text-xs text-gray-600 mb-2">
                    <span className="font-semibold">To:</span> {signers[2].name}{" "}
                    ({accounts.account3})
                  </p>
                  <p className="text-xs text-gray-600 mb-2">
                    <span className="font-semibold">Amount:</span> 100 ucta
                  </p>
                  <p className="text-xs text-gray-600">
                    <span className="font-semibold">Signers:</span> Account 1 +
                    Account 2 (2-of-3)
                  </p>
                </div>
                <button
                  onClick={createAndSignTransaction}
                  disabled={loading}
                  className="w-full bg-indigo-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
                >
                  {loading ? (
                    <>
                      <Loader2 className="animate-spin mr-2" size={20} />
                      Processing...
                    </>
                  ) : (
                    "Sign & Broadcast Transaction"
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Complete */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
                <CheckCircle
                  className="text-green-600 mx-auto mb-4"
                  size={48}
                />
                <h3 className="font-bold text-green-900 text-xl mb-2">
                  Transaction Successful!
                </h3>
                <p className="text-green-700 mb-4">
                  Your multisig transaction has been broadcast to Creatachain
                  testnet.
                </p>
                <div className="bg-white p-4 rounded border border-green-300 mb-4">
                  <p className="text-sm text-gray-600 mb-1">
                    Transaction Hash:
                  </p>
                  <p className="text-sm font-mono break-all text-gray-800">
                    {txHash}
                  </p>
                </div>
                <div className="bg-white p-4 rounded border border-green-300">
                  <p className="text-sm text-gray-600 mb-1">
                    Multisig Address:
                  </p>
                  <p className="text-sm font-mono break-all text-gray-800">
                    {multisigAddress}
                  </p>
                </div>
                <button
                  onClick={reset}
                  className="mt-6 bg-indigo-600 text-white py-2 px-6 rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
                >
                  Start New Transaction
                </button>
              </div>
            </div>
          )}

          {/* Logs */}
          {logs.length > 0 && (
            <div className="mt-8 bg-gray-900 rounded-lg p-4 max-h-64 overflow-y-auto">
              <h4 className="text-white font-semibold mb-2 flex items-center">
                Transaction Logs
              </h4>
              <div className="space-y-1">
                {logs.map((log, idx) => (
                  <div key={idx} className="text-green-400 text-xs font-mono">
                    {log}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Configuration Info */}
          <div className="mt-8 p-4 bg-gray-50 rounded-lg border border-gray-200">
            <h4 className="font-semibold text-gray-700 mb-2">Configuration</h4>
            <div className="text-sm text-gray-600 space-y-1">
              <p>
                <span className="font-medium">Chain ID:</span>{" "}
                {TESTNET_CHAIN_ID}
              </p>
              <p>
                <span className="font-medium">RPC:</span> {TESTNET_RPC}
              </p>
              <p>
                <span className="font-medium">Multisig Type:</span> 2-of-3
                threshold
              </p>
              <p>
                <span className="font-medium">Transaction:</span> Account 1 + 2
                sign → send to Account 3
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SimpleMultiSign;
