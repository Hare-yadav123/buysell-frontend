import React from "react";
import {
  Avatar,
  Divider,
  ListItemIcon,
  Menu,
  MenuItem,
  Typography,
  Box,
} from "@mui/material";

import {
  Person,
  SettingsOutlined,
  AccountBalanceOutlined,
  ReceiptLongOutlined,
  LogoutOutlined,
} from "@mui/icons-material";

import { useNavigate } from "react-router-dom";

export default function ProfileMenu({
  anchorEl,
  open,
  onClose,
  onLogout,
  user,
}) {
  const navigate = useNavigate();

  const handleNavigate = (path) => {
    navigate(path);
    onClose();
  };

  return (
    <Menu
      anchorEl={anchorEl}
      open={open}
      onClose={onClose}
      transformOrigin={{
        horizontal: "right",
        vertical: "top",
      }}
      anchorOrigin={{
        horizontal: "right",
        vertical: "bottom",
      }}
      PaperProps={{
        elevation: 6,
        sx: {
          width: 280,
          mt: 1.5,
          borderRadius: 3,
          overflow: "hidden",
        },
      }}
    >
      {/* User Information */}

      <Box
        sx={{
          px: 2,
          py: 2,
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
          {user?.name?.charAt(0)?.toUpperCase() || "U"}
        </Avatar>

        <Box>

          <Typography fontWeight={700}>
            {user?.name || "Trader"}
          </Typography>

          <Typography
            variant="body2"
            color="text.secondary"
          >
            {user?.email || "demo@gmail.com"}
          </Typography>

        </Box>
      </Box>

      <Divider />

      <MenuItem
        onClick={() => handleNavigate("/profile")}
      >
        <ListItemIcon>
          <Person />
        </ListItemIcon>

        My Profile
      </MenuItem>

      <MenuItem
        onClick={() => handleNavigate("/orders")}
      >
        <ListItemIcon>
          <ReceiptLongOutlined />
        </ListItemIcon>

        My Orders
      </MenuItem>

      <MenuItem
        onClick={() => handleNavigate("/broker")}
      >
        <ListItemIcon>
          <AccountBalanceOutlined />
        </ListItemIcon>

        Broker Account
      </MenuItem>

      <MenuItem
        onClick={() => handleNavigate("/settings")}
      >
        <ListItemIcon>
          <SettingsOutlined />
        </ListItemIcon>

        Settings
      </MenuItem>

      <Divider />

      <MenuItem
        onClick={() => {
          onClose();
          onLogout();
        }}
        sx={{
          color: "error.main",
        }}
      >
        <ListItemIcon
          sx={{
            color: "error.main",
          }}
        >
          <LogoutOutlined />
        </ListItemIcon>

        Logout
      </MenuItem>
    </Menu>
  );
}