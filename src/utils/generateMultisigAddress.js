export const generateMultisigAddress = async (
        pubkeys,
        threshold,
        prefix = "creata"
      ) => {
        // Amino prefixes
        const pubkeyAminoPrefixMultisigThreshold = fromHex("1e312070");
        const pubkeyAminoPrefixSecp256k1 = fromHex("babb0e0421");

        // Helper: Convert hex to bytes
        function fromHex(hex) {
          const bytes = new Uint8Array(hex.length / 2);
          for (let i = 0; i < hex.length; i += 2) {
            bytes[i / 2] = parseInt(hex.substr(i, 2), 16);
          }
          return bytes;
        }

        // Helper: Convert base64 to bytes
        function fromBase64(base64) {
          const binary = atob(base64);
          const bytes = new Uint8Array(binary.length);
          for (let i = 0; i < binary.length; i++) {
            bytes[i] = binary.charCodeAt(i);
          }
          return bytes;
        }

        // Helper: Encode uvarint (small numbers only)
        function encodeUvarint(value) {
          const checked = parseInt(value.toString());
          if (checked > 127) {
            throw new Error("Encoding numbers > 127 not supported");
          }
          return [checked];
        }

        // Helper: Encode secp256k1 pubkey
        function encodeSecp256k1Pubkey(base64Pubkey) {
          const pubkeyBytes = fromBase64(base64Pubkey);
          return new Uint8Array([
            ...pubkeyAminoPrefixSecp256k1,
            ...pubkeyBytes,
          ]);
        }

        // Helper: Bech32 encode
        function bech32Encode(prefix, data) {
          const CHARSET = "qpzry9x8gf2tvdw0s3jn54khce6mua7l";

          const bech32Polymod = (values) => {
            const GEN = [
              0x3b6a57b2, 0x26508e6d, 0x1ea119fa, 0x3d4233dd, 0x2a1462b3,
            ];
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
        }

        // Build amino-encoded multisig pubkey
        const out = Array.from(pubkeyAminoPrefixMultisigThreshold);
        out.push(0x08);
        out.push(...encodeUvarint(threshold));

        for (const pk of pubkeys) {
          const encodedPubkey = encodeSecp256k1Pubkey(pk);
          out.push(0x12);
          out.push(...encodeUvarint(encodedPubkey.length));
          out.push(...encodedPubkey);
        }

        const aminoEncoded = new Uint8Array(out);

        // Hash and create address using Web Crypto API
        const hash = await window.crypto.subtle.digest("SHA-256", aminoEncoded);
        const rawAddress = new Uint8Array(hash).slice(0, 20);

        return bech32Encode(prefix, rawAddress);
      };