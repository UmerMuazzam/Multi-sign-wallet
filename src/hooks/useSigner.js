import { useState, useEffect } from "react";
import CryptoJS from "crypto-js";

export const useSigner = () => {
  const [unsignedTxJson, setUnsignedTxJson] = useState("");
  const [parsedTx, setParsedTx] = useState(null);
  const [walletAddress, setWalletAddress] = useState("");
  const [signature, setSignature] = useState(null);

  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("Checking wallet connection...");
  const [toast, setToast] = useState(null);

  const [isEncrypted, setIsEncrypted] = useState(false);
  const [encryptedContent, setEncryptedContent] = useState(null);
  const [decryptionPassword, setDecryptionPassword] = useState("");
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

  // --- Connectivity ---
  const connectWallet = async (isAuto = false) => {
    if (!window.creatachain)
      return !isAuto && updateStatus("Extension not found", "error");

    try {
      if (!isAuto) {
        setLoading(true);
        setStatus("Connecting...");
      }

      const res = await window.creatachain.request({
        method: "requestAccounts",
      });
      const accounts = res.accounts || res;

      if (accounts?.[0]) {
        const addr = accounts[0].address || accounts[0];
        setWalletAddress(addr);
        setStatus(`✓ Connected: ${addr}`);
        if (!isAuto) showToast("success", "Wallet connected!");
      } else throw new Error("No accounts found");
    } catch (err) {
      if (!isAuto) updateStatus(`Connection failed: ${err.message}`, "error");
    } finally {
      if (!isAuto) setLoading(false);
    }
  };

  const disconnectWallet = async () => {
    try {
      if (window.creatachain) await window.creatachain.disconnect();
      setWalletAddress("");
      setSignature(null);
      updateStatus("Wallet disconnected", "info");
    } catch (e) {
      showToast("error", "Disconnect failed");
    }
  };

  // --- Event Listener & Initialization ---
  useEffect(() => {
    // Handler for account changes
    const handleAccountsChanged = (accounts) => {
      // Normalize accounts (handle array or object wrapper)
      const accs = accounts.accounts || accounts;

      if (accs && accs.length > 0) {
        const addr = accs[0].address || accs[0];
        setWalletAddress(addr);
        setSignature(null); // Clear signature as it belongs to old account
        updateStatus(`✓ Connected: ${addr}`);
        showToast("info", "Account changed");
        setParsedTx(null);
        setUnsignedTxJson(null);
      } else {
        // Empty array usually means disconnect
        setWalletAddress("");
        setSignature(null);
        setStatus("Please connect your wallet");
      }
    };

    const init = async () => {
      if (window.creatachain) {
        // 1. Setup Listener
        window.creatachain.on("accountsChanged", handleAccountsChanged);

        // 2. Check initial connection
        if (await window.creatachain.isConnected()) {
          connectWallet(true);
        } else {
          setStatus("Please connect your wallet");
        }
      } else {
        setStatus("Extension not found");
      }
      setLoading(false);
    };

    // Delay slightly to ensure extension injection
    const timer = setTimeout(init, 500);

    // Cleanup listener on unmount
    return () => {
      clearTimeout(timer);
      if (window.creatachain) {
        window.creatachain.removeListener(
          "accountsChanged",
          handleAccountsChanged
        );
      }
    };
  }, []);

  // --- Parsing & Encryption ---
  const validateAndSetTx = (tx) => {
    if (
      !tx.chain_id ||
      !tx.account_number ||
      !tx.sequence ||
      !tx.fee ||
      !tx.msgs
    )
      throw new Error("Invalid transaction format");
    setParsedTx(tx);
    setUnsignedTxJson(JSON.stringify(tx, null, 2));
    setIsEncrypted(false);
    updateStatus("✓ Ready to sign!", "success");
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setParsedTx(null);
    setIsEncrypted(false);
    setEncryptedContent(null);

    try {
      const text = await file.text();
      setUnsignedTxJson(text);
      const json = JSON.parse(text);

      if (json.ciphertext && json.algo === "AES") {
        setIsEncrypted(true);
        setEncryptedContent(json.ciphertext);
        updateStatus("🔒 Encrypted file. Enter password.", "info");
      } else {
        validateAndSetTx(json);
      }
    } catch (err) {
      updateStatus(`Error: ${err.message}`, "error");
    }
  };

  const decryptTransaction = () => {
    if (!decryptionPassword) return showToast("error", "Enter password");
    try {
      const bytes = CryptoJS.AES.decrypt(encryptedContent, decryptionPassword);
      const str = bytes.toString(CryptoJS.enc.Utf8);
      if (!str) throw new Error("Bad password");
      validateAndSetTx(JSON.parse(str));
    } catch {
      updateStatus("Decryption failed", "error");
    }
  };

  const parseTransactionManual = () => {
    if (!unsignedTxJson.trim())
      return updateStatus("Paste JSON first", "error");
    try {
      const tx = JSON.parse(unsignedTxJson);
      tx.ciphertext
        ? (setIsEncrypted(true), setEncryptedContent(tx.ciphertext))
        : validateAndSetTx(tx);
    } catch (e) {
      updateStatus(`Invalid JSON: ${e.message}`, "error");
    }
  };

  // --- Signing ---
  const signTransaction = async () => {
    if (!walletAddress || !parsedTx)
      return updateStatus("Connect wallet & parse TX first", "error");
    if (!window.creatachain) return showToast("error", "Extension missing");

    try {
      setLoading(true);
      setStatus("Approve in extension...");

      const params = {
        to: parsedTx.msgs[0].value.to_address,
        from: parsedTx.msgs[0].value.from_address,
        amount: parsedTx.msgs[0].value.amount[0].amount,
        memo: parsedTx.memo || "",
      };

      const res = await window.creatachain.request({
        method: "zenith_signTx",
        params: params,
      });

      if (res?.success && res?.signedData) {
        const pk = res.signedData.pub_key;

        // Ensure pub_key is converted from object {0:3, 1:200} to array [3, 200]
        setSignature({
          ...res.signedData,
          pub_key:
            typeof pk === "object" && !Array.isArray(pk)
              ? Object.values(pk)
              : pk,
        });
        updateStatus("✓ Transaction signed!", "success");
      } else throw new Error(res?.message || "Signing failed");
    } catch (err) {
      updateStatus(`Signing failed: ${err.message}`, "error");
    } finally {
      setLoading(false);
    }
  };

  const downloadSignature = () => {
    if (!signature) return;

    // Use the 'signer' field from the signature object for the filename
    const signerAddress = signature.signer || "unknown";

    const url = URL.createObjectURL(
      new Blob([JSON.stringify(signature, null, 2)], {
        type: "application/json",
      })
    );

    const link = document.createElement("a");
    link.href = url;
    link.download = `signed-tx-${signerAddress}.json`;

    link.click();
    URL.revokeObjectURL(url);
    showToast("success", "Downloaded!");
  };

  const copySignature = () => {
    if (signature) {
      navigator.clipboard.writeText(JSON.stringify(signature, null, 2));
      showToast("success", "Copied!");
    }
  };

  return {
    unsignedTxJson,
    setUnsignedTxJson,
    parsedTx,
    setParsedTx,
    walletAddress,
    signature,
    loading,
    status,
    toast,
    setToast,
    isEncrypted,
    decryptionPassword,
    setDecryptionPassword,
    showPassword,
    setShowPassword,
    connectWallet: () => connectWallet(false),
    disconnectWallet,
    handleFileUpload,
    decryptTransaction,
    parseTransactionManual,
    signTransaction,
    downloadSignature,
    copySignature,
  };
};
