 
import {
  Box,
  Typography,
  Stack,
  Paper,
  IconButton,
  Chip,
} from "@mui/material";

// MUI Icons
import FileUploadIcon from "@mui/icons-material/FileUpload"; // Replaces Upload (Header)
import CloudUploadIcon from "@mui/icons-material/CloudUpload"; // Replaces Upload (Dropzone)
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CloseIcon from "@mui/icons-material/Close"; // Replaces X
import SendIcon from "@mui/icons-material/Send";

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
        border: "1px solid #fed7aa", // orange-200
        borderRadius: 4, // rounded-2xl
        p: 3, // p-6
        bgcolor: "#fff7ed", // orange-50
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
        mb={3}
      >
        <Stack direction="row" alignItems="center" spacing={1}>
          <FileUploadIcon sx={{ color: "#f97316", fontSize: 22 }} /> {/* orange-500 */}
          <Typography variant="h6" fontWeight={600} color="#7c2d12"> {/* orange-900 */}
            Signatures
          </Typography>
        </Stack>

        <Chip
          label={`${signedTxs.length} / ${threshold} Collected`}
          size="small"
          sx={{
            fontWeight: 700,
            fontSize: "0.75rem",
            height: 24,
            border: "1px solid",
            ...(isComplete
              ? {
                  bgcolor: "#d1fae5", // emerald-100
                  color: "#047857", // emerald-700
                  borderColor: "#a7f3d0", // emerald-200
                }
              : {
                  bgcolor: "white",
                  color: "#ea580c", // orange-600
                  borderColor: "#fed7aa", // orange-200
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
          mb: 3,
          cursor: "pointer",
          "&:hover .upload-paper": {
            bgcolor: "#fff7ed", // orange-50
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
            border: "2px dashed #fdba74", // orange-300
            borderRadius: 3, // rounded-xl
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
              color: "#fb923c", // orange-400
              opacity: 0.8,
              mb: 1,
              transition: "transform 0.2s",
            }}
          />
          <Typography variant="body2" fontWeight={500} color="#475569"> {/* slate-600 */}
            Click to upload signature JSON files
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
      <Stack spacing={1} mb={3}>
        {signedTxs.map((sig, i) => (
          <Paper
            key={i}
            elevation={0}
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              p: 1.5,
              bgcolor: "white",
              borderRadius: 2,
              border: "1px solid #ffedd5", // orange-100
              boxShadow: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
            }}
          >
            <Stack direction="row" alignItems="center" spacing={1.5}>
              <CheckCircleIcon sx={{ color: "#10b981", fontSize: 20 }} /> {/* emerald-500 */}
              <Typography
                variant="caption"
                fontFamily="monospace"
                sx={{
                  bgcolor: "#f1f5f9", // slate-100
                  color: "#475569", // slate-600
                  px: 1,
                  py: 0.5,
                  borderRadius: 1,
                  maxWidth: 200,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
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
                color: "#94a3b8", // slate-400
                borderRadius: 2,
                p: 0.75,
                "&:hover": {
                  color: "#ef4444", // red-500
                  bgcolor: "#fef2f2", // red-50
                },
                transition: "all 0.2s",
              }}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </Paper>
        ))}
      </Stack>

      <Btn
        onClick={broadcastTx}
        disabled={loading || signedTxs.length < threshold}
        color="green"
        icon={SendIcon}
      >
        Broadcast Transaction
      </Btn>
    </Box>
  );
};