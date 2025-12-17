import {
  Box,
  Container,
  Paper,
  Typography,
  Chip,
  Button,
  Snackbar,
  Alert,
  Stack,
  GlobalStyles,
  useTheme,
} from "@mui/material";

// MUI Icons (replacing Lucide)
import DescriptionIcon from "@mui/icons-material/Description"; // Replaces FileText
import TimelineIcon from "@mui/icons-material/Timeline"; // Replaces Activity
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";

import { useSigner } from "./useSigner";

// Import your split components
import { WalletLoader } from "./WalletLoader";
import { TransactionUploader } from "./TransactionUploader";
import { SigningSection } from "./SigningSection";
import { SignatureExport } from "./SignatureExport";

// --- Theme Constants ---
const THEME_COLORS = {
  primary: "#013eb7",
  primaryDark: "#002f8a",
  primaryLight: "rgba(1, 62, 183, 0.08)",
  title: "#212529",
  textGray: "#6c757d",
  bgGradient:
    "conic-gradient(from 229deg, rgb(132, 166, 251) 0%, rgb(238, 247, 255) 17%, rgb(245, 243, 255) 47%, rgb(210, 212, 255) 53%, rgb(192, 215, 249) 100%)",
};

// --- Global Styles (Scrollbar) ---
const globalKeyframes = (
  <GlobalStyles
    styles={{
      "::-webkit-scrollbar": { width: "8px" },
      "::-webkit-scrollbar-track": { background: "transparent" },
      "::-webkit-scrollbar-thumb": {
        background: "#cbd5e1",
        borderRadius: "4px",
      },
      "::-webkit-scrollbar-thumb:hover": { background: "#94a3b8" },
    }}
  />
);

// --- Reusable Button Component ---
const Btn = ({ onClick, disabled, color = "brand", children, icon: Icon }) => {
  const getBgColor = () => {
    switch (color) {
      case "brand":
        return THEME_COLORS.primary;
      case "green":
        return "#059669";
      case "red":
        return "#dc2626";
      case "indigo":
      case "purple":
        return "#7c3aed";
      default:
        return "#e2e8f0";
    }
  };

  const getHoverColor = () => {
    switch (color) {
      case "brand":
        return THEME_COLORS.primaryDark;
      case "green":
        return "#047857";
      case "red":
        return "#b91c1c";
      case "indigo":
      case "purple":
        return "#6d28d9";
      default:
        return "#cbd5e1";
    }
  };

  const isDefault = color === "default";

  return (
    <Button
      onClick={onClick}
      disabled={disabled}
      fullWidth
      variant="contained"
      disableElevation
      startIcon={Icon ? <Icon style={{ fontSize: 20 }} /> : null}
      sx={{
        py: 1.5,
        borderRadius: "12px",
        textTransform: "none",
        fontSize: "16px",
        fontWeight: 600,
        transition: "all 0.3s ease",
        background: getBgColor(),
        color: isDefault ? "#334155" : "white",
        boxShadow: isDefault ? "none" : "0px 4px 12px rgba(0,0,0,0.1)",
        "&:hover": {
          background: getHoverColor(),
          transform: "translateY(-1px)",
          boxShadow: isDefault ? "none" : "0px 6px 16px rgba(0,0,0,0.15)",
        },
        "&.Mui-disabled": {
          opacity: 0.6,
          color: "white",
          background: getBgColor(),
        },
      }}
    >
      {children}
    </Button>
  );
};

