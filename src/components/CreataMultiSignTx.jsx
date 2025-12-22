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
  Link,
  useTheme,
  Tooltip,
} from "@mui/material";

// MUI Icons
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import GroupIcon from "@mui/icons-material/Group";
import LaunchIcon from "@mui/icons-material/Launch";
import TimelineIcon from "@mui/icons-material/Timeline";

import { useMultisig } from "./useMultisig";
// Import the new components here
import { MultisigSetup } from "./MultisigSetup";
import { TransactionCreator } from "./TransactionCreator";
import { SignatureBroadcaster } from "./SignatureBroadcaster";

const EXPLORER_URL = "https://explorer.testnet.creatachain.com/txs";

// --- Theme Constants ---
const THEME_COLORS = {
  primary: "#013eb7",
  title: "#212529",
  textGray: "#6c757d", // Standard muted gray
  bgGradient:
    "conic-gradient(from 229deg, rgb(132, 166, 251) 0%, rgb(238, 247, 255) 17%, rgb(245, 243, 255) 47%, rgb(210, 212, 255) 53%, rgb(192, 215, 249) 100%)",
};

// --- Custom Styles for Scrollbar ---
const globalKeyframes = (
  <GlobalStyles
    styles={{
      "::-webkit-scrollbar": {
        width: "8px",
      },
      "::-webkit-scrollbar-track": {
        background: "transparent",
      },
      "::-webkit-scrollbar-thumb": {
        background: "#cbd5e1",
        borderRadius: "4px",
      },
      "::-webkit-scrollbar-thumb:hover": {
        background: "#94a3b8",
      },
    }}
  />
);

// --- Updated Button Component ---
const Btn = ({ onClick, disabled, color = "brand", children, icon: Icon }) => {
  const getBgColor = () => {
    switch (color) {
      case "brand":
        return THEME_COLORS.primary; // #013eb7
      case "green":
        return "#059669";
      case "red":
        return "#dc2626";
      case "orange":
        return "#ea580c";
      default:
        return "#e2e8f0";
    }
  };

  const getHoverColor = () => {
    switch (color) {
      case "brand":
        return "#002f8a"; // Darker shade of #013eb7
      case "green":
        return "#047857";
      case "red":
        return "#b91c1c";
      case "orange":
        return "#c2410c";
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
        py: 1.63,
        mb: 1,
        borderRadius: "12px", // Slightly rounded buttons inside the card
        textTransform: "none",
        fontSize: "16px",
        fontWeight: 600,
        transition: "all 0.3s ease",
        background: getBgColor(),
        color: isDefault ? "#334155" : "white",
        boxShadow: isDefault ? "none" : "0px 4px 12px rgba(1, 62, 183, 0.2)", // Subtle shadow matching primary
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

export default function CreataMultiSignTx() {
  const hookData = useMultisig();
  const theme = useTheme();

  // Destructure hook
  const {
    status,
    threshold,
    totalSigners,
    toast,
    setToast,
    showConfetti,
    multisigAddr,
    unsignedTx,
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

      {/* --- New Background Implementation --- */}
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
          transform: "translate3d(0,0,0)", // Hardware acceleration hint
        }}
      />

      {/* Confetti Overlay */}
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

      {/* Toast Notification */}
      <Snackbar
        open={!!toast}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
        autoHideDuration={6000}
        onClose={handleCloseToast}
        sx={{ top: { xs: 20, sm: 80 } }}
      >
        <Alert
          onClose={handleCloseToast}
          severity={toast?.type === "error" ? "error" : "success"}
          iconMapping={{
            error: <ErrorOutlineIcon fontSize="inherit" />,
            success: <CheckCircleOutlineIcon fontSize="inherit" />,
          }}
          sx={{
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

      {/* Main Content */}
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
            p: { xs: 1, sm: 3 },
            width: "100%",
            borderRadius: "24px", // Requested Border Radius
            bgcolor: "rgba(255, 255, 255, 0.3)", // Slight translucency
            backdropFilter: "blur(20px)", // Glassmorphism effect inside the card
            boxShadow: "0px 20px 40px rgba(0, 0, 0, 0.05)", // Clean soft shadow
            border: "1px solid rgba(255, 255, 255, 0.8)",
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
            {/* Title Section */}
            <Stack direction="row" alignItems="center" spacing={1}>
              <Box
                sx={{
                  p: 1.5,
                  borderRadius: "8px",
                  // background: "white",
                  display: "flex",
                }}
              >
                <GroupIcon sx={{ fontSize: 24 }} />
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
                      height: 18,
                      fontSize: "0.6rem",
                      bgcolor: THEME_COLORS.primary,
                      color: "white",
                    }}
                  />
                </Stack>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Typography
                    variant="body2"
                    sx={{
                      color: "gray",
                      fontWeight: 500,
                      fontSize: "11px",
                    }}
                  >
                    Multisig Manager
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
                      color: "gray",
                      fontWeight: 500,
                    }}
                  >
                    {threshold}-of-{totalSigners} Config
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
                borderColor: status.txHash ? "#a7f3d0" : "#e2e8f0",
                boxShadow: "0 2px 4px rgba(0,0,0,0.02)",
              }}
            >
              {status.txHash ? (
                <Stack direction="row" alignItems="center" spacing={2}>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <CheckCircleOutlineIcon
                      sx={{ fontSize: 18, color: "#059669" }}
                    />
                    <Typography
                      variant="body2"
                      fontWeight={600}
                      color="#059669"
                    >
                      Success
                    </Typography>
                  </Stack>
                  <Link
                    href={`${EXPLORER_URL}/${status.txHash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    underline="none"
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 0.5,
                      fontSize: "0.875rem",
                      color: THEME_COLORS.textGray,
                      "&:hover": { color: THEME_COLORS.primary },
                    }}
                  >
                    View Tx <LaunchIcon sx={{ fontSize: 14 }} />
                  </Link>
                </Stack>
              ) : (
                <Typography
                  variant="body2"
                  color={THEME_COLORS.textGray}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    fontSize: "11px",
                    maxWidth: 220, // 👈 control layout width
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  <TimelineIcon
                    sx={{ fontSize: 18, color: "black", flexShrink: 0 }}
                  />

                  <Tooltip
                    title={typeof status === "string" ? status : "Ready"}
                    arrow
                  >
                    <span>{typeof status === "string" ? status : "Ready"}</span>
                  </Tooltip>
                </Typography>
              )}
            </Box>
          </Stack>

          <Stack spacing={2}>
            {/* Step 1: Config & Participants */}
            <MultisigSetup {...hookData} Btn={Btn} />

            {/* Step 2: Transaction Generation */}
            {multisigAddr && <TransactionCreator {...hookData} Btn={Btn} />}

            {/* Step 3: Signature Broadcasting */}
            {unsignedTx && <SignatureBroadcaster {...hookData} Btn={Btn} />}
          </Stack>
        </Paper>
      </Container>
    </Box>
  );
}
