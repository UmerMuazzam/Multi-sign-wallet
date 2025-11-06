const creata = ioCreata.network(
                activeNetwork?.rpc_url,
                activeNetwork?.chain_id
            );
            creata.setPath(m/44'/118'/${activeIndex}'/0/0);

            // Retrieve wallet details
            const voterAddress = creata.getAddress(mnemonic);
            const privateKey = creata.getECPairPriv(mnemonic);
            const accountDetails = await creata.getAccounts(voterAddress);

            // Construct transaction body
            const transactionBody = {
                msgs: [
                    {
                        type: "creata-sdk/MsgVote",
                        value: {
                            proposal_id: data.proposal_id,
                            voter: voterAddress,
                            option: Number(data.option),
                        },
                    },
                ],
                chain_id: activeNetwork?.chain_id,
                fee: {
                    amount: [{ amount: "0", denom: "ucta" }],
                    gas: "200000",
                },
                memo: data.memo  "",
                account_number: String(accountDetails?.result?.value?.account_number  "0"),
                sequence: String(accountDetails?.result?.value?.sequence || "0"),
            };

            // Prepare and sign transaction
            const stdSignMsg = {
                json: transactionBody,
                bytes: convertStringToBytes(JSON.stringify(sortObject(transactionBody))),
            };

            const signedTransaction = await creata.sign(stdSignMsg, privateKey);
            const broadcastResponse = await creata.broadcast(signedTransaction);











            [
    {
        "signer": "cosmos153u93q2wazpc8ph44n0mn0r2csqszqzsrvhnm2",
        "pubKey": "Ahzhuk3IROpaQ3f75zlfogZtS007Z45ihKkDigIdAUON",
        "signature": "9iPXsl/ZGMKGOfpVnl+xMPEPy9nZYiK+6hcx7TUZZ+wFwOQYGmkobl5Xmkd/PNl9TVZjUNv5+NcQFVscxFH33A==",
        "signedDoc": {
            "account_number": "30751",
            "chain_id": "provider",
            "fee": {
                "gas": "200000",
                "amount": [
                    {
                        "amount": "1200",
                        "denom": "uatom"
                    }
                ]
            },
            "memo": "Multisig transaction",
            "msgs": [
                {
                    "type": "creata-sdk/MsgSend",
                    "value": {
                        "amount": [
                            {
                                "amount": "1000",
                                "denom": "uatom"
                            }
                        ],
                        "from_address": "cosmos1g28udfv9fusyu8s97apqaundrdc63y6ct9hmdq",
                        "to_address": "cosmos1a8c2kvkstp748xfa28h2mz2shkc9z75yalc02k"
                    }
                }
            ],
            "sequence": "19"
        }
    },
    {
        "signer": "cosmos170exjq76z8htqpq7xkfza25q64ynwcptnwxr8h",
        "pubKey": "A/v5nbFz/bFfP9O1UTGTl3TQ7+eeFBVUcoYXfFjM9muq",
        "signature": "v5YZ6O+Jp+3IO3m6RzXz6mE5yecXsFRDApIeCrFKvFxXJAXd5+tKJpzBigzQP0m8RZ51gxUsGD/+kX0wkvu8yA==",
        "signedDoc": {
            "account_number": "30751",
            "chain_id": "provider",
            "fee": {
                "gas": "200000",
                "amount": [
                    {
                        "amount": "1200",
                        "denom": "uatom"
                    }
                ]
            },
            "memo": "Multisig transaction",
            "msgs": [
                {
                    "type": "creata-sdk/MsgSend",
                    "value": {
                        "amount": [
                            {
                                "amount": "1000",
                                "denom": "uatom"
                            }
                        ],
                        "from_address": "cosmos1g28udfv9fusyu8s97apqaundrdc63y6ct9hmdq",
                        "to_address": "cosmos1a8c2kvkstp748xfa28h2mz2shkc9z75yalc02k"
                    }
                }
            ],
            "sequence": "19"
        }
    }
]














































import { useState, useEffect } from "react";
import { Wallet, Users } from "lucide-react";

import {
  SigningStargateClient,
  coins,
  makeMultisignedTx,
  makeMultisignedTxBytes,
} from "@cosmjs/stargate";
import { DirectSecp256k1HdWallet } from "@cosmjs/proto-signing";
import { encodeSecp256k1Pubkey, pubkeyToAddress } from "@cosmjs/amino";
import { fromBase64, toBase64 } from "@cosmjs/encoding";

const ioCreata = require("io-creata-js");
import * as secp256k1 from "secp256k1";
import { stringToPath } from "@cosmjs/crypto";

const TESTNET_CHAIN_ID = "local-testnet";
const TESTNET_RPC = "https://node.testnet.creatachain.com";
const TESTNET_REST = "https://node.testnet.creatachain.com";
const mnemonic =
  "must toilet green moral dilemma layer vacant home bomb ready leader say";

const creata = ioCreata.network(TESTNET_RPC, TESTNET_CHAIN_ID);
creata.setPath("m/44'/118'/0'/0/0");

function App() {
  const [keplrConnected, setKeplrConnected] = useState(false);
  const [balances, setBalances] = useState({});
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  const accounts = {
    account1: "creata1yr0mfycrgf7w569h3zlk43szf8304y6kl9vyhd",
    account2: "creata1gfxmdusg3pz2szggzjp0rr8g5e40vsw9ahz5zs",
    account3: "creata12eecqmz9dpuc5r2dmye5h88y66ag3ja5vdxffu",
  };

  const [pubKeys, setPubKeys] = useState({ acc1: "", acc2: "" });
  const [multisigAddr, setMultisigAddr] = useState("");
  const [unsignedTxData, setUnsignedTxData] = useState(null);
  const [signedTxs, setSignedTxs] = useState([]);
  const [recipient, setRecipient] = useState(accounts.account3);
  const [amount, setAmount] = useState("1000");
  const [txHash, setTxHash] = useState("");

  useEffect(() => {
    checkKeplr();
  }, []);

  const checkKeplr = async () => {
    if (!window.creatachain) {
      setStatus("⚠️ Please install creatachain wallet extension");
      return;
    }
    setStatus("✓ creatachain detected");
  };

  const connectKeplr = async () => {
    try {
      setLoading(true);
      setStatus("Adding Cosmos testnet to Keplr...");

      if (!window.creatachain) {
        setStatus("creatachain not found");
        return;
      }

      const address = creata.getAddress(mnemonic);
      setKeplrConnected(true);
      setStatus(`✓ Connected: ${address}`);

      await fetchBalance(address);
    } catch (error) {
      console.log(error);
      setStatus(`❌ Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const fetchBalance = async (address) => {
    try {
      const response = await fetch(`${TESTNET_REST}/bank/balances/${address}`);
      if (!response.ok) {
        setBalances((prev) => ({ ...prev, [address]: [] }));
        return;
      }
      const data = await response.json();
      setBalances((prev) => ({ ...prev, [address]: data?.result[0]?.amount }));
    } catch (error) {
      console.error("Balance fetch error:", error);
      setBalances((prev) => ({ ...prev, [address]: [] }));
    }
  };

  const collectPubKey = async (accountNum) => {
    if (!keplrConnected) {
      setStatus("❌ Please connect creata first");
      return;
    }
    const creata = ioCreata.network(TESTNET_RPC, TESTNET_CHAIN_ID);
    creata.setPath(`m/44'/118'/${accountNum - 1}'/0/0`);

    const address = creata.getAddress(mnemonic);
    const ecpairPriv = creata.getECPairPriv(mnemonic);

    // ✅ Get COMPRESSED public key (33 bytes)
    const pubKeyCompressed = secp256k1.publicKeyCreate(ecpairPriv, true);

    try {
      setLoading(true);

      const keyName = `acc${accountNum}`;

      if (pubKeys[keyName] && pubKeys[keyName] === toBase64(pubKeyCompressed)) {
        setStatus(`⚠️ Account ${accountNum} key already collected`);
        setLoading(false);
        return;
      }

      console.log(
        `Account ${accountNum} compressed pubkey length:`,
        pubKeyCompressed.length
      );

      setPubKeys((prev) => ({
        ...prev,
        [keyName]: toBase64(pubKeyCompressed),
        [`${keyName}_address`]: address,
        [`${keyName}_bytes`]: pubKeyCompressed,
      }));

      setStatus(
        `✓ Public key collected for Account ${accountNum}\nAddress: ${address}\nPubKey: ${Buffer.from(
          pubKeyCompressed
        )
          .toString("hex")
          .slice(0, 40)}...`
      );
    } catch (error) {
      setStatus(`❌ Error collecting key: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const createMultisig = async () => {
    try {
      setLoading(true);
      setStatus("Creating multisig account...");

      if (!pubKeys.acc1 || !pubKeys.acc2) {
        setStatus("❌ Please collect public keys from both accounts first");
        setLoading(false);
        return;
      }

      if (pubKeys.acc1 === pubKeys.acc2) {
        setStatus(
          "❌ Error: Both keys are identical. Please switch to a different account."
        );
        setLoading(false);
        return;
      }

      const pubKey1Bytes = pubKeys.acc1_bytes || fromBase64(pubKeys.acc1);
      const pubKey2Bytes = pubKeys.acc2_bytes || fromBase64(pubKeys.acc2);

      console.log("PubKey1 length:", pubKey1Bytes.length);
      console.log("PubKey2 length:", pubKey2Bytes.length);

      const multisigAddr = await createProperMultisigAddress(
        pubKey1Bytes,
        pubKey2Bytes
      );
      setMultisigAddr(multisigAddr);
      setStatus(`✓ Multisig created: ${multisigAddr}`);

      setTimeout(() => fetchBalance(multisigAddr), 1000);
    } catch (error) {
      console.log(error);
      setStatus(`❌ Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const createProperMultisigAddress = async (pubKey1Bytes, pubKey2Bytes) => {
    console.log("pubKey1Bytes length:", pubKey1Bytes.length);
    console.log("pubKey2Bytes length:", pubKey2Bytes.length);

    if (pubKey1Bytes.length !== 33) {
      throw new Error(
        `Invalid pubkey1 length: ${pubKey1Bytes.length}, expected 33`
      );
    }
    if (pubKey2Bytes.length !== 33) {
      throw new Error(
        `Invalid pubkey2 length: ${pubKey2Bytes.length}, expected 33`
      );
    }

    const pubkey1 = encodeSecp256k1Pubkey(pubKey1Bytes);
    const pubkey2 = encodeSecp256k1Pubkey(pubKey2Bytes);

    const address1 = pubkeyToAddress(pubkey1, "creata");
    const address2 = pubkeyToAddress(pubkey2, "creata");

    console.log("Derived address1:", address1);
    console.log("Derived address2:", address2);
    console.log("Stored address1:", pubKeys.acc1_address);
    console.log("Stored address2:", pubKeys.acc2_address);

    const pubkeysWithAddresses = [
      { address: address1, pubkey: pubkey1 },
      { address: address2, pubkey: pubkey2 },
    ].sort((a, b) => a.address.localeCompare(b.address));

    const multisigPubkey = {
      type: "tendermint/PubKeyMultisigThreshold",
      value: {
        threshold: "2",
        pubkeys: pubkeysWithAddresses.map((p) => p.pubkey),
      },
    };

    const multisigAddress = pubkeyToAddress(multisigPubkey, "creata");

    console.log("Multisig address:", multisigAddress);

    setPubKeys((prev) => ({
      ...prev,
      multisigPubkey: multisigPubkey,
      pubkey1: pubkey1,
      pubkey2: pubkey2,
      sortedPubkeys: pubkeysWithAddresses.map((p) => p.pubkey),
    }));

    return multisigAddress;
  };

  const generateTx = async () => {
    try {
      setLoading(true);
      setStatus("Generating unsigned transaction...");

      if (!multisigAddr) {
        setStatus("❌ Create multisig account first");
        setLoading(false);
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

      const signDoc = {
        chainId: TESTNET_CHAIN_ID,
        accountNumber: Number(accountNumber),
        sequence: Number(sequence),
        fee: {
          amount: [{ denom: "ucta", amount: "5000" }],
          gas: "200000",
        },
        msgs: [
          {
            typeUrl: "/cosmos.bank.v1beta1.MsgSend",
            value: {
              fromAddress: multisigAddr,
              toAddress: recipient,
              amount: [{ denom: "ucta", amount: amount }],
            },
          },
        ],
        memo: "Multisig transaction",
      };

      setUnsignedTxData(signDoc);
      setStatus(
        "✓ Transaction generated! Now collect signatures from both accounts."
      );
    } catch (error) {
      console.log("error while generate tx ", error);
      setStatus(`❌ Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const signTx = async () => {
    try {
      setLoading(true);
      setStatus("Requesting signature from wallet...");

      if (!unsignedTxData) {
        setStatus("❌ Generate transaction first");
        setLoading(false);
        return;
      }

      if (!pubKeys.multisigPubkey) {
        setStatus(
          "❌ Multisig pubkey not found. Please recreate the multisig."
        );
        setLoading(false);
        return;
      }

      // ✅ Use the SAME derivation paths as collectPubKey
      const wallet = await DirectSecp256k1HdWallet.fromMnemonic(mnemonic, {
        prefix: "creata",
        hdPaths: [
          stringToPath("m/44'/118'/0'/0/0"), // account1
          stringToPath("m/44'/118'/1'/0/0"), // account2 - matches collectPubKey(1)
          stringToPath("m/44'/118'/2'/0/0"), // account3 - recipient
        ],
      });

      const allAccounts = await wallet.getAccounts();
      const account1 = allAccounts[0];
      const account2 = allAccounts[1];
      const account3 = allAccounts[2];

      console.log("Wallet account1:", account1.address);
      console.log("Wallet account2:", account2.address);
      console.log("Stored account1:", pubKeys.acc1_address);
      console.log("Stored account2:", pubKeys.acc2_address);

      // Verify addresses match what we collected
      if (account1.address !== pubKeys.acc1_address) {
        throw new Error(
          `Account1 mismatch: wallet=${account1.address}, collected=${pubKeys.acc1_address}`
        );
      }
      if (account2.address !== pubKeys.acc2_address) {
        throw new Error(
          `Account2 mismatch: wallet=${account2.address}, collected=${pubKeys.acc2_address}`
        );
      }

      // Get account info from REST API with proper parsing
      const response = await fetch(
        `${TESTNET_REST}/auth/accounts/${multisigAddr}`
      );
      const data = await response.json();

      console.log("Account data:", data);

      // Handle different API response formats
      const result = data.result || data.account || {};
      const value = result.value || result.base_account || result || {};

      const accountNumber =
        value.account_number || value.base_account?.account_number;
      const sequence = value.sequence || value.base_account?.sequence || "0";

      console.log("Account number:", accountNumber);
      console.log("Sequence:", sequence);

      if (!accountNumber && accountNumber !== 0) {
        throw new Error("Could not get account number from API response");
      }

      const sendMsg = {
        typeUrl: "/cosmos.bank.v1beta1.MsgSend",
        value: {
          fromAddress: multisigAddr,
          toAddress: account3.address,
          amount: coins(1234567, "ucta"),
        },
      };

      const fee = {
        amount: coins(2000, "ucta"),
        gas: "160000",
      };
      const memo = "This must be authorized by the two of us";

      const signingClient = await SigningStargateClient.offline(wallet);

      // Make sure these are numbers, not strings or NaN
      const signerData = {
        accountNumber: Number(accountNumber),
        sequence: Number(sequence),
        chainId: TESTNET_CHAIN_ID,
      };

      console.log("Signer data:", signerData);

      // Validate signerData
      if (isNaN(signerData.accountNumber) || isNaN(signerData.sequence)) {
        throw new Error(
          `Invalid signer data: accountNumber=${signerData.accountNumber}, sequence=${signerData.sequence}`
        );
      }

      const signature1 = await signingClient.sign(
        account1.address,
        [sendMsg],
        fee,
        memo,
        signerData
      );

      const signature2 = await signingClient.sign(
        account2.address,
        [sendMsg],
        fee,
        memo,
        signerData
      );

      // Use the Amino format multisig pubkey (NOT Proto encoded!)
      // makeMultisignedTx will call encodePubkey() internally
      const multisigPubkeyAmino = pubKeys.multisigPubkey;

      // Get addresses from the sorted pubkeys in the multisig
      const sortedPubkeys = multisigPubkeyAmino.value.pubkeys;
      const sortedAddresses = sortedPubkeys.map((pk) =>
        pubkeyToAddress(pk, "creata")
      );

      console.log("Sorted addresses:", sortedAddresses);
      console.log("Account1 address:", account1.address);
      console.log("Account2 address:", account2.address);

      // Create signatures Map with ADDRESS STRING keys
      const signaturesMap = new Map();

      // Match each sorted address to its signature
      sortedAddresses.forEach((addr) => {
        if (addr === account1.address) {
          signaturesMap.set(addr, signature1.signatures[0]);
          console.log(`Set signature1 for address ${addr}`);
        } else if (addr === account2.address) {
          signaturesMap.set(addr, signature2.signatures[0]);
          console.log(`Set signature2 for address ${addr}`);
        }
      });

      console.log("signaturesMap keys:", Array.from(signaturesMap.keys()));
      console.log("signaturesMap size:", signaturesMap.size);
      console.log("Signature 1 length:", signature1.signatures[0]?.length);
      console.log("Signature 2 length:", signature2.signatures[0]?.length);

      const seqNum = Number(sequence);

      // Pass Amino format pubkey, NOT Proto encoded!
      const multisignedTx = makeMultisignedTx(
        multisigPubkeyAmino,
        seqNum,
        fee,
        signature1.bodyBytes,
        signaturesMap
      );

      const txBytes = makeMultisignedTxBytes(multisignedTx);
      const res = await creata.broadcast(txBytes);
      console.log("Broadcasting result:", res);

      if (res.code === 0) {
        setStatus(`✓ Transaction broadcast! TX Hash: ${res.transactionHash}`);
        setTxHash(res.transactionHash);

        setTimeout(() => {
          fetchBalance(multisigAddr);
          fetchBalance(account3.address);
        }, 3000);
      } else {
        throw new Error(`Transaction failed: ${res.rawLog}`);
      }
    } catch (error) {
      setStatus(`❌ Error: ${error.message}`);
      console.error("Sign error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-xl p-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-6 flex items-center gap-2">
            <Users className="text-purple-600" />
            CreataChain Multi-Signature Wallet
          </h1>

          <div className="space-y-6">
            {/* Connect Button */}
            <button
              onClick={connectKeplr}
              disabled={loading || keplrConnected}
              className="w-full bg-purple-600 text-white py-3 rounded-lg font-semibold hover:bg-purple-700 disabled:bg-gray-400 flex items-center justify-center gap-2"
            >
              <Wallet size={20} />
              {keplrConnected ? "Connected" : "Connect Wallet"}
            </button>

            {/* Collect Public Keys */}
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => collectPubKey(1)}
                disabled={loading || !keplrConnected}
                className="bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
              >
                Collect Key 1
              </button>
              <button
                onClick={() => collectPubKey(2)}
                disabled={loading || !keplrConnected}
                className="bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
              >
                Collect Key 2
              </button>
            </div>

            {/* Create Multisig */}
            <button
              onClick={createMultisig}
              disabled={loading || !pubKeys.acc1 || !pubKeys.acc2}
              className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 disabled:bg-gray-400"
            >
              Create Multisig Account
            </button>

            {/* Multisig Address Display */}
            {multisigAddr && (
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600">Multisig Address:</p>
                <p className="font-mono text-sm break-all">{multisigAddr}</p>
                <p className="text-sm text-gray-600 mt-2">
                  Balance: {balances[multisigAddr] || "0"} ucta
                </p>
              </div>
            )}

            {/* Transaction Inputs */}
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Recipient Address"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg"
              />
              <input
                type="text"
                placeholder="Amount (ucta)"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg"
              />
            </div>

            {/* Generate & Sign */}
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={generateTx}
                disabled={loading || !multisigAddr}
                className="bg-yellow-600 text-white py-2 rounded-lg hover:bg-yellow-700 disabled:bg-gray-400"
              >
                Generate TX
              </button>
              <button
                onClick={signTx}
                disabled={loading || !unsignedTxData}
                className="bg-orange-600 text-white py-2 rounded-lg hover:bg-orange-700 disabled:bg-gray-400"
              >
                Sign & Broadcast
              </button>
            </div>

            {/* Status Display */}
            <div className="bg-gray-50 p-4 rounded-lg min-h-[100px]">
              <p className="text-sm whitespace-pre-wrap">{status}</p>
              {txHash && (
                <p className="text-sm text-green-600 mt-2">TX Hash: {txHash}</p>
              )}
            </div>

            {/* Loading Indicator */}
            {loading && (
              <div className="flex justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;





































export const byteArray = {
    "0": 10,
    "1": 166,
    "2": 1,
    "3": 10,
    "4": 141,
    "5": 1,
    "6": 10,
    "7": 28,
    "8": 47,
    "9": 99,
    "10": 111,
    "11": 115,
    "12": 109,
    "13": 111,
    "14": 115,
    "15": 46,
    "16": 98,
    "17": 97,
    "18": 110,
    "19": 107,
    "20": 46,
    "21": 118,
    "22": 49,
    "23": 98,
    "24": 101,
    "25": 116,
    "26": 97,
    "27": 49,
    "28": 46,
    "29": 77,
    "30": 115,
    "31": 103,
    "32": 83,
    "33": 101,
    "34": 110,
    "35": 100,
    "36": 18,
    "37": 109,
    "38": 10,
    "39": 45,
    "40": 99,
    "41": 111,
    "42": 115,
    "43": 109,
    "44": 111,
    "45": 115,
    "46": 49,
    "47": 103,
    "48": 50,
    "49": 56,
    "50": 117,
    "51": 100,
    "52": 102,
    "53": 118,
    "54": 57,
    "55": 102,
    "56": 117,
    "57": 115,
    "58": 121,
    "59": 117,
    "60": 56,
    "61": 115,
    "62": 57,
    "63": 55,
    "64": 97,
    "65": 112,
    "66": 113,
    "67": 97,
    "68": 117,
    "69": 110,
    "70": 100,
    "71": 114,
    "72": 100,
    "73": 99,
    "74": 54,
    "75": 51,
    "76": 121,
    "77": 54,
    "78": 99,
    "79": 116,
    "80": 57,
    "81": 104,
    "82": 109,
    "83": 100,
    "84": 113,
    "85": 18,
    "86": 45,
    "87": 99,
    "88": 111,
    "89": 115,
    "90": 109,
    "91": 111,
    "92": 115,
    "93": 49,
    "94": 97,
    "95": 56,
    "96": 99,
    "97": 50,
    "98": 107,
    "99": 118,
    "100": 107,
    "101": 115,
    "102": 116,
    "103": 112,
    "104": 55,
    "105": 52,
    "106": 56,
    "107": 120,
    "108": 102,
    "109": 97,
    "110": 50,
    "111": 56,
    "112": 104,
    "113": 50,
    "114": 109,
    "115": 122,
    "116": 50,
    "117": 115,
    "118": 104,
    "119": 107,
    "120": 99,
    "121": 57,
    "122": 122,
    "123": 55,
    "124": 53,
    "125": 121,
    "126": 97,
    "127": 108,
    "128": 99,
    "129": 48,
    "130": 50,
    "131": 107,
    "132": 26,
    "133": 13,
    "134": 10,
    "135": 5,
    "136": 117,
    "137": 97,
    "138": 116,
    "139": 111,
    "140": 109,
    "141": 18,
    "142": 4,
    "143": 49,
    "144": 48,
    "145": 48,
    "146": 48,
    "147": 18,
    "148": 20,
    "149": 77,
    "150": 117,
    "151": 108,
    "152": 116,
    "153": 105,
    "154": 115,
    "155": 105,
    "156": 103,
    "157": 32,
    "158": 116,
    "159": 114,
    "160": 97,
    "161": 110,
    "162": 115,
    "163": 97,
    "164": 99,
    "165": 116,
    "166": 105,
    "167": 111,
    "168": 110,
    "169": 18,
    "170": 244,
    "171": 1,
    "172": 10,
    "173": 220,
    "174": 1,
    "175": 10,
    "176": 192,
    "177": 1,
    "178": 10,
    "179": 41,
    "180": 47,
    "181": 99,
    "182": 111,
    "183": 115,
    "184": 109,
    "185": 111,
    "186": 115,
    "187": 46,
    "188": 99,
    "189": 114,
    "190": 121,
    "191": 112,
    "192": 116,
    "193": 111,
    "194": 46,
    "195": 109,
    "196": 117,
    "197": 108,
    "198": 116,
    "199": 105,
    "200": 115,
    "201": 105,
    "202": 103,
    "203": 46,
    "204": 76,
    "205": 101,
    "206": 103,
    "207": 97,
    "208": 99,
    "209": 121,
    "210": 65,
    "211": 109,
    "212": 105,
    "213": 110,
    "214": 111,
    "215": 80,
    "216": 117,
    "217": 98,
    "218": 75,
    "219": 101,
    "220": 121,
    "221": 18,
    "222": 146,
    "223": 1,
    "224": 8,
    "225": 2,
    "226": 18,
    "227": 70,
    "228": 10,
    "229": 31,
    "230": 47,
    "231": 99,
    "232": 111,
    "233": 115,
    "234": 109,
    "235": 111,
    "236": 115,
    "237": 46,
    "238": 99,
    "239": 114,
    "240": 121,
    "241": 112,
    "242": 116,
    "243": 111,
    "244": 46,
    "245": 115,
    "246": 101,
    "247": 99,
    "248": 112,
    "249": 50,
    "250": 53,
    "251": 54,
    "252": 107,
    "253": 49,
    "254": 46,
    "255": 80,
    "256": 117,
    "257": 98,
    "258": 75,
    "259": 101,
    "260": 121,
    "261": 18,
    "262": 35,
    "263": 10,
    "264": 33,
    "265": 3,
    "266": 251,
    "267": 249,
    "268": 157,
    "269": 177,
    "270": 115,
    "271": 253,
    "272": 177,
    "273": 95,
    "274": 63,
    "275": 211,
    "276": 181,
    "277": 81,
    "278": 49,
    "279": 147,
    "280": 151,
    "281": 116,
    "282": 208,
    "283": 239,
    "284": 231,
    "285": 158,
    "286": 20,
    "287": 21,
    "288": 84,
    "289": 114,
    "290": 134,
    "291": 23,
    "292": 124,
    "293": 88,
    "294": 204,
    "295": 246,
    "296": 107,
    "297": 170,
    "298": 18,
    "299": 70,
    "300": 10,
    "301": 31,
    "302": 47,
    "303": 99,
    "304": 111,
    "305": 115,
    "306": 109,
    "307": 111,
    "308": 115,
    "309": 46,
    "310": 99,
    "311": 114,
    "312": 121,
    "313": 112,
    "314": 116,
    "315": 111,
    "316": 46,
    "317": 115,
    "318": 101,
    "319": 99,
    "320": 112,
    "321": 50,
    "322": 53,
    "323": 54,
    "324": 107,
    "325": 49,
    "326": 46,
    "327": 80,
    "328": 117,
    "329": 98,
    "330": 75,
    "331": 101,
    "332": 121,
    "333": 18,
    "334": 35,
    "335": 10,
    "336": 33,
    "337": 2,
    "338": 28,
    "339": 225,
    "340": 186,
    "341": 77,
    "342": 200,
    "343": 68,
    "344": 234,
    "345": 90,
    "346": 67,
    "347": 119,
    "348": 251,
    "349": 231,
    "350": 57,
    "351": 95,
    "352": 162,
    "353": 6,
    "354": 109,
    "355": 75,
    "356": 77,
    "357": 59,
    "358": 103,
    "359": 142,
    "360": 98,
    "361": 132,
    "362": 169,
    "363": 3,
    "364": 138,
    "365": 2,
    "366": 29,
    "367": 1,
    "368": 67,
    "369": 141,
    "370": 18,
    "371": 21,
    "372": 18,
    "373": 19,
    "374": 10,
    "375": 5,
    "376": 8,
    "377": 2,
    "378": 18,
    "379": 1,
    "380": 192,
    "381": 18,
    "382": 4,
    "383": 10,
    "384": 2,
    "385": 8,
    "386": 127,
    "387": 18,
    "388": 4,
    "389": 10,
    "390": 2,
    "391": 8,
    "392": 127,
    "393": 24,
    "394": 23,
    "395": 18,
    "396": 19,
    "397": 10,
    "398": 13,
    "399": 10,
    "400": 5,
    "401": 117,
    "402": 97,
    "403": 116,
    "404": 111,
    "405": 109,
    "406": 18,
    "407": 4,
    "408": 49,
    "409": 50,
    "410": 48,
    "411": 48,
    "412": 16,
    "413": 192,
    "414": 154,
    "415": 12,
    "416": 26,
    "417": 132,
    "418": 1,
    "419": 10,
    "420": 64,
    "421": 199,
    "422": 33,
    "423": 177,
    "424": 81,
    "425": 120,
    "426": 249,
    "427": 159,
    "428": 44,
    "429": 112,
    "430": 156,
    "431": 224,
    "432": 103,
    "433": 34,
    "434": 19,
    "435": 43,
    "436": 220,
    "437": 250,
    "438": 217,
    "439": 206,
    "440": 248,
    "441": 214,
    "442": 43,
    "443": 115,
    "444": 147,
    "445": 192,
    "446": 26,
    "447": 126,
    "448": 147,
    "449": 141,
    "450": 77,
    "451": 255,
    "452": 234,
    "453": 86,
    "454": 21,
    "455": 5,
    "456": 140,
    "457": 114,
    "458": 26,
    "459": 221,
    "460": 82,
    "461": 151,
    "462": 142,
    "463": 53,
    "464": 86,
    "465": 43,
    "466": 54,
    "467": 54,
    "468": 28,
    "469": 155,
    "470": 65,
    "471": 182,
    "472": 33,
    "473": 134,
    "474": 54,
    "475": 154,
    "476": 84,
    "477": 46,
    "478": 225,
    "479": 151,
    "480": 129,
    "481": 87,
    "482": 139,
    "483": 56,
    "484": 226,
    "485": 10,
    "486": 64,
    "487": 57,
    "488": 151,
    "489": 87,
    "490": 208,
    "491": 3,
    "492": 38,
    "493": 73,
    "494": 226,
    "495": 154,
    "496": 188,
    "497": 98,
    "498": 159,
    "499": 250,
    "500": 35,
    "501": 37,
    "502": 98,
    "503": 134,
    "504": 243,
    "505": 51,
    "506": 210,
    "507": 167,
    "508": 114,
    "509": 142,
    "510": 238,
    "511": 55,
    "512": 84,
    "513": 93,
    "514": 215,
    "515": 222,
    "516": 47,
    "517": 182,
    "518": 191,
    "519": 2,
    "520": 240,
    "521": 208,
    "522": 166,
    "523": 132,
    "524": 168,
    "525": 231,
    "526": 105,
    "527": 86,
    "528": 0,
    "529": 193,
    "530": 102,
    "531": 127,
    "532": 66,
    "533": 22,
    "534": 163,
    "535": 30,
    "536": 240,
    "537": 91,
    "538": 27,
    "539": 61,
    "540": 100,
    "541": 232,
    "542": 254,
    "543": 143,
    "544": 85,
    "545": 11,
    "546": 179,
    "547": 117,
    "548": 11,
    "549": 92,
    "550": 192
}