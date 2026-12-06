import React from "react";
import {
  Card,
  CardContent,
  Box,
  Typography,
  Avatar,
} from "@mui/material";

import {
  TrendingUp,
  TrendingDown,
} from "@mui/icons-material";

export default function SummaryCard({
  title,
  value,
  subtitle,
  color = "#2563EB",
  icon,
  trend = "up",
  change = "",
}) {
  return (
    <Card
      elevation={0}
      sx={{
        height: "100%",
        borderRadius: 4,
        overflow: "hidden",
        background: "#1E293B",
        border: "1px solid rgba(255,255,255,.08)",
        transition: ".3s",

        "&:hover": {
          transform: "translateY(-6px)",
          boxShadow: "0 12px 25px rgba(0,0,0,.35)",
        },
      }}
    >
      {/* Top Color Bar */}

      <Box
        sx={{
          height: 5,
          bgcolor: color,
        }}
      />

      <CardContent>

        {/* Top Row */}

        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
        >
          <Box>

            <Typography
              variant="body2"
              sx={{
                color: "#94A3B8",
                fontWeight: 500,
              }}
            >
              {title}
            </Typography>

            <Typography
              variant="h5"
              sx={{
                mt: 1,
                color: "#fff",
                fontWeight: 700,
              }}
            >
              {value}
            </Typography>

          </Box>

          <Avatar
            sx={{
              bgcolor: color,
              width: 54,
              height: 54,
            }}
          >
            {icon}
          </Avatar>

        </Box>

        {/* Bottom */}

        <Box
          mt={3}
          display="flex"
          justifyContent="space-between"
          alignItems="center"
        >
          <Typography
            variant="body2"
            sx={{
              color: "#CBD5E1",
            }}
          >
            {subtitle}
          </Typography>

          <Box
            display="flex"
            alignItems="center"
            gap={0.5}
          >
            {trend === "up" ? (
              <TrendingUp
                sx={{
                  color: "#22C55E",
                  fontSize: 20,
                }}
              />
            ) : (
              <TrendingDown
                sx={{
                  color: "#EF4444",
                  fontSize: 20,
                }}
              />
            )}

            <Typography
              variant="body2"
              sx={{
                color:
                  trend === "up"
                    ? "#22C55E"
                    : "#EF4444",
                fontWeight: 600,
              }}
            >
              {change}
            </Typography>
          </Box>

        </Box>

      </CardContent>
    </Card>
  );
}