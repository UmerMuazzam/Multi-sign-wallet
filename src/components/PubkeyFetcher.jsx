import { useState } from "react";
import { usePubkey } from "../utils/usePubkey";

export default function PubkeyFetcher() {
  const [address, setAddress] = useState("");
  const { pubkey, warning, error, loading } = usePubkey(address);

  return (
    <div>
      <h2>Fetch Pubkey</h2>
      <input
        type="text"
        placeholder="Enter CreataChain address"
        value={address}
        onChange={(e) => setAddress(e.target.value)}
        style={{ width: "400px" }}
      />

      {loading && <p>Loading...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}
      {warning && <p style={{ color: "orange" }}>{warning}</p>}
      {pubkey && <p>Pubkey: {pubkey}</p>}
    </div>
  );
}
