import { Box, Typography, Stack, TextField } from "@mui/material";

// MUI Icons
import VpnKeyIcon from "@mui/icons-material/VpnKey"; // Replaces Key icon

export const WalletLoader = ({
  mnemonic,
  setMnemonic,
  loadWallet,
  loading,
  wallet,
  walletAddress,
  Btn,
}) => {
  return (
    <Box
      sx={{
        bgcolor: "#f8fafc", // bg-slate-50
        p: 3, // p-6
        borderRadius: 4, // rounded-2xl
        border: "1px solid #e2e8f0", // border-slate-200
        animation: "slideIn 0.5s ease-out",
        "@keyframes slideIn": {
          from: { opacity: 0, transform: "translateY(10px)" },
          to: { opacity: 1, transform: "translateY(0)" },
        },
      }}
    >
      {/* Header */}
      <Stack direction="row" alignItems="center" spacing={1} mb={2}>
        <VpnKeyIcon sx={{ color: "#007FC1", fontSize: 20 }} />
        <Typography variant="h6" fontWeight={600} color="#0f172a">
          {" "}
          {/* text-slate-900 */}
          Step 1: Load Your Wallet
        </Typography>
      </Stack>

      <Typography variant="body2" color="#64748b" mb={3}>
        {" "}
        {/* text-slate-500 */}
        Enter your mnemonic phrase (12 or 24 words) to load your wallet for
        signing.
      </Typography>

      {/* Mnemonic Input */}
      <TextField
        fullWidth
        multiline
        rows={3}
        placeholder="Enter your mnemonic phrase here..."
        value={mnemonic}
        onChange={(e) => setMnemonic(e.target.value)}
        sx={{
          mb: 3,
          "& .MuiOutlinedInput-root": {
            borderRadius: 2, // rounded-lg
            bgcolor: "white",
            fontFamily: "monospace", // font-mono
            fontSize: "0.875rem", // text-sm
            "& fieldset": { borderColor: "#cbd5e1" }, // border-slate-300
            "&:hover fieldset": { borderColor: "#94a3b8" },
            "&.Mui-focused fieldset": {
              borderColor: "#007FC1", // focus:ring-[#007FC1]
              borderWidth: 2,
            },
          },
        }}
      />

      <Btn
        onClick={loadWallet}
        disabled={loading || wallet}
        color="brand"
        icon={VpnKeyIcon}
      >
        {wallet ? `✓ Wallet Loaded: ${walletAddress}` : "Load Wallet"}
      </Btn>
    </Box>
  );
};
