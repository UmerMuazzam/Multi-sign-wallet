import { useState, useCallback, useEffect } from "react";
import { fromBase64 } from "@creatajs/encoding";
import { makeMultisignedTx, SigningCreataClient } from "@creatajs/stargate";
import { TxRaw } from "creatajs-types/creata/tx/v1beta1/tx";
import { pubkeyToAddress } from "@creatajs/amino";
import CryptoJS from "crypto-js";

const CHAIN_ID = "local-testnet";
const REST = "https://node.testnet.creatachain.com";
const RPC = "https://testnet.zen.ry.srv.creatachain.com";
const DEFAULT_RECIPIENT = "creata12eecqmz9dpuc5r2dmye5h88y66ag3ja5vdxffu";

const pubkeySecp = (key) => ({ type: "augusteum/PubKeySecp256k1", value: key });

// HELPER: Safely format balance
export const formatBal = (b) =>
  b && b.length > 0
    ? (parseInt(b[0]?.amount || 0) / 1e6).toFixed(6)
    : "0.000000";

export const useMultisig = () => {
  // --- State ---
  const [totalSigners, setTotalSigners] = useState(3);
  const [threshold, setThreshold] = useState(2);

  const [participants, setParticipants] = useState(
    Array(3).fill({ address: "", pubKey: "", balance: [] })
  );

  const [status, setStatus] = useState("Configure participants to start");
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("generate");
  const [toast, setToast] = useState(null);

  const [multisigAddr, setMultisigAddr] = useState("");
  const [multisigPubkeyData, setMultisigPubkeyData] = useState(null);
  const [multisigBalance, setMultisigBalance] = useState([]);

  const [recipient, setRecipient] = useState(DEFAULT_RECIPIENT);
  const [amount, setAmount] = useState("1000");
  const [unsignedTx, setUnsignedTx] = useState(null);
  const [signedTxs, setSignedTxs] = useState([]);

  const [showConfetti, setShowConfetti] = useState(false);
  const [encPassword, setEncPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // --- Helpers ---
  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };

  const updateStatus = (msg, type = null) => {
    setStatus(msg);
    if (type) showToast(type, msg);
  };

  // Adjust participants array when totalSigners changes
  useEffect(() => {
    setParticipants((prev) => {
      if (totalSigners > prev.length) {
        return [
          ...prev,
          ...Array(totalSigners - prev.length).fill({
            address: "",
            pubKey: "",
            balance: [],
          }),
        ];
      }
      return prev.slice(0, totalSigners);
    });
    if (threshold > totalSigners) setThreshold(totalSigners);
  }, [totalSigners, threshold]);

  const fetchBalance = async (addr) => {
    try {
      return (
        (
          await (
            await fetch(`${REST}/creata/bank/v1beta1/balances/${addr}`)
          ).json()
        ).balances || []
      );
    } catch {
      return [];
    }
  };

  const fetchAccountInfo = async (addr) => {
    const res = await fetch(`${REST}/creata/auth/v1beta1/accounts/${addr}`);
    if (!res.ok) throw new Error("Account not found");
    const data = await res.json();
    return (
      data.account?.base_account ||
      data.account ||
      data.result?.value ||
      data.result
    );
  };

  const updateParticipant = (idx, field, val) => {
    setParticipants((prev) => {
      const n = [...prev];
      n[idx] = { ...n[idx], [field]: val };
      if (field === "address") {
        n[idx].pubKey = "";
        n[idx].balance = [];
      }
      return n;
    });
  };

  const fetchPubKeyFromChain = async (idx) => {
    const addr = participants[idx].address;
    if (!addr) return;
    try {
      setLoading(true);
      setStatus(`Fetching ${addr}...`);
      const acc = await fetchAccountInfo(addr);
      if (!acc?.pub_key?.key) throw new Error("Pubkey not revealed on chain");

      const bal = await fetchBalance(addr);
      setParticipants((p) => {
        const n = [...p];
        n[idx] = { ...n[idx], pubKey: acc.pub_key.key, balance: bal };
        return n;
      });
      updateStatus(`✓ Pubkey fetched for #${idx + 1}`, "success");
    } catch (e) {
      updateStatus(e.message, "error");
    } finally {
      setLoading(false);
    }
  };

  // --- Actions ---
  const createMultisig = useCallback(async () => {
    if (participants.some((p) => !p.address || !p.pubKey))
      return updateStatus("Missing pubkeys", "error");
    if (
      new Set(participants.map((p) => p.address)).size !== participants.length
    )
      return updateStatus("Duplicate addresses", "error");

    try {
      setLoading(true);
      const pubkeys = participants.map((p) => pubkeySecp(p.pubKey));
      const msPub = {
        type: "augusteum/PubKeyMultisigThreshold",
        value: { threshold: String(threshold), pubkeys },
      };

      const addr = pubkeyToAddress(msPub, "creata");
      setMultisigPubkeyData(msPub);
      setMultisigAddr(addr);
      setMultisigBalance(await fetchBalance(addr));
      updateStatus(`✓ Multisig Created: ${addr}`, "success");
    } catch (e) {
      updateStatus(e.message, "error");
    } finally {
      setLoading(false);
    }
  }, [participants, threshold]);

  const generateTx = async () => {
    if (!multisigAddr) return updateStatus("Create multisig first", "error");
    try {
      setLoading(true);
      const acc = await fetchAccountInfo(multisigAddr).catch(() => ({}));

      const txDoc = {
        chain_id: CHAIN_ID,
        account_number: String(acc.account_number || "0"),
        sequence: String(acc.sequence || "0"),
        fee: { amount: [{ denom: "ucta", amount: "0" }], gas: "200000" },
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
        memo: "",
        multisig_pubkey: multisigPubkeyData,
      };

      setUnsignedTx(txDoc);
      updateStatus("✓ Transaction generated!", "success");
    } catch (e) {
      updateStatus(e.message, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleSignatureUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    try {
      setLoading(true);
      const newSigs = [];
      for (const file of files) {
        const json = JSON.parse(await file.text());
        // Accepts both "signer" (from useSigner) and "address"
        const signerAddr = json.signer || json.address;

        if (!signerAddr || !json.signature || !json.bodyBytes) continue;
        
        if (![...signedTxs, ...newSigs].some((s) => s.signer === signerAddr)) {
          newSigs.push({
            signer: signerAddr,
            signature: json.signature,
            bodyBytes: json.bodyBytes,
            pubKey: json.pub_key_base64,
          });
        }
      }
      if (newSigs.length) {
        const updated = [...signedTxs, ...newSigs];
        setSignedTxs(updated);
        updated.length >= threshold
          ? updateStatus("🎉 Ready to broadcast!", "success")
          : updateStatus(
              `Signatures: ${updated.length}/${threshold}`,
              "success"
            );
      }
    } catch (e) {
      updateStatus("Invalid file", "error");
    } finally {
      setLoading(false);
      e.target.value = "";
    }
  };

  const broadcastTx = useCallback(async () => {
    if (signedTxs.length < threshold)
      return updateStatus(`Need ${threshold} signatures`, "error");
      
    if (!multisigPubkeyData || !unsignedTx) 
      return updateStatus("Missing multisig data or tx", "error");

    try {
      setLoading(true);
      updateStatus("Broadcasting...");
      
      const client = await SigningCreataClient.connect(RPC);
      const acc = await fetchAccountInfo(multisigAddr);

      // Create a Map of address -> signature (decoded from base64)
      const sigMap = new Map();
      signedTxs.forEach((t) => {
        sigMap.set(t.signer, fromBase64(t.signature));
      });

      // Construct the Multisig Transaction
      // Note: We use the bodyBytes from the first signature. 
      // All signers must have signed the same bodyBytes for this to work.


      console.log("multisigPubkeyData",multisigPubkeyData);
      console.log("sequence",acc.sequence);
      console.log("fee",unsignedTx.fee);
      console.log("bodyBytes",fromBase64(signedTxs[0].bodyBytes));
      console.log("sigMap",sigMap);


      const tx = makeMultisignedTx(
        multisigPubkeyData,
        acc.sequence,
        unsignedTx.fee,
        fromBase64(signedTxs[0].bodyBytes),
        sigMap
      );

      const res = await client.broadcastTx(TxRaw.encode(tx).finish());
      
      if (res.code !== 0) {
        throw new Error(res.rawLog || res.raw_log || `Error code ${res.code}`);
      }

      setSignedTxs([]);
      setUnsignedTx(null);
      setShowConfetti(true);
      setMultisigBalance(await fetchBalance(multisigAddr));

      setStatus({ txHash: res.transactionHash });
      showToast("success", "🎉 Transaction successful!");

      setTimeout(() => setShowConfetti(false), 5000);
    } catch (e) {
      console.error("Broadcast error:", e);
      updateStatus(`Broadcast failed: ${e.message}`, "error");
    } finally {
      setLoading(false);
    }
  }, [signedTxs, multisigAddr, multisigPubkeyData, unsignedTx, threshold]);

  const handleExistingMultisig = async (e) => {
    const addr = e.target.value.trim();
    setMultisigAddr(addr);
    if (!addr) return;
    try {
      setLoading(true);
      const acc = await fetchAccountInfo(addr);
      if (!acc?.pub_key) throw new Error("Invalid multisig");

      const pkData = acc.pub_key.value || acc.pub_key;
      const th = parseInt(pkData.threshold || 2);
      const keys = pkData.pubkeys || pkData.public_keys || [];

      setTotalSigners(keys.length);
      setThreshold(th);
      setMultisigPubkeyData({
        type: "augusteum/PubKeyMultisigThreshold",
        value: {
          threshold: String(th),
          pubkeys: keys.map((k) => pubkeySecp(k.key || k.value)),
        },
      });
      setMultisigBalance(await fetchBalance(addr));
      updateStatus(`✓ Loaded Multisig`, "success");
    } catch (err) {
      updateStatus("Failed to load multisig", "error");
    } finally {
      setLoading(false);
    }
  };

  const copyUnsignedTx = () => {
    if (unsignedTx) {
      navigator.clipboard.writeText(JSON.stringify(unsignedTx, null, 2));
      showToast("success", "Copied!");
    }
  };

  const downloadUnsignedTx = () => {
    if (!unsignedTx) return;
    if (!encPassword) return updateStatus("Password required", "error");

    try {
      const ct = CryptoJS.AES.encrypt(
        JSON.stringify(unsignedTx, null, 2),
        encPassword
      ).toString();

      const url = URL.createObjectURL(
        new Blob([JSON.stringify({ algo: "AES", ciphertext: ct })], {
          type: "application/json",
        })
      );

      const link = document.createElement("a");
      link.href = url;
      // Appends full multisig address to filename
      link.download = `unsigned-tx-${multisigAddr}.enc.json`;

      link.click();
      URL.revokeObjectURL(url);
      updateStatus("Downloaded", "success");
    } catch {
      updateStatus("Encryption failed", "error");
    }
  };

  return {
    totalSigners,
    setTotalSigners,
    threshold,
    setThreshold,
    participants,
    updateParticipant,
    status,
    loading,
    activeTab,
    setActiveTab,
    multisigAddr,
    setMultisigAddr,
    multisigPubkeyData,
    unsignedTx,
    signedTxs,
    setSignedTxs,
    recipient,
    setRecipient,
    amount,
    setAmount,
    showConfetti,
    setShowConfetti,
    toast,
    setToast,
    multisigBalance,
    encPassword,
    setEncPassword,
    showPassword,
    setShowPassword,
    fetchPubKeyFromChain,
    createMultisig,
    handleExistingMultisig,
    generateTx,
    copyUnsignedTx,
    downloadUnsignedTx,
    handleSignatureUpload,
    broadcastTx,
  };
};