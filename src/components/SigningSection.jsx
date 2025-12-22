import { Box, Typography, Stack } from "@mui/material";

// MUI Icons
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import BorderColorIcon from "@mui/icons-material/BorderColor";

// --- Theme Constants ---
const THEME_COLORS = {
  primary: "#013eb7",
  primaryLight: "rgba(1, 62, 183, 0.08)",
  title: "#212529",
  border: "#e9ecef",
};

export const SigningSection = ({
  walletAddress, // Changed from 'wallet' to 'walletAddress'
  parsedTx,
  signTransaction,
  loading,
  signature,
  Btn,
}) => {
  // Update check: Ensure wallet is connected (address exists) and TX is parsed
  if (!walletAddress || !parsedTx) return null;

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
          <BorderColorIcon fontSize="small" />
        </Box>
        <Typography fontSize={"16px"} fontWeight={600} color={THEME_COLORS.title}>
          Step 3: Sign Transaction
        </Typography>
      </Stack>

      <Typography variant="body2" color="text.secondary" mb={2} fontSize="13px">
        Request signature from the connected extension for address: <b>{walletAddress}</b>
      </Typography>

      <Btn
        onClick={signTransaction}
        disabled={loading || !!signature}
        color={!!signature ? "green" : "brand"}
        icon={CheckCircleIcon}
      >
        {signature ? "✓ Transaction Signed" : "Sign Transaction"}
      </Btn>
    </Box>
  );
};