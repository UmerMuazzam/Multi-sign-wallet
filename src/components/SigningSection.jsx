import { Box, Typography } from "@mui/material";

// MUI Icons
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet"; // Import Wallet Icon

// --- Theme Constants ---
const THEME_COLORS = {
  primary: "#013eb7",
  primaryLight: "rgba(1, 62, 183, 0.08)",
  title: "#212529",
  border: "#e9ecef",
};

export const SigningSection = ({
  walletAddress,
  parsedTx,
  signTransaction,
  connectWallet, // <--- 1. Add this prop
  loading,
  signature,

  Btn,
}) => {
  // 2. Update check: Only return null if TX is NOT parsed.
  // We want to show this section even if wallet is disconnected, so user can click to connect.
  if (!parsedTx) return null;

  const isConnected = !!walletAddress;

  return (
    <Box
      sx={{
        bgcolor: "white",
        borderRadius: "12px",
        border: `1px solid ${THEME_COLORS.border}`,
        p: { xs: 1, sm: 2.4 },
        boxShadow: "0 4px 20px rgba(0,0,0,0.03)",
        animation: "slideIn 0.5s ease-out",
        "@keyframes slideIn": {
          from: { opacity: 0, transform: "translateY(10px)" },
          to: { opacity: 1, transform: "translateY(0)" },
        },
      }}
    >
      {/* Header */}
      <Typography
        fontSize={"16px"}
        mb={1}
        fontWeight={600}
        color={THEME_COLORS.title}
      >
        Step 2 : Sign Transaction
      </Typography>

      {/* Dynamic Description Text */}
      <Typography
        variant="body2"
        color="text.secondary"
        mb={2}
        sx={{
          fontSize: "13px",
          display: "flex",
          flexWrap: "wrap",
          gap: 0.5,
        }}
      >
        {isConnected ? (
          <>
            Request signature from the connected extension for address:
            <span
              style={{
                maxWidth: "100%",
                display: "inline-block",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                verticalAlign: "bottom",
                fontWeight: 600,
              }}
            >
              {walletAddress}
            </span>
          </>
        ) : (
          "Please connect your wallet to sign this transaction."
        )}
      </Typography>

      {/* 3. Conditional Button Logic */}
      <Btn
        // If connected: call signTransaction, If not: call connectWallet
        onClick={isConnected ? signTransaction : connectWallet}
        // Disable if loading OR if already signed
        disabled={loading || !!signature}
        // Green if signed, Brand Blue otherwise
        color={!!signature ? "green" : "brand"}
        // Swap icon based on state
        icon={
          !!signature
            ? CheckCircleIcon
            : isConnected
            ? CheckCircleIcon // Icon for "Sign" action
            : AccountBalanceWalletIcon // Icon for "Connect" action
        }
      >
        {/* Dynamic Label */}
        {!!signature
          ? "✓ Transaction Signed"
          : isConnected
          ? "Sign Transaction"
          : "Connect Wallet"}
      </Btn>
    </Box>
  );
};
