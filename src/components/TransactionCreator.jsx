import {
  Box,
  Typography,
  Stack,
  TextField,
  InputAdornment,
  IconButton,
  Button,
  Grid,
  Paper,
} from "@mui/material";

// MUI Icons
import ContentCopyIcon from "@mui/icons-material/ContentCopy";

// --- Theme Constants ---
const THEME_COLORS = {
  primary: "#013eb7",
  primaryHover: "#002f8a",
  primaryLight: "rgba(1, 62, 183, 0.08)",
  bgTint: "rgba(1, 62, 183, 0.04)",
  title: "#212529",
  textGray: "#6c757d",
  border: "#e9ecef",
};

// ... imports

export const TransactionCreator = ({
  recipient,
  setRecipient,
  amount,
  setAmount,
  generateTx,
  loading,
  unsignedTx,
  downloadUnsignedTx,
  copyUnsignedTx,
  Btn,
  validateAddress,
  multisigBalance,
}) => {
  // --- Validation Helpers ---
  const maxBalance = parseInt(multisigBalance?.[0]?.amount || "0");

  // Check Recipient
  const isRecipientInvalid =
    recipient.length > 0 && !validateAddress(recipient);

  // Check Amount
  // We multiply Number(amount) by 1,000,000 (1e6) to convert CTA to uCTA for comparison
  const isAmountInvalid =
    Number(amount) !== 0 &&
    amount.length > 0 &&
    (Number(amount) <= 0 || Number(amount) * 1_000_000 > maxBalance);

  // Form Validity for Button
  const isFormValid =
    recipient.length > 0 &&
    validateAddress(recipient) &&
    amount.length > 0 &&
    Number(amount) > 0 &&
    Number(amount) * 1_000_000 <= maxBalance;

  // Reusable Input Style
  const inputSx = {
    // ... (same as before)
    "& .MuiOutlinedInput-root": {
      borderRadius: "8px",
      bgcolor: "white",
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
      "&.Mui-error fieldset": {
        borderColor: "#d32f2f !important",
      },
    },
    "& input": {
      py: 1.5,
      px: 2,
    },
    "& .MuiFormHelperText-root": {
      marginLeft: 0,
    },
  };

  return (
    <Box
      sx={{
        bgcolor: "white",
        borderRadius: "12px",
        p: { xs: 1, sm: 2 },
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
      <Typography
        fontSize={"16px"}
        mb={1}
        fontWeight={600}
        color={THEME_COLORS.title}
      >
        Transaction Details
      </Typography>

      {/* Inputs Grid */}
      <Grid container spacing={2} mb={2}>
        <Grid item size={{ xs: 12, sm: 6 }}>
          <Typography
            variant="caption"
            fontWeight={600}
            color={THEME_COLORS.textGray}
            sx={{
              mb: 0.75,
              ml: 0.5,
              display: "block",
              fontSize: "12px",
            }}
          >
            Recipient Address
          </Typography>
          <TextField
            fullWidth
            placeholder="creata1..."
            value={recipient}
            error={isRecipientInvalid}
            helperText={isRecipientInvalid ? "Invalid address format" : ""}
            onChange={(e) => setRecipient(e.target.value.trim())}
            sx={inputSx}
          />
        </Grid>

        <Grid item size={{ xs: 12, sm: 6 }}>
          <Typography
            variant="caption"
            fontWeight={700}
            color={THEME_COLORS.textGray}
            sx={{
              mb: 0.75,
              ml: 0.5,
              display: "block",
              fontSize: "12px",
            }}
          >
            Amount (CTA)
          </Typography>

          <TextField
            fullWidth
            type="number"
            placeholder="0.001"
            value={amount}
            // 1. Validation Logic (using the updated const)
            error={isAmountInvalid}
            helperText={
              isAmountInvalid
                ? Number(amount) <= 0
                  ? "Amount must be positive"
                  : "Insufficient balance"
                : ""
            }
            // 2. OnChange (Keep Raw Input)
            onChange={(e) => {
              const val = e.target.value;
              // Allow empty string or non-negative numbers
              if (val === "" || Number(val) >= 0) {
                setAmount(val);
              }
            }}
            sx={inputSx}
          />
        </Grid>
      </Grid>

      {/* Main Action Button */}
      <Btn
        onClick={generateTx}
        // Disable if: Loading OR Already Generated OR Form is Invalid
        disabled={loading || unsignedTx || !isFormValid}
        color="brand"
      >
        {unsignedTx ? "Tx Generated Successfully" : "Generate Transaction"}
      </Btn>

      {/* Secure Download Section (Same as before) */}
      {unsignedTx && (
        <Paper
          elevation={0}
          sx={{
            mt: 2,
            p: 2.5,
            bgcolor: THEME_COLORS.bgTint,
            borderRadius: "8px",
            border: `1px solid rgba(1, 62, 183, 0.1)`,
          }}
        >
          {/* ... Download/Copy Buttons ... */}
          <Typography
            variant="body2"
            mb={1}
            fontWeight={600}
            fontSize={"16px"}
            color={THEME_COLORS.title}
          >
            Secure Export
          </Typography>

          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={1.5}
            alignItems="stretch"
          >
            <Button
              onClick={downloadUnsignedTx}
              disableElevation
              fullWidth
              sx={{
                bgcolor: THEME_COLORS.primary,
                color: "white",
                textTransform: "none",
                fontWeight: 600,
                fontSize: "13px",
                px: 3,
                py: 1,
                borderRadius: "8px",
                whiteSpace: "nowrap",
                boxShadow: "0 4px 12px rgba(1, 62, 183, 0.2)",
                "&:hover": {
                  bgcolor: THEME_COLORS.primaryHover,
                  boxShadow: "0 6px 16px rgba(1, 62, 183, 0.3)",
                },
              }}
            >
              Download Encrypted File
            </Button>

            <IconButton
              onClick={copyUnsignedTx}
              title="Copy Plain JSON"
              sx={{
                bgcolor: "white",
                border: "1px solid #cbd5e1",
                borderRadius: "8px",
                color: THEME_COLORS.textGray,
                width: { xs: "auto", sm: 44 },
                "&:hover": {
                  bgcolor: "white",
                  color: THEME_COLORS.primary,
                  borderColor: THEME_COLORS.primary,
                },
                transition: "all 0.2s",
              }}
            >
              <ContentCopyIcon fontSize="small" />
            </IconButton>
          </Stack>
        </Paper>
      )}
    </Box>
  );
};
