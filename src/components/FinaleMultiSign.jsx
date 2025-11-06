// import { useState, useEffect } from "react";
// import {
//   AlertCircle,
//   Wallet,
//   Send,
//   CheckCircle,
//   Users,
//   Copy,
// } from "lucide-react";

// import { encodePubkey } from "@cosmjs/proto-signing";
// import { pubkeyToAddress } from "@cosmjs/amino";
// import { StargateClient } from "@cosmjs/stargate";
// import { fromBase64, toBase64 } from "@cosmjs/encoding";
// import { MsgSend } from "cosmjs-types/creata/bank/v1beta1/tx";
// import { TxRaw, TxBody, AuthInfo } from "cosmjs-types/creata/tx/v1beta1/tx";
// import { SignMode } from "cosmjs-types/creata/tx/signing/v1beta1/signing";
// import { MultiSignature } from "cosmjs-types/creata/crypto/multisig/v1beta1/multisig";

// const TESTNET_CHAIN_ID = "provider";
// const TESTNET_RPC = "https://rpc.provider-sentry-01.ics-testnet.polypore.xyz";
// const TESTNET_REST = "https://rest.provider-sentry-01.ics-testnet.polypore.xyz";

// const testnetChainInfo = {
//   chainId: TESTNET_CHAIN_ID,
//   chainName: "Cosmos Testnet",
//   rpc: TESTNET_RPC,
//   rest: TESTNET_REST,
//   bip44: { coinType: 118 },
//   bech32Config: {
//     bech32PrefixAccAddr: "cosmos",
//     bech32PrefixAccPub: "cosmospub",
//     bech32PrefixValAddr: "cosmosvaloper",
//     bech32PrefixValPub: "cosmosvaloperpub",
//     bech32PrefixConsAddr: "cosmosvalcons",
//     bech32PrefixConsPub: "cosmosvalconspub",
//   },
//   currencies: [
//     { coinDenom: "ATOM", coinMinimalDenom: "uatom", coinDecimals: 6 },
//   ],
//   feeCurrencies: [
//     {
//       coinDenom: "ATOM",
//       coinMinimalDenom: "uatom",
//       coinDecimals: 6,
//       gasPriceStep: { low: 0.01, average: 0.025, high: 0.04 },
//     },
//   ],
//   stakeCurrency: {
//     coinDenom: "ATOM",
//     coinMinimalDenom: "uatom",
//     coinDecimals: 6,
//   },
// };

// function App() {
//   const [keplrConnected, setKeplrConnected] = useState(false);
//   const [currentAccount, setCurrentAccount] = useState("");
//   const [balances, setBalances] = useState({}); 
//   const [status, setStatus] = useState("");
//   const [loading, setLoading] = useState(false); 
  

//   const accounts = {
//     account1: "cosmos170exjq76z8htqpq7xkfza25q64ynwcptnwxr8h",
//     account2: "cosmos153u93q2wazpc8ph44n0mn0r2csqszqzsrvhnm2",
//     account3: "cosmos1a8c2kvkstp748xfa28h2mz2shkc9z75yalc02k",
//   };

//   const [pubKeys, setPubKeys] = useState({ acc1: "", acc2: "" });  
//   const [multisigAddr, setMultisigAddr] = useState("");
//   const [unsignedTxData, setUnsignedTxData] = useState(null);
//   const [signedTxs, setSignedTxs] = useState([]);
//   const [recipient, setRecipient] = useState(accounts.account3);
//   const [amount, setAmount] = useState("1000");
//   const [txHash, setTxHash] = useState("");

//   useEffect(() => {
//     checkKeplr();
//   }, []);

//   const checkKeplr = async () => {
//     if (!window.keplr) {
//       setStatus("⚠️ Please install Keplr wallet extension");
//       return;
//     }
//     setStatus("✓ Keplr detected");
//   };

//   const connectKeplr = async () => {
//     try {
//       setLoading(true);
//       setStatus("Adding Cosmos testnet to Keplr...");

//       if (!window.keplr) {
//         setStatus("Keplr not found");
//         return;
//       }

