import { Box, Typography, Stack } from "@mui/material";

// MUI Icons
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import LinkIcon from "@mui/icons-material/Link";
import LogoutIcon from "@mui/icons-material/Logout"; // Import Logout Icon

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
  connectWallet,
  disconnectWallet, // <--- Receive disconnect function
  loading,
  walletAddress,
  Btn,
}) => {
  // Helper to determine button text
  const getButtonLabel = () => {
    if (walletAddress) {
      return `Disconnect: ${walletAddress.slice(0, 8)}...${walletAddress.slice(
        -4
      )}`;
    }
    if (loading) {
      return "Checking Connection...";
    }
    return "Connect Extension";
  };

  return (
    <Box
      sx={{
        bgcolor: "white",
        p: { xs: 1, sm: 2.4 },
        borderRadius: "12px",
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
            color: THEME_COLORS.title,
            display: "flex",
          }}
        >
          <AccountBalanceWalletIcon fontSize="small" />
        </Box>
        <Typography
          fontSize={"16px"}
          fontWeight={600}
          color={THEME_COLORS.title}
        >
          Step 1: Connect Wallet
        </Typography>
      </Stack>

      <Typography
        variant="body2"
        fontSize={"13px"}
        color={THEME_COLORS.textGray}
        mb={3}
      >
        Connect to your Creatachain browser extension to sign transactions
        securely.
      </Typography>

      <Btn
        // Toggle action based on connection status
        onClick={walletAddress ? disconnectWallet : connectWallet}
        // Only disable if actually processing (loading), allow clicking if connected
        disabled={loading}
        // Use 'red' for disconnect, 'brand' for connect
        color={walletAddress ? "red" : "brand"}
        icon={
          walletAddress
            ? LogoutIcon
            : loading
            ? LinkIcon
            : AccountBalanceWalletIcon
        }
      >
        {getButtonLabel()}
      </Btn>
    </Box>
  );
};
