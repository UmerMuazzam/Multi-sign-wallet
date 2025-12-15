 
import { Box, Typography, Stack, Grid } from "@mui/material";

// MUI Icons
import DownloadIcon from "@mui/icons-material/Download";

export const SignatureExport = ({
  signature,
  downloadSignature,
  copySignature,
  loading,
  Btn,
}) => {
  if (!signature) return null;

  return (
    <Box
      sx={{
        bgcolor: "#f8fafc", // bg-slate-50
        p: 3, // p-6
        borderRadius: 4, // rounded-2xl
        border: "1px solid #e2e8f0", // border-slate-200
        animation: "slideIn 0.5s ease-out",
        "@keyframes slideIn": {
          from: { opacity: 0, transform: "translateY(10px)" },
          to: { opacity: 1, transform: "translateY(0)" },
        },
      }}
    >
      {/* Header */}
      <Stack direction="row" alignItems="center" spacing={1} mb={2}>
        <DownloadIcon sx={{ color: "#2563eb", fontSize: 20 }} />{" "}
        {/* text-blue-600 */}
        <Typography variant="h6" fontWeight={600} color="#0f172a">
          {" "}
          {/* text-slate-900 */}
          Step 4: Export Signature
        </Typography>
      </Stack>

      {/* Buttons Grid */}
      <Grid container spacing={1.5}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Btn
            onClick={downloadSignature}
            disabled={loading}
            color="blue"
            icon={DownloadIcon}
          >
            Download
          </Btn>
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Btn onClick={copySignature} disabled={loading} color="indigo">
            Copy to Clipboard
          </Btn>
        </Grid>
      </Grid>
    </Box>
  );
};
