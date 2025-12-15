import {
  Box,
  Typography,
  Stack,
  TextField,
  InputAdornment,
  IconButton,
  Button,
  Grid, // Using Grid v2
  Paper,
} from "@mui/material";

// MUI Icons
import SendIcon from "@mui/icons-material/Send";
import LockIcon from "@mui/icons-material/Lock";
import VisibilityIcon from "@mui/icons-material/Visibility"; // Replaces Eye
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff"; // Replaces EyeOff
import ContentCopyIcon from "@mui/icons-material/ContentCopy";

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
  // Reusable Input Style to match the Tailwind design
  const inputSx = {
    "& .MuiOutlinedInput-root": {
      borderRadius: 2, // rounded-lg
      bgcolor: "white",
      fontSize: "0.875rem", // text-sm
      "& fieldset": { borderColor: "#cbd5e1" }, // border-slate-300
      "&:hover fieldset": { borderColor: "#94a3b8" },
      "&.Mui-focused fieldset": {
        borderColor: "#007FC1", // focus:ring-[#007FC1]
        borderWidth: 2,
      },
    },
    "& input": {
      py: 1.5, // py-2.5
      px: 2, // px-4
    },
  };

  return (
    <Box
      sx={{
        bgcolor: "white",
        borderRadius: 4, // rounded-2xl
        p: 3, // p-6
        border: "1px solid #e2e8f0", // border-slate-200
        boxShadow: "0 1px 2px 0 rgba(0, 0, 0, 0.05)", // shadow-sm
        animation: "slideIn 0.5s ease-out",
        "@keyframes slideIn": {
          from: { opacity: 0, transform: "translateY(10px)" },
          to: { opacity: 1, transform: "translateY(0)" },
        },
      }}
    >
      {/* Header */}
      <Stack direction="row" alignItems="center" spacing={1} mb={3}>
        <SendIcon sx={{ color: "#007FC1", fontSize: 20 }} />
        <Typography variant="h6" fontWeight={600} color="#0f172a">
          Transaction Details
        </Typography>
      </Stack>

      {/* Inputs Grid */}
      <Grid container spacing={2} mb={3}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Typography
            variant="caption"
            fontWeight={600}
            color="#64748b" // slate-500
            sx={{ mb: 0.5, ml: 0.5, display: "block" }}
          >
            Recipient
          </Typography>
          <TextField
            fullWidth
            placeholder="creata1..."
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            sx={inputSx}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Typography
            variant="caption"
            fontWeight={600}
            color="#64748b"
            sx={{ mb: 0.5, ml: 0.5, display: "block" }}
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
      <Btn onClick={generateTx} disabled={loading || unsignedTx} color="brand">
        {unsignedTx ? "Tx Generated" : "Generate Transaction"}
      </Btn>

      {/* Secure Download Section */}
      {unsignedTx && (
        <Paper
          elevation={0}
          sx={{
            mt: 3,
            p: 2.5,
            bgcolor: "#f8fafc", // bg-slate-50
            borderRadius: 3, // rounded-xl
            border: "1px solid #e2e8f0", // border-slate-200
          }}
        >
          <Stack direction="row" alignItems="center" spacing={1} mb={2}>
            <LockIcon sx={{ color: "#007FC1", fontSize: 18 }} />
            <Typography variant="body2" fontWeight={700} color="#1e293b">
              Secure Download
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
              sx={{
                background: "linear-gradient(to right, #f97316, #ea580c)", // orange-500 to orange-600
                color: "white",
                textTransform: "none",
                fontWeight: 500,
                fontSize: "0.875rem",
                px: 3,
                py: 1,
                borderRadius: 2,
                boxShadow: "0 10px 15px -3px rgba(249, 115, 22, 0.2)",
                whiteSpace: "nowrap",
                "&:hover": {
                  background: "linear-gradient(to right, #fb923c, #f97316)", // orange-400 to orange-500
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
                border: "1px solid #cbd5e1", // border-slate-300
                borderRadius: 2,
                color: "#475569", // slate-600
                width: { xs: "auto", sm: 44 }, // height match
                "&:hover": {
                  bgcolor: "#f8fafc",
                  color: "#007FC1",
                },
                transition: "colors 0.2s",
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
