import React, { useState } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  Button,
  IconButton,
  Avatar,
  Badge,
  Menu,
  MenuItem,
  Divider,
  ListItemIcon,
  Tooltip,
  useMediaQuery,
  useTheme,
} from "@mui/material";

import {
  Menu as MenuIcon,
  NotificationsNone,
  Dashboard,
  ShowChart,
  AutoGraph,
  ReceiptLong,
  AccountBalanceWallet,
  AccountBalance,
  Logout,
  Person,
  Settings,
} from "@mui/icons-material";

import { NavLink, useNavigate } from "react-router-dom";

// import MobileDrawer from "./MobileDrawer.jsx";
// import ProfileMenu from "./ProfileMenu.jsx";


export default function Navbar() {
  const theme = useTheme();

  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const navigate = useNavigate();

  // Temporary auth state
  const [isLoggedIn, setIsLoggedIn] = useState(true);

  const [drawerOpen, setDrawerOpen] = useState(false);

  const [anchorEl, setAnchorEl] = useState(null);

  const open = Boolean(anchorEl);

  const handleProfileMenu = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const closeProfileMenu = () => {
    setAnchorEl(null);
  };

  const logout = () => {
    setIsLoggedIn(false);
    closeProfileMenu();
    navigate("/login");
  };

  return (
    <>
      <AppBar
        // position="sticky"
        elevation={1}
        sx={{
          background: "#0F172A",
          borderBottom: "1px solid #1E293B",
        }}
      >
        <Toolbar
          sx={{
            display: "flex",
            justifyContent: "space-between",
            minHeight: 70,
          }}
        >
          {/* LEFT */}

          <Box display="flex" alignItems="center">

            {isMobile && (
              <IconButton
                sx={{ color: "white", mr: 1 }}
                onClick={() => setDrawerOpen(true)}
              >
                <MenuIcon />
              </IconButton>
            )}

            <Typography
              variant="h5"
              fontWeight="bold"
              sx={{
                color: "#22C55E",
                cursor: "pointer",
              }}
              onClick={() => navigate("/")}
            >
              AutoTrade
            </Typography>

          </Box>

          {/* CENTER ================================= */}
          {
          !isMobile && (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
              }}
            >
              {/* Dashboard */}
              <Box>
                <Button
                  component={NavLink}
                  to="/dashboard"
                  startIcon={<Dashboard fontSize="small" />}
                  sx={{
                    color: "#fff",
                    textTransform: "none",
                    px: 2,
                    borderRadius: 2,

                    "&.active": {
                      background: "#1E40AF",
                    },

                    "&:hover": {
                      background: "#1E293B",
                    },
                  }}
                >
                  Dashboard
                </Button>
              </Box>

              {/* Market */}
              <Box>
                <Button
                  component={NavLink}
                  to="/market"
                  startIcon={<ShowChart fontSize="small" />}
                  sx={{
                    color: "#fff",
                    textTransform: "none",
                    px: 2,
                    borderRadius: 2,

                    "&.active": {
                      background: "#1E40AF",
                    },

                    "&:hover": {
                      background: "#1E293B",
                    },
                  }}
                >
                  Market
                </Button>
              </Box>

              {/* Strategy */}
              <Box>
                <Button
                  component={NavLink}
                  to="/strategy"
                  startIcon={<AutoGraph fontSize="small" />}
                  sx={{
                    color: "#fff",
                    textTransform: "none",
                    px: 2,
                    borderRadius: 2,

                    "&.active": {
                      background: "#1E40AF",
                    },

                    "&:hover": {
                      background: "#1E293B",
                    },
                  }}
                >
                  Strategy
                </Button>
              </Box>

              {/* Orders */}
              <Box>
                <Button
                  component={NavLink}
                  to="/orders"
                  startIcon={<ReceiptLong fontSize="small" />}
                  sx={{
                    color: "#fff",
                    textTransform: "none",
                    px: 2,
                    borderRadius: 2,

                    "&.active": {
                      background: "#1E40AF",
                    },

                    "&:hover": {
                      background: "#1E293B",
                    },
                  }}
                >
                  Orders
                </Button>
              </Box>

              {/* Portfolio */}
              <Box>
                <Button
                  component={NavLink}
                  to="/portfolio"
                  startIcon={<AccountBalanceWallet fontSize="small" />}
                  sx={{
                    color: "#fff",
                    textTransform: "none",
                    px: 2,
                    borderRadius: 2,

                    "&.active": {
                      background: "#1E40AF",
                    },

                    "&:hover": {
                      background: "#1E293B",
                    },
                  }}
                >
                  Portfolio
                </Button>
              </Box>

              {/* Broker */}
              <Box>
                <Button
                  component={NavLink}
                  to="/broker"
                  startIcon={<AccountBalance fontSize="small" />}
                  sx={{
                    color: "#fff",
                    textTransform: "none",
                    px: 2,
                    borderRadius: 2,

                    "&.active": {
                      background: "#1E40AF",
                    },

                    "&:hover": {
                      background: "#1E293B",
                    },
                  }}
                >
                  Broker
                </Button>
              </Box>
            </Box>
          )
        }
          {/* ===================================== */}

          {/* RIGHT */}

          <Box display="flex" alignItems="center">

            {isLoggedIn ? (
              <>
                <Tooltip title="Notifications">
                  <IconButton sx={{ color: "white" }}>
                    <Badge badgeContent={5} color="error">
                      <NotificationsNone />
                    </Badge>
                  </IconButton>
                </Tooltip>

                <Tooltip title="Profile">

                  <IconButton onClick={handleProfileMenu}>

                    <Avatar
                      sx={{
                        bgcolor: "#2563EB",
                        width: 38,
                        height: 38,
                      }}
                    >
                      H
                    </Avatar>

                  </IconButton>

                </Tooltip>

                <Menu
                  anchorEl={anchorEl}
                  open={open}
                  onClose={closeProfileMenu}
                  PaperProps={{
                    sx: {
                      width: 220,
                      mt: 1,
                    },
                  }}
                >
                  <MenuItem
                    onClick={() => {
                      navigate("/profile");
                      closeProfileMenu();
                    }}
                  >
                    <ListItemIcon>
                      <Person fontSize="small" />
                    </ListItemIcon>

                    Profile
                  </MenuItem>

                  <MenuItem
                    onClick={() => {
                      navigate("/settings");
                      closeProfileMenu();
                    }}
                  >
                    <ListItemIcon>
                      <Settings fontSize="small" />
                    </ListItemIcon>

                    Settings
                  </MenuItem>

                  <Divider />

                  <MenuItem onClick={logout}>
                    <ListItemIcon>
                      <Logout fontSize="small" />
                    </ListItemIcon>

                    Logout
                  </MenuItem>
                </Menu>
              </>
            ) : (
              <>
                <Button
                  color="inherit"
                  onClick={() => navigate("/login")}
                >
                  Login
                </Button>

                <Button
                  variant="contained"
                  onClick={() => navigate("/register")}
                  sx={{
                    ml: 2,
                    background: "#2563EB",
                    textTransform: "none",

                    "&:hover": {
                      background: "#1D4ED8",
                    },
                  }}
                >
                  Sign Up
                </Button>
              </>
            )}
          </Box>
        </Toolbar>
      </AppBar>
      {/* mobile drawer Login, logut */}
      {/* <MobileDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        isLoggedIn={isLoggedIn}
      /> */}

      {/* <ProfileMenu
        open={open}
        onClose={closeProfileMenu}
        anchorEl={anchorEl}
        isLoggedIn={isLoggedIn}
      /> */}
    </>
  );
}