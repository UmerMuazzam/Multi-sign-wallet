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
  useMediaQuery,
} from "@mui/material";

// MUI Icons replacement for Lucide
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import GroupIcon from "@mui/icons-material/Group"; // Replaces Users
import LaunchIcon from "@mui/icons-material/Launch"; // Replaces ExternalLink
import TimelineIcon from "@mui/icons-material/Timeline"; // Replaces Activity

import { useMultisig } from "./useMultisig";
// Import the new components here if they are in separate files
import { MultisigSetup } from "./MultisigSetup";
import { TransactionCreator } from "./TransactionCreator";
import { SignatureBroadcaster } from "./SignatureBroadcaster";

const EXPLORER_URL = "https://explorer.testnet.creatachain.com/txs";

// --- Custom Styles for Animation ---
const globalKeyframes = (
  <GlobalStyles
    styles={{
      "@keyframes blob": {
        "0%": { transform: "translate(0px, 0px) scale(1)" },
        "33%": { transform: "translate(30px, -50px) scale(1.1)" },
        "66%": { transform: "translate(-20px, 20px) scale(0.9)" },
        "100%": { transform: "translate(0px, 0px) scale(1)" },
      },
      ".animate-blob": {
        animation: "blob 7s infinite",
      },
      ".animation-delay-2000": {
        animationDelay: "2s",
      },
      ".animation-delay-4000": {
        animationDelay: "4s",
      },
      // Custom Scrollbar to match original feel if needed
      "::-webkit-scrollbar": {
        width: "8px",
      },
      "::-webkit-scrollbar-track": {
        background: "#f1f5f9",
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

// --- Reusable Button Component (MUI Version) ---
const Btn = ({ onClick, disabled, color = "brand", children, icon: Icon }) => {
  const getGradient = () => {
    switch (color) {
      case "brand":
        // from-[#007FC1] to-[#006096]
        return "linear-gradient(to right, #007FC1, #006096)";
      case "green":
        // from-emerald-600 to-emerald-700
        return "linear-gradient(to right, #059669, #047857)";
      case "red":
        // from-red-600 to-red-700
        return "linear-gradient(to right, #dc2626, #b91c1c)";
      case "orange":
        // from-orange-500 to-orange-600
        return "linear-gradient(to right, #f97316, #ea580c)";
      default:
        return null;
    }
  };

  const getHoverGradient = () => {
    switch (color) {
      case "brand":
        return "linear-gradient(to right, #00B8EC, #007FC1)";
      case "green":
        return "linear-gradient(to right, #10b981, #059669)";
      case "red":
        return "linear-gradient(to right, #ef4444, #dc2626)";
      case "orange":
        return "linear-gradient(to right, #fb923c, #f97316)";
      default:
        return null;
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
        mb: 1,
        borderRadius: 2, // rounded-lg
        textTransform: "none",
        fontSize: "1rem", // font-medium equivalent
        fontWeight: 500,
        transition: "all 0.3s ease",
        background: isDefault ? "#e2e8f0" : getGradient(),
        color: isDefault ? "#334155" : "white",
        boxShadow: isDefault
          ? "none"
          : `0 4px 6px -1px ${
              color === "brand" ? "rgba(0, 127, 193, 0.2)" : "rgba(0,0,0,0.1)"
            }`,
        "&:hover": {
          background: isDefault ? "#cbd5e1" : getHoverGradient(),
          transform: "scale(1.01)",
          boxShadow: isDefault
            ? "none"
            : `0 10px 15px -3px ${
                color === "brand" ? "rgba(0, 127, 193, 0.3)" : "rgba(0,0,0,0.2)"
              }`,
        },
        "&:active": {
          transform: "scale(0.99)",
        },
        "&.Mui-disabled": {
          opacity: 0.5,
          color: "white",
          cursor: "not-allowed",
          background: isDefault ? "#e2e8f0" : getGradient(),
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
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  // Destructure hook
  const {
    status,
    threshold,
    totalSigners,
    toast,
    setToast, // Assuming hook exposes this, or we rely on hook timeout
    showConfetti,
    multisigAddr,
    unsignedTx,
  } = hookData;

  // Handle toast close manually if user clicks X
  const handleCloseToast = (event, reason) => {
    if (reason === "clickaway") return;
    if (hookData.setToast) hookData.setToast(null);
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "#f8fafc", // bg-slate-50
        position: "relative",
        overflow: "hidden",
        fontFamily: "sans-serif",
        color: "#0f172a", // text-slate-900
        "&::selection": {
          backgroundColor: "#00B8EC",
          color: "white",
        },
      }}
    >
      {globalKeyframes}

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
        autoHideDuration={6000} // Fallback if hook doesn't clear it
        onClose={handleCloseToast}
        sx={{ top: { xs: 20, sm: 80 } }} // Custom top spacing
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
            minWidth: 300,
            borderRadius: 3,
            boxShadow: 6,
            backdropFilter: "blur(16px)",
            border: "1px solid",
            borderColor:
              toast?.type === "error"
                ? "rgba(220, 38, 38, 0.2)"
                : "rgba(5, 150, 105, 0.2)",
            bgcolor:
              toast?.type === "error"
                ? "#fef2f2" // red-50
                : "#ecfdf5", // emerald-50
            color:
              toast?.type === "error"
                ? "#7f1d1d" // red-900
                : "#064e3b", // emerald-900
            "& .MuiAlert-icon": {
              color:
                toast?.type === "error"
                  ? "#dc2626" // red-600
                  : "#059669", // emerald-600
            },
          }}
        >
          <Typography variant="body2" fontWeight={500}>
            {toast?.message}
          </Typography>
        </Alert>
      </Snackbar>

      {/* Background Blobs */}
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          overflow: "hidden",
          pointerEvents: "none",
        }}
      >
        {[
          {
            color: "#007FC1",
            top: 80,
            left: 40,
            delay: "0s",
            cls: "animate-blob",
          },
          {
            color: "#00B8EC",
            top: 160,
            right: 40,
            delay: "2s",
            cls: "animate-blob animation-delay-2000",
          },
        ].map((blob, idx) => (
          <Box
            key={idx}
            className={blob.cls}
            sx={{
              position: "absolute",
              top: blob.top,
              left: blob.left,
              right: blob.right,
              width: 384, // w-96
              height: 384, // h-96
              borderRadius: "50%",
              bgcolor: blob.color,
              mixBlendMode: "multiply",
              filter: "blur(64px)", // blur-3xl
              opacity: 0.05,
            }}
          />
        ))}
      </Box>

      {/* Main Content */}
      <Container
        maxWidth="lg"
        sx={{
          position: "relative",
          zIndex: 10,
          py: { xs: 4, sm: 8 },
        }}
      >
        <Paper
          elevation={4}
          sx={{
            p: { xs: 3, sm: 4 },
            borderRadius: 4, // rounded-2xl
            bgcolor: "white",
            border: "1px solid",
            borderColor: "#e2e8f0", // slate-200
          }}
        >
          {/* Header */}
          <Stack
            direction={{ xs: "column", md: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", md: "center" }}
            spacing={2}
            mb={4}
          >
            {/* Title Section */}
            <Stack direction="row" alignItems="center" spacing={2}>
              <Box
                sx={{
                  p: 1.5,
                  borderRadius: 3,
                  background:
                    "linear-gradient(to bottom right, #007FC1, #00B8EC)",
                  boxShadow: "0 10px 15px -3px rgba(59, 130, 246, 0.2)",
                  color: "white",
                  display: "flex",
                }}
              >
                <GroupIcon sx={{ fontSize: 32 }} />
              </Box>
              <Box>
                <Stack direction="row" alignItems="center" spacing={1} mb={0.5}>
                  <Typography
                    variant="h5"
                    component="h1"
                    sx={{
                      fontWeight: 700,
                      color: "#0f172a",
                      letterSpacing: "-0.025em",
                    }}
                  >
                    CREATACHAIN
                  </Typography>
                  <Chip
                    label="ZENITH"
                    size="small"
                    sx={{
                      height: 20,
                      fontSize: "0.625rem",
                      fontWeight: 700,
                      letterSpacing: "0.1em",
                      bgcolor: "rgba(0, 184, 236, 0.1)",
                      color: "#007FC1",
                      border: "1px solid rgba(0, 184, 236, 0.2)",
                      borderRadius: 1,
                    }}
                  />
                </Stack>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Typography
                    variant="body2"
                    sx={{ color: "#64748b", fontWeight: 500 }}
                  >
                    Multisig Manager
                  </Typography>
                  <Typography variant="body2" sx={{ color: "#cbd5e1" }}>
                    •
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{
                      fontFamily: "monospace",
                      bgcolor: "#f1f5f9",
                      px: 1,
                      py: 0.25,
                      borderRadius: 1,
                      color: "#475569",
                      border: "1px solid #e2e8f0",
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
                px: 2,
                py: 1.5,
                borderRadius: 3,
                border: "1px solid",
                transition: "all 0.3s",
                bgcolor: status.txHash ? "#ecfdf5" : "#eff6ff", // emerald-50 : blue-50
                borderColor: status.txHash ? "#a7f3d0" : "#dbeafe", // emerald-200 : blue-100
                maxWidth: 300,
              }}
            >
              {status.txHash ? (
                <Stack>
                  <Stack
                    direction="row"
                    alignItems="center"
                    spacing={1}
                    mb={0.5}
                  >
                    <Typography
                      variant="body2"
                      fontWeight={700}
                      color="#064e3b"
                    >
                      ✓ Success!
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{
                        fontFamily: "monospace",
                        bgcolor: "rgba(255,255,255,0.5)",
                        px: 0.5,
                        borderRadius: 0.5,
                        border: "1px solid #d1fae5",
                      }}
                    >
                      Block: {status.height}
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
                      color: "#475569",
                      "&:hover": {
                        color: "#007FC1",
                        textDecoration: "underline",
                      },
                    }}
                  >
                    <span>
                      Tx: {status.txHash.slice(0, 10)}...
                      {status.txHash.slice(-4)}
                    </span>
                    <LaunchIcon sx={{ fontSize: 12 }} />
                  </Link>
                </Stack>
              ) : (
                <Typography
                  variant="body2"
                  color="#334155"
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  <TimelineIcon sx={{ fontSize: 16, color: "#007FC1" }} />
                  {typeof status === "string" ? status : ""}
                </Typography>
              )}
            </Box>
          </Stack>

          <Stack spacing={3}>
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
