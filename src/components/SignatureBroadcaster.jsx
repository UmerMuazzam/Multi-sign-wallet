import {
  Box,
  Typography,
  Stack,
  Paper,
  IconButton,
  Chip,
} from "@mui/material";

// MUI Icons
import FileUploadIcon from "@mui/icons-material/FileUpload";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CloseIcon from "@mui/icons-material/Close";
import SendIcon from "@mui/icons-material/Send";

// --- Theme Constants ---
const THEME_COLORS = {
  primary: "#013eb7",
  primaryLight: "rgba(1, 62, 183, 0.08)",
  primaryHover: "rgba(1, 62, 183, 0.04)",
  title: "#212529",
  textGray: "#6c757d",
  border: "#e9ecef",
  successBg: "#ecfdf5",
  successText: "#047857",
  successBorder: "#a7f3d0",
};

export const SignatureBroadcaster = ({
  signedTxs,
  setSignedTxs,
  threshold,
  handleSignatureUpload,
  broadcastTx,
  loading,
  Btn,
}) => {
  const isComplete = signedTxs.length >= threshold;

  return (
    <Box
      sx={{
        border: `1px solid ${THEME_COLORS.border}`,
        borderRadius: "24px", // Requested Border Radius
        p: { xs: 1, sm: 2 },
        bgcolor: "white",
        boxShadow: "0 4px 20px rgba(0,0,0,0.03)",
        animation: "fadeIn 0.5s ease-out",
        "@keyframes fadeIn": {
          from: { opacity: 0, transform: "translateY(10px)" },
          to: { opacity: 1, transform: "translateY(0)" },
        },
      }}
    >
      {/* Header */}
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
      >
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <Box
            sx={{
              p: 1,
              borderRadius: "10px",
              bgcolor: THEME_COLORS.primaryLight,
              color: THEME_COLORS.primary,
              display: "flex",
            }}
          >
            <FileUploadIcon fontSize="small" />
          </Box>
          <Typography variant="h7" fontWeight={600} color={THEME_COLORS.title}>
            Signatures
          </Typography>
        </Stack>

        <Chip
          label={`${signedTxs.length} / ${threshold} Collected`}
          size="small"
          sx={{
            fontWeight: 700,
            fontSize: "0.75rem",
            height: 26,
            borderRadius: "8px",
            border: "1px solid",
            transition: "all 0.3s ease",
            ...(isComplete
              ? {
                  bgcolor: THEME_COLORS.successBg,
                  color: THEME_COLORS.successText,
                  borderColor: THEME_COLORS.successBorder,
                }
              : {
                  bgcolor: "white",
                  color: THEME_COLORS.primary,
                  borderColor: "rgba(1, 62, 183, 0.3)",
                }),
          }}
        />
      </Stack>

      {/* Upload Area */}
      <Box
        component="label"
        sx={{
          display: "block",
          width: "100%",
          mb: 2,
          cursor: "pointer",
          "&:hover .upload-paper": {
            bgcolor: THEME_COLORS.primaryHover,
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
            borderRadius: "16px", // Consistent inner radius
            p: 4,
            textAlign: "center",
            bgcolor: "#f8fafc",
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
          <Typography variant="body2" fontWeight={600} fontSize={'13px'} color={THEME_COLORS.title}>
            Click to upload signature JSON files
          </Typography>
          <Typography variant="caption" fontSize={"11px"} color={THEME_COLORS.textGray}>
            Supports multiple file selection
          </Typography>
        </Paper>
        <input
          type="file"
          multiple
          accept=".json"
          onChange={handleSignatureUpload}
          style={{ display: "none" }}
        />
      </Box>

      {/* Signature List */}
      <Stack spacing={1.5} mb={2}>
        {signedTxs.map((sig, i) => (
          <Paper
            key={i}
            elevation={0}
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              p: 1,
              bgcolor: "white",
              borderRadius: "16px",
              border: `1px solid ${THEME_COLORS.border}`,
              transition: "all 0.2s",
              "&:hover": {
                borderColor: THEME_COLORS.primary,
                boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
              },
            }}
          >
            <Stack direction="row" alignItems="center" spacing={1.5}>
              <CheckCircleIcon sx={{ color: "#10b981", fontSize: 22 }} />
              <Typography
                variant="caption"
                fontFamily="monospace"
                sx={{
                  bgcolor: "#f1f5f9",
                  color: "#334155",
                  fontWeight: 500,
                  px: 1.5,
                  py: 0.75,
                  borderRadius: "8px",
                  maxWidth: { xs: 150, sm: 250 },
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  border: "1px solid #e2e8f0",
                }}
              >
                {sig.signer}
              </Typography>
            </Stack>
            <IconButton
              onClick={() =>
                setSignedTxs((prev) =>
                  prev.filter((s) => s.signer !== sig.signer)
                )
              }
              size="small"
              sx={{
                color: "#94a3b8",
                borderRadius: "10px",
                p: 1,
                "&:hover": {
                  color: "#ef4444",
                  bgcolor: "#fef2f2",
                },
                transition: "all 0.2s",
              }}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </Paper>
        ))}
        {signedTxs.length === 0 && (
          <Typography
            variant="body2"
            color={THEME_COLORS.textGray}
            textAlign="center"
            sx={{ py: 2, fontStyle: "italic" }}
          >
            No signatures uploaded yet.
          </Typography>
        )}
      </Stack>

      <Btn
        onClick={broadcastTx}
        disabled={loading || signedTxs.length < threshold}
        color="brand" // Using Brand color (#013eb7) as primary action
        icon={SendIcon}
      >
        Broadcast Transaction
      </Btn>
    </Box>
  );
};