//       try {
//         await window.keplr.experimentalSuggestChain(testnetChainInfo);
//       } catch (error) {
//         console.log("Chain already exists or rejected:", error);
//       }
 
//       const key = await window.keplr.getKey(TESTNET_CHAIN_ID); 
//       setCurrentAccount(key.bech32Address);
//       setKeplrConnected(true);
//       setStatus(`✓ Connected: ${key.bech32Address}`);

//       await fetchBalance(key.bech32Address);
//     } catch (error) {
//       setStatus(`❌ Error: ${error.message}`);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const fetchBalance = async (address) => {
//     try {
//       const response = await fetch(
//         `${TESTNET_REST}/creata/bank/v1beta1/balances/${address}`
//       );
//       if (!response.ok) {
//         setBalances((prev) => ({ ...prev, [address]: [] }));
//         return;
//       }
//       const data = await response.json();
//       const balanceList = data.balances || [];
//       setBalances((prev) => ({ ...prev, [address]: balanceList }));
//     } catch (error) {
//       console.error("Balance fetch error:", error);
//       setBalances((prev) => ({ ...prev, [address]: [] }));
//     }
//   };

//   const collectPubKey = async (accountNum) => { 
//     if (!keplrConnected) {
//       setStatus("❌ Please connect Keplr first");
//       return;
//     }

//     try {
//       setLoading(true);
//       const key = await window.keplr.getKey(TESTNET_CHAIN_ID);
//       const pubKeyBase64 = toBase64(key.pubKey);
//       const address = key.bech32Address;
       

//       const keyName = `acc${accountNum}`;

//       if (pubKeys[keyName] && pubKeys[keyName] === pubKeyBase64) {
        
//         setStatus(`⚠️ Account ${accountNum} key already collected`);
//         setLoading(false);
//         return;
//       }

//       setPubKeys((prev) => ({
//         ...prev,
//         [keyName]: pubKeyBase64,
//         [`${keyName}_address`]: address,
//         [`${keyName}_bytes`]: key.pubKey, // ADD THIS LINE - store raw bytes
//       }));

//       setStatus(
//         `✓ Public key collected for Account ${accountNum}\nAddress: ${address}\nPubKey: ${pubKeyBase64.slice(
//           0,
//           40
//         )}...`
//       );
//     } catch (error) {
//       setStatus(`❌ Error collecting key: ${error.message}`);
//     } finally {
//       setLoading(false);
//     }
//   };
//   const createMultisig = async () => {
//     try {
//       setLoading(true);
//       setStatus("Creating multisig account...");

//       if (!pubKeys.acc1 || !pubKeys.acc2) {
//         setStatus("❌ Please collect public keys from both accounts first");
//         setLoading(false);
//         return;
//       }

//       if (pubKeys.acc1 === pubKeys.acc2) {
//         setStatus(
//           "❌ Error: Both keys are identical. Please switch to a different account in Keplr before collecting the second key."
//         );
//         setLoading(false);
//         return;
//       }

//       const pubKey1Bytes = Uint8Array.from(atob(pubKeys.acc1), (c) =>
//         c.charCodeAt(0)
//       );
     
//       const pubKey2Bytes = Uint8Array.from(atob(pubKeys.acc2), (c) =>
//         c.charCodeAt(0)
//       );

//       const multisigAddr = await createProperMultisigAddress(
//         pubKey1Bytes,
//         pubKey2Bytes
//       );
 

//       setMultisigAddr(multisigAddr);
//       setStatus(
//         `✓ Multisig created: ${multisigAddr}\n\n ${balances}?`
//       );

//       setTimeout(() => fetchBalance(multisigAddr), 1000);
//     } catch (error) {
//       console.log(error);
//       setStatus(`❌ Error: ${error.message}`);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const createProperMultisigAddress = async (pubKey1, pubKey2) => {
//     // Import these at the top if not already:
//     // import { Secp256k1Pubkey, MultisigThresholdPubkey } from "@cosmjs/amino";

