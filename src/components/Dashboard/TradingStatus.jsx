import React, { useEffect, useState } from "react";

import axios from "axios";

import {
  Paper,
  Grid,
  Typography,
  Box,
  Chip,
  Divider,
  Button,
  CircularProgress,
} from "@mui/material";

import {
  PlayArrow,
  Stop,
  AccountBalance,
  Wifi,
  Memory,
  ShowChart,
} from "@mui/icons-material";

export default function TradingStatus() {
  const [dashboard, setDashboard] = useState(null);
  const [started, setStarted] = useState(false);
  const [loading, setLoading] = useState(true);

  // Fetch Dashboard Data
  const fetchDashboard = async () => {
    try {
      const response = await axios.get(
        "http://127.0.0.1:8000/api/dashboard",

        {
          headers:{
            'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
            'Content-Type': 'application/json',
          }
        }
      );

      console.log("Dashboard Response status:", [response.data]);
      setDashboard([response.data]);
    } catch (error) {
      console.error("Dashboard API Error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleStart = async () => {
    console.log("Start Trading");
    try{
      const response = await axios.get(
        "http://127.0.0.1:8000/trade/start/",
        // {
        //   headers:{
        //     'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
        //   }
        // }
      )
      console.log('trading running:',response.data);
      await fetchDashboard();
      console.log("Dashboard:", response.data);
    }catch (error) {
      console.error("Dashboard API Error:", error);
    }
  };

  const handleStop = async () => {
    console.log("Stop Trading");
    try{
      const response = await axios.get(
        "http://127.0.0.1:8000/trade/stop/",
        // {
        //   headers:{
        //     'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
        //   }
        // }
      )
      console.log('trading stopped:',response.data);
      await fetchDashboard();
    }catch (error) {
      console.error("Dashboard API Error:", error);
    }
  };

  if (loading) {
    return (
      <Paper
        sx={{
          p: 4,
          borderRadius: 4,
          background: "#1E293B",
          display: "flex",
          justifyContent: "center",
        }}
      >
        <CircularProgress />
      </Paper>
    );
  }

  return (
    <Paper
      elevation={0}
      sx={{
        p: 3,
        borderRadius: 4,
        background: "#1E293B",
        border: "1px solid rgba(255,255,255,.08)",
      }}
    >
      <Typography
        variant="h6"
        fontWeight={700}
        color="white"
      >
        Auto Trading Status
      </Typography>

      <Typography
        variant="body2"
        sx={{
          color: "#94A3B8",
          mt: 0.5,
          mb: 3,
        }}
      >
        Monitor your automated trading engine in real time.
      </Typography>

      <Grid container spacing={3}>
        {/* Auto Trading */}

        <Grid item xs={12} md={4}>
          <StatusItem
            icon={<Memory />}
            title="Auto Trading"
            value={
              <Chip
                label={
                  dashboard[0]?.trading_running
                    ? "Running"
                    : "Stopped"
                }
                color={
                  dashboard[0]?.trading_running
                    ? "success"
                    : "error"
                }
              />
            }
          />
        </Grid>

        {/* Broker */}

        <Grid item xs={12} md={4}>
          <StatusItem
            icon={<AccountBalance />}
            title="Broker"
            value={
              <Chip
                label={dashboard[0]?.broker?.broker_name }
                color={
                  dashboard[0]?.broker?.broker_name
                    ? "success"
                    : "error"
                }
            
              />
            }
          />
        </Grid>

        {/* WebSocket */}

        <Grid item xs={12} md={4}>
          <StatusItem
            icon={<Wifi />}
            title="Market Feed"
            value={
              <Chip
                label={
                  dashboard[0]?.broker?.connected
                    ? "Connected"
                    : "Disconnected"
                }
                color={
                  dashboard[0]?.broker?.connected
                    ? "success"
                    : "error"
                }
              />
            }
          />
        </Grid>

        {/* Strategy */}

        <Grid item xs={12} md={4}>
          <StatusItem
            icon={<ShowChart />}
            title="Running Strategy"
            value={
              <Chip
                label={dashboard[0]?.strategy?.strategy_name}
                color={
                  dashboard[0]?.strategy?.strategy_name
                    ? "success"
                    : "error"
                }
                size="small"
              />
            }
          />
        </Grid>

        {/* Last Signal */}

        <Grid item xs={12} md={4}>
          <StatusItem
            icon={<ShowChart />}
            title="Last Signal"
            value={
              <Chip
                label={dashboard[0]?.strategy?.last_signal || "0"}
                color={
                  dashboard[0]?.strategy?.total_signal === "BUY"
                    ? "success"
                    : "error"
                }
              />
            }
          />
        </Grid>

        {/* Last Trade */}

        <Grid item xs={12} md={4}>
          <StatusItem
            icon={<ShowChart />}
            title="Last Trade"
            value={
              <Box>
                <Typography
                  color="success"
                  fontWeight={600}
                >
                  {dashboard?.[0]?.recent_orders?.[0]?.side || "No Trade"}
                </Typography>

                <Typography
                  variant="body2"
                  color="success"
                >
                  {dashboard?.[0]?.recent_orders?.[0]?.symbol || "--"}
                </Typography>
              </Box>
            }
          />
        </Grid>
      </Grid>

      <Divider
        sx={{
          my: 3,
          borderColor: "#334155",
        }}
      />

      <Box
        display="flex"
        gap={2}
        flexWrap="wrap"
      >
        <Button
          variant="contained"
          startIcon={<PlayArrow />}
          onClick={handleStart}
          disabled={dashboard[0]?.trading_running}
        >
          Start Trading
        </Button>

        <Button
          variant="contained"
          color="error"
          startIcon={<Stop />}
          onClick={handleStop}
          disabled={!dashboard[0]?.trading_running}
        >
          Stop Trading
        </Button>
      </Box>
    </Paper>
  );
}

/* ---------------------------- */

function StatusItem({ icon, title, value }) {
  return (
    <Paper
      elevation={0}
      sx={{
        background: "#0F172A",
        borderRadius: 3,
        p: 2,
        height: "100%",
        border: "1px solid rgba(255,255,255,.05)",
      }}
    >
      <Box
        display="flex"
        alignItems="center"
        gap={1}
        mb={2}
      >
        <Box
          sx={{
            color: "#3B82F6",
            display: "flex",
            alignItems: "center",
          }}
        >
          {icon}
        </Box>

        <Typography
          color="#CBD5E1"
          fontWeight={600}
        >
          {title}
        </Typography>
      </Box>

      {value}
    </Paper>
  );
}