import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Box,
  AppBar,
  Toolbar,
  Container,
  Typography,
  Button,
  IconButton,
  Stack,
  Collapse,
  useTheme,
  Chip,
  CircularProgress
} from "@mui/material";

// MUI Icons
import VpnKeyIcon from "@mui/icons-material/VpnKey";
import DescriptionIcon from "@mui/icons-material/Description";
import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import LogoutIcon from "@mui/icons-material/Logout";
import logo from "../assets/logo.svg"; 

// Shared Theme Constants
const THEME_COLORS = {
  primary: "#013eb7",
  primaryDark: "#002f8a",
  primaryLight: "rgba(1, 62, 183, 0.08)",
  title: "#212529",
  textGray: "#64748b",
};

export default function Navigation({ 
  connectWallet, 
  disconnectWallet, 
  walletAddress, 
  loading 
}) {

  
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const theme = useTheme();

  const navItems = [
    {
      path: "/",
      label: "Multisig Manager",
      icon: VpnKeyIcon,
    },
    { path: "/sign-tx-doc", label: "Sign Doc", icon: DescriptionIcon },
  ];

  // Helper to format address
  const formatAddress = (addr) => {
    if (!addr) return "";
    return `${addr.slice(0, 8)}...${addr.slice(-4)}`;
  };

  return (
    <>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          bgcolor: "rgba(255, 255, 255, 0.8)",
          backdropFilter: "blur(20px)",
          borderBottom: "1px solid",
          borderColor: "#e2e8f0",
          zIndex: 50,
        }}
      >
        <Container maxWidth="lg">
          <Toolbar
            disableGutters
            sx={{
              height: 70,
              justifyContent: "space-between",
            }}
          >
            {/* Logo Section */}
            <Stack
              direction="row"
              alignItems="center"
              component={Link}
              to="/"
              spacing={1}
              sx={{ textDecoration: "none" }}
            >
              <img
                src={logo}
                alt="Creatachain Logo"
                style={{ width: 40, height: 45 }}
              />
              <Box sx={{ display: "flex", flexDirection: "column" }}>
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 600,
                    fontSize: "16px",
                    letterSpacing: "1.82px",
                    color: "rgb(1, 62, 183)",
                    lineHeight: 1,
                  }}
                >
                  CREATACHAIN
                </Typography>
              </Box>
            </Stack>

            {/* Desktop Navigation & Wallet */}
            <Stack
              direction="row"
              spacing={1}
              alignItems="center"
              sx={{ display: { xs: "none", md: "flex" } }}
            >
              {/* Nav Links */}
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;

                return (
                  <Button
                    key={item.path}
                    component={Link}
                    to={item.path}
                    startIcon={
                      <Icon
                        sx={{
                          color: isActive ? THEME_COLORS.primary : "#94a3b8",
                        }}
                      />
                    }
                    sx={{
                      px: 2.5,
                      py: 1,
                      borderRadius: "10px",
                      textTransform: "none",
                      fontWeight: 600,
                      fontSize: "0.9rem",
                      color: isActive
                        ? THEME_COLORS.primary
                        : THEME_COLORS.textGray,
                      bgcolor: isActive
                        ? THEME_COLORS.primaryLight
                        : "transparent",
                      transition: "all 0.2s ease",
                      "&:hover": {
                        bgcolor: isActive
                          ? THEME_COLORS.primaryLight
                          : "#f8fafc",
                        color: isActive ? THEME_COLORS.primary : "#1e293b",
                      },
                    }}
                  >
                    {item.label}
                  </Button>
                );
              })}

              {/* Desktop Wallet Section */}
              <Box sx={{ pl: 2, ml: 2, borderLeft: "1px solid #e2e8f0" }}>
                {walletAddress ? (
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Chip
                      icon={<AccountBalanceWalletIcon sx={{ fontSize: 16 }} />}
                      label={formatAddress(walletAddress)}
                      sx={{
                        fontWeight: 600,
                        bgcolor: "#f0fdf4",
                        color: "#166534",
                        border: "1px solid #bwn51",
                        height: 36,
                        "& .MuiChip-icon": { color: "#166534" },
                      }}
                    />
                    <IconButton
                      onClick={disconnectWallet}
                      title="Disconnect Wallet"
                      size="small"
                      sx={{
                        color: "#ef4444",
                        bgcolor: "#fef2f2",
                        border: "1px solid #fee2e2",
                        p: 0.8,
                        "&:hover": {
                          bgcolor: "#fee2e2",
                        },
                      }}
                    >
                      <LogoutIcon fontSize="small" />
                    </IconButton>
                  </Stack>
                ) : (
                  <Button
                    onClick={connectWallet}
                    disabled={loading}
                    variant="contained"
                    disableElevation
                    startIcon={
                      loading ? (
                        <CircularProgress size={16} color="inherit" />
                      ) : (
                        <AccountBalanceWalletIcon />
                      )
                    }
                    sx={{
                      bgcolor: THEME_COLORS.primary,
                      textTransform: "none",
                      borderRadius: "10px",
                      fontWeight: 600,
                      px: 2.5,
                      py: 1,
                      "&:hover": {
                        bgcolor: THEME_COLORS.primaryDark,
                      },
                    }}
                  >
                    {loading ? "Connecting..." : "Connect Wallet"}
                  </Button>
                )}
              </Box>
            </Stack>

            {/* Mobile Menu Button */}
            <Box sx={{ display: { xs: "flex", md: "none" } }}>
              <IconButton
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                sx={{
                  color: "#64748b",
                  borderRadius: "10px",
                  "&:hover": {
                    bgcolor: "#f1f5f9",
                    color: THEME_COLORS.primary,
                  },
                }}
              >
                {isMobileMenuOpen ? <CloseIcon /> : <MenuIcon />}
              </IconButton>
            </Box>
          </Toolbar>
        </Container>
      </AppBar>

      {/* Mobile Menu Dropdown */}
      <Collapse in={isMobileMenuOpen}>
        <Box
          sx={{
            display: { xs: "block", md: "none" },
            bgcolor: "rgba(255, 255, 255, 0.95)",
            backdropFilter: "blur(20px)",
            borderBottom: "1px solid #e2e8f0",
            position: "absolute",
            width: "100%",
            zIndex: 49,
            boxShadow: "0 10px 30px rgba(0,0,0,0.05)",
          }}
        >
          <Stack spacing={1} p={2}>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;

              return (
                <Button
                  key={item.path}
                  component={Link}
                  to={item.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  startIcon={
                    <Icon
                      sx={{
                        color: isActive ? THEME_COLORS.primary : "#94a3b8",
                      }}
                    />
                  }
                  fullWidth
                  sx={{
                    justifyContent: "flex-start",
                    px: 3,
                    py: 1.5,
                    borderRadius: "12px",
                    textTransform: "none",
                    fontWeight: 600,
                    color: isActive
                      ? THEME_COLORS.primary
                      : THEME_COLORS.textGray,
                    bgcolor: isActive
                      ? THEME_COLORS.primaryLight
                      : "transparent",
                    borderLeft: isActive
                      ? `4px solid ${THEME_COLORS.primary}`
                      : "4px solid transparent",
                    "&:hover": {
                      bgcolor: "#f8fafc",
                      color: "#1e293b",
                    },
                  }}
                >
                  {item.label}
                </Button>
              );
            })}

            {/* Mobile Wallet Section */}
            <Box sx={{ pt: 1, mt: 1, borderTop: "1px solid #f1f5f9" }}>
              {walletAddress ? (
                <Stack spacing={1}>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      px: 3,
                      py: 1,
                      color: "#166534",
                      bgcolor: "#f0fdf4",
                      borderRadius: "8px",
                    }}
                  >
                    <AccountBalanceWalletIcon fontSize="small" />
                    <Typography variant="body2" fontWeight={600}>
                      {formatAddress(walletAddress)}
                    </Typography>
                  </Box>
                  <Button
                    onClick={disconnectWallet}
                    fullWidth
                    startIcon={<LogoutIcon />}
                    sx={{
                      color: "#ef4444",
                      justifyContent: "flex-start",
                      px: 3,
                      "&:hover": { bgcolor: "#fef2f2" },
                    }}
                  >
                    Disconnect
                  </Button>
                </Stack>
              ) : (
                <Button
                  onClick={() => {
                    connectWallet();
                    setIsMobileMenuOpen(false);
                  }}
                  disabled={loading}
                  fullWidth
                  variant="contained"
                  disableElevation
                  startIcon={<AccountBalanceWalletIcon />}
                  sx={{
                    bgcolor: THEME_COLORS.primary,
                    textTransform: "none",
                    borderRadius: "10px",
                    fontWeight: 600,
                    py: 1.5,
                    "&:hover": {
                      bgcolor: THEME_COLORS.primaryDark,
                    },
                  }}
                >
                  {loading ? "Checking Connection..." : "Connect Wallet"}
                </Button>
              )}
            </Box>
          </Stack>
        </Box>
      </Collapse>
    </>
  );
}