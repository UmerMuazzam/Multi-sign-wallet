import { useState, useCallback, useEffect } from "react";
import { fromBase64 } from "@creatajs/encoding";
import { makeMultisignedTx, SigningCreataClient } from "@creatajs/stargate";
import { TxRaw } from "creatajs-types/creata/tx/v1beta1/tx";
import { pubkeyToAddress } from "@creatajs/amino";
import ioCreata from "io-creata-js";
import CryptoJS from "crypto-js";

const CHAIN_ID = "local-testnet";
const REST = "https://node.testnet.creatachain.com";
const RPC = "https://testnet.zen.ry.srv.creatachain.com";
const DEFAULT_RECIPIENT = "creata12eecqmz9dpuc5r2dmye5h88y66ag3ja5vdxffu";

const STATIC_PASSWORD = import.meta.env.VITE_ENCRYPTION_KEY;

// Initialize Network Instance
const creataNode = ioCreata.network(REST, CHAIN_ID);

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
    Array(3).fill({ address: "", pubKey: "", balance: [], isValid: true })
  );

  const [status, setStatus] = useState("Configure participants to start");
  const [loading, setLoading] = useState(false);
  const [isBroadcasting, setIsBroadcasting] = useState(false);
  const [activeTab, setActiveTab] = useState("generate");
  const [toast, setToast] = useState(null);

  const [multisigAddr, setMultisigAddr] = useState("");
  const [multisigPubkeyData, setMultisigPubkeyData] = useState(null);
  const [multisigBalance, setMultisigBalance] = useState([]);

  const [recipient, setRecipient] = useState(DEFAULT_RECIPIENT);
  const [amount, setAmount] = useState("0");
  const [unsignedTx, setUnsignedTx] = useState(null);
  const [signedTxs, setSignedTxs] = useState([]);

  const [showConfetti, setShowConfetti] = useState(false);

  // --- Helpers ---

  // Validation Helper
  const validateAddress = useCallback((addr) => {
    if (!addr) return false;
    try {
      const { bech32 } = creataNode.validateAddress(addr);
      return bech32;
    } catch (e) {
      return false;
    }
  }, []);

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };

  const updateStatus = (msg, type = null) => {
    setStatus(msg);
    if (type) showToast(type, msg);
  };

  // --- NEW: Reset Helper ---
  const resetState = useCallback(() => {
    setTotalSigners(3);
    setThreshold(2);
    setParticipants(
      Array(3).fill({ address: "", pubKey: "", balance: [], isValid: true })
    );
    setMultisigAddr("");
    setMultisigPubkeyData(null);
    setMultisigBalance([]);
    setUnsignedTx(null);
    setSignedTxs([]);
    setAmount("0");
    setStatus("Configure participants to start");
    setLoading(false);
  }, []);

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
            isValid: true,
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
      const p = { ...n[idx], [field]: val };

      if (field === "address") {
        p.pubKey = "";
        p.balance = [];
        p.isValid = val === "" || validateAddress(val);
      }

      n[idx] = p;
      return n;
    });
  };

  // Update the function signature to accept manualAddr
  const fetchPubKeyFromChain = async (idx, manualAddr = null) => {
    // Priority: Use the manual address passed from onChange,
    // fallback to state (participants[idx].address) for button clicks/onBlur
    const addr = manualAddr !== null ? manualAddr : participants[idx].address;

    if (!addr) return;

    // 1. Validate Format
    if (!validateAddress(addr)) {
      updateStatus(`Participant ${idx + 1}: Invalid address format`, "error");
      return;
    }

    try {
      setLoading(true);
      setStatus(`Fetching ${addr}...`);
      const acc = await fetchAccountInfo(addr);

      // 2. CHECK: Is this a Multisig Address?
      const pkType = acc?.pub_key?.type || acc?.pub_key?.["@type"] || "";
      if (pkType.toLowerCase().includes("multisig")) {
        throw new Error(
          "Oops! Multisig address detected. Please enter a normal wallet address instead."
        );
      }

      // 3. CHECK: Does the normal PubKey exist?
      if (!acc?.pub_key?.key) {
        throw new Error("Pubkey not revealed on chain");
      }

      const bal = await fetchBalance(addr);

      setParticipants((p) => {
        const n = [...p];
        n[idx] = { ...n[idx], pubKey: acc.pub_key.key, balance: bal };
        return n;
      });
      updateStatus(
        `Public key fetched successfully for signer #${idx + 1}`,
        "success"
      );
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

    if (participants.some((p) => !p.isValid))
      return updateStatus("Please fix invalid addresses", "error");

    if (
      new Set(participants.map((p) => p.address)).size !== participants.length
    )
      return updateStatus(
        "Duplicate addresses detected. Each multisig signer must use a unique address.",
        "error"
      );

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
      updateStatus(`✓ Multisig : ${addr}`, "success");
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
        memo: "Multi sign tx",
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

        // 1. Validate Address Format
        if (signerAddr && !validateAddress(signerAddr)) {
          throw new Error(`Wrong address found in file: ${signerAddr}`);
        }

        // 2. Validate File Content
        if (!signerAddr || !json.signature || !json.bodyBytes) {
          throw new Error(`Invalid signature file: ${file.name}`);
        }

        // 3. Check for Duplicates
        // Check if this signer is already in the submitted list OR the currently processing list
        const isDuplicate = [...signedTxs, ...newSigs].some(
          (s) => s.signer === signerAddr
        );

        if (isDuplicate) {
          throw new Error(`Signature already added for: ${signerAddr}`);
        }

        // If checks pass, add to queue
        newSigs.push({
          signer: signerAddr,
          signature: json.signature,
          bodyBytes: json.bodyBytes,
          pubKey: json.pub_key_base64,
        });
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
      // Shows "Duplicate signature...", "Wrong address...", etc.
      updateStatus(e.message || "Invalid file", "error");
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
      setIsBroadcasting(true); // 2. SET TRUE HERE
      updateStatus("Broadcasting...");

      const client = await SigningCreataClient.connect(RPC);
      const acc = await fetchAccountInfo(multisigAddr);

      const sigMap = new Map();
      signedTxs.forEach((t) => {
        sigMap.set(t.signer, fromBase64(t.signature));
      });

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
      setIsBroadcasting(false);
    }
  }, [signedTxs, multisigAddr, multisigPubkeyData, unsignedTx, threshold]);

  const handleExistingMultisig = async (e) => {
    const addr = e.target.value.trim();
    setMultisigAddr(addr);

    if (!addr) {
      setMultisigPubkeyData(null);
      return;
    }

    if (!validateAddress(addr)) {
      setMultisigPubkeyData(null);
      return;
    }

    try {
      setLoading(true);
      const acc = await fetchAccountInfo(addr);

      if (!acc?.pub_key) {
        throw new Error("Address not found or has no history");
      }

      const pkType = acc.pub_key.type || acc.pub_key["@type"] || "";

      // Strict check for multisig key type
      if (!pkType.includes("/creata.crypto.multisig.LegacyAminoPubKey")) {
        throw new Error(
          "Oops! This address doesn’t belong to a multisig account. Try entering a multisig address instead."
        );
      }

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
      setMultisigPubkeyData(null);
      updateStatus(err.message, "error");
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

    if (!STATIC_PASSWORD) {
      return updateStatus("Encryption key not found in env", "error");
    }

    try {
      const ct = CryptoJS.AES.encrypt(
        JSON.stringify(unsignedTx, null, 2),
        STATIC_PASSWORD
      ).toString();

      const url = URL.createObjectURL(
        new Blob([JSON.stringify({ algo: "AES", ciphertext: ct })], {
          type: "application/json",
        })
      );

      const link = document.createElement("a");
      link.href = url;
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
    validateAddress,
    resetState, // <--- Exported function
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
    fetchPubKeyFromChain,
    createMultisig,
    handleExistingMultisig,
    generateTx,
    copyUnsignedTx,
    downloadUnsignedTx,
    handleSignatureUpload,
    broadcastTx,
    isBroadcasting
  };
};
