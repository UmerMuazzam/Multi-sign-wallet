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

// Helpers
const pubkeySecp = (key) => ({ type: "augusteum/PubKeySecp256k1", value: key });
export const formatBal = (b) =>
  b?.length ? (parseInt(b[0]?.amount || 0) / 1e6).toFixed(6) : null;

export const useMultisig = () => {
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

  // --- Effects ---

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

  // --- Helpers & API ---

  const fetchBalance = async (addr) => {
    try {
      const res = await fetch(`${REST}/creata/bank/v1beta1/balances/${addr}`);
      const data = res.ok ? await res.json() : {};
      return data.balances || [];
    } catch {
      return [];
    }
  };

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
        throw new Error(
          "No transaction history found, do atleast one tx (Pubkey not revealed)"
        );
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

        if (signedTxs.find((s) => s.signer === sigData.signer)) {
          setToast({ type: "error", message: "Signer already uploaded" });
          continue;
        }

        if (signedTxs.find((s) => s.signature === sigData.signature)) {
          setToast({
            type: "error",
            message: "This signature already uploaded",
          });
          continue;
        }

        if (newSignatures.find((s) => s.signature === sigData.signature)) {
          setToast({
            type: "error",
            message: "Duplicate signature in upload batch",
          });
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

      if (!account || !account.pub_key)
        throw new Error("Invalid multisig or pubkey not revealed");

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

  return {
    // State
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
    // Functions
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
