import { Box, Typography, Stack, TextField } from "@mui/material";

// MUI Icons
import VpnKeyIcon from "@mui/icons-material/VpnKey";

// --- Theme Constants ---
const THEME_COLORS = {
  primary: "#013eb7",
  primaryHover: "#002f8a",
  primaryLight: "rgba(1, 62, 183, 0.08)",
  title: "#212529",
  textGray: "#6c757d",
  border: "#e9ecef",
};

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
        bgcolor: "white",
        p: { xs: 1, sm: 2.4 },
        borderRadius: "24px", // Requested Border Radius
        border: `1px solid ${THEME_COLORS.border}`,
        boxShadow: "0 4px 20px rgba(0,0,0,0.03)",
        animation: "slideIn 0.5s ease-out",
        "@keyframes slideIn": {
          from: { opacity: 0, transform: "translateY(10px)" },
          to: { opacity: 1, transform: "translateY(0)" },
        },
      }}
    >
      {/* Header */}
      <Stack direction="row" alignItems="center" spacing={1.5} mb={2}>
        <Box
          sx={{
            p: 1,
            borderRadius: "10px",
            bgcolor: THEME_COLORS.primaryLight,
            color: THEME_COLORS.primary,
            display: "flex",
          }}
        >
          <VpnKeyIcon fontSize="small" />
        </Box>
        <Typography fontSize={"16px"} fontWeight={600} color={THEME_COLORS.title}>
          Step 1: Load Your Wallet
        </Typography>
      </Stack>

      <Typography variant="body2" fontSize={"13px"} color={THEME_COLORS.textGray} mb={1}>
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
            borderRadius: "12px", // Consistent input radius
            bgcolor: "white",
            fontFamily: "monospace",
            fontSize: "13px",
            "& fieldset": { borderColor: "#cbd5e1" },
            "&:hover fieldset": { borderColor: "#94a3b8" },
            "&.Mui-focused fieldset": {
              borderColor: THEME_COLORS.primary,
              borderWidth: 1.5,
            },
            "&.Mui-focused": {
              boxShadow: `0 0 0 4px ${THEME_COLORS.primaryLight}`,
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
        {wallet
          ? // Truncate address if loaded
            `✓ Wallet Loaded: ${walletAddress.slice(
              0,
              10
            )}...${walletAddress.slice(-6)}`
          : "Load Wallet"}
      </Btn>
    </Box>
  );
};
