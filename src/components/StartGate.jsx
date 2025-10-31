import { useEffect, useState } from "react";
import { DirectSecp256k1HdWallet } from "@cosmjs/proto-signing";
import { StargateClient } from "@cosmjs/stargate";

const TESTNET_CHAIN_ID = "provider";
const TESTNET_RPC = "https://rpc.provider-sentry-01.ics-testnet.polypore.xyz";
const PREFIX = "cosmos";

const mnemonic1 =
  "throw urge home warm apology rookie pudding divert thunder also seat hello";
const mnemonic2 =
  "purpose tide belt gauge invite pole such fringe boring spread monster egg";

// Create wallet promises
const walletPromise1 = DirectSecp256k1HdWallet.fromMnemonic(mnemonic1, {
  prefix: PREFIX,
});
const walletPromise2 = DirectSecp256k1HdWallet.fromMnemonic(mnemonic2, {
  prefix: PREFIX,
});

export default function StartGate() {
  const [wallets, setWallets] = useState([]);
  const [accounts, setAccounts] = useState([]); // [{ address, pubkey }]
  const [balances, setBalances] = useState([]);
  const [loading, setLoading] = useState(false);

  // Initialize wallets and extract accounts + public keys
  useEffect(() => {
    async function init() {
      try {
        const w1 = await walletPromise1;
        const w2 = await walletPromise2;
        const allWallets = [w1, w2];
        setWallets(allWallets);

        // Extract address + pubkey for each wallet
        const accs = [];
        for (const wallet of allWallets) {
          const [account] = await wallet.getAccounts();
          accs.push({
            address: account.address,
            pubkey: Buffer.from(account.pubkey).toString("base64"),
          });
        }

        setAccounts(accs);
        console.log("Loaded accounts:", accs);
      } catch (error) {
        console.error("Error initializing wallets:", error);
      }
    }

    init();
  }, []);

  // Fetch balances on button click
  const handleFetchBalances = async () => {
    try {
      setLoading(true);
      const client = await StargateClient.connect(TESTNET_RPC);

      const allBalances = [];
      for (const acc of accounts) {
        const balanceResponse = await client.getAllBalances(acc.address);
        allBalances.push({
          address: acc.address,
          balances: balanceResponse,
        });
      }

      setBalances(allBalances);
    } catch (error) {
      console.error("Error fetching balances:", error);
      alert("Error fetching wallet data. Check console for details.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 space-y-3">
      <h2 className="text-lg font-semibold">
        Cosmostation Testnet (Provider) Wallet Demo
      </h2>

      <button
        onClick={handleFetchBalances}
        disabled={loading || accounts.length === 0}
        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
      >
        {loading ? "Fetching..." : "Fetch Wallet Balances"}
      </button>

      {/* Accounts with Public Keys */}
      {accounts.length > 0 && (
        <div className="mt-4 space-y-3">
          {accounts.map((acc, index) => (
            <div key={index} className="p-3 border rounded-lg bg-gray-50">
              <p>
                <strong>Address:</strong> {acc.address}
              </p>
              <p className="mt-2 text-sm text-gray-600 break-all">
                <strong>Public Key (base64):</strong> {acc.pubkey}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Balances */}
      {balances.length > 0 && (
        <div className="mt-6 space-y-3">
          {balances.map((item, index) => (
            <div key={index} className="p-3 border rounded-lg bg-gray-50">
              <p>
                <strong>Address:</strong> {item.address}
              </p>
              <p className="mt-2 font-medium">Balances:</p>
              <pre className="bg-gray-100 p-2 rounded text-sm">
                {JSON.stringify(item.balances, null, 2)}
              </pre>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
