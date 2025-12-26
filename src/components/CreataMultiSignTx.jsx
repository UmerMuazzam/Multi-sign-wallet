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
} from "@mui/material";

// MUI Icons
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";

import { useMultisig } from "../hooks/useMultisig";
// Import the new components here
import { MultisigSetup } from "./MultisigSetup";
import { TransactionCreator } from "./TransactionCreator";
import { SignatureBroadcaster } from "./SignatureBroadcaster";
import { SuccessModal } from "./SuccessModal";

const EXPLORER_URL = "https://explorer.testnet.creatachain.com/txs";

// --- Theme Constants ---
const THEME_COLORS = {
  primary: "#013eb7",
  title: "#212529",
  textGray: "#6c757d", 
  bgGradient:
    "conic-gradient(from 229deg, rgb(132, 166, 251) 0%, rgb(238, 247, 255) 17%, rgb(245, 243, 255) 47%, rgb(210, 212, 255) 53%, rgb(192, 215, 249) 100%)",
};

// --- Custom Styles for Scrollbar ---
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

// --- Button Component ---
const Btn = ({ onClick, disabled, color = "brand", children, icon: Icon }) => {
  const getBgColor = () => {
    switch (color) {
      case "brand": return THEME_COLORS.primary;
      case "green": return "#059669";
      case "red": return "#dc2626";
      case "orange": return "#ea580c";
      default: return "#e2e8f0";
    }
  };

  const getHoverColor = () => {
    switch (color) {
      case "brand": return "#002f8a";
      case "green": return "#047857";
      case "red": return "#b91c1c";
      case "orange": return "#c2410c";
      default: return "#cbd5e1";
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
        py: 1.63,
        mb: 1,
        borderRadius: "12px",
        textTransform: "none",
        fontSize: "16px",
        fontWeight: 600,
        transition: "all 0.3s ease",
        background: getBgColor(),
        color: isDefault ? "#334155" : "white",
        boxShadow: isDefault ? "none" : "0px 4px 12px rgba(1, 62, 183, 0.2)",
        "&:hover": {
          background: getHoverColor(),
          boxShadow: isDefault ? "none" : "0px 6px 16px rgba(1, 62, 183, 0.3)",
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

// 1. ACCEPT PROPS HERE
export default function CreataMultiSignTx({ walletAddress }) {
  
  // 2. PASS PROPS TO HOOK
  const hookData = useMultisig(walletAddress);

  // Destructure hook
  const {
    status,
    threshold,
    totalSigners,
    toast,
    setToast,
    showConfetti,
    multisigAddr,
    multisigPubkeyData,
    unsignedTx,
    resetState,
    loading, // Ensure loading is destructured if needed for UI
  } = hookData;

  const handleCloseToast = (event, reason) => {
    if (reason === "clickaway") return;
    if (hookData.setToast) hookData.setToast(null);
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        position: "relative",
        overflow: "hidden",
        fontFamily: "sans-serif",
      }}
    >
      {globalKeyframes}

      {/* Background */}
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

      {/* Confetti */}
      {showConfetti && (
        <Box
          sx={{
            position: "fixed",
            inset: 0,
            pointerEvents: "none",
            zIndex: 40,
            bgcolor: "transparent",
          }}
        />
      )}

      {/* Toast */}
      <Snackbar
        open={!!toast}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
        autoHideDuration={6000}
        onClose={handleCloseToast}
        sx={{ top: { xs: 20, sm: 20 } }}
      >
        <Alert
          onClose={handleCloseToast}
          severity={toast?.type === "error" ? "error" : "success"}
          iconMapping={{
            error: <ErrorOutlineIcon fontSize="inherit" />,
            success: <CheckCircleOutlineIcon fontSize="inherit" />,
          }}
          sx={{
            maxWidth: "500px",
            wordBreak: "break-word",
            width: "100%",
            borderRadius: 3,
            boxShadow: "0 8px 30px rgba(0,0,0,0.12)",
            backgroundColor: "rgba(255, 255, 255, 0.9)",
            backdropFilter: "blur(10px)",
            color: toast?.type === "error" ? "#d32f2f" : "#2e7d32",
            "& .MuiAlert-icon": {
              color: toast?.type === "error" ? "#d32f2f" : "#2e7d32",
            },
          }}
        >
          <Typography variant="body2" fontWeight={600}>
            {toast?.message}
          </Typography>
        </Alert>
      </Snackbar>

      {/* Main Container */}
      <Container
        maxWidth={false}
        sx={{
          position: "relative",
          maxWidth: "580px",
          zIndex: 10,
          py: { xs: 4, sm: 8 },
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
        }}
      >
        <Paper
          elevation={0}
          sx={{
            px: { xs: 1, sm: 3 },
            py: 2,
            width: "100%",
            borderRadius: "24px",
            background: "#FFFFFF4D",
            backdropFilter: "blur(20px)",
            boxShadow: "0px 20px 40px rgba(0, 0, 0, 0.05)",
            border: "1px solid rgba(255, 255, 255, 1)",
          }}
        >
          {/* Header */}
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", sm: "center" }}
            spacing={2}
            mb={{ xs: 2, md: 2 }}
          >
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
                  label="Zenith Chain Testnet"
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
                <Typography variant="body2" sx={{ color: "gray", fontWeight: 500, fontSize: "11px" }}>
                  Multisig Manager
                </Typography>
                <Box sx={{ width: 4, height: 4, borderRadius: "50%", bgcolor: "#cbd5e1" }} />
                <Typography variant="caption" sx={{ color: "gray", fontWeight: 500 }}>
                  {threshold}-of-{totalSigners} Config
                </Typography>
              </Stack>
            </Box>
          </Stack>

          <Stack spacing={2}>
            {/* Steps */}
            <MultisigSetup {...hookData} Btn={Btn} />

            {multisigAddr && multisigPubkeyData && (
              <TransactionCreator {...hookData} Btn={Btn} />
            )}

            {unsignedTx && <SignatureBroadcaster {...hookData} Btn={Btn} />}
          </Stack>
        </Paper>
      </Container>

      <SuccessModal
        open={!!status.txHash}
        txHash={status.txHash}
        onReset={resetState}
        explorerUrl={EXPLORER_URL}
        primaryColor={THEME_COLORS.primary}
      />
    </Box>
  );
}