import { useState, useEffect } from "react";
import {
  Camera,
  Package,
  Shield,
  AlertCircle,
  CheckCircle,
  Loader,
} from "lucide-react";
import { CONTRACT_ABI } from "./abis/ProductRegistry";
import { catena } from "@creatachain/cat3";

const CONTRACT_ADDRESS = "0x3a8af02dB6F09B4b6239A0DA388953217DfE3801";

export default function ProductAuthDApp() {
  const [web3, setWeb3] = useState(null);
  const [contract, setContract] = useState(null);
  const [account, setAccount] = useState("");
  const [activeTab, setActiveTab] = useState("manufacturer");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  const [productId, setProductId] = useState("");
  const [productTitle, setProductTitle] = useState("");
  const [productPrice, setProductPrice] = useState("");
  const [qrCode, setQrCode] = useState("");

  const [verifyId, setVerifyId] = useState("");
  const [productInfo, setProductInfo] = useState(null);
  const [qrFile, setQrFile] = useState(null);

  useEffect(() => {
    initWeb3();
    loadJsQR();
    const urlParams = new URLSearchParams(window.location.search);
    const verifyParam = urlParams.get("verify");
    if (verifyParam) {
      setActiveTab("consumer");
      setVerifyId(verifyParam);
    }
  }, []);

  const loadJsQR = () => {
    if (!window.jsQR) {
      const script = document.createElement("script");
      script.src = "https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js";
      script.async = true;
      document.body.appendChild(script);
    }
  };

  const initWeb3 = async () => {
    try {
      if (window.ethereum) {
        // Load Web3 from CDN
        if (!window.Web3) {
          const script = document.createElement("script");
          script.src =
            "https://cdn.jsdelivr.net/npm/web3@1.8.0/dist/web3.min.js";
          script.async = true;
          document.body.appendChild(script);

          await new Promise((resolve, reject) => {
            script.onload = resolve;
            script.onerror = reject;
          });
        }

        const web3Instance = new window.Web3(
          "https://consensus.testnet.cvm.creatachain.com"
        );
        setWeb3(web3Instance);

        const contractInstance = new web3Instance.eth.Contract(
          CONTRACT_ABI,
          CONTRACT_ADDRESS
        );
        setContract(contractInstance);

        setMessage({ type: "success", text: "Web3 initialized successfully!" });
      } else {
        setMessage({ type: "error", text: "Please install MetaMask" });
      }
    } catch (error) {
      console.error("Web3 error:", error);
      setMessage({ type: "error", text: "Failed to initialize Web3" });
    }
  };

  const connectWallet = async () => {
    try {
      setLoading(true);
      const { accounts } = await window.creatachain.request({
        method: "requestAccounts",
      });
      setAccount(accounts[0].hexAddress);
      setMessage({ type: "success", text: "Wallet connected!" });
    } catch (error) {
      setMessage({ type: "error", text: "Failed to connect wallet" });
    } finally {
      setLoading(false);
    }
  };

  const generateQRCode = (id) => {
    const qrData = `${window.location.origin}?verify=${id}`;
    return `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(
      qrData
    )}`;
  };

  const downloadQRCode = async (qrUrl, productId) => {
    try {
      const response = await fetch(qrUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `product-${productId}-qr.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Download error:", error);
    }
  };

  const registerProduct = async () => {
    if (!contract || !account) {
      setMessage({ type: "error", text: "Please connect your wallet first" });
      return;
    }

    if (!productId || !productTitle || !productPrice) {
      setMessage({ type: "error", text: "Please fill all fields" });
      return;
    }

    try {
      setLoading(true);
      setMessage({ type: "info", text: "Registering product..." });

      const priceInWei = web3.utils.toWei(productPrice, "ether");

      const iface = new catena.Interface(CONTRACT_ABI);
      const data = iface.encodeFunctionData("registerProduct", [
        productId,
        productTitle,
        priceInWei,
      ]);

      const params = {
        from: account,
        to: CONTRACT_ADDRESS,
        data: data,
        amount: 0,
      };

      await window.creatachain.request({
        method: "sendTransaction",
        params: params,
      });

      // await contract.methods
      //   .registerProduct(productId, productTitle, priceInWei)
      //   .send({ from: account });

      const qrUrl = generateQRCode(productId);
      setQrCode(qrUrl);

      // Automatically download QR code
      await downloadQRCode(qrUrl, productId);

      setMessage({
        type: "success",
        text: "Product registered and QR code downloaded!",
      });
      setProductId("");
      setProductTitle("");
      setProductPrice("");
    } catch (error) {
      console.log(error);
      setMessage({
        type: "error",
        text: error.message || "Registration failed",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleQRUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setQrFile(file);
      setLoading(true);
      setMessage({ type: "info", text: "Scanning QR code..." });
      setProductInfo(null);

      const reader = new FileReader();
      reader.onload = async (event) => {
        try {
          const img = new Image();
          img.src = event.target.result;
          img.onload = async () => {
            const canvas = document.createElement("canvas");
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext("2d");
            ctx.drawImage(img, 0, 0);

            const imageData = ctx.getImageData(
              0,
              0,
              canvas.width,
              canvas.height
            );
            const code = window.jsQR(
              imageData.data,
              imageData.width,
              imageData.height
            );

            if (code) {
              try {
                const url = new URL(code.data);
                const productId = url.searchParams.get("verify");
                if (productId) {
                  setVerifyId(productId);
                  setMessage({
                    type: "success",
                    text: "QR code scanned! Verifying product...",
                  });

                  // Automatically verify the product after scanning
                  await verifyProductById(productId);
                } else {
                  // QR code doesn't contain valid product verification data
                  setProductInfo({ exists: false });
                  setMessage({
                    type: "error",
                    text: "Invalid QR code! This is not an authentic product verification code.",
                  });
                  setLoading(false);
                }
              } catch (urlError) {
                // QR code data is not a valid URL
                setProductInfo({ exists: false });
                setMessage({
                  type: "error",
                  text: "Invalid QR code format! This might be a fake product.",
                });
                setLoading(false);
              }
            } else {
              // Could not decode QR code from image
              setProductInfo({ exists: false });
              setMessage({
                type: "error",
                text: "Unable to read QR code! This might be a fake or damaged QR code.",
              });
              setLoading(false);
            }
          };
          img.onerror = () => {
            setProductInfo({ exists: false });
            setMessage({
              type: "error",
              text: "Failed to load image. Please try a different file.",
            });
            setLoading(false);
          };
        } catch (error) {
          console.error("QR scan error:", error);
          setProductInfo({ exists: false });
          setMessage({
            type: "error",
            text: "QR code scanning failed! This might be a fake product.",
          });
          setLoading(false);
        }
      };
      reader.onerror = () => {
        setProductInfo({ exists: false });
        setMessage({
          type: "error",
          text: "Failed to read file. Please try again.",
        });
        setLoading(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const verifyProductById = async (id) => {
    if (!contract) {
      setMessage({ type: "error", text: "Web3 not initialized" });
      setLoading(false);
      return;
    }

    try {
      const result = await contract.methods.verifyProduct(id).call();

      if (result.exists) {
        const priceInEth = web3.utils.fromWei(result.price, "ether");
        setProductInfo({
          exists: true,
          title: result.title,
          price: priceInEth,
          manufacturer: result.manufacturer,
          timestamp: new Date(Number(result.timestamp) * 1000).toLocaleString(),
        });
        setMessage({ type: "success", text: "Product is authentic!" });
      } else {
        setProductInfo({ exists: false });
        setMessage({
          type: "error",
          text: "Product not found! This might be fake.",
        });
      }
    } catch (error) {
      setProductInfo({ exists: false });
      setMessage({ type: "error", text: "Product not found on blockchain" });
    } finally {
      setLoading(false);
    }
  };

  const verifyProduct = async () => {
    if (!contract) {
      setMessage({ type: "error", text: "Web3 not initialized" });
      return;
    }

    if (!verifyId) {
      setMessage({ type: "error", text: "Enter product ID" });
      return;
    }

    setLoading(true);
    setMessage({ type: "info", text: "Verifying product..." });

    await verifyProductById(verifyId);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Shield className="w-10 h-10 text-indigo-600" />
              <div>
                <h1 className="text-2xl font-bold text-gray-800">
                  Product Authentication
                </h1>
                <p className="text-sm text-gray-600">
                  Blockchain-powered verification
                </p>
              </div>
            </div>
            {!account ? (
              <button
                onClick={connectWallet}
                disabled={loading}
                className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition disabled:opacity-50 flex items-center gap-2"
              >
                {loading && <Loader className="w-4 h-4 animate-spin" />}
                Connect Wallet
              </button>
            ) : (
              <div className="text-sm">
                <p className="text-gray-600">Connected</p>
                <p className="font-mono text-xs">
                  {account.slice(0, 6)}...{account.slice(-4)}
                </p>
              </div>
            )}
          </div>
        </div>

        {message.text && (
          <div
            className={`p-4 rounded-lg mb-6 flex items-center gap-2 ${
              message.type === "success"
                ? "bg-green-100 text-green-800"
                : message.type === "error"
                ? "bg-red-100 text-red-800"
                : "bg-blue-100 text-blue-800"
            }`}
          >
            {message.type === "success" ? (
              <CheckCircle className="w-5 h-5" />
            ) : (
              <AlertCircle className="w-5 h-5" />
            )}
            <span>{message.text}</span>
          </div>
        )}

        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="flex border-b">
            <button
              onClick={() => setActiveTab("manufacturer")}
              className={`flex-1 py-4 px-6 font-semibold transition flex items-center justify-center gap-2 ${
                activeTab === "manufacturer"
                  ? "bg-indigo-600 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              <Package className="w-5 h-5" />
              Manufacturer
            </button>
            <button
              onClick={() => setActiveTab("consumer")}
              className={`flex-1 py-4 px-6 font-semibold transition flex items-center justify-center gap-2 ${
                activeTab === "consumer"
                  ? "bg-indigo-600 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              <Camera className="w-5 h-5" />
              Consumer
            </button>
          </div>

          <div className="p-6">
            {activeTab === "manufacturer" ? (
              <div>
                <h2 className="text-xl font-bold mb-4 text-gray-800">
                  Register Product
                </h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Product ID
                    </label>
                    <input
                      type="number"
                      value={productId}
                      onChange={(e) => setProductId(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      placeholder="Enter unique product ID"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Product Title
                    </label>
                    <input
                      type="text"
                      value={productTitle}
                      onChange={(e) => setProductTitle(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      placeholder="Enter product name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Price (ETH)
                    </label>
                    <input
                      type="number"
                      step="0.001"
                      value={productPrice}
                      onChange={(e) => setProductPrice(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      placeholder="Enter price in ETH"
                    />
                  </div>
                  <button
                    onClick={registerProduct}
                    disabled={loading || !account}
                    className="w-full py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {loading && <Loader className="w-5 h-5 animate-spin" />}
                    Register Product
                  </button>
                </div>

                {qrCode && (
                  <div className="mt-6 p-4 bg-gray-50 rounded-lg text-center">
                    <h3 className="text-lg font-semibold mb-3 text-gray-800">
                      QR Code Generated
                    </h3>
                    <img
                      src={qrCode}
                      alt="Product QR Code"
                      className="mx-auto mb-3"
                    />
                    <p className="text-sm text-gray-600 mb-3">
                      Print and attach this QR code to your product
                    </p>
                    <a
                      href={qrCode}
                      download={`product-${productId}-qr.png`}
                      className="inline-block px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
                    >
                      Download QR Code
                    </a>
                  </div>
                )}
              </div>
            ) : (
              <div>
                <h2 className="text-xl font-bold mb-4 text-gray-800">
                  Verify Product
                </h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Scan QR Code to Verify
                    </label>
                    <div className="flex items-center justify-center w-full">
                      <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-indigo-300 border-dashed rounded-lg cursor-pointer bg-indigo-50 hover:bg-indigo-100 transition">
                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                          <Camera className="w-10 h-10 mb-3 text-indigo-600" />
                          <p className="text-sm font-semibold text-indigo-700">
                            Upload QR Code Image
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            Product will be verified automatically
                          </p>
                          {qrFile && (
                            <p className="text-xs text-green-600 mt-2 font-medium">
                              ✓ {qrFile.name}
                            </p>
                          )}
                        </div>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleQRUpload}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>

                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-gray-300"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                      <span className="px-2 bg-white text-gray-500">
                        Or verify manually
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Product ID
                    </label>
                    <input
                      type="number"
                      value={verifyId}
                      onChange={(e) => setVerifyId(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      placeholder="Enter product ID manually"
                    />
                  </div>
                  <button
                    onClick={verifyProduct}
                    disabled={loading || !verifyId}
                    className="w-full py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {loading && <Loader className="w-5 h-5 animate-spin" />}
                    Verify Product
                  </button>
                </div>

                {productInfo && (
                  <div
                    className={`mt-6 p-6 rounded-lg ${
                      productInfo.exists
                        ? "bg-green-50 border-2 border-green-500"
                        : "bg-red-50 border-2 border-red-500"
                    }`}
                  >
                    {productInfo.exists ? (
                      <div>
                        <div className="flex items-center gap-2 mb-4">
                          <CheckCircle className="w-6 h-6 text-green-600" />
                          <h3 className="text-lg font-bold text-green-800">
                            ✓ Authentic Product Verified
                          </h3>
                        </div>
                        <div className="space-y-2 text-sm">
                          <p>
                            <span className="font-semibold">Title:</span>{" "}
                            {productInfo.title}
                          </p>
                          <p>
                            <span className="font-semibold">Price:</span>{" "}
                            {productInfo.price} ETH
                          </p>
                          <p>
                            <span className="font-semibold">Manufacturer:</span>{" "}
                            <span className="font-mono text-xs">
                              {productInfo.manufacturer}
                            </span>
                          </p>
                          <p>
                            <span className="font-semibold">Registered:</span>{" "}
                            {productInfo.timestamp}
                          </p>
                        </div>
                        <div className="mt-4 p-3 bg-green-100 rounded border border-green-300">
                          <p className="text-xs text-green-800 font-medium">
                            This product is registered on the blockchain and
                            verified as genuine.
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <div className="flex items-center gap-2 mb-3">
                          <AlertCircle className="w-7 h-7 text-red-600" />
                          <h3 className="text-lg font-bold text-red-800">
                            ⚠️ FAKE PRODUCT WARNING
                          </h3>
                        </div>
                        <div className="space-y-2">
                          <p className="text-sm text-red-700 font-medium">
                            This product could not be verified on the
                            blockchain.
                          </p>
                          <div className="mt-3 p-3 bg-red-100 rounded border border-red-300">
                            <p className="text-xs text-red-800 font-semibold">
                              ⚠️ REASONS THIS MIGHT BE FAKE:
                            </p>
                            <ul className="text-xs text-red-700 mt-2 space-y-1 list-disc list-inside">
                              <li>Invalid or tampered QR code</li>
                              <li>Product not registered by manufacturer</li>
                              <li>Counterfeit packaging</li>
                              <li>Unauthorized seller</li>
                            </ul>
                          </div>
                          <p className="text-xs text-red-600 mt-3 font-medium">
                            ⚠️ DO NOT PURCHASE this product. Contact the
                            manufacturer for verification.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="mt-6 bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-lg font-bold mb-3 text-gray-800">How it works</h3>
          <div className="space-y-2 text-sm text-gray-700">
            <p>
              <strong>Manufacturers:</strong> Register products on blockchain
              with ID, title, and price. Generate QR codes to attach to
              products.
            </p>
            <p>
              <strong>Consumers:</strong> Scan the QR code to verify product
              authenticity instantly.
            </p>
            <p className="mt-4 text-xs text-gray-500">
              <strong>Note:</strong> Update CONTRACT_ADDRESS after deploying
              your smart contract.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
