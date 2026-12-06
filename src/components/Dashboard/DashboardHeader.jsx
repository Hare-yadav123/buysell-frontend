import React, { useEffect, useState } from "react";
import axios from "axios";

import {
  Box,
  Typography,
  Grid,
  Paper,
  Chip,
  Stack,
  Button,
  CircularProgress,
} from "@mui/material";

import {
  Refresh,
  Wifi,
  AccountBalance,
  AccessTime,
} from "@mui/icons-material";

export default function DashboardHeader() {

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = async () => {

    try {

      const token = localStorage.getItem("access_token");
      const refresh_token = localStorage.getItem("refresh_token");

      const response = await axios.get(
        "http://127.0.0.1:8000/api/dashboard",
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "X-Refresh-Token": refresh_token,
            "Content-Type": "application/json",
          },
        }
      );

      setDashboard(response.data);

    } catch (err) {

      console.log(err);

    } finally {

      setLoading(false);

    }

  };

  useEffect(() => {

    fetchDashboard();

    const interval = setInterval(fetchDashboard, 10000);

    return () => clearInterval(interval);

  }, []);

  if (loading) {

    return (
      <Box
        display="flex"
        justifyContent="center"
        py={5}
      >
        <CircularProgress />
      </Box>
    );

  }

  const userName = dashboard?.user?.username || "Guest";

  const marketOpen = dashboard?.market?.market_open;

  const brokerConnected = dashboard?.broker?.connected;

  const websocketConnected = dashboard?.websocket?.connected;


  const today = new Date().toLocaleDateString(
    "en-IN",
    {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }
  );

  return (

    <Paper
      elevation={0}
      sx={{
        p: 3,
        borderRadius: 4,
        background:
          "linear-gradient(135deg,#0F172A,#1E293B)",
        border: "1px solid rgba(255,255,255,.08)",
        color: "#fff",
      }}
    >

      <Grid
        container
        spacing={3}
        alignItems="center"
      >

        <Grid
          item
          xs={12}
          md={6}
        >

          <Typography
            variant="h4"
            fontWeight={700}
          >

            Welcome, {userName} 👋

          </Typography>

          <Typography
            sx={{
              mt: 1,
              color: "#CBD5E1",
            }}
          >

            Auto Trading Dashboard

          </Typography>

          <Stack
            direction="row"
            spacing={1}
            mt={2}
            alignItems="center"
          >

            <AccessTime
              sx={{
                fontSize: 18,
                color: "#94A3B8",
              }}
            />

            <Typography
              color="#CBD5E1"
            >

              {today}

            </Typography>

          </Stack>

        </Grid>

        <Grid
          item
          xs={12}
          md={6}
        >

          <Box
            display="flex"
            justifyContent={{
              xs: "flex-start",
              md: "flex-end",
            }}
            gap={1.5}
            flexWrap="wrap"
          >

            <Chip

              label={
                marketOpen
                  ? "Market Open"
                  : "Market Closed"
              }

              color={
                marketOpen
                  ? "success"
                  : "error"
              }

            />

            <Chip

              icon={<AccountBalance />}

              label={
                brokerConnected
                  ? "Broker Connected"
                  : "Broker Offline"
              }

              color={
                brokerConnected
                  ? "success"
                  : "error"
              }

            />

            <Chip

              icon={<Wifi />}

              label={
                websocketConnected
                  ? "Live Feed"
                  : "Disconnected"
              }

              color={
                websocketConnected
                  ? "success"
                  : "error"
              }

            />

            <Button

              onClick={fetchDashboard}

              variant="contained"

              startIcon={<Refresh />}

              sx={{
                textTransform: "none",
                borderRadius: 2,
              }}

            >

              Refresh

            </Button>

          </Box>

        </Grid>

      </Grid>

    </Paper>

  );

}