import  { useState } from "react";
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
} from "@mui/material";

// MUI Icons
import VpnKeyIcon from "@mui/icons-material/VpnKey";
import DescriptionIcon from "@mui/icons-material/Description";
import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";
import TimelineIcon from "@mui/icons-material/Timeline";

// Shared Theme Constants
const THEME_COLORS = {
  primary: "#013eb7",
  primaryDark: "#002f8a",
  primaryLight: "rgba(1, 62, 183, 0.08)",
  title: "#212529",
  textGray: "#64748b",
};

export default function Navigation() {
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const theme = useTheme();

  const navItems = [
    {
      path: "/",
      label: "Creata Distributed Multisig",
      icon: VpnKeyIcon,
    },
    { path: "/sign-tx-doc", label: "Sign Tx Doc", icon: DescriptionIcon },
  ];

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
              spacing={2}
              sx={{ textDecoration: "none" }}
            >
              <Box
                sx={{
                  width: 42,
                  height: 42,
                  borderRadius: "12px",
                  background: `linear-gradient(135deg, ${THEME_COLORS.primary}, #00B8EC)`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: `0 4px 12px ${THEME_COLORS.primaryLight}`,
                  transition: "transform 0.2s",
                  "&:hover": { transform: "scale(1.05)" },
                }}
              >
                <TimelineIcon sx={{ color: "white", fontSize: 24 }} />
              </Box>
              <Box sx={{ display: "flex", flexDirection: "column" }}>
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 800,
                    color: "#0f172a",
                    lineHeight: 1,
                    letterSpacing: "-0.02em",
                  }}
                >
                  CREATACHAIN
                </Typography>
                <Typography
                  variant="caption"
                  sx={{
                    fontWeight: 700,
                    color: THEME_COLORS.primary,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    fontSize: "0.65rem",
                    mt: 0.5,
                  }}
                >
                  MultiSig Hub
                </Typography>
              </Box>
            </Stack>

            {/* Desktop Navigation */}
            <Stack
              direction="row"
              spacing={1}
              sx={{ display: { xs: "none", md: "flex" } }}
            >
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
          </Stack>
        </Box>
      </Collapse>
    </>
  );
}
