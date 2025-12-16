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
import SendIcon from "@mui/icons-material/Send";
import LockIcon from "@mui/icons-material/Lock";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";

// --- Theme Constants ---
const THEME_COLORS = {
  primary: "#013eb7",
  primaryHover: "#002f8a",
  primaryLight: "rgba(1, 62, 183, 0.08)", // Light tint for icon backgrounds
  bgTint: "rgba(1, 62, 183, 0.04)", // Light tint for result areas
  title: "#212529",
  textGray: "#6c757d",
  border: "#e9ecef",
};

export const TransactionCreator = ({
  recipient,
  setRecipient,
  amount,
  setAmount,
  generateTx,
  loading,
  unsignedTx,
  encPassword,
  setEncPassword,
  showPassword,
  setShowPassword,
  downloadUnsignedTx,
  copyUnsignedTx,
  Btn,
}) => {
  // Reusable Input Style
  const inputSx = {
    "& .MuiOutlinedInput-root": {
      borderRadius: "12px", // Consistent rounded input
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
    },
    "& input": {
      py: 1.5,
      px: 2,
    },
  };

  return (
    <Box
      sx={{
        bgcolor: "white",
        borderRadius: "24px", // Requested Border Radius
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
          <SendIcon fontSize="small" />
        </Box>
        <Typography variant="h7" fontSize={"16px"} fontWeight={600} color={THEME_COLORS.title}>
          Transaction Details
        </Typography>
      </Stack>

      {/* Inputs Grid */}
      <Grid container spacing={2} mb={2}>
        <Grid item size={{ xs: 12, sm: 6 }}>
          <Typography
            variant="caption"
            fontWeight={600}
            color={THEME_COLORS.textGray}
            sx={{ mb: 0.75, ml: 0.5, display: "block", fontSize: "12px", textTransform: "uppercase" }}
          >
            Recipient Address
          </Typography>
          <TextField
            fullWidth
            placeholder="creata1..."
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            sx={inputSx}
          />
        </Grid>
        <Grid item size={{ xs: 12, sm: 6 }}>
          <Typography
            variant="caption"
            fontWeight={700}
            color={THEME_COLORS.textGray}
            sx={{ mb: 0.75, ml: 0.5, display: "block", fontSize: "12px", textTransform: "uppercase" }}
          >
            Amount (UCTA)
          </Typography>
          <TextField
            fullWidth
            type="number"
            placeholder="1000"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            sx={inputSx}
          />
        </Grid>
      </Grid>

      {/* Main Action Button */}
      <Btn 
        onClick={generateTx} 
        disabled={loading || unsignedTx} 
        color="brand"
      >
        {unsignedTx ? "Tx Generated Successfully" : "Generate Transaction"}
      </Btn>

      {/* Secure Download Section */}
      {unsignedTx && (
        <Paper
          elevation={0}
          sx={{
            mt: 2,
            p: 2.5,
            bgcolor: THEME_COLORS.bgTint,
            borderRadius: "16px",
            border: `1px solid rgba(1, 62, 183, 0.1)`,
          }}
        >
          <Stack direction="row" alignItems="center" spacing={1} mb={2}>
            <LockIcon sx={{ color: THEME_COLORS.primary, fontSize: 18 }} />
            <Typography variant="body2" fontWeight={600} fontSize={"16px"} color={THEME_COLORS.title}>
              Secure Export
            </Typography>
          </Stack>

          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={1.5}
            alignItems="stretch"
          >
            {/* Password Input */}
            <TextField
              fullWidth
              placeholder="Encryption Password"
              type={showPassword ? "text" : "password"}
              value={encPassword}
              onChange={(e) => setEncPassword(e.target.value)}
              sx={{
                ...inputSx,
                flex: 1,
              }}
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword(!showPassword)}
                        edge="end"
                        size="small"
                        sx={{ color: "#94a3b8" }}
                      >
                        {showPassword ? (
                          <VisibilityOffIcon fontSize="small" />
                        ) : (
                          <VisibilityIcon fontSize="small" />
                        )}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />

            {/* Encrypt & Download Button */}
            <Button
              onClick={downloadUnsignedTx}
              startIcon={<LockIcon sx={{ fontSize: 18 }} />}
              disableElevation
              sx={{
                bgcolor: THEME_COLORS.primary,
                color: "white",
                textTransform: "none",
                fontWeight: 600,
                fontSize: "13px",
                px: 3,
                py: 1,
                borderRadius: "12px",
                whiteSpace: "nowrap",
                boxShadow: "0 4px 12px rgba(1, 62, 183, 0.2)",
                "&:hover": {
                  bgcolor: THEME_COLORS.primaryHover,
                  boxShadow: "0 6px 16px rgba(1, 62, 183, 0.3)",
                },
              }}
            >
              Encrypt & Download
            </Button>

            {/* Copy Button */}
            <IconButton
              onClick={copyUnsignedTx}
              title="Copy Plain JSON"
              sx={{
                bgcolor: "white",
                border: "1px solid #cbd5e1",
                borderRadius: "12px",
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