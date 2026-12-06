import React from "react";
import {
  Box,
  Container,
  Grid,
} from "@mui/material";

import DashboardHeader from "./DashboardHeader.jsx";
import TradingStatus from "./TradingStatus.jsx";
import MarcketOverview from "../pages/MarcketOverview.jsx";
import StrategyPerformance from "../pages/StrategyPerformance.jsx";
import RecentOrders from "../pages/RecentOrders.jsx";
import OpenPositions from "../pages/OpenPosition.jsx";
import RiskManagement from "../pages/RiskManagement.jsx";
import ActiveTimeline from "../pages/ActiveTimeline.jsx";
import SummaryCard from "../pages/SummaryCard.jsx";


export default function Dashboard() {
  return (
    <Container
      maxWidth="xl"
      sx={{
        mt: 10,
        mb: 5,
      }}
    >
      {/* Dashboard Header */}
      <DashboardHeader />

      {/* Trading Status */}

      <Box
        sx={{
          mt: 4,
        }}
      >
        <TradingStatus />
      </Box>

      {/* Market Overview */}

      <Box
        sx={{
          mt: 4,
          p: 4,
          borderRadius: 3,
          bgcolor: "#1E293B",
          color: "#fff",
          textAlign: "center",
        }}
      >
        <MarcketOverview />
      </Box>

      {/* Strategy Performance */}
        
      <Box
        sx={{
          mt: 4,
          p: 4,
          borderRadius: 3,
          bgcolor: "#1E293B",
          color: "#fff",
          textAlign: "center",
        }}
      >
        <StrategyPerformance />
        </Box>

      {/* Recent Orders */}
      <Box
        sx={{
          mt: 4,
          p: 4,
          borderRadius: 3,
          bgcolor: "#1E293B",
          color: "#fff",
          textAlign: "center",
        }}
      >
        <RecentOrders />
      </Box>

      {/*  Orders Summary */}
      <Box
        sx={{
          mt: 4,
          p: 4,
          borderRadius: 3,
          bgcolor: "#1E293B",
          color: "#fff",
          textAlign: "center",
        }}
      >
        <SummaryCard />
      </Box>

      {/* Open Positions */}
      <Box
        sx={{
          mt: 4,
          p: 4,
          borderRadius: 3,
          bgcolor: "#1E293B",
          color: "#fff",
          textAlign: "center",
        }}
      >
        <OpenPositions />
      </Box>

      {/* Risk Management */}

      <Box
        sx={{
          mt: 4,
          p: 4,
          borderRadius: 3,
          bgcolor: "#1E293B",
          color: "#fff",
          textAlign: "center",
        }}
      >
        <RiskManagement />

      </Box>

      {/* Activity Timeline */}
      <Box
        sx={{
          mt: 4,
          p: 4,
          borderRadius: 3,
          bgcolor: "#1E293B",
          color: "#fff",
          textAlign: "center",
        }}
      >
        <ActiveTimeline />
      </Box>
    </Container>
  );
}