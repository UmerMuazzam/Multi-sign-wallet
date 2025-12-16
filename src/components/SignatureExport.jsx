import { Box, Typography, Stack, Grid } from "@mui/material";

// MUI Icons
import DownloadIcon from "@mui/icons-material/Download";

// --- Theme Constants ---
const THEME_COLORS = {
  primary: "#013eb7",
  primaryHover: "#002f8a",
  primaryLight: "rgba(1, 62, 183, 0.08)",
  title: "#212529",
  textGray: "#6c757d",
  border: "#e9ecef",
  bgLight: "#f8f9fa",
};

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
        bgcolor: "white", // White background for the card
        p: { xs: 1, sm: 2 },
        borderRadius: "12px", // Requested border radius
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
          <DownloadIcon fontSize="small" />
        </Box>
        <Typography variant="h7" fontWeight={600} color={THEME_COLORS.title}>
          Step 4: Export Signature
        </Typography>
      </Stack>

      {/* Buttons Grid */}
      <Grid container spacing={2}>
        <Grid item size={{ xs: 12, sm: 6 }}>
          <Btn
            onClick={downloadSignature}
            disabled={loading}
            color="brand" // Using primary brand color
            icon={DownloadIcon}
          >
            Download 
          </Btn>
        </Grid>
        <Grid item size={{ xs: 12, sm: 6 }}>
          <Btn onClick={copySignature} disabled={loading} color="brand">
            Copy to Clipboard
          </Btn>
        </Grid>
      </Grid>
    </Box>
  );
};