//     // Create individual pubkeys
//     const pubkey1 = {
//       type: "tendermint/PubKeySecp256k1",
//       value: toBase64(pubKey1),
//     };

//     const pubkey2 = {
//       type: "tendermint/PubKeySecp256k1",
//       value: toBase64(pubKey2),
//     };

//     // Create proper multisig pubkey structure
//     const multisigPubkey = {
//       type: "tendermint/PubKeyMultisigThreshold",
//       value: {
//         threshold: "2",
//         pubkeys: [pubkey1, pubkey2],
//       },
//     };

//     // Use pubkeyToAddress to get the address
//     const address = pubkeyToAddress(multisigPubkey, "cosmos");

//     // Store the multisig pubkey for later use
//     setPubKeys((prev) => ({
//       ...prev,
//       multisigPubkey: multisigPubkey,
//       pubkey1: pubkey1,
//       pubkey2: pubkey2,
//     }));

//     return address;
//   };

  

//   const generateTx = async () => {
//     try {
//       setLoading(true);
//       setStatus("Generating unsigned transaction...");

//       if (!multisigAddr) {
//         setStatus("❌ Create multisig account first");
//         setLoading(false);
//         return;
//       }

//       const client = await StargateClient.connect(TESTNET_RPC);
   
//       const account = await client.getAccount(multisigAddr);
       

//       if (!account) {
//         setStatus("❌ Multisig account not found. Send tokens to it first!");
//         setLoading(false);
//         return;
//       }

//       // Create the sign doc with proper types
//       const signDoc = {
//         chainId: TESTNET_CHAIN_ID,
//         accountNumber: Number(account.accountNumber),
//         sequence: Number(account.sequence),
//         fee: {
//           amount: [{ denom: "uatom", amount: "5000" }],
//           gas: "200000",
//         },
//         msgs: [
//           {
//             typeUrl: "/cosmos.bank.v1beta1.MsgSend",
//             value: {
//               fromAddress: multisigAddr,
//               toAddress: recipient,
//               amount: [{ denom: "uatom", amount: amount }],
//             },
//           },
//         ],
//         memo: "Multisig transaction",
//       }; 
//       setUnsignedTxData(signDoc);
//       setStatus(
//         "✓ Transaction generated! Now collect signatures from both accounts."
//       );
//     } catch (error) {
//       setStatus(`❌ Error: ${error.message}`);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const signTx = async () => {
//     try {
//       setLoading(true);
//       setStatus("Requesting signature from Keplr...");

//       if (!unsignedTxData) {
//         setStatus("❌ Generate transaction first");
//         setLoading(false);
//         return;
//       }

//       const key = await window.keplr.getKey(TESTNET_CHAIN_ID);

//       const alreadySigned = signedTxs.find(
//         (s) => s.signer === key.bech32Address
//       );
//       if (alreadySigned) {
//         setStatus(
//           `⚠️ This account (${key.bech32Address.slice(
//             0,
//             20
//           )}...) already signed!`
//         );
//         setLoading(false);
//         return;
//       }

//       // Create amino sign doc for Keplr - must match exactly
//       const aminoSignDoc = {
//         chain_id: unsignedTxData.chainId,
//         account_number: String(unsignedTxData.accountNumber),
//         sequence: String(unsignedTxData.sequence),
//         fee: unsignedTxData.fee,
//         msgs: [
//           {
//             type: "creata-sdk/MsgSend",
//             value: {
//               from_address: unsignedTxData.msgs[0].value.fromAddress,
//               to_address: unsignedTxData.msgs[0].value.toAddress,
//               amount: unsignedTxData.msgs[0].value.amount,
//             },
//           },
//         ],
//         memo: unsignedTxData.memo,
//       };
 
//       const signResponse = await window.keplr.signAmino(
//         TESTNET_CHAIN_ID,
//         key.bech32Address,
//         aminoSignDoc
//       ); 

//       const signature = {
//         signer: key.bech32Address,
//         pubKey: toBase64(key.pubKey),
//         signature: signResponse.signature.signature,
//         signedDoc: signResponse.signed,
//       };

