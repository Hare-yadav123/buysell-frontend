import React from "react";
import {
  Avatar,
  Box,
  Button,
  Divider,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
} from "@mui/material";

import {
  Dashboard,
  ShowChart,
  AutoGraph,
  ReceiptLong,
  AccountBalanceWallet,
  AccountBalance,
  Login,
  Logout,
  PersonAdd,
} from "@mui/icons-material";

import { NavLink, useLocation, useNavigate } from "react-router-dom";

const drawerWidth = 280;

const menuItems = [
  {
    title: "Dashboard",
    path: "/dashboard",
    icon: <Dashboard />,
  },
  {
    title: "Market",
    path: "/market",
    icon: <ShowChart />,
  },
  {
    title: "Strategy",
    path: "/strategy",
    icon: <AutoGraph />,
  },
  {
    title: "Orders",
    path: "/orders",
    icon: <ReceiptLong />,
  },
  {
    title: "Portfolio",
    path: "/portfolio",
    icon: <AccountBalanceWallet />,
  },
  {
    title: "Broker",
    path: "/broker",
    icon: <AccountBalance />,
  },
];

export default function MobileDrawer({
  open,
  onClose,
  isLoggedIn,
}) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleNavigate = (path) => {
    navigate(path);
    onClose();
  };

  const handleLogout = () => {
    // Later connect with FastAPI logout API
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");

    navigate("/login");
    onClose();
  };

  return (
    <Drawer
      anchor="left"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: drawerWidth,
          bgcolor: "#0F172A",
          color: "white",
        },
      }}
    >
      {/* Logo */}

      <Box
        sx={{
          px: 3,
          py: 3,
          display: "flex",
          alignItems: "center",
          gap: 2,
        }}
      >
        <Avatar
          sx={{
            bgcolor: "#2563EB",
            width: 48,
            height: 48,
          }}
        >
          A
        </Avatar>

        <Box>
          <Typography
            fontWeight={700}
            fontSize={20}
          >
            AutoTrade
          </Typography>

          <Typography
            variant="body2"
            color="gray"
          >
            Smart Trading Platform
          </Typography>
        </Box>
      </Box>

      <Divider sx={{ borderColor: "#334155" }} />

      {/* Navigation */}

      <List sx={{ mt: 2 }}>

        {menuItems.map((item) => (

          <ListItemButton
            key={item.title}
            component={NavLink}
            to={item.path}
            onClick={onClose}
            selected={location.pathname === item.path}
            sx={{
              mx: 1,
              borderRadius: 2,
              mb: 1,

              "&.Mui-selected": {
                bgcolor: "#1E40AF",
              },

              "&:hover": {
                bgcolor: "#1E293B",
              },
            }}
          >
            <ListItemIcon
              sx={{
                color: "white",
              }}
            >
              {item.icon}
            </ListItemIcon>

            <ListItemText
              primary={item.title}
            />

          </ListItemButton>

        ))}

      </List>

      <Box sx={{ flexGrow: 1 }} />

      <Divider sx={{ borderColor: "#334155" }} />

      {/* Bottom */}

      <Box sx={{ p: 2 }}>

        {isLoggedIn ? (
          <>
            <Button
              fullWidth
              variant="outlined"
              color="error"
              startIcon={<Logout />}
              onClick={handleLogout}
              sx={{
                textTransform: "none",
                borderRadius: 2,
              }}
            >
              Logout
            </Button>
          </>
        ) : (
          <>
            <Button
              fullWidth
              variant="contained"
              startIcon={<Login />}
              onClick={() => handleNavigate("/login")}
              sx={{
                mb: 2,
                textTransform: "none",
                borderRadius: 2,
              }}
            >
              Login
            </Button>

            <Button
              fullWidth
              variant="outlined"
              startIcon={<PersonAdd />}
              onClick={() => handleNavigate("/signup")}
              sx={{
                textTransform: "none",
                borderRadius: 2,
                color: "white",
                borderColor: "#475569",

                "&:hover": {
                  borderColor: "#2563EB",
                },
              }}
            >
              Sign Up
            </Button>
          </>
        )}

      </Box>
    </Drawer>
  );
}