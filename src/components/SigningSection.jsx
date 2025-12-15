import { Box, Typography, Stack } from "@mui/material";

// MUI Icons
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import BorderColorIcon from "@mui/icons-material/BorderColor"; // Icon for "Signing"

// --- Theme Constants ---
const THEME_COLORS = {
  primary: "#013eb7",
  primaryLight: "rgba(1, 62, 183, 0.08)",
  title: "#212529",
  border: "#e9ecef",
};

export const SigningSection = ({
  wallet,
  parsedTx,
  signTransaction,
  loading,
  signature,
  Btn,
}) => {
  if (!wallet || !parsedTx) return null;

  return (
    <Box
      sx={{
        bgcolor: "white",
        borderRadius: "24px", // Requested Border Radius
        border: `1px solid ${THEME_COLORS.border}`,
        p: { xs: 3, sm: 4 },
        boxShadow: "0 4px 20px rgba(0,0,0,0.03)",
        animation: "slideIn 0.5s ease-out",
        "@keyframes slideIn": {
          from: { opacity: 0, transform: "translateY(10px)" },
          to: { opacity: 1, transform: "translateY(0)" },
        },
      }}
    >
      {/* Header */}
      <Stack direction="row" alignItems="center" spacing={1.5} mb={3}>
        <Box
          sx={{
            p: 1,
            borderRadius: "10px",
            bgcolor: THEME_COLORS.primaryLight,
            color: THEME_COLORS.primary,
            display: "flex",
          }}
        >
          {/* Using Pen icon for signing context, or stick to Check if preferred */}
          <BorderColorIcon fontSize="small" />
        </Box>
        <Typography variant="h6" fontWeight={700} color={THEME_COLORS.title}>
          Step 3: Sign Transaction
        </Typography>
      </Stack>

      <Btn
        onClick={signTransaction}
        disabled={loading || signature}
        color="brand" // Using the #013eb7 brand color
        icon={CheckCircleIcon}
      >
        {signature ? "✓ Transaction Signed" : "Sign Transaction"}
      </Btn>
    </Box>
  );
};
