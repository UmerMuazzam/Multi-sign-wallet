import {
  Box,
  Typography,
  Stack,
  TextField,
  InputAdornment,
  IconButton,
  Button,
  Paper,
  Divider,
} from "@mui/material";

// MUI Icons
import DescriptionIcon from "@mui/icons-material/Description";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import LockIcon from "@mui/icons-material/Lock";
import LockOpenIcon from "@mui/icons-material/LockOpen";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";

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
  decryptionPassword,
  setDecryptionPassword,
  showPassword,
  setShowPassword,
  decryptTransaction,
  unsignedTxJson,
  parseTransactionManual,
  loading,
  Btn,
}) => {
  // Reusable Input Style
  const inputSx = {
    "& .MuiOutlinedInput-root": {
      borderRadius: "12px",
      bgcolor: "white",
      fontSize: "13px",
      fontFamily: "monospace",
      "& fieldset": { borderColor: "#cbd5e1" },
      "&:hover fieldset": { borderColor: "#94a3b8" },
      "&.Mui-focused fieldset": {
        borderColor: THEME_COLORS.primary,
        borderWidth: 1.5,
      },
    },
  };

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
          <DescriptionIcon fontSize="small" />
        </Box>
        <Typography variant="h7" fontSize={'16px'} fontWeight={600} color={THEME_COLORS.title}>
          Step 2: Upload Unsigned Transaction
        </Typography>
      </Stack>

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
                fontSize={'13px'}
                color={THEME_COLORS.title}
              >
                Click to upload (JSON or .enc.json)
              </Typography>
              <Typography variant="caption" fontSize={"11px"} color={THEME_COLORS.textGray}>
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

          {/* Decryption Interface */}
          {isEncrypted && (
            <Paper
              elevation={0}
              sx={{
                mb: 4,
                p: 2.5,
                bgcolor: "#fff7ed", // Keeping warning colors distinct but refined
                border: "1px solid #fed7aa",
                borderRadius: "16px",
                animation: "fadeIn 0.3s",
              }}
            >
              <Stack direction="row" alignItems="center" spacing={1} mb={2}>
                <LockIcon sx={{ color: "#ea580c", fontSize: 18 }} />
                <Typography variant="body2" fontWeight={700} color="#9a3412">
                  Encrypted File Detected
                </Typography>
              </Stack>

              <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
                <TextField
                  fullWidth
                  placeholder="Enter encryption password"
                  type={showPassword ? "text" : "password"}
                  value={decryptionPassword}
                  onChange={(e) => setDecryptionPassword(e.target.value)}
                  size="small"
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      fontSize:'13px',
                      bgcolor: "white",
                      borderRadius: "12px",
                      "& fieldset": { borderColor: "#fdba74" },
                      "&.Mui-focused fieldset": { borderColor: "#f97316" },
                    },
                  }}
                  slotProps={{
                    input: {
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() => setShowPassword(!showPassword)}
                            edge="end"
                            size="small"
                            sx={{ color: "#9a3412" }}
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
                <Button
                  onClick={decryptTransaction}
                  startIcon={<LockOpenIcon />}
                  disableElevation
                  sx={{
                    bgcolor: "#f97316",
                    color: "white",
                    textTransform: "none",
                    fontWeight: 600,
                    whiteSpace: "nowrap",
                    px: 3,
                    borderRadius: "12px",
                    boxShadow: "0 4px 12px rgba(249, 115, 22, 0.2)",
                    "&:hover": { bgcolor: "#ea580c" },
                  }}
                >
                  Decrypt
                </Button>
              </Stack>
            </Paper>
          )}

          {!isEncrypted && (
            <>
              {/* Divider */}
              <Box sx={{ position: "relative", my: 4 }}>
                <Divider sx={{ borderColor: "#e2e8f0" }} />
                <Typography
                  variant="caption"
                  sx={{
                    position: "absolute",
                    top: "50%",
                    left: "50%",
                    transform: "translate(-50%, -50%)",
                    bgcolor: "white", // Matches container bg
                    px: 2,
                    color: THEME_COLORS.textGray,
                    fontWeight: 600,
                    letterSpacing: 0.5,
                  }}
                >
                  OR PASTE JSON
                </Typography>
              </Box>

              <TextField
                fullWidth
                multiline
                rows={6}
                value={unsignedTxJson}
                onChange={(e) => setUnsignedTxJson(e.target.value)}
                placeholder='{"chain_id": "local-testnet", ...}'
                sx={{ ...inputSx, mb: 3 }}
              />

              <Btn
                onClick={parseTransactionManual}
                disabled={loading || !unsignedTxJson.trim()}
                color="brand" // Using primary brand color
                icon={DescriptionIcon}
              >
                Parse Transaction
              </Btn>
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
            borderRadius: "16px",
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
              pb: 2,
            }}
          >
            <Stack direction="row" alignItems="center" spacing={1}>
              <CheckCircleIcon sx={{ color: "#059669", fontSize: 20 }} />
              <Typography
                variant="body2"
                fontWeight={700}
                color={THEME_COLORS.successText}
              >
                Transaction Ready
              </Typography>
            </Stack>
            <Button
              size="small"
              onClick={() => {
                setParsedTx(null);
                setUnsignedTxJson("");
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
                value: `${parsedTx.msgs[0]?.value?.amount?.[0]?.amount} ${parsedTx.msgs[0]?.value?.amount?.[0]?.denom}`,
              },
              {
                label: "From:",
                value: parsedTx.msgs[0]?.value?.from_address,
              },
              {
                label: "To:",
                value: parsedTx.msgs[0]?.value?.to_address,
              },
            ].map((item, i) => (
              <Box
                key={i}
                sx={{
                  display: "flex",
                  alignItems: "baseline",
                  gap: 1.5,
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
                  sx={{
                    wordBreak: "break-all",
                    fontSize: "0.8rem",
                  }}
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