//       const newSigs = [...signedTxs, signature]; 
//       setSignedTxs(newSigs);
//       setStatus(
//         `✓ Signature collected from ${key.bech32Address.slice(0, 20)}... (${
//           newSigs.length
//         }/2)`
//       );
//     } catch (error) {
//       setStatus(`❌ Error: ${error.message}`);
//       console.error("Sign error:", error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const broadcastTx = async () => {
    
//     try {
//       setLoading(true);
//       setStatus("Broadcasting transaction...");

//       if (signedTxs.length < 2) {
//         throw new Error("Need at least 2 signatures for this multisig");
//       }

//       const client = await StargateClient.connect(TESTNET_RPC);

//       const accountOnChain = await client.getAccount(multisigAddr);
//       if (!accountOnChain)
//         throw new Error("❌ Multisig account not found on chain");

//       const sequence = accountOnChain.sequence;
//       const firstDoc = signedTxs[0].signedDoc;

      

//       // 1. Create TxBody
//       const msgSendEncoded = MsgSend.encode({
//         fromAddress: multisigAddr,
//         toAddress: recipient,
//         amount: [{ denom: "uatom", amount: amount }],
//       }).finish();
 


//       const txBody = TxBody.fromPartial({
//         messages: [
//           {
//             typeUrl: "/cosmos.bank.v1beta1.MsgSend",
//             value: msgSendEncoded,
//           },
//         ],
//         memo: firstDoc.memo || "",
//       });
 
 
//       const txBodyBytes = TxBody.encode(txBody).finish();

//       // 2. Encode multisig pubkey
//       const multisigPubkey = encodePubkey(pubKeys.multisigPubkey);
//       const multisigPubkeys = pubKeys.multisigPubkey.value.pubkeys;

//       // 3. Create bitarray for CompactBitArray (2 signers = first 2 bits set)
//       const bitArray = new Uint8Array(1);
//       bitArray[0] = 0b11000000; // First 2 bits set for 2 signatures

//       // 4. Create AuthInfo
//       const authInfo = AuthInfo.fromPartial({
//         signerInfos: [
//           {
//             publicKey: multisigPubkey,
//             modeInfo: {
//               multi: {
//                 bitarray: {
//                   extraBitsStored: 2, // 2 signatures
//                   elems: bitArray,
//                 },
//                 modeInfos: [
//                   { single: { mode: SignMode.SIGN_MODE_LEGACY_AMINO_JSON } },
//                   { single: { mode: SignMode.SIGN_MODE_LEGACY_AMINO_JSON } },
//                 ],
//               },
//             },
//             sequence,
//           },
//         ],
//         fee: {
//           amount: firstDoc.fee.amount.map((coin) => ({
//             denom: coin.denom,
//             amount: String(coin.amount),
//           })),
//           gasLimit: firstDoc.fee.gas,
//         },
//       });

//       const authInfoBytes = AuthInfo.encode(authInfo).finish();

//       // 5. Collect signatures in the correct order
//       const orderedSignatures = [];

//       for (let i = 0; i < multisigPubkeys.length; i++) {
//         const pubkeyInMultisig = multisigPubkeys[i];

//         const matchingSig = signedTxs.find(
//           (s) => s.pubKey === pubkeyInMultisig.value
//         );

//         if (!matchingSig) {
//           throw new Error(`Missing signature for pubkey at index ${i}`);
//         }

//         orderedSignatures.push(fromBase64(matchingSig.signature));
//       }

//       // 6. Create proper MultiSignature protobuf structure
//       const multiSignature = MultiSignature.fromPartial({
//         signatures: orderedSignatures,
//       });

//       // Encode the MultiSignature
//       const multisigSignatureBytes =
//         MultiSignature.encode(multiSignature).finish();

//       // 7. Create TxRaw
//       const txRaw = TxRaw.fromPartial({
//         bodyBytes: txBodyBytes,
//         authInfoBytes: authInfoBytes,
//         signatures: [multisigSignatureBytes], // Encoded MultiSignature
//       });

//       const txBytes = TxRaw.encode(txRaw).finish();

      
//       // 8. Broadcast
//       const txResult = await client.broadcastTx(txBytes);

