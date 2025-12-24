import {
  Box,
  Typography,
  Stack,
  TextField,
  Button,
  Paper,
  Divider,
} from "@mui/material";

// MUI Icons
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import DataObjectIcon from "@mui/icons-material/DataObject"; // Icon for Load Button

// --- Theme Constants ---
const THEME_COLORS = {
  primary: "#013eb7",
  primaryHover: "#002f8a",
  primaryLight: "rgba(1, 62, 183, 0.08)",
  primaryTint: "rgba(1, 62, 183, 0.04)",
  title: "#212529",
  textGray: "#6c757d",
  border: "#e9ecef",
  bgLight: "#f8f9fa",
  successBg: "#ecfdf5",
  successBorder: "#a7f3d0",
  successText: "#065f46",
};

export const TransactionUploader = ({
  parsedTx,
  setParsedTx,
  setUnsignedTxJson,
  isEncrypted,
  handleFileUpload,
  // decryptTransaction, // Not needed in UI, handled in hook now
  unsignedTxJson,
  parseTransactionManual, // <--- We need this function attached to a button
  setSignature,
  // loading,
  // Btn,
}) => {
  const inputSx = {
    "& .MuiOutlinedInput-root": {
      borderRadius: "12px",
      bgcolor: "white",
      fontSize: "13px",
      fontFamily: "monospace",
      border: `1px solid ${THEME_COLORS.border}`,
      "& fieldset": { border: "none" },
      "&:hover fieldset": { border: "none" },
      "&.Mui-focused fieldset": { border: "none" },
    },
    "& .MuiOutlinedInput-input": { color: "#454C54" },
    "& .MuiOutlinedInput-input::placeholder": { color: "#454C54", opacity: 1 },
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
      <Typography
        fontSize={"16px"}
        mb={1}
        fontWeight={600}
        color={THEME_COLORS.title}
      >
        Step 1: Upload Unsigned Transaction
      </Typography>

      {!parsedTx ? (
        <>
          {/* File Upload Area */}
          <Box
            component="label"
            sx={{
              display: "block",
              mb: 4,
              cursor: "pointer",
              "&:hover .upload-paper": {
                bgcolor: THEME_COLORS.primaryTint,
                borderColor: THEME_COLORS.primary,
              },
              "&:hover .upload-icon": {
                transform: "scale(1.1)",
                color: THEME_COLORS.primary,
              },
            }}
          >
            <Paper
              className="upload-paper"
              elevation={0}
              sx={{
                border: "2px dashed #cbd5e1",
                borderRadius: "16px",
                p: 4,
                textAlign: "center",
                bgcolor: THEME_COLORS.bgLight,
                transition: "all 0.3s ease",
                m: 0,
              }}
            >
              <CloudUploadIcon
                className="upload-icon"
                sx={{
                  fontSize: 40,
                  color: "#94a3b8",
                  mb: 1.5,
                  transition: "all 0.3s ease",
                }}
              />
              <Typography
                variant="body2"
                fontWeight={600}
                fontSize={"13px"}
                color={THEME_COLORS.title}
              >
                Click to upload (JSON or .enc.json)
              </Typography>
              <Typography
                variant="caption"
                fontSize={"11px"}
                color={THEME_COLORS.textGray}
              >
                Supports standard and encrypted transaction files
              </Typography>
            </Paper>
            <input
              type="file"
              accept=".json,application/json"
              onChange={handleFileUpload}
              style={{ display: "none" }}
            />
          </Box>

          {/* Manual Input Area */}
          {!isEncrypted && (
            <>
              <Box sx={{ position: "relative", my: 4 }}>
                <Divider sx={{ borderColor: "#e2e8f0" }} />
                <Typography
                  variant="caption"
                  sx={{
                    position: "absolute",
                    top: "50%",
                    left: "50%",
                    transform: "translate(-50%, -50%)",
                    bgcolor: "white",
                    px: 2,
                    color: THEME_COLORS.textGray,
                    fontWeight: 600,
                    letterSpacing: 0.5,
                  }}
                >
                  OR Past json
                </Typography>
              </Box>

              <TextField
                fullWidth
                multiline
                rows={6}
                value={unsignedTxJson}
                onChange={(e) => setUnsignedTxJson(e.target.value)}
                placeholder='{"chain_id": "local-testnet", ...}'
                sx={{ ...inputSx, mb: 2 }} // Reduced mb to make room for button
              />

              {/* NEW: Load Button to trigger parsing */}
              <Button
                fullWidth
                onClick={parseTransactionManual}
                disabled={!unsignedTxJson}
                variant="outlined"
                startIcon={<DataObjectIcon />}
                sx={{
                  textTransform: "none",
                  fontWeight: 600,
                  color: THEME_COLORS.primary,
                  borderColor: "#cbd5e1",
                  borderRadius: "8px",
                  "&:hover": {
                    borderColor: THEME_COLORS.primary,
                    bgcolor: THEME_COLORS.primaryTint,
                  },
                }}
              >
                Load Transaction Data
              </Button>
            </>
          )}
        </>
      ) : (
        /* Parsed Transaction Success State */
        <Paper
          elevation={0}
          sx={{
            mt: 2,
            p: 2.5,
            bgcolor: THEME_COLORS.successBg,
            border: `1px solid ${THEME_COLORS.successBorder}`,
            borderRadius: "8px",
            animation: "fadeIn 0.3s",
          }}
        >
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            mb={2}
            sx={{
              borderBottom: `1px solid ${THEME_COLORS.successBorder}`,
              pb: 1,
            }}
          >
            <Typography
              variant="body2"
              fontWeight={700}
              color={THEME_COLORS.successText}
            >
              Transaction Ready
            </Typography>
            <Button
              size="small"
              onClick={() => {
                setParsedTx(null);
                setUnsignedTxJson("");
                setSignature(null);
              }}
              startIcon={<DeleteOutlineIcon sx={{ fontSize: 16 }} />}
              sx={{
                textTransform: "none",
                fontSize: "0.8rem",
                fontWeight: 600,
                color: "#ef4444",
                borderRadius: "8px",
                "&:hover": { bgcolor: "rgba(239, 68, 68, 0.08)" },
              }}
            >
              Clear
            </Button>
          </Stack>

          <Stack spacing={1}>
            {[
              { label: "Chain ID:", value: parsedTx.chain_id },
              {
                label: "Amount:",
                value: `${
                  parsedTx.msgs[0]?.value?.amount?.[0]?.amount
                } ${parsedTx.msgs[0]?.value?.amount?.[0]?.denom?.replace(
                  /^u/,
                  ""
                )}`,
              },
              { label: "From:", value: parsedTx.msgs[0]?.value?.from_address },
              { label: "To:", value: parsedTx.msgs[0]?.value?.to_address },
            ].map((item, i) => (
              <Box
                key={i}
                sx={{
                  display: "flex",
                  alignItems: "baseline",
                  gap: 0.5,
                  overflow: "hidden",
                }}
              >
                <Typography
                  variant="caption"
                  sx={{
                    color: "#059669",
                    fontWeight: 700,
                    minWidth: 60,
                    textTransform: "uppercase",
                    fontSize: "0.7rem",
                  }}
                >
                  {item.label}
                </Typography>
                <Typography
                  variant="caption"
                  fontFamily="monospace"
                  color="#064e3b"
                  sx={{ wordBreak: "break-all", fontSize: "0.8rem" }}
                >
                  {item.value}
                </Typography>
              </Box>
            ))}
          </Stack>
        </Paper>
      )}
    </Box>
  );
};
