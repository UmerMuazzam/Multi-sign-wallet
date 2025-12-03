import { useState, useEffect } from "react";

/**
 * Hook to fetch the pubkey for a given address
 * @param {string} address - Cosmos/CreataChain address
 * @returns {object} { pubkey: string | null, warning: string | null, loading: boolean, error: string | null }
 */
export function usePubkey(address) {
  const [pubkey, setPubkey] = useState(null);
  const [warning, setWarning] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!address) return;

    const fetchPubkey = async () => {
      setLoading(true);
      setWarning(null);
      setError(null);

      try {
        const url = `https://node.testnet.creatachain.com/cosmos/auth/v1beta1/accounts/${address}`;
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        const data = await res.json();

        // Access pub_key from response
        const pk = data?.account?.pub_key?.key || null;

        if (!pk) {
          setWarning("Please do at least 1 transaction to generate multi-sign address");
        }

        setPubkey(pk);
      } catch (err) {
        console.error(err);
        setError("Failed to fetch pubkey");
      } finally {
        setLoading(false);
      }
    };

    fetchPubkey();
  }, [address]);

  return { pubkey, warning, error, loading };
}
