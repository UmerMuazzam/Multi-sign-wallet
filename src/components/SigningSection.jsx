 
import { Box, Typography, Stack } from "@mui/material";

// MUI Icons
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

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
        borderRadius: 4, // rounded-2xl
        border: "1px solid #e2e8f0", // border-slate-200
        p: 3, // p-6
        boxShadow: "0 1px 2px 0 rgba(0, 0, 0, 0.05)", // shadow-sm
        animation: "slideIn 0.5s ease-out",
        "@keyframes slideIn": {
          from: { opacity: 0, transform: "translateY(10px)" },
          to: { opacity: 1, transform: "translateY(0)" },
        },
      }}
    >
      {/* Header */}
      <Stack direction="row" alignItems="center" spacing={1} mb={2}>
        <CheckCircleIcon sx={{ color: "#059669", fontSize: 20 }} />{" "}
        {/* text-emerald-600 */}
        <Typography variant="h6" fontWeight={600} color="#0f172a">
          {" "}
          {/* text-slate-900 */}
          Step 3: Sign Transaction
        </Typography>
      </Stack>

      <Btn
        onClick={signTransaction}
        disabled={loading || signature}
        color="green"
        icon={CheckCircleIcon}
      >
        {signature ? "✓ Transaction Signed" : "Sign Transaction"}
      </Btn>
    </Box>
  );
};
