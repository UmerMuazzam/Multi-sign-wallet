import React, { useState, useEffect } from "react";

export default function CLIMultisigDecoder() {
  const [aminoHex, setAminoHex] = useState("");
  const [extractedPrefixes, setExtractedPrefixes] = useState(null);
  const [generatedAddress, setGeneratedAddress] = useState("");
  const [isCorrect, setIsCorrect] = useState(null);

  const fromBech32 = (address) => {
    const CHARSET = "qpzry9x8gf2tvdw0s3jn54khce6mua7l";

    const bech32Polymod = (values) => {
      const GEN = [0x3b6a57b2, 0x26508e6d, 0x1ea119fa, 0x3d4233dd, 0x2a1462b3];
      let chk = 1;
      for (const v of values) {
        const b = chk >> 25;
        chk = ((chk & 0x1ffffff) << 5) ^ v;
        for (let i = 0; i < 5; i++) {
          if ((b >> i) & 1) {
            chk ^= GEN[i];
          }
        }
      }
      return chk;
    };

    const bech32HrpExpand = (hrp) => {
      const ret = [];
      for (let i = 0; i < hrp.length; i++) {
        ret.push(hrp.charCodeAt(i) >> 5);
      }
      ret.push(0);
      for (let i = 0; i < hrp.length; i++) {
        ret.push(hrp.charCodeAt(i) & 31);
      }
      return ret;
    };

    const convertBits = (data, fromBits, toBits, pad = true) => {
      let acc = 0;
      let bits = 0;
      const ret = [];
      const maxv = (1 << toBits) - 1;

      for (const value of data) {
        acc = (acc << fromBits) | value;
        bits += fromBits;
        while (bits >= toBits) {
          bits -= toBits;
          ret.push((acc >> bits) & maxv);
        }
      }

      if (pad && bits > 0) {
        ret.push((acc << (toBits - bits)) & maxv);
      }

      return ret;
    };

    const sep = address.lastIndexOf("1");
    const prefix = address.substring(0, sep);
    const words = [];

    for (let i = sep + 1; i < address.length; i++) {
      const c = address.charAt(i);
      const d = CHARSET.indexOf(c);
      if (d === -1) throw new Error("Invalid character");
      words.push(d);
    }

    const hrpExpanded = bech32HrpExpand(prefix);
    if (bech32Polymod(hrpExpanded.concat(words)) !== 1) {
      throw new Error("Invalid checksum");
    }

    const data = convertBits(words.slice(0, -6), 5, 8, false);
    return { prefix, data: new Uint8Array(data) };
  };

  const toHex = (bytes) => {
    return Array.from(bytes)
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  };

  const fromHex = (hex) => {
    const bytes = new Uint8Array(hex.length / 2);
    for (let i = 0; i < hex.length; i += 2) {
      bytes[i / 2] = parseInt(hex.substr(i, 2), 16);
    }
    return bytes;
  };

  const fromBase64 = (base64) => {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  };

  useEffect(() => {
    const cliBech32Pubkey =
      "creatapub1rccjquqgqgfzdw4mpczzzq4tmsr44gjpr662echueu5cl8egqyswldgmxx03e9ecf58w5wqcn5fzdw4mpczzzqsw4k2x290tj3j8w4rpfrlm7puvqlrgfvx7552ldach0hz4aqyxqgfzdw4mpczzzqm5k7ygs8nv780rqn99meav6at42dhl3vdsqdn26ydpnpa8q3u58y2p2lkv";

    try {
      const { data } = fromBech32(cliBech32Pubkey);
      const hex = toHex(data);
      setAminoHex(hex);

      const multisigPrefix = hex.substring(0, 8);

      const prefixes = {
        multisigThreshold: multisigPrefix,
        secp256k1Detected: [],
      };

      let idx = hex.indexOf("1226");
      while (idx !== -1 && idx < hex.length - 10) {
        idx += 4;
        const possiblePrefix = hex.substr(idx, 10);
        if (!prefixes.secp256k1Detected.includes(possiblePrefix)) {
          prefixes.secp256k1Detected.push(possiblePrefix);
        }
        idx = hex.indexOf("1226", idx + 10);
      }

      setExtractedPrefixes(prefixes);
    } catch (error) {
      console.error("Error analyzing CLI pubkey:", error);
    }
  }, []);

  const generateMultisigAddress = async () => {
    if (!extractedPrefixes) {
      alert("Prefixes not yet extracted");
      return;
    }

    try {
      const pubkeys = [
        "A6pAcbWRXngGVh92JjL0Ir7n5QhG2H6h5fM0+N6B/d1W",
        "AwawgJAt+46GHrrRpyMbsLt3KfB0gPGt98TC8wyj5m3m",
        "A/yZDBLIEQrOX0jTn4uk9moKGkg41oBDibmrsjRvWmq2",
      ];

      const pubkeyAminoPrefixMultisigThreshold = fromHex(
        extractedPrefixes.multisigThreshold
      );
      const pubkeyAminoPrefixSecp256k1 = fromHex(
        extractedPrefixes.secp256k1Detected[0]
      );

      const encodeUvarint = (value) => {
        const checked = parseInt(value.toString());
        if (checked > 127) {
          throw new Error("Encoding numbers > 127 not supported");
        }
        return [checked];
      };

      const encodeSecp256k1Pubkey = (base64Pubkey) => {
        const pubkeyBytes = fromBase64(base64Pubkey);
        return new Uint8Array([...pubkeyAminoPrefixSecp256k1, ...pubkeyBytes]);
      };

      const out = Array.from(pubkeyAminoPrefixMultisigThreshold);
      out.push(0x08);
      out.push(...encodeUvarint(2));

      for (const pk of pubkeys) {
        const encodedPubkey = encodeSecp256k1Pubkey(pk);
        out.push(0x12);
        out.push(...encodeUvarint(encodedPubkey.length));
        out.push(...encodedPubkey);
      }

      const aminoEncoded = new Uint8Array(out);
      console.log("Generated Amino Encoded (hex):", toHex(aminoEncoded));
      console.log("Expected Amino Encoded (hex):", aminoHex);
      console.log("Match:", toHex(aminoEncoded) === aminoHex);

      const hash = await crypto.subtle.digest("SHA-256", aminoEncoded);
      const rawAddress = new Uint8Array(hash).slice(0, 20);

      const address = bech32Encode("creata", rawAddress);

      setGeneratedAddress(address);

      const expectedAddress = "creata1acnh0n9gwt0s8v7x4nwl649exza863mqk0ywy9";
      setIsCorrect(address === expectedAddress);

      console.log("Generated:", address);
      console.log("Expected:", expectedAddress);
    } catch (error) {
      console.error("Error generating address:", error);
      setGeneratedAddress("Error: " + error.message);
      setIsCorrect(false);
    }
  };

  const bech32Encode = (prefix, data) => {
    const CHARSET = "qpzry9x8gf2tvdw0s3jn54khce6mua7l";

    const bech32Polymod = (values) => {
      const GEN = [0x3b6a57b2, 0x26508e6d, 0x1ea119fa, 0x3d4233dd, 0x2a1462b3];
      let chk = 1;
      for (const v of values) {
        const b = chk >> 25;
        chk = ((chk & 0x1ffffff) << 5) ^ v;
        for (let i = 0; i < 5; i++) {
          if ((b >> i) & 1) {
            chk ^= GEN[i];
          }
        }
      }
      return chk;
    };

    const bech32HrpExpand = (hrp) => {
      const ret = [];
      for (let i = 0; i < hrp.length; i++) {
        ret.push(hrp.charCodeAt(i) >> 5);
      }
      ret.push(0);
      for (let i = 0; i < hrp.length; i++) {
        ret.push(hrp.charCodeAt(i) & 31);
      }
      return ret;
    };

    const bech32CreateChecksum = (hrp, data) => {
      const values = bech32HrpExpand(hrp)
        .concat(data)
        .concat([0, 0, 0, 0, 0, 0]);
      const mod = bech32Polymod(values) ^ 1;
      const ret = [];
      for (let i = 0; i < 6; i++) {
        ret.push((mod >> (5 * (5 - i))) & 31);
      }
      return ret;
    };

    const convertBits = (data, fromBits, toBits, pad = true) => {
      let acc = 0;
      let bits = 0;
      const ret = [];
      const maxv = (1 << toBits) - 1;

      for (const value of data) {
        acc = (acc << fromBits) | value;
        bits += fromBits;
        while (bits >= toBits) {
          bits -= toBits;
          ret.push((acc >> bits) & maxv);
        }
      }

      if (pad && bits > 0) {
        ret.push((acc << (toBits - bits)) & maxv);
      }

      return ret;
    };

    const words = convertBits(data, 8, 5, true);
    const combined = words.concat(bech32CreateChecksum(prefix, words));

    let result = prefix + "1";
    for (const d of combined) {
      result += CHARSET[d];
    }

    return result;
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">CLI Multisig Decoder</h1>

        <div className="bg-gray-800 rounded-lg p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Extracted Prefixes</h2>
          {extractedPrefixes ? (
            <div className="space-y-2 font-mono text-sm">
              <div>
                <span className="text-gray-400">
                  Multisig Threshold Prefix:
                </span>
                <div className="text-green-400 break-all">
                  {extractedPrefixes.multisigThreshold}
                </div>
              </div>
              <div>
                <span className="text-gray-400">Secp256k1 Prefix:</span>
                <div className="text-green-400 break-all">
                  {extractedPrefixes.secp256k1Detected[0]}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-gray-500">Analyzing...</div>
          )}
        </div>

        <button
          onClick={generateMultisigAddress}
          className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-lg font-semibold mb-6"
        >
          Generate Multisig Address
        </button>

        {generatedAddress && (
          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Result</h2>
            <div className="space-y-4">
              <div>
                <span className="text-gray-400">Generated Address:</span>
                <div className="font-mono text-sm break-all">
                  {generatedAddress}
                </div>
              </div>
              <div>
                <span className="text-gray-400">Expected Address:</span>
                <div className="font-mono text-sm break-all">
                  creata1acnh0n9gwt0s8v7x4nwl649exza863mqk0ywy9
                </div>
              </div>
              {isCorrect !== null && (
                <div
                  className={`text-lg font-bold ${
                    isCorrect ? "text-green-400" : "text-red-400"
                  }`}
                >
                  {isCorrect ? "✓ Match!" : "✗ Mismatch"}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
