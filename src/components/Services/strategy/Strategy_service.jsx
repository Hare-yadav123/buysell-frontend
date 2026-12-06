import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  ThemeProvider, createTheme, CssBaseline, Box, Grid, Card, 
  CardContent, Typography, Button, Chip, Divider 
} from '@mui/material';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import StopIcon from '@mui/icons-material/Stop';
import ShowChartIcon from '@mui/icons-material/ShowChart';
import OnlinePredictionIcon from '@mui/icons-material/OnlinePrediction';

// Base URL for your FastAPI backend
// Ise apne actual backend URL se replace karein (e.g., 'http://localhost:8000')
const API_BASE_URL = 'http://localhost:8000'; 

// Dark theme for professional trading look
const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    background: {
      default: '#0a1929', // Deep blue dark background
      paper: '#001e3c',
    },
    primary: {
      main: '#00e676', // Bright green for Buy/Start
    },
    secondary: {
      main: '#ff1744', // Red for Sell/Stop
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
  }
});

const StrategyDashboard = () => {
  // UI State
  const [strategyState, setStrategyState] = useState({
    strategy_name: "Momentum",
    status: "Stopped",
    running: false,
    total_signals: 0,
    last_signal: null
  });

  // API Call to get real-time strategy status
  const fetchStrategyStatus = async () => {
    try {
      // Assuming you have a route like /status to get the current state
      const response = await axios.get(`${API_BASE_URL}/api/strategy_status/`);
      if (response.data) {
        setStrategyState(response.data);
        console.log('strategy status:',response.data)
      }
    } catch (error) {
      console.error("Error fetching status:", error);
    }
  };

  // API Call to Start Auto Trading
  const handleStart = async () => {
    try {
      // Aapke fastapi route @router.get("/start") ke hisaab se
      await axios.get(`${API_BASE_URL}/trade/start`);
      
      // Update UI immediately, then fetch actual status
      setStrategyState(prev => ({ ...prev, running: true, status: "Running" }));
      fetchStrategyStatus();
    } catch (error) {
      console.error("Error starting strategy:", error);
      alert("Failed to start strategy!");
    }
  };

  // API Call to Stop Auto Trading
  const handleStop = async () => {
    try {
      // Aapke fastapi route @router.get("/stop") ke hisaab se
      await axios.get(`${API_BASE_URL}/trade/stop`);
      
      // Update UI immediately, then fetch actual status
      setStrategyState(prev => ({ ...prev, running: false, status: "Stopped" }));
      fetchStrategyStatus();
    } catch (error) {
      console.error("Error stopping strategy:", error);
      alert("Failed to stop strategy!");
    }
  };

  // Auto-refresh data every 3 seconds to keep UI in sync with Backend
  useEffect(() => {
    fetchStrategyStatus(); // Initial fetch

    const interval = setInterval(() => {
      fetchStrategyStatus();
    }, 3000); 

    return () => clearInterval(interval);
  }, []);

  return (
    <ThemeProvider theme={darkTheme}>
      <CssBaseline />
      <Box sx={{ flexGrow: 1, p: 4, minHeight: '100vh',marginTop:10 }}>
        
        {/* Header Section */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Typography variant="h4" component="h1" fontWeight="bold" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <ShowChartIcon fontSize="large" color="primary" />
            {strategyState.strategy_name} Strategy Dashboard
          </Typography>
          <Chip 
            icon={<OnlinePredictionIcon />} 
            label={strategyState.status} 
            color={strategyState.running ? "success" : "default"}
            variant="outlined"
            sx={{ fontSize: '1.1rem', py: 2.5, px: 1 }}
          />
        </Box>

        <Grid container spacing={3}>
          
          {/* Controls Card */}
          <Grid item xs={12} md={4}>
            <Card elevation={4}>
              <CardContent>
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  Strategy Controls
                </Typography>
                <Divider sx={{ mb: 3 }} />
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <Button 
                    fullWidth 
                    variant="contained" 
                    color="primary"
                    startIcon={<PlayArrowIcon />}
                    disabled={strategyState.running}
                    onClick={handleStart}
                    sx={{ fontWeight: 'bold' }}
                  >
                    Start Algo
                  </Button>
                  <Button 
                    fullWidth 
                    variant="contained" 
                    color="secondary"
                    startIcon={<StopIcon />}
                    disabled={!strategyState.running}
                    onClick={handleStop}
                    sx={{ fontWeight: 'bold' }}
                  >
                    Stop Algo
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Stats Card */}
          <Grid item xs={12} md={4}>
            <Card elevation={4} sx={{ height: '100%' }}>
              <CardContent>
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  Performance Stats
                </Typography>
                <Divider sx={{ mb: 2 }} />
                <Typography variant="h3" fontWeight="bold" align="center" sx={{ mt: 2 }}>
                  {strategyState.total_signals}
                </Typography>
                <Typography variant="body2" color="text.secondary" align="center">
                  Total Signals Generated
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          {/* Last Signal Details Card */}
          <Grid item xs={12} md={4}>
            <Card elevation={4} sx={{ height: '100%', borderLeft: strategyState.last_signal?.type === 'BUY' ? '4px solid #00e676' : strategyState.last_signal?.type === 'SELL' ? '4px solid #ff1744' : 'none' }}>
              <CardContent>
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  Last Signal Details
                </Typography>
                <Divider sx={{ mb: 2 }} />
                
                {strategyState.last_signal ? (
                  <Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body1" color="text.secondary">Type</Typography>
                      <Typography variant="body1" fontWeight="bold" color={strategyState.last_signal.type === 'BUY' ? 'primary' : 'secondary'}>
                        {strategyState.last_signal.type}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body1" color="text.secondary">Symbol</Typography>
                      <Typography variant="body1" fontWeight="bold">{strategyState.last_signal.symbol}</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body1" color="text.secondary">Price</Typography>
                      <Typography variant="body1" fontWeight="bold">₹{strategyState.last_signal.price}</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body1" color="text.secondary">Quantity</Typography>
                      <Typography variant="body1" fontWeight="bold">{strategyState.last_signal.quantity}</Typography>
                    </Box>
                  </Box>
                ) : (
                  <Typography variant="body1" color="text.secondary" align="center" sx={{ mt: 3 }}>
                    Waiting for first signal...
                  </Typography>
                )}
              </CardContent>
            </Card>
          </Grid>
          
        </Grid>
      </Box>
    </ThemeProvider>
  );
};

export default StrategyDashboard;