//       if (txResult.code === 0) {
//         setTxHash(txResult.transactionHash);

//         setStatus({
//           success: true,
//           txHash: txResult.transactionHash,
//           height: txResult.height,
//         });

//         setSignedTxs([]);
//         setUnsignedTxData(null);

//         setTimeout(() => {
//           fetchBalance(multisigAddr);
//           fetchBalance(recipient);
//         }, 3000);
//       } else {
//         throw new Error(`Transaction failed: ${txResult.rawLog}`);
//       }
//     } catch (error) {
//       console.error("Full error:", error);
//       console.error("Error stack:", error.stack);
//       setStatus(`❌ Broadcast error: ${error.message}`);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const copyToClipboard = (text) => {
//     navigator.clipboard.writeText(text);
//     setStatus("✓ Copied to clipboard!");
//   };

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 p-4 sm:p-8">
//       <div className="max-w-5xl mx-auto">
//         <div className="bg-white rounded-lg shadow-lg p-6 sm:p-8">
//           <div className="flex items-center gap-3 mb-6">
//             <Users className="w-8 h-8 text-purple-600" />
//             <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
//               Real Cosmos Multisig
//             </h1>
//           </div>
//           {status.txHash ? (
//             <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
//               <div className="flex items-start gap-3">
//                 <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
//                 <p className="text-sm text-blue-800 whitespace-pre-wrap break-words">
//                   <span>
//                     ✅ Transaction successful! <br />
//                     TxHash:{" "}
//                     <a
//                       href={`https://explorer.polypore.xyz/provider/tx/${status.txHash}`}
//                       target="_blank"
//                       rel="noopener noreferrer"
//                       style={{ color: "#1a73e8", textDecoration: "underline" }}
//                     >
//                       {status.txHash}
//                     </a>
//                     <br />
//                     Height: {status.height}
//                   </span>
//                 </p>
//               </div>
//             </div>
//           ) : (
//             <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
//               <div className="flex items-start gap-3">
//                 <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
//                 <p className="text-sm text-blue-800 whitespace-pre-wrap break-words">
//                   {status}
//                 </p>
//               </div>
//             </div>
//           )}

//           {!keplrConnected ? (
//             <button
//               onClick={connectKeplr}
//               disabled={loading}
//               className="w-full bg-purple-600 text-white py-3 rounded-lg font-semibold hover:bg-purple-700 disabled:opacity-50 flex items-center justify-center gap-2"
//             >
//               <Wallet className="w-5 h-5" />
//               {loading ? "Connecting..." : "Connect Keplr Wallet"}
//             </button>
//           ) : (
//             <div className="space-y-6">
//               <div className="bg-gray-50 p-4 rounded-lg">
//                 <h3 className="font-semibold text-gray-700 mb-2">
//                   Connected Account
//                 </h3>
//                 <div className="flex items-center gap-2">
//                   <p className="text-xs sm:text-sm text-gray-600 font-mono break-all flex-1">
//                     {currentAccount}
//                   </p>
//                   <button
//                     onClick={() => copyToClipboard(currentAccount)}
//                     className="p-2 hover:bg-gray-200 rounded"
//                   >
//                     <Copy className="w-4 h-4 text-gray-600" />
//                   </button>
//                 </div>
//                 {balances[currentAccount] &&
//                 balances[currentAccount].length > 0 ? (
//                   <p className="text-sm text-gray-600 mt-2">
//                     Balance:{" "}
//                     {(
//                       parseInt(balances[currentAccount][0]?.amount || 0) /
//                       1000000
//                     ).toFixed(6)}{" "}
//                     ATOM
//                   </p>
//                 ) : balances[currentAccount] !== undefined ? (
//                   <p className="text-sm text-orange-600 mt-2">
//                     No balance - get tokens from faucet
//                   </p>
//                 ) : (
//                   <p className="text-sm text-gray-500 mt-2">
//                     Loading balance...
//                   </p>
//                 )}
//               </div>