export default function SignTheTxDoc() {
  const hookData = useSigner();
  const { toast, status, setToast } = hookData; // Assuming setToast exists to clear alerts
  const theme = useTheme();

  const handleCloseToast = (event, reason) => {
    if (reason === "clickaway") return;
    if (setToast) setToast(null);
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        position: "relative",
        overflow: "hidden",
        fontFamily: "sans-serif",
        color: THEME_COLORS.title,
      }}
    >
      {globalKeyframes}

      {/* --- Background Gradient --- */}
      <Box
        sx={{
          position: "fixed",
          top: "-50%",
          left: "-50%",
          right: "-50%",
          bottom: "-50%",
          background: THEME_COLORS.bgGradient,
          filter: "blur(200px)",
          zIndex: -1,
          transform: "translate3d(0,0,0)",
        }}
      />

      {/* --- Toast Notification --- */}
      <Snackbar
        open={!!toast}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
        autoHideDuration={6000}
        onClose={handleCloseToast}
        sx={{ top: { xs: 20, sm: 80 } }}
      >
        <Alert
          onClose={handleCloseToast}
          severity={
            toast?.type === "error"
              ? "error"
              : toast?.type === "info"
              ? "info"
              : "success"
          }
          iconMapping={{
            error: <ErrorOutlineIcon fontSize="inherit" />,
            success: <CheckCircleOutlineIcon fontSize="inherit" />,
            info: <InfoOutlinedIcon fontSize="inherit" />,
          }}
          sx={{
            minWidth: 300,
            borderRadius: 3,
            boxShadow: "0 8px 30px rgba(0,0,0,0.12)",
            backgroundColor: "rgba(255, 255, 255, 0.95)",
            backdropFilter: "blur(10px)",
            fontWeight: 500,
            "& .MuiAlert-icon": {
              color:
                toast?.type === "error"
                  ? "#d32f2f"
                  : toast?.type === "info"
                  ? "#0288d1"
                  : "#2e7d32",
            },
          }}
        >
          {toast?.message}
        </Alert>
      </Snackbar>

      {/* --- Main Content --- */}
      <Container
        maxWidth={false}
        sx={{
          position: "relative",
          maxWidth: "640px",
          zIndex: 10,
          py: { xs: 4, sm: 8 },
        }}
      >
        <Paper
          elevation={0}
          sx={{
            p: { xs: 1, sm: 3 },
            borderRadius: "24px", // Requested Border Radius
            bgcolor: "rgba(255, 255, 255, 0.3)", // Slight translucency
            backdropFilter: "blur(20px)",
            boxShadow: "0px 20px 40px rgba(0, 0, 0, 0.05)",
            border: "1px solid rgba(255, 255, 255, 0.8)",
          }}
        >
          {/* Header Section */}
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", sm: "center" }}
            spacing={3}
            mb={3}
          >
            <Stack direction="row" alignItems="center" spacing={1}>
              <Box
                sx={{
                  p: 1.5,
                  borderRadius: "16px",
                  background: `linear-gradient(135deg, ${THEME_COLORS.primary}, #00B8EC)`,
                  color: "white",
                  display: "flex",
                  boxShadow: `0 8px 16px -4px ${THEME_COLORS.primary}`,
                }}
              >
                <DescriptionIcon sx={{ fontSize: 25.6 }} />
              </Box>
              <Box>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Typography
                    variant="h6"
                    component="h1"
                    sx={{
                      fontWeight: 700,
                      fontSize: "16px",
                      lineHeight: 1,
                      color: THEME_COLORS.title, // #212529
                    }}
                  >
                    CREATACHAIN
                  </Typography>
                  <Chip
                    label="ZENITH"
                    size="small"
                    sx={{
                      height: 22,
                      fontSize: "11px",
                      fontWeight: 700,
                      letterSpacing: "0.05em",
                      bgcolor: "rgba(1, 62, 183, 0.1)",
                      color: THEME_COLORS.primary,
                      borderRadius: "6px",
                    }}
                  />
                </Stack>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Typography
                    sx={{ color: "#64748b", fontWeight: 500, fontSize: "11px" }}
                  >
                    Transaction Signer
                  </Typography>
                  <Box
                    sx={{
                      width: 4,
                      height: 4,
                      borderRadius: "50%",
                      bgcolor: "#cbd5e1",
                    }}
                  />
                  <Typography
                    variant="caption"
                    sx={{
                      fontFamily: "monospace",
                      color: "#94a3b8",
                      fontSize: "11px",
                    }}
                  >
                    Offline Signing Tool
                  </Typography>
                </Stack>
              </Box>
            </Stack>

            {/* Status Bar */}
            <Box
              sx={{
                px: 2.5,
                py: 1,
                borderRadius: "50px", // Pill shape
                border: "1px solid",
                bgcolor: "white",
                borderColor: "#e2e8f0",
                boxShadow: "0 2px 6px rgba(0,0,0,0.02)",
                maxWidth: 320,
              }}
            >
              <Typography
                variant="body2"
                color="#475569"
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                  fontWeight: 500,
                  fontSize: "11px",
                  overflowWrap: "anywhere",
                  wordBreak: "break-word",
                  whiteSpace: "normal",
                }}
              >
                <TimelineIcon
                  sx={{ fontSize: 18, color: THEME_COLORS.primary }}
                />
                {status || "Waiting for input..."}
              </Typography>
            </Box>
          </Stack>

          {/* Sub-Components Stack */}
          <Stack spacing={4}>
            <WalletLoader {...hookData} Btn={Btn} />
            <TransactionUploader {...hookData} Btn={Btn} />
            <SigningSection {...hookData} Btn={Btn} />
            <SignatureExport {...hookData} Btn={Btn} />
          </Stack>
        </Paper>
      </Container>
    </Box>
  );
}
