import React from 'react';
import { Box, Container, Grid, Typography, CssBaseline } from '@mui/material';

// Importing all components (Make sure paths are correct based on your folder structure)
import MarketOverview from './MarketOverview';
import StrategyPerformance from './StrategyPerformance';
import RecentOrders from './RecentOrders';
import OpenPositions from './OpenPositions';
import RiskManagement from './RiskManagement';
import ActivityTimeline from './ActivityTimeline';
import QuickActions from './QuickActions';

const Dashboard = () => {
  return (
    <Box sx={{ backgroundColor: '#f4f6f8', minHeight: '100vh', py: 4 }}>
      <CssBaseline />
      <Container maxWidth="xl">
        
        {/* Header Section */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'text.primary' }}>
            AlgoTrading Terminal
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            Status: <span style={{ color: '#2e7d32', fontWeight: 'bold' }}>Connected to Binance</span>
          </Typography>
        </Box>

        {/* 1. Market Overview (Top Row) */}
        <MarketOverview />

        {/* 2. Quick Actions */}
        <QuickActions />

        {/* Main Grid Layout for Data */}
        <Grid container spacing={4}>
          
          {/* Left Column (Wider - 8 columns on Desktop) */}
          <Grid item xs={12} md={8}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <OpenPositions />
              <StrategyPerformance />
              <RiskManagement />
            </Box>
          </Grid>

          {/* Right Column (Narrower - 4 columns on Desktop) */}
          <Grid item xs={12} md={4}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <ActivityTimeline />
              <RecentOrders />
            </Box>
          </Grid>

        </Grid>

      </Container>
    </Box>
  );
};

export default Dashboard;