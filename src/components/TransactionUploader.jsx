 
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
import DescriptionIcon from "@mui/icons-material/Description"; // Replaces FileText
import CloudUploadIcon from "@mui/icons-material/CloudUpload"; // Replaces Upload
import LockIcon from "@mui/icons-material/Lock";
import LockOpenIcon from "@mui/icons-material/LockOpen"; // Replaces Unlock
import VisibilityIcon from "@mui/icons-material/Visibility"; // Replaces Eye
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff"; // Replaces EyeOff
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";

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
      borderRadius: 2,
      bgcolor: "white",
      fontSize: "0.875rem",
      fontFamily: "monospace",
      "& fieldset": { borderColor: "#cbd5e1" },
      "&:hover fieldset": { borderColor: "#94a3b8" },
      "&.Mui-focused fieldset": {
        borderColor: "#9333ea", // purple-600
        borderWidth: 2,
      },
    },
  };

  return (
    <Box
      sx={{
        bgcolor: "#f8fafc", // bg-slate-50
        p: 3,
        borderRadius: 4,
        border: "1px solid #e2e8f0",
        animation: "slideIn 0.5s ease-out",
        "@keyframes slideIn": {
          from: { opacity: 0, transform: "translateY(10px)" },
          to: { opacity: 1, transform: "translateY(0)" },
        },
      }}
    >
      {/* Header */}
      <Stack direction="row" alignItems="center" spacing={1} mb={3}>
        <DescriptionIcon sx={{ color: "#9333ea", fontSize: 20 }} />{" "}
        {/* text-purple-600 */}
        <Typography variant="h6" fontWeight={600} color="#0f172a">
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
              mb: 3,
              cursor: "pointer",
              "&:hover .upload-paper": {
                bgcolor: "#faf5ff", // purple-50
              },
              "&:hover .upload-icon": {
                transform: "scale(1.1)",
              },
            }}
          >
            <Paper
              className="upload-paper"
              elevation={0}
              sx={{
                border: "2px dashed #e9d5ff", // purple-200
                borderRadius: 3,
                p: 3,
                textAlign: "center",
                bgcolor: "white",
                transition: "all 0.2s",
              }}
            >
              <CloudUploadIcon
                className="upload-icon"
                sx={{
                  fontSize: 32,
                  color: "#c084fc", // purple-400
                  mb: 1,
                  transition: "transform 0.2s",
                }}
              />
              <Typography variant="body2" fontWeight={500} color="#475569">
                Click to upload (JSON or .enc.json)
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
                mb: 3,
                p: 2.5,
                bgcolor: "#fff7ed", // orange-50
                border: "1px solid #fed7aa", // orange-200
                borderRadius: 3,
                animation: "fadeIn 0.3s",
              }}
            >
              <Stack direction="row" alignItems="center" spacing={1} mb={2}>
                <LockIcon sx={{ color: "#ea580c", fontSize: 18 }} />{" "}
                {/* orange-600 */}
                <Typography variant="body2" fontWeight={700} color="#9a3412">
                  {" "}
                  {/* orange-800 */}
                  Encrypted File Detected
                </Typography>
              </Stack>

              <Stack direction="row" spacing={1}>
                <TextField
                  fullWidth
                  placeholder="Enter encryption password"
                  type={showPassword ? "text" : "password"}
                  value={decryptionPassword}
                  onChange={(e) => setDecryptionPassword(e.target.value)}
                  size="small"
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      bgcolor: "white",
                      borderRadius: 2,
                      "& fieldset": { borderColor: "#fdba74" }, // orange-300
                      "&.Mui-focused fieldset": { borderColor: "#f97316" }, // orange-500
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
                  sx={{
                    bgcolor: "#f97316", // orange-500
                    color: "white",
                    textTransform: "none",
                    whiteSpace: "nowrap",
                    px: 3,
                    borderRadius: 2,
                    boxShadow: "0 4px 6px -1px rgba(249, 115, 22, 0.2)",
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
              <Box sx={{ position: "relative", my: 3 }}>
                <Divider sx={{ borderColor: "#cbd5e1" }} />
                <Typography
                  variant="caption"
                  sx={{
                    position: "absolute",
                    top: "50%",
                    left: "50%",
                    transform: "translate(-50%, -50%)",
                    bgcolor: "#f8fafc", // matches container bg
                    px: 1.5,
                    color: "#64748b",
                    fontWeight: 600,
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
                color="purple"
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
            p: 2,
            bgcolor: "#ecfdf5", // emerald-50
            border: "1px solid #a7f3d0", // emerald-200
            borderRadius: 3,
            animation: "fadeIn 0.3s",
          }}
        >
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            mb={1.5}
            sx={{ borderBottom: "1px solid #d1fae5", pb: 1.5 }}
          >
            <Stack direction="row" alignItems="center" spacing={1}>
              <CheckCircleIcon sx={{ color: "#059669", fontSize: 18 }} />
              <Typography variant="body2" fontWeight={700} color="#065f46">
                Transaction Ready
              </Typography>
            </Stack>
            <Button
              size="small"
              onClick={() => {
                setParsedTx(null);
                setUnsignedTxJson("");
              }}
              startIcon={<DeleteOutlineIcon sx={{ fontSize: 14 }} />}
              sx={{
                textTransform: "none",
                fontSize: "0.75rem",
                color: "#ef4444",
                minWidth: "auto",
                "&:hover": { bgcolor: "rgba(239, 68, 68, 0.05)" },
              }}
            >
              Clear / Upload New
            </Button>
          </Stack>

          <Stack spacing={0.5}>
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
              <Typography
                key={i}
                variant="caption"
                fontFamily="monospace"
                color="#064e3b" // emerald-900
                sx={{
                  display: "flex",
                  gap: 1,
                  wordBreak: "break-all",
                }}
              >
                <Box
                  component="span"
                  sx={{
                    color: "#059669", // emerald-600
                    fontWeight: 600,
                    fontFamily: "sans-serif",
                    minWidth: 64,
                    display: "inline-block",
                  }}
                >
                  {item.label}
                </Box>
                {item.value}
              </Typography>
            ))}
          </Stack>
        </Paper>
      )}
    </Box>
  );
};
