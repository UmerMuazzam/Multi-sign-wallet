import { useState, useEffect } from "react";
import {
  AlertCircle,
  Wallet,
  Send,
  CheckCircle,
  Users,
  Copy,
  Key,
} from "lucide-react"; 
import { Secp256k1HdWallet } from "@creatajs/amino";
import { SigningCreataClient } from "@creatajs/stargate";
import { fromBase64, toBase64 } from "@creatajs/encoding";
import { encodePubkey } from "@creatajs/proto-signing";
import { SignMode } from "creatajs-types/creata/tx/signing/v1beta1/signing";
import { MultiSignature } from "creatajs-types/creata/crypto/multisig/v1beta1/multisig";
import { AuthInfo, TxBody, TxRaw } from "creatajs-types/creata/tx/v1beta1/tx";
import { MsgSend } from "creatajs-types/creata/bank/v1beta1/tx";
import { generateMultisigAddress } from "../utils/generateMultisigAddress";
import { Any } from "creatajs-types/google/protobuf/any";


const TESTNET_CHAIN_ID = "local-testnet";
const TESTNET_REST = "/rest";
const DEFAULT_RECIPIENT = "creata12eecqmz9dpuc5r2dmye5h88y66ag3ja5vdxffu";

const MNEMONICS = {
  alice:
    "captain tenant lottery olive limb boil neck dignity marine weekend tongue message invite bless loan story movie spoon panel receive purpose toilet twelve depart",
  bravo:
    "axis slam drill error museum uncover hazard alley dream mansion ranch trophy give robust saddle describe quiz insect pool ball zebra success general artwork",
  charlie:
    "piano lumber net divorce catch number share exist view load flip edit derive valley this icon tail hover donkey shy avoid shrug find quantum",
};

const THRESHOLD = 2;