//               <div className="border-2 border-purple-200 rounded-lg p-4">
//                 <h3 className="font-semibold text-gray-800 mb-3">
//                   Step 1: Collect Public Keys
//                 </h3>
//                 <div className="space-y-3">
//                   <div>
//                     <button
//                       onClick={() => collectPubKey(1)}
//                       disabled={loading || pubKeys.acc1}
//                       className="w-full bg-purple-600 text-white py-2 rounded-lg hover:bg-purple-700 disabled:opacity-50"
//                     >
//                       {pubKeys.acc1
//                         ? "✓ Account 1 Key Collected"
//                         : "Collect Account 1 Public Key"}
//                     </button>
//                     {pubKeys.acc1 && (
//                       <div className="mt-2 text-xs bg-green-50 p-2 rounded">
//                         <p className="text-green-700">
//                           <strong>Address:</strong> {pubKeys.acc1_address}
//                         </p>
//                         <p className="text-green-600 font-mono break-all">
//                           <strong>PubKey:</strong> {pubKeys.acc1.slice(0, 40)}
//                           ...
//                         </p>
//                       </div>
//                     )}
//                   </div>
//                   <div className="text-sm text-gray-600 bg-yellow-50 p-3 rounded border border-yellow-200">
//                     <strong>Important:</strong> Switch to a different account in
//                     Keplr wallet before collecting Account 2 key!
//                   </div>
//                   <div>
//                     <button
//                       onClick={() => collectPubKey(2)}
//                       disabled={loading || pubKeys.acc2 || !pubKeys.acc1}
//                       className="w-full bg-purple-600 text-white py-2 rounded-lg hover:bg-purple-700 disabled:opacity-50"
//                     >
//                       {pubKeys.acc2
//                         ? "✓ Account 2 Key Collected"
//                         : "Collect Account 2 Public Key"}
//                     </button>
//                     {pubKeys.acc2 && (
//                       <div className="mt-2 text-xs bg-green-50 p-2 rounded">
//                         <p className="text-green-700">
//                           <strong>Address:</strong> {pubKeys.acc2_address}
//                         </p>
//                         <p className="text-green-600 font-mono break-all">
//                           <strong>PubKey:</strong> {pubKeys.acc2.slice(0, 40)}
//                           ...
//                         </p>
//                       </div>
//                     )}
//                   </div>
//                 </div>
//               </div>

//               <div className="border-2 border-blue-200 rounded-lg p-4">
//                 <h3 className="font-semibold text-gray-800 mb-3">
//                   Step 2: Create Multisig Account
//                 </h3>
//                 <button
//                   onClick={createMultisig}
//                   disabled={
//                     loading || !pubKeys.acc1 || !pubKeys.acc2 || multisigAddr
//                   }
//                   className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
//                 >
//                   {multisigAddr
//                     ? "✓ Multisig Created"
//                     : "Create Multisig (2-of-2)"}
//                 </button>
//                 {multisigAddr && (
//                   <div className="mt-3 p-3 bg-green-50 rounded">
//                     <p className="text-sm font-medium text-green-800 mb-2">
//                       Multisig Address:
//                     </p>
//                     <div className="flex items-center gap-2">
//                       <p className="text-xs font-mono text-green-700 break-all flex-1">
//                         {multisigAddr}
//                       </p>
//                       <button
//                         onClick={() => copyToClipboard(multisigAddr)}
//                         className="p-2 hover:bg-green-100 rounded"
//                       >
//                         <Copy className="w-4 h-4 text-green-700" />
//                       </button>
//                     </div>
//                     {balances[multisigAddr] &&
//                     balances[multisigAddr].length > 0 ? (
//                       <p className="text-sm text-green-700 mt-2">
//                         Balance:{" "}
//                         {(
//                           parseInt(balances[multisigAddr][0]?.amount || 0) /
//                           1000000
//                         ).toFixed(6)}{" "}
//                         ATOM
//                       </p>
//                     ) : balances[multisigAddr] !== undefined ? (
//                       <p className="text-sm text-orange-600 mt-2">
//                         ⚠️ Send tokens to multisig from faucet!
//                       </p>
//                     ) : (
//                       <p className="text-sm text-gray-500 mt-2">
//                         Checking balance...
//                       </p>
//                     )}
//                   </div>
//                 )}
//               </div>

