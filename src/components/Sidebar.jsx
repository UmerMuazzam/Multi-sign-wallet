import React from "react";
import { NavLink } from "react-router-dom";
import {
  Box,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Button,
  Avatar,
  CircularProgress,
  Chip,
  Divider,
} from "@mui/material";

// Icons
import CreateIcon from "@mui/icons-material/Create";
import DescriptionIcon from "@mui/icons-material/Description";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import LogoutIcon from "@mui/icons-material/Logout";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import WalletIcon from "@mui/icons-material/Wallet"; // Icon for the connected wallet nav item

// --- SHARED CONSTANTS ---
export const SIDEBAR_WIDTH = 260;

export const THEME_COLORS = {
  primary: "#013eb7",
  primaryDark: "#002f8a",
  bgGradient:
    "conic-gradient(from 229deg, rgb(132, 166, 251) 0%, rgb(238, 247, 255) 17%, rgb(245, 243, 255) 47%, rgb(210, 212, 255) 53%, rgb(192, 215, 249) 100%)",
};

const Sidebar = ({ hookData, mobileOpen, handleDrawerToggle }) => {
  const {
    address,
    walletAddress,
    connectWallet,
    disconnect,
    disconnectWallet,
    loading,
  } = hookData;

  const activeAddress = address || walletAddress;
  const handleDisconnect = disconnect || disconnectWallet;

  // Custom Nav Item Helper
  const NavItem = ({ to, icon: Icon, label }) => (
    <ListItem disablePadding sx={{ mb: 1 }}>
      <ListItemButton
        component={NavLink}
        to={to}
        sx={{
          borderRadius: "12px",
          mx: 2,
          color: "#64748b",
          transition: "all 0.2s ease",
          "&.active": {
            bgcolor: "rgba(1, 62, 183, 0.08)",
            color: THEME_COLORS.primary,
            fontWeight: 600,
            borderLeft: `4px solid ${THEME_COLORS.primary}`,
            "& .MuiListItemIcon-root": { color: THEME_COLORS.primary },
          },
          "&:hover": {
            bgcolor: "rgba(1, 62, 183, 0.04)",
            color: THEME_COLORS.primary,
            "& .MuiListItemIcon-root": { color: THEME_COLORS.primary },
          },
        }}
        onClick={mobileOpen ? handleDrawerToggle : undefined}
      >
        <ListItemIcon sx={{ minWidth: 40, color: "#94a3b8" }}>
          <Icon fontSize="small" />
        </ListItemIcon>
        <ListItemText
          primary={label}
          primaryTypographyProps={{
            fontSize: "14px",
            fontWeight: "inherit",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        />
      </ListItemButton>
    </ListItem>
  );

  const drawerContent = (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
      {/* 1. Logo Section */}
      <Box
        sx={{ p: 4, pb: 2, display: "flex", alignItems: "center", gap: 1.5 }}
      >
        <Avatar sx={{ bgcolor: THEME_COLORS.primary, width: 32, height: 32 }}>
          <AutoAwesomeIcon fontSize="small" />
        </Avatar>
        <Box>
          <Typography
            variant="subtitle1"
            fontWeight={700}
            lineHeight={1}
            color={THEME_COLORS.primary}
          >
            CREATACHAIN
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Multisig Manager
          </Typography>
        </Box>
      </Box>

      {/* 2. Navigation Links */}
      <List sx={{ flexGrow: 1, overflowY: "auto", px: 0 }}>
        {/* Main Actions */}
        <NavItem to="/" icon={CreateIcon} label="New Multisig" />
        <NavItem
          to="/sign-tx-doc"
          icon={DescriptionIcon}
          label="Sign Document"
        />

        {/* --- ACCOUNTS SECTION --- */}
        {activeAddress && (
          <Box sx={{ mt: 3 }}>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{
                px: 4,
                mb: 1,
                display: "block",
                fontWeight: 700,
                letterSpacing: 0.5,
              }}
            >
              ACCOUNTS
            </Typography>

            {/* THE CONNECTED WALLET LINK */}
            <NavItem
              to="/my-wallets" // This route lists the multisigs
              icon={WalletIcon}
              label={`${activeAddress.slice(0, 10)}...${activeAddress.slice(
                -4
              )}`}
            />
          </Box>
        )}
      </List>

      {/* 3. Wallet Connection Footer */}
      <Box sx={{ p: 3, borderTop: "1px solid #f1f5f9" }}>
        {!activeAddress ? (
          <Button
            fullWidth
            variant="contained"
            onClick={connectWallet}
            disabled={loading}
            disableElevation
            startIcon={
              loading ? (
                <CircularProgress size={20} color="inherit" />
              ) : (
                <AccountBalanceWalletIcon />
              )
            }
            sx={{
              bgcolor: THEME_COLORS.primary,
              borderRadius: "12px",
              textTransform: "none",
              fontWeight: 600,
              py: 1.2,
              boxShadow: "0 4px 12px rgba(1, 62, 183, 0.2)",
              "&:hover": { bgcolor: THEME_COLORS.primaryDark },
            }}
          >
            {loading ? "Connecting..." : "Connect Wallet"}
          </Button>
        ) : (
          <Box
            sx={{
              p: 2,
              borderRadius: "16px",
              bgcolor: "#f8fafc",
              border: "1px solid #e2e8f0",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", mb: 2, gap: 1 }}>
              <Box
                sx={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  bgcolor: "#16a34a",
                }}
              />
              <Typography
                variant="caption"
                color="text.secondary"
                fontWeight={600}
              >
                Connected
              </Typography>
            </Box>
            <Chip
              label={`${activeAddress.slice(0, 8)}...${activeAddress.slice(
                -4
              )}`}
              size="small"
              sx={{
                width: "100%",
                mb: 1.5,
                bgcolor: "white",
                border: "1px solid #e2e8f0",
                fontFamily: "monospace",
              }}
            />
            <Button
              size="small"
              variant="outlined"
              color="error"
              fullWidth
              startIcon={<LogoutIcon />}
              onClick={handleDisconnect}
              sx={{
                borderRadius: "8px",
                textTransform: "none",
                bgcolor: "white",
              }}
            >
              Disconnect
            </Button>
          </Box>
        )}
      </Box>
    </Box>
  );

  return (
    <Box
      component="nav"
      sx={{ width: { md: SIDEBAR_WIDTH }, flexShrink: { md: 0 } }}
    >
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: "block", md: "none" },
          "& .MuiDrawer-paper": {
            boxSizing: "border-box",
            width: SIDEBAR_WIDTH,
            border: "none",
          },
        }}
      >
        {drawerContent}
      </Drawer>
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: "none", md: "block" },
          "& .MuiDrawer-paper": {
            boxSizing: "border-box",
            width: SIDEBAR_WIDTH,
            borderRight: "1px solid rgba(0,0,0,0.05)",
            background: "rgba(255,255,255,0.7)",
            backdropFilter: "blur(20px)",
          },
        }}
        open
      >
        {drawerContent}
      </Drawer>
    </Box>
  );
};

export default Sidebar;