function App() {
  const [wallets, setWallets] = useState({});
  const [balances, setBalances] = useState({});
  const [status, setStatus] = useState("Ready to initialize wallets");
  const [loading, setLoading] = useState(false);

  const [pubKeys, setPubKeys] = useState({ acc1: "", acc2: "", acc3: "" });
  const [multisigAddr, setMultisigAddr] = useState("");
  const [unsignedTxData, setUnsignedTxData] = useState(null);
  const [signedTxs, setSignedTxs] = useState([]);
  const [recipient, setRecipient] = useState(DEFAULT_RECIPIENT);
  const [amount, setAmount] = useState("1000");

  useEffect(() => {
    initializeWallets();
  }, []);

  const initializeWallets = async () => {
    try {
      setLoading(true);
      setStatus("Initializing wallets from mnemonics...");

      const walletInstances = {};

      for (const [name, mnemonic] of Object.entries(MNEMONICS)) {
        const wallet = await Secp256k1HdWallet.fromMnemonic(mnemonic, {
          prefix: "creata",
        });

        const [account] = await wallet.getAccounts();

        walletInstances[name] = {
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
        } wallets initialized! Select 3 for multisig.`
      );
    } catch (error) {
      setStatus(`❌ Error initializing wallets: ${error.message}`);
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchBalance = async (address) => {
    try {
      const response = await fetch(
        `${TESTNET_REST}/creata/bank/v1beta1/balances/${address}`
      );
      if (!response.ok) {
        setBalances((prev) => ({ ...prev, [address]: [] }));
        return;
      }
      const data = await response.json();
      setBalances((prev) => ({ ...prev, [address]: data.balances || [] }));
    } catch (error) {
      console.error("Balance fetch error:", error);
      setBalances((prev) => ({ ...prev, [address]: [] }));
    }
  };

  const selectWalletForAccount = (accountNum, walletName) => {
    const wallet = wallets[walletName];
    if (!wallet) return;

    const keyName = `acc${accountNum}`;

    if (pubKeys[keyName] === wallet.pubKey) {
      setStatus(`⚠️ Account ${accountNum} already has this key`);
      return;
    }

    // Check if this wallet is already selected for another account
    const alreadySelected = [1, 2, 3].some((num) => {
      const otherKey = `acc${num}`;
      return num !== accountNum && pubKeys[`${otherKey}_wallet`] === walletName;
    });

    if (alreadySelected) {
      setStatus(`⚠️ ${walletName} is already selected for another account`);
      return;
    }

    setPubKeys((prev) => ({
      ...prev,
      [keyName]: wallet.pubKey,
      [`${keyName}_address`]: wallet.address,
      [`${keyName}_wallet`]: walletName,
    }));

    setStatus(
      `✓ "${walletName}" selected for Account ${accountNum}\nAddress: ${wallet.address}`
    );
  };

  const createMultisig = async () => {
    try {
      setLoading(true);
      setStatus("Creating multisig account...");

      if (!pubKeys.acc1 || !pubKeys.acc2 || !pubKeys.acc3) {
        setStatus("❌ Please select wallets for all 3 accounts first");
        return;
      }

      if (
        pubKeys.acc1 === pubKeys.acc2 ||
        pubKeys.acc1 === pubKeys.acc3 ||
        pubKeys.acc2 === pubKeys.acc3
      ) {
        setStatus(
          "❌ Error: Duplicate keys detected. Please select different wallets."
        );
        return;
      }

      const pubkey1 = {
        type: "augusteum/PubKeySecp256k1",
        value: pubKeys.acc1,
      };
      const pubkey2 = {
        type: "augusteum/PubKeySecp256k1",
        value: pubKeys.acc2,
      };
      const pubkey3 = {
        type: "augusteum/PubKeySecp256k1",
        value: pubKeys.acc3,
      };

      const multisigPubkey = {
        type: "augusteum/PubKeyMultisigThreshold",
        value: {
          threshold: THRESHOLD,
          pubkeys: [pubkey1, pubkey2, pubkey3],
        },
      };

      const address = await generateMultisigAddress(
        [pubKeys.acc1, pubKeys.acc2, pubKeys.acc3],
        THRESHOLD,
        "creata"
      );

      console.log("address", address);
      console.log("multisigPubkey", multisigPubkey);

      setPubKeys((prev) => ({
        ...prev,
        multisigPubkey,
        pubkey1,
        pubkey2,
        pubkey3,
      }));
      setMultisigAddr(address);
      setStatus(`✓ Multisig created: ${address}`);

      setTimeout(() => fetchBalance(address), 1000);
    } catch (error) {
      setStatus(`❌ Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const generateTx = async () => {
    try {
      setLoading(true);
      setStatus("Generating unsigned transaction...");

      if (!multisigAddr) {
        setStatus("❌ Create multisig account first");
        return;
      }

      const response = await fetch(
        `${TESTNET_REST}/auth/accounts/${multisigAddr}`
      );
      const data = await response.json();

      const result = data.result || data.account || {};
      const value = result.value || result.base_account || result || {};

      const accountNumber =
        value.account_number || value.base_account?.account_number || "N/A";

      const sequence = value.sequence || value.base_account?.sequence || "0";

      if (!data.height) {
        setStatus("❌ Multisig account not found. Send tokens to it first!");
        return;
      }

      const signDoc = {
        chain_id: TESTNET_CHAIN_ID,
        account_number: String(accountNumber),
        sequence: String(sequence),
        fee: {
          amount: [{ denom: "ucta", amount: "5000" }],
          gas: "200000",
        },
        msgs: [
          {
            type: "creata-sdk/MsgSend",
            value: {
              from_address: multisigAddr,
              to_address: recipient,
              amount: [{ denom: "ucta", amount: amount }],
            },
          },
        ],
        memo: "Multisig transaction",
      };

      setUnsignedTxData(signDoc);
      setStatus("✓ Transaction generated! Now sign with all 3 accounts.");
    } catch (error) {
      setStatus(`❌ Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const signTx = async (accountNum) => {
    try {
      setLoading(true);
      setStatus(`Signing with Account ${accountNum}...`);

      if (!unsignedTxData) {
        setStatus("❌ Generate transaction first");
        return;
      }

      const keyName = `acc${accountNum}`;
      const walletName = pubKeys[`${keyName}_wallet`];
      const walletInfo = wallets[walletName];

      if (!walletInfo) {
        setStatus(`❌ Wallet not found for Account ${accountNum}`);
        return;
      }

      if (signedTxs.find((s) => s.signer === walletInfo.address)) {
        setStatus(`⚠️ Account ${accountNum} already signed!`);
        return;
      }

      const { signature, signed } = await walletInfo.wallet.signAmino(
        walletInfo.address,
        unsignedTxData
      );

      const signatureData = {
        signer: walletInfo.address,
        pubKey: walletInfo.pubKey,
        signature: signature.signature,
        signedDoc: signed,
      };

      const newSigs = [...signedTxs, signatureData];
      setSignedTxs(newSigs);
      setStatus(`✓ Signed by ${walletName} (${newSigs.length}/3)`);
    } catch (error) {
      setStatus(`❌ Error: ${error.message}`);
      console.error("Sign error:", error);
    } finally {
      setLoading(false);
    }
  };

  const broadcastTx = async () => {
    console.log("wallets", wallets);
    console.log("pubKeys", pubKeys);
    console.log("signedTxs", signedTxs);

    try {
      setLoading(true);
      setStatus("Broadcasting transaction...");

      if (signedTxs.length < 3) throw new Error("Need 3 signatures");

      const client = await SigningCreataClient.connect(
        "https://testnet.zen.ry.srv.creatachain.com"
      );

      const response = await fetch(
        `${TESTNET_REST}/auth/accounts/${multisigAddr}`
      );
      const data = await response.json();

      const result = data.result || data.account || {};
      const value = result.value || result.base_account || result || {};

      const sequence = Number(
        value.sequence || value.base_account?.sequence || "0"
      );

      if (!data.height) throw new Error("Multisig account not found on chain");

      const firstDoc = signedTxs[0].signedDoc;

      const msgSendEncoded = MsgSend.encode({
        fromAddress: multisigAddr,
        toAddress: recipient,
        amount: [{ denom: "ucta", amount: amount }],
      }).finish();

      const txBody = TxBody.fromPartial({
        messages: [
          { typeUrl: "/creata.bank.v1beta1.MsgSend", value: msgSendEncoded },
        ],
        memo: firstDoc.memo || "",
      });

      const txBodyBytes = TxBody.encode(txBody).finish();

      // Fix: Properly encode the multisig pubkey
      const encodedPubkey = encodePubkey(pubKeys.multisigPubkey);
      const multisigPubkey = Any.fromPartial({
        typeUrl: encodedPubkey.type,
        value: encodedPubkey.value,
      });


      // Update bit array for 3 signatures (3 bits set)
      const bitArray = new Uint8Array(1);
      bitArray[0] = 0b11100000; // 3 bits set for 3 signatures

      const authInfo = AuthInfo.fromPartial({
        signerInfos: [
          {
            publicKey: multisigPubkey,
            modeInfo: {
              multi: {
                bitarray: { extraBitsStored: 3, elems: bitArray },
                modeInfos: [
                  { single: { mode: SignMode.SIGN_MODE_LEGACY_AMINO_JSON } },
                  { single: { mode: SignMode.SIGN_MODE_LEGACY_AMINO_JSON } },
                  { single: { mode: SignMode.SIGN_MODE_LEGACY_AMINO_JSON } },
                ],
              },
            },
            sequence: sequence,
          },
        ],
        fee: {
          amount: firstDoc.fee.amount.map((coin) => ({
            denom: coin.denom,
            amount: String(coin.amount),
          })),
          gasLimit: firstDoc.fee.gas,
        },
      });

      const authInfoBytes = AuthInfo.encode(authInfo).finish();

      const multisigPubkeys = pubKeys.multisigPubkey.value.pubkeys;

      const orderedSignatures = multisigPubkeys.map((pubkeyInMultisig, i) => {
        const matchingSig = signedTxs.find(
          (s) => s.pubKey === pubkeyInMultisig.value
        );
        console.log("matchingSig", matchingSig);
        if (!matchingSig)
          throw new Error(`Missing signature for pubkey at index ${i}`);
        return fromBase64(matchingSig.signature);
      });

      const multiSignature = MultiSignature.fromPartial({
        signatures: orderedSignatures,
      });
      const multisigSignatureBytes =
        MultiSignature.encode(multiSignature).finish();

      const txRaw = TxRaw.fromPartial({
        bodyBytes: txBodyBytes,
        authInfoBytes: authInfoBytes,
        signatures: [multisigSignatureBytes],
      });

      const txBytes = TxRaw.encode(txRaw).finish();

      let txResult = await client.broadcastTx(txBytes);

      if (txResult.code === 0) {
        setStatus({
          success: true,
          txHash: txResult.transactionHash,
          height: txResult.height,
        });
        setSignedTxs([]);
        setUnsignedTxData(null);
        setTimeout(() => {
          fetchBalance(multisigAddr);
          fetchBalance(recipient);
        }, 3000);
      } else {
        throw new Error(`Transaction failed: ${txResult.rawLog}`);
      }
    } catch (error) {
      console.error("Broadcast error:", error);
      setStatus(`❌ Broadcast error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  const formatBalance = (balance) => {
    if (!balance || balance.length === 0) return null;
    return (parseInt(balance[0]?.amount || 0) / 1000000).toFixed(6);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 p-4 sm:p-8">
      <div className="max-w-5xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-6">
            <Users className="w-8 h-8 text-purple-600" />
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
              Creata Multisig (3-of-3) - Local Signing With Multi Mnemonics
            </h1>
          </div>

          {status.txHash ? (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                <div className="text-sm text-green-800">
                  <p className="font-semibold">✅ Transaction successful!</p>
                  <p className="mt-1">
                    TxHash:{" "}
                    <a
                      href={`https://explorer.polypore.xyz/provider/tx/${status.txHash}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 underline break-all"
                    >
                      {status.txHash}
                    </a>
                  </p>
                  <p>Height: {status.height}</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-blue-800 whitespace-pre-wrap break-words">
                  {status}
                </p>
              </div>
            </div>
          )}

          {Object.keys(wallets).length === 0 ? (
            <div className="text-center py-8">
              <Wallet className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">Initializing wallets...</p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
                  <Key className="w-5 h-5" />
                  Available Wallets
                </h3>
                <div className="space-y-2">
                  {Object.entries(wallets).map(([name, info]) => (
                    <div key={name} className="bg-white p-3 rounded border">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-semibold text-gray-800 capitalize">
                          {name}
                        </span>
                        <button
                          onClick={() => copyToClipboard(info.address)}
                          className="p-1 hover:bg-gray-100 rounded"
                        >
                          <Copy className="w-4 h-4 text-gray-600" />
                        </button>
                      </div>
                      <p className="text-xs font-mono text-gray-600 break-all">
                        {info.address}
                      </p>
                      {balances[info.address] &&
                      formatBalance(balances[info.address]) ? (
                        <p className="text-sm text-green-600 mt-1">
                          Balance: {formatBalance(balances[info.address])} CTA
                        </p>
                      ) : (
                        <p className="text-sm text-orange-600 mt-1">
                          No balance - get tokens from faucet
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-2 border-purple-200 rounded-lg p-4">
                <h3 className="font-semibold text-gray-800 mb-3">
                  Step 1: Select Wallets for Multisig (All 3 Required)
                </h3>
                <div className="space-y-4">
                  {[1, 2, 3].map((num) => (
                    <div key={num} className="bg-gray-50 p-3 rounded">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Account {num}
                      </label>
                      <div className="flex gap-2">
                        {Object.keys(wallets).map((name) => (
                          <button
                            key={name}
                            onClick={() => selectWalletForAccount(num, name)}
                            disabled={pubKeys[`acc${num}_wallet`] === name}
                            className={`px-4 py-2 rounded-lg transition-colors capitalize ${
                              pubKeys[`acc${num}_wallet`] === name
                                ? "bg-purple-600 text-white"
                                : "bg-white border border-purple-300 text-purple-700 hover:bg-purple-50"
                            } disabled:opacity-50`}
                          >
                            {name}
                          </button>
                        ))}
                      </div>
                      {pubKeys[`acc${num}`] && (
                        <div className="mt-2 text-xs bg-green-50 p-2 rounded">
                          <p className="text-green-700 break-all">
                            <strong>Selected:</strong>{" "}
                            {pubKeys[`acc${num}_wallet`]} (
                            {pubKeys[`acc${num}_address`]})
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-2 border-blue-200 rounded-lg p-4">
                <h3 className="font-semibold text-gray-800 mb-3">
                  Step 2: Create Multisig Account
                </h3>
                <button
                  onClick={createMultisig}
                  disabled={
                    loading ||
                    !pubKeys.acc1 ||
                    !pubKeys.acc2 ||
                    !pubKeys.acc3 ||
                    multisigAddr
                  }
                  className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
                >
                  {multisigAddr
                    ? "✓ Multisig Created"
                    : "Create Multisig (3-of-3)"}
                </button>
                {multisigAddr && (
                  <div className="mt-3 p-3 bg-green-50 rounded">
                    <p className="text-sm font-medium text-green-800 mb-2">
                      Multisig Address:
                    </p>
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-mono text-green-700 break-all flex-1">
                        {multisigAddr}
                      </p>
                      <button
                        onClick={() => copyToClipboard(multisigAddr)}
                        className="p-2 hover:bg-green-100 rounded"
                      >
                        <Copy className="w-4 h-4 text-green-700" />
                      </button>
                    </div>
                    {balances[multisigAddr] &&
                    formatBalance(balances[multisigAddr]) ? (
                      <p className="text-sm text-green-700 mt-2">
                        Balance: {formatBalance(balances[multisigAddr])} CTA
                      </p>
                    ) : (
                      <p className="text-sm text-orange-600 mt-2">
                        ⚠️ Send tokens to multisig from faucet!
                      </p>
                    )}
                  </div>
                )}
              </div>

              {multisigAddr && (
                <div className="border-2 border-indigo-200 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-800 mb-3">
                    Step 3: Generate Transaction
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Recipient
                      </label>
                      <input
                        type="text"
                        value={recipient}
                        onChange={(e) => setRecipient(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs font-mono focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Amount (ucta)
                      </label>
                      <input
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      />
                    </div>
                    <button
                      onClick={generateTx}
                      disabled={loading || unsignedTxData}
                      className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                    >
                      {unsignedTxData
                        ? "✓ Transaction Generated"
                        : "Generate Transaction"}
                    </button>
                  </div>
                </div>
              )}

              {unsignedTxData && (
                <div className="border-2 border-orange-200 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-800 mb-3">
                    Step 4: Sign Transaction (All 3 Signatures Required)
                  </h3>
                  <div className="space-y-2">
                    {[1, 2, 3].map((num) => (
                      <button
                        key={num}
                        onClick={() => signTx(num)}
                        disabled={
                          loading ||
                          signedTxs.some(
                            (s) =>
                              s.signer ===
                              wallets[pubKeys[`acc${num}_wallet`]]?.address
                          )
                        }
                        className="w-full bg-orange-600 text-white py-2 rounded-lg hover:bg-orange-700 disabled:opacity-50 transition-colors"
                      >
                        {signedTxs.some(
                          (s) =>
                            s.signer ===
                            wallets[pubKeys[`acc${num}_wallet`]]?.address
                        )
                          ? `✓ Account ${num} Signed`
                          : `Sign with Account ${num} (${
                              pubKeys[`acc${num}_wallet`]
                            })`}
                      </button>
                    ))}
                  </div>
                  {signedTxs.length > 0 && (
                    <div className="mt-3 space-y-2">
                      <p className="text-sm font-medium">
                        Signatures: {signedTxs.length}/3
                      </p>
                      {signedTxs.map((sig, i) => (
                        <div
                          key={i}
                          className="flex items-center gap-2 text-xs text-green-700"
                        >
                          <CheckCircle className="w-4 h-4" />
                          <span className="break-all">{sig.signer}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {signedTxs.length >= 3 && (
                <div className="border-2 border-green-200 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-800 mb-3">
                    Step 5: Broadcast Transaction
                  </h3>
                  <button
                    onClick={broadcastTx}
                    disabled={loading}
                    className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 flex items-center justify-center gap-2 transition-colors"
                  >
                    <Send className="w-5 h-5" />
                    {loading ? "Broadcasting..." : "Broadcast Transaction"}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
