import React, { useEffect, useState } from "react";
import axios from "axios";

import {
  Grid,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Box,
  Container,
} from "@mui/material";

import Inventory2Icon from "@mui/icons-material/Inventory2";
import AutorenewIcon from "@mui/icons-material/Autorenew";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import PendingActionsIcon from "@mui/icons-material/PendingActions";
import CancelIcon from "@mui/icons-material/Cancel";

const SummaryCard = ({ title, value, icon, color }) => {
  return (
    <Card
      elevation={3}
      sx={{
        borderRadius: 3,
        height: "100%",
        width: "100%",
        transition: "0.3s",
        "&:hover": {
          transform: "translateY(-4px)",
        },
      }}
    >
      <CardContent>
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
        >
          <Box>
            <Typography
              variant="body2"
              color="text.secondary"
            >
              {/* {title} */}
              <Typography>
                {title}
              </Typography>
            </Typography>

            <Typography
              variant="h4"
              fontWeight="bold"
            >
              {value}
            </Typography>
          </Box>

          <Box
            sx={{
              backgroundColor: color,
              color: "#fff",
              borderRadius: "50%",
              width: 55,
              height: 55,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default function OrderSummary() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchSummary();
  }, []);

  const fetchSummary = async () => {
    try {
      const token = localStorage.getItem("access_token");

      const response = await axios.get(
        "http://127.0.0.1:8000/api/dashboard",
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      setSummary(response.data.orders);
    } catch (err) {
        console.log(err);
        console.error(err);
        setError("Failed to load order summary.");
    } finally {
      setLoading(false);
    }
  };

  if (loading)
    return (
      <Box textAlign="center">
        <CircularProgress />
      </Box>
    );

  return (
    <Container>
      <Box>
        <Typography variant="h4" sx={{ fontWeight: "bold", mb: 2 }}>
          Order Summary
        </Typography>
      </Box>

      <Grid container spacing={5}>
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', mb: 4 }}>
      </Box>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <SummaryCard
            title="Total Orders"
            value={summary.total_orders}
            color="#1976d2"
            icon={<Inventory2Icon />}
          />
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={2}>
          <SummaryCard
            title="Active Orders"
            value={summary.active_orders}
            color="#ff9800"
            icon={<AutorenewIcon />}
          />
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={2}>
          <SummaryCard
            title="Filled Orders"
            value={summary.completed_orders}
            color="#2e7d32"
            icon={<CheckCircleIcon />}
          />
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={2}>
          <SummaryCard
            title="Pending Orders"
            value={summary.pending_orders}
            color="#ed6c02"
            icon={<PendingActionsIcon />}
          />
        </Grid>

          {/* cancelled */}
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <SummaryCard
            title="Cancelled Orders"
            value={summary.cancelled_orders}
            color="#ed6c02"
            icon={<CancelIcon />}
          />
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={2}>
          <SummaryCard
            title="Rejected orders"
            value={summary.rejected_orders}
            color="#d32f2f"
            icon={<CancelIcon />}
          />
        </Grid>
      </Grid>
    </Container>
  );
}