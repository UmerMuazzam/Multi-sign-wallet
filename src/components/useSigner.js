// hooks/useSigner.js
import { useState } from "react";
import { Secp256k1HdWallet } from "@creatajs/amino";
import { SigningCreataClient } from "@creatajs/stargate";
import { toBase64 } from "@creatajs/encoding";
import { stringToPath } from "@creatajs/crypto";
import CryptoJS from "crypto-js";

const aminoToProto = (msg) => ({
  typeUrl: "/creata.bank.v1beta1.MsgSend",
  value: {
    fromAddress: msg.value.from_address,
    toAddress: msg.value.to_address,
    amount: msg.value.amount,
  },
});

export const useSigner = () => {
  const [mnemonic, setMnemonic] = useState("");
  const [unsignedTxJson, setUnsignedTxJson] = useState("");
  const [parsedTx, setParsedTx] = useState(null);
  const [wallet, setWallet] = useState(null);
  const [walletAddress, setWalletAddress] = useState("");
  const [signature, setSignature] = useState(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(
    "Enter your mnemonic and unsigned transaction"
  );
  const [toast, setToast] = useState(null);

  // Encryption State
  const [isEncrypted, setIsEncrypted] = useState(false);
  const [encryptedContent, setEncryptedContent] = useState(null);
  const [decryptionPassword, setDecryptionPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const showToast = (type, message, duration = 4000) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), duration);
  };

  const loadWallet = async () => {
    if (!mnemonic.trim()) {
      setStatus("❌ Please enter your mnemonic");
      showToast("error", "Mnemonic is required");
      return;
    }

    try {
      setLoading(true);
      setStatus("Loading wallet from mnemonic...");

      const pathString = `m/44'/118'/0'/0/0`;
      const hdPath = stringToPath(pathString);
      const walletInstance = await Secp256k1HdWallet.fromMnemonic(
        mnemonic.trim(),
        {
          prefix: "creata",
          hdPaths: [hdPath],
        }
      );

      const [account] = await walletInstance.getAccounts();
      setWallet(walletInstance);
      setWalletAddress(account.address);
      setStatus(`✓ Wallet loaded: ${account.address}`);
      showToast("success", `Wallet loaded successfully!`);
    } catch (error) {
      setStatus(`❌ Error loading wallet: ${error.message}`);
      showToast("error", `Failed to load wallet: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const validateAndSetTx = (txObj) => {
    try {
      if (
        !txObj.chain_id ||
        !txObj.account_number ||
        !txObj.sequence ||
        !txObj.fee ||
        !txObj.msgs
      ) {
        throw new Error("Invalid transaction format. Missing required fields.");
      }
      setParsedTx(txObj);
      setUnsignedTxJson(JSON.stringify(txObj, null, 2));
      setIsEncrypted(false);
      setStatus("✓ Transaction decrypted, validated and ready to sign!");
      showToast("success", "Transaction ready to sign");
    } catch (e) {
      throw e;
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setParsedTx(null);
    setIsEncrypted(false);
    setEncryptedContent(null);
    setDecryptionPassword("");

    try {
      const text = await file.text();
      setUnsignedTxJson(text);
      showToast("success", "File uploaded successfully!");

      try {
        const json = JSON.parse(text);
        if (json.ciphertext && json.algo === "AES") {
          setIsEncrypted(true);
          setEncryptedContent(json.ciphertext);
          setStatus("🔒 Encrypted file detected. Please enter password.");
          showToast("info", "File is encrypted. Password required.");
          return;
        }
        validateAndSetTx(json);
      } catch (parseError) {
        if (parseError.message.includes("Invalid transaction format")) {
          setStatus(`❌ Invalid Format: ${parseError.message}`);
          showToast("error", parseError.message);
        } else {
          setStatus(`❌ Error parsing JSON: ${parseError.message}`);
          showToast("error", "Invalid JSON file");
        }
      }
    } catch (error) {
      showToast("error", `Failed to read file: ${error.message}`);
    }
  };

  const decryptTransaction = () => {
    if (!decryptionPassword) {
      showToast("error", "Please enter the password");
      return;
    }
    try {
      const bytes = CryptoJS.AES.decrypt(encryptedContent, decryptionPassword);
      const originalText = bytes.toString(CryptoJS.enc.Utf8);
      if (!originalText) throw new Error("Wrong password or corrupted file");
      const tx = JSON.parse(originalText);
      validateAndSetTx(tx);
    } catch (error) {
      setStatus("❌ Decryption failed. Wrong password?");
      showToast("error", "Decryption failed. Check password.");
    }
  };

  const parseTransactionManual = () => {
    if (!unsignedTxJson.trim()) {
      setStatus("❌ Please paste the unsigned transaction JSON");
      showToast("error", "Transaction JSON is required");
      return;
    }
    try {
      const tx = JSON.parse(unsignedTxJson);
      if (tx.ciphertext && tx.algo === "AES") {
        setIsEncrypted(true);
        setEncryptedContent(tx.ciphertext);
        setStatus("🔒 Encrypted content detected. Please enter password.");
        return;
      }
      validateAndSetTx(tx);
    } catch (error) {
      setStatus(`❌ Error parsing transaction: ${error.message}`);
      showToast("error", `Invalid JSON: ${error.message}`);
      setParsedTx(null);
    }
  };

  const signTransaction = async () => {
    if (!wallet) {
      setStatus("❌ Please load your wallet first");
      showToast("error", "Wallet not loaded");
      return;
    }
    if (!parsedTx) {
      setStatus("❌ Please parse the transaction first");
      showToast("error", "Transaction not parsed");
      return;
    }

    try {
      setLoading(true);
      setStatus("Signing transaction...");
      showToast("info", "Signing in progress...");

      const client = await SigningCreataClient.offline(wallet);
      const { bodyBytes, signatures } = await client.sign(
        walletAddress,
        parsedTx.msgs.map(aminoToProto),
        parsedTx.fee,
        parsedTx.memo || "",
        {
          accountNumber: parseInt(parsedTx.account_number),
          sequence: parseInt(parsedTx.sequence),
          chainId: parsedTx.chain_id,
        }
      );

      console.log("walletAddress", walletAddress);
      console.log("msgs", parsedTx.msgs.map(aminoToProto));
      console.log("fee", parsedTx.fee);
      console.log("parsedTx", parsedTx.memo);
      console.log("signer data", {
        accountNumber: parseInt(parsedTx.account_number),
        sequence: parseInt(parsedTx.sequence),
        chainId: parsedTx.chain_id,
      });

      console.log("bodyBytes", bodyBytes);
      console.log("signatures", signatures);

      const signatureData = {
        signer: walletAddress,
        signature: toBase64(signatures[0]),
        bodyBytes: toBase64(bodyBytes),
        pub_key: (await wallet.getAccounts())[0].pubkey,
        pub_key_base64: toBase64((await wallet.getAccounts())[0].pubkey),
      };

      setSignature(signatureData);
      setStatus(`✓ Transaction signed successfully by ${walletAddress}`);
      showToast(
        "success",
        "🎉 Transaction signed! You can now download or copy the signature."
      );
    } catch (error) {
      setStatus(`❌ Error signing transaction: ${error.message}`);
      showToast("error", `Signing failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const downloadSignature = () => {
    if (!signature) return;
    const dataStr = JSON.stringify(signature, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `signature-${signature.signer}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showToast("success", "Signature downloaded!");
  };

  const copySignature = () => {
    if (!signature) return;
    navigator.clipboard.writeText(JSON.stringify(signature, null, 2));
    showToast("success", "Signature copied to clipboard!");
  };

  return {
    mnemonic,
    setMnemonic,
    unsignedTxJson,
    setUnsignedTxJson,
    parsedTx,
    setParsedTx,
    wallet,
    walletAddress,
    signature,
    loading,
    status,
    toast,
    isEncrypted,
    decryptionPassword,
    setDecryptionPassword,
    showPassword,
    setShowPassword,
    loadWallet,
    handleFileUpload,
    decryptTransaction,
    parseTransactionManual,
    signTransaction,
    downloadSignature,
    copySignature,
  };
};