//               {multisigAddr && (
//                 <div className="border-2 border-indigo-200 rounded-lg p-4">
//                   <h3 className="font-semibold text-gray-800 mb-3">
//                     Step 3: Generate Transaction
//                   </h3>
//                   <div className="space-y-3">
//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 mb-1">
//                         Recipient
//                       </label>
//                       <input
//                         type="text"
//                         value={recipient}
//                         onChange={(e) => setRecipient(e.target.value)}
//                         className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs font-mono"
//                       />
//                     </div>
//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 mb-1">
//                         Amount (uatom)
//                       </label>
//                       <input
//                         type="number"
//                         value={amount}
//                         onChange={(e) => setAmount(e.target.value)}
//                         className="w-full px-3 py-2 border border-gray-300 rounded-lg"
//                       />
//                     </div>
//                     <button
//                       onClick={generateTx}
//                       disabled={loading || unsignedTxData}
//                       className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50"
//                     >
//                       {unsignedTxData
//                         ? "✓ Transaction Generated"
//                         : "Generate Transaction"}
//                     </button>
//                   </div>
//                 </div>
//               )}

//               {unsignedTxData && (
//                 <div className="border-2 border-orange-200 rounded-lg p-4">
//                   <h3 className="font-semibold text-gray-800 mb-3">
//                     Step 4: Collect Signatures
//                   </h3>
//                   <button
//                     onClick={signTx}
//                     disabled={loading || signedTxs.length >= 2}
//                     className="w-full bg-orange-600 text-white py-2 rounded-lg hover:bg-orange-700 disabled:opacity-50 mb-3"
//                   >
//                     Sign with Current Account
//                   </button>
//                   <div className="text-sm text-gray-600 bg-yellow-50 p-2 rounded mb-3">
//                     After signing, switch to the other account in Keplr and sign
//                     again
//                   </div>
//                   {signedTxs.length > 0 && (
//                     <div className="space-y-2">
//                       <p className="text-sm font-medium">
//                         Signatures: {signedTxs.length}/2
//                       </p>
//                       {signedTxs.map((sig, i) => (
//                         <div
//                           key={i}
//                           className="flex items-center gap-2 text-xs text-green-700"
//                         >
//                           <CheckCircle className="w-4 h-4" />
//                           <span className="break-all">{sig.signer}</span>
//                         </div>
//                       ))}
//                     </div>
//                   )}
//                 </div>
//               )}

//               {signedTxs.length >= 2 && (
//                 <div className="border-2 border-green-200 rounded-lg p-4">
//                   <h3 className="font-semibold text-gray-800 mb-3">
//                     Step 5: Broadcast Transaction
//                   </h3>
//                   <button
//                     onClick={broadcastTx}
//                     disabled={loading}
//                     className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 flex items-center justify-center gap-2"
//                   >
//                     <Send className="w-5 h-5" />
//                     {loading ? "Broadcasting..." : "Broadcast Transaction"}
//                   </button>
//                   {txHash && (
//                     <div className="mt-3 p-3 bg-green-50 rounded">
//                       <p className="text-sm font-medium text-green-800">
//                         Transaction Hash:
//                       </p>
//                       <p className="text-xs font-mono text-green-700 break-all">
//                         {txHash}
//                       </p>
//                     </div>
//                   )}
//                 </div>
//               )}

//               <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
//                 <p className="text-sm text-blue-800">
//                   <strong>Instructions:</strong>
//                   <br />
//                   1. Get testnet tokens from the faucet for both accounts
//                   <br />
//                   2. Collect public keys by switching between accounts in Keplr
//                   <br />
//                   3. Create multisig and send tokens to it from faucet
//                   <br />
//                   4. Generate transaction and collect 2 signatures
//                   <br />
//                   5. Broadcast the multisig transaction
//                   <br />
                   
//                 </p>
//               </div>
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }

// export default App;
