import React from "react";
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
  Tooltip,
} from "@mui/material";

// MUI Icons
import DescriptionIcon from "@mui/icons-material/Description";
import TimelineIcon from "@mui/icons-material/Timeline";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";

// CHECK IMPORT PATH: Ensure this points to your hooks folder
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
  // Note: 'setToast' is currently NOT returned by your hook.
  // It is destructured here safely, but close actions won't work unless added to the hook return.
  const { toast, status, setToast } = hookData;

  const handleCloseToast = (event, reason) => {
    if (reason === "clickaway") return;
    if (typeof setToast === "function") {
      setToast(null);
    }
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
          maxWidth: "580px",
          zIndex: 10,
          py: { xs: 4, sm: 8 },
        }}
      >
        <Paper
          elevation={0}
          sx={{
            p: { xs: 1, sm: 3 },
            borderRadius: "24px",
            bgcolor: "rgba(255, 255, 255, 0.3)",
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
            spacing={2}
            mb={{ xs: 2, md: 2 }}
          >
            <Stack direction="row" alignItems="center" spacing={1}>
              <Box
                sx={{
                  p: 1.5,
                  borderRadius: "16px",
                  // background: "white",
                  display: "flex",
                }}
              >
                <DescriptionIcon sx={{ fontSize: 24 }} />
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
                      color: THEME_COLORS.title,
                    }}
                  >
                    CREATACHAIN
                  </Typography>
                  <Chip
                    label="ZENITH"
                    size="small"
                    sx={{
                      height: 18,
                      fontSize: "0.6rem",
                      bgcolor: THEME_COLORS.primary,
                      color: "white",
                    }}
                  />
                </Stack>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Typography
                    sx={{ color: "gray", fontWeight: 500, fontSize: "11px" }}
                  >
                    TX Doc 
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
                      color: "gray",
                      fontSize: "11px",
                    }}
                  >
                    Extension Signing
                  </Typography>
                </Stack>
              </Box>
            </Stack> 
            <Box
              sx={{
                px: 2.5,
                py: 1,
                borderRadius: "50px",
                border: "1px solid #e2e8f0",
                bgcolor: "white",
                maxWidth: 320,
                overflow: "hidden",
              }}
            >
              <Typography
                variant="body2"
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  fontSize: "11px",
                  whiteSpace: "nowrap",
                }}
              >
                <TimelineIcon
                  sx={{ fontSize: 18, color: "black", flexShrink: 0 }}
                />

                <Tooltip
                  title={status || "Waiting for input..."}
                  arrow
                  disableInteractive
                >
                  <span
                    style={{
                      minWidth: 0,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                      cursor: "default",
                    }}
                  >
                    {status || "Waiting for input..."}
                  </span>
                </Tooltip>
              </Typography>
            </Box>
          </Stack>

          {/* Sub-Components Stack */}
          {/* hookData passes: connectWallet, walletAddress, handleFileUpload, etc. */}
          <Stack spacing={2}>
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
