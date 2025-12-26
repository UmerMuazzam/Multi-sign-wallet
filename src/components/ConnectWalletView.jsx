import React from "react";
import {
  Box,
  Paper,
  Typography,
  Button,
  CircularProgress,
} from "@mui/material";

// Icons
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";

// Import Shared Theme Colors
import { THEME_COLORS } from "./Sidebar";

const ConnectWalletView = ({ connectWallet, loading }) => {
  return (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        animation: "fadeIn 0.5s ease-out",
        "@keyframes fadeIn": {
          from: { opacity: 0, transform: "translateY(10px)" },
          to: { opacity: 1, transform: "translateY(0)" },
        },
      }}
    >
      <Paper
        elevation={0}
        sx={{
          p: 5,
          textAlign: "center",
          borderRadius: "24px",
          background: "rgba(255, 255, 255, 0.8)",
          backdropFilter: "blur(20px)",
          border: "1px solid rgba(255, 255, 255, 1)",
          boxShadow: "0px 20px 40px rgba(0, 0, 0, 0.05)",
          maxWidth: 400,
          width: "100%",
        }}
      >
        <Box
          sx={{
            width: 60,
            height: 60,
            borderRadius: "50%",
            bgcolor: "rgba(1, 62, 183, 0.08)",
            color: THEME_COLORS.primary,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            mx: "auto",
            mb: 3,
          }}
        >
          <LockOutlinedIcon fontSize="large" />
        </Box>

        <Typography variant="h5" fontWeight={700} color="#1e293b" gutterBottom>
          Connect Wallet
        </Typography>

        <Typography variant="body2" color="#64748b" mb={4} lineHeight={1.6}>
          Access to the Multisig Manager is restricted. Please connect your
          wallet to manage funds, sign documents, and view transactions.
        </Typography>

        <Button
          fullWidth
          variant="contained"
          size="large"
          onClick={connectWallet}
          disabled={loading}
          startIcon={
            loading ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              <AccountBalanceWalletIcon />
            )
          }
          sx={{
            bgcolor: THEME_COLORS.primary,
            py: 1.5,
            borderRadius: "12px",
            fontWeight: 600,
            textTransform: "none",
            boxShadow: "0 8px 20px rgba(1, 62, 183, 0.25)",
            "&:hover": {
              bgcolor: THEME_COLORS.primaryDark,
              transform: "translateY(-1px)",
              boxShadow: "0 10px 25px rgba(1, 62, 183, 0.35)",
            },
            transition: "all 0.2s ease",
          }}
        >
          {loading ? "Connecting..." : "Connect Wallet to Continue"}
        </Button>
      </Paper>
    </Box>
  );
};

export default ConnectWalletView;
