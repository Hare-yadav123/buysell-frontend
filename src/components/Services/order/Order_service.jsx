import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  ThemeProvider,
  createTheme,
  CssBaseline,
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  ToggleButton,
  ToggleButtonGroup,
  IconButton,
  Tooltip,
  Chip,
  Divider,
  Snackbar,
  Alert
} from '@mui/material';
import {
  Refresh,
  Edit,
  Cancel,
  TrendingUp,
  TrendingDown,
  SyncAlt,
  AccountBalanceWallet
} from '@mui/icons-material';

// Dark Theme Setup
const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    background: { default: '#0a1929', paper: '#001e3c' },
    primary: { main: '#1976d2' },
    success: { main: '#00e676' },
    error: { main: '#ff1744' },
    warning: { main: '#ff9100' },
  },
  typography: { fontFamily: 'Inter, Roboto, sans-serif' },
});

// Base API URL Configure karein
const API_BASE_URL = 'http://localhost:8000/api/'; 

// --- AXIOS INTERCEPTOR SETUP ---
// Ye apiClient har request mein automatically access_token attach kar dega
const apiClient = axios.create({
  baseURL: API_BASE_URL,
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    // Backend ko token 'Bearer <token>' format mein bhejna hota hai
    config.headers.Authorization = `Bearer ${token}`; 
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});
// -------------------------------

export default function OrderDashboard() {
  // --- STATE MANAGEMENT ---
  const [tradeMode, setTradeMode] = useState('REAL'); // REAL or PAPER
  const [orderForm, setOrderForm] = useState({ symbol: '', quantity: '', price: '' });
  
  const [dashboardStats, setDashboardStats] = useState({
    total_orders: 0,
    active_orders: 0,
    completed_orders: 0,
    pending_orders: 0,
    available_margin: 0.00
  });

  const [recentOrders, setRecentOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState({ open: false, message: '', type: 'info' });

  // --- API CALLS WITH AXIOS ---
  const fetchDashboardData = async (mode) => {
    try {
      // apiClient.get use karein (baseUrl pehle se set hai)
      const response = await apiClient.get(`/dashboardstatus`, {
        params: { mode: mode }
      });
      
      // Note: Agar API yahan se token bhej rahi hai toh save karein
      if(response.data?.data?.access_token) {
        localStorage.setItem("access_token", response.data.data.access_token);
      }
      
      return response.data || { total_orders: 0, active_orders: 0, completed_orders: 0, pending_orders: 0, available_margin: 0 };
    } catch (error) {
      console.error("Dashboard Fetch Error:", error);
      if (error.response?.status === 401) {
        showNotification("Session Expired. Please login again.", "error");
      } else {
        showNotification("Failed to fetch dashboard status", "error");
      }
      return dashboardStats; 
    }
  };

  const fetchRecentOrders = async (mode) => {
    try {
      const response = await apiClient.get(`/recentorder`, {
        params: { mode: mode }
      });
      return response.data || [];
    } catch (error) {
      console.error("Orders Fetch Error:", error);
      showNotification("Failed to fetch recent orders", "error");
      return [];
    }
  };

  // --- USE EFFECT ---
  useEffect(() => {
    loadData();
  }, [tradeMode]);

  const loadData = async () => {
    setIsLoading(true);
    const stats = await fetchDashboardData(tradeMode);
    const orders = await fetchRecentOrders(tradeMode);
    
    setDashboardStats(stats);
    setRecentOrders(orders);
    setIsLoading(false);
  };

  // --- HANDLERS ---
  const handlePlaceOrder = async (side) => {
    if (!orderForm.symbol || !orderForm.quantity) {
      showNotification("Please enter valid symbol and quantity", "warning");
      return;
    }
    
    try {
      await apiClient.get(`/placeorder`, {
        params: {
          symbol: orderForm.symbol,
          quantity: orderForm.quantity,
          price: orderForm.price || 0,
          side: side,
          mode: tradeMode
        }
      });

      showNotification(`Order placed successfully for ${orderForm.symbol}`, "success");
      setOrderForm({ symbol: '', quantity: '', price: '' });
      loadData();
    } catch (error) {
      console.error("Place Order Error:", error);
      showNotification("Failed to place order", "error");
    }
  };

  // --- HELPER FUNCTIONS ---
  const handleAction = async (actionType, id) => {
    try {
      // Action ke hisaab se sahi HTTP Method aur URL path define karein
      if (actionType === 'sync_order_status') {
        // Backend: @router.get('/syncorder/{order_id}')
        await apiClient.get(`/syncorder/${id}`, {
          params: { mode: tradeMode }
        });
      } 
      else if (actionType === 'modify_order') {
        // Backend: @router.put('/modifyorder/{order_id}')
        // Note: modify_order ke liye backend ko order details chahiye, isliye orderForm bhej rahe hain
        await apiClient.put(`/modifyorder/${id}`, {
          symbol: orderForm.symbol,
          quantity: orderForm.quantity || 0,
          price: orderForm.price || 0,
          side: "BUY", // Aap isko form ya order ki existing side se replace kar sakte hain
          mode: tradeMode
        });
      } 
      else if (actionType === 'cancel_order') {
        // Backend: @router.delete('/cancelorder/{order_id}')
        await apiClient.delete(`/cancelorder/${id}`, {
          params: { mode: tradeMode }
        });
      }

      showNotification(`Action ${actionType} completed for Order ID: ${id}`, "success");
      
      // Action hone ke baad list ko refresh karein
      loadData();
    } catch (error) {
      console.error(`Action ${actionType} Error:`, error);
      showNotification(`Failed to execute ${actionType}`, "error");
    }
  };

    //   --- NOTIFICATION ---
  const showNotification = (message, type) => {
    setNotification({ open: true, message, type });
  };

  const handleCloseNotification = () => {
    setNotification({ ...notification, open: false });
  };

  return (
    <ThemeProvider theme={darkTheme}>
      <CssBaseline />
      <Box sx={{ flexGrow: 1, p: 3, height: '100vh', display: 'flex', flexDirection: 'column', marginTop: 10 }}>

        {/* HEADER & STATS */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h5" fontWeight="bold" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <SyncAlt color="primary" /> FINHUB<Typography variant="h5" color="primary" component="span">TRADE</Typography>
          </Typography>

          <Box sx={{ display: 'flex', gap: 2 }}>
            <Card variant="outlined" sx={{ bgcolor: 'background.paper', display: 'flex', alignItems: 'center', px: 2, py: 1 }}>
              <AccountBalanceWallet color={tradeMode === 'REAL' ? 'success' : 'warning'} sx={{ mr: 1 }} />
              <Box>
                <Typography variant="caption" color="text.secondary">
                  {tradeMode === 'REAL' ? 'Real Margin' : 'Paper Margin'}
                </Typography>
                <Typography variant="body1" fontWeight="bold" color={tradeMode === 'REAL' ? 'success.main' : 'warning.main'}>
                  $ {Number(dashboardStats.available_margin).toLocaleString()}
                </Typography>
              </Box>
            </Card>
            <Card variant="outlined" sx={{ bgcolor: 'background.paper', display: 'flex', alignItems: 'center', px: 2, py: 1 }}>
              <Box>
                <Typography variant="caption" color="text.secondary">Active / Total</Typography>
                <Typography variant="body1" fontWeight="bold">{dashboardStats.active_orders} / {dashboardStats.total_orders}</Typography>
              </Box>
            </Card>
          </Box>
        </Box>

        <Grid container spacing={3} sx={{ flexGrow: 1, minHeight: 0 }}>
          {/* LEFT PANEL: ORDER ENTRY */}
          <Grid item xs={12} md={3.5} lg={3}>
            <Card variant="outlined" sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              <CardContent sx={{ flexGrow: 1 }}>
                <Typography variant="h6" gutterBottom fontWeight="bold">Order Entry</Typography>
                <Divider sx={{ mb: 3 }} />

                <ToggleButtonGroup
                  color="primary"
                  value={tradeMode}
                  exclusive
                  onChange={(e, val) => val && setTradeMode(val)} 
                  fullWidth
                  sx={{ mb: 3 }}
                >
                  <ToggleButton value="REAL">Real Trade</ToggleButton>
                  <ToggleButton value="PAPER">Paper Trade</ToggleButton>
                </ToggleButtonGroup>

                <TextField 
                  label="Symbol (e.g. AAPL, TSLA)" 
                  variant="outlined" 
                  fullWidth 
                  sx={{ mb: 2 }}
                  value={orderForm.symbol}
                  onChange={(e) => setOrderForm({...orderForm, symbol: e.target.value.toUpperCase()})}
                />

                <Grid container spacing={2} sx={{ mb: 4 }}>
                  <Grid item xs={6}>
                    <TextField 
                      label="Quantity" 
                      type="number" 
                      variant="outlined" 
                      fullWidth 
                      value={orderForm.quantity}
                      onChange={(e) => setOrderForm({...orderForm, quantity: e.target.value})}
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <TextField 
                      label="Price (0 for MKT)" 
                      type="number" 
                      variant="outlined" 
                      fullWidth 
                      value={orderForm.price}
                      onChange={(e) => setOrderForm({...orderForm, price: e.target.value})}
                    />
                  </Grid>
                </Grid>

                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Button 
                      variant="contained" 
                      color="success" 
                      fullWidth 
                      size="large"
                      startIcon={<TrendingUp />}
                      onClick={() => handlePlaceOrder('BUY')}
                    >
                      BUY
                    </Button>
                  </Grid>
                  <Grid item xs={6}>
                    <Button 
                      variant="contained" 
                      color="error" 
                      fullWidth 
                      size="large"
                      startIcon={<TrendingDown />}
                      onClick={() => handlePlaceOrder('SELL')}
                    >
                      SELL
                    </Button>
                  </Grid>
                </Grid>

                {tradeMode === 'PAPER' && (
                  <Typography variant="caption" color="warning.main" sx={{ display: 'block', textAlign: 'center', mt: 3 }}>
                    ⚠️ Simulation Mode Active (No real funds used)
                  </Typography>
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* RIGHT PANEL: RECENT ORDERS */}
          <Grid item xs={12} md={8.5} lg={9}>
            <Card variant="outlined" sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 2, borderBottom: 1, borderColor: 'divider' }}>
                <Typography variant="h6" fontWeight="bold">
                  {tradeMode === 'REAL' ? 'Real Orders Book' : 'Paper Orders Book'}
                </Typography>
                <Button startIcon={<Refresh />} size="small" variant="outlined" onClick={loadData} disabled={isLoading}>
                  {isLoading ? 'Loading...' : 'Refresh API'}
                </Button>
              </Box>

              <TableContainer sx={{ flexGrow: 1, overflow: 'auto', opacity: isLoading ? 0.5 : 1 }}>
                <Table stickyHeader size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Time</TableCell>
                      <TableCell>Symbol</TableCell>
                      <TableCell>Mode</TableCell>
                      <TableCell>Side</TableCell>
                      <TableCell>Qty</TableCell>
                      <TableCell>Price</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell align="right">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {recentOrders.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} align="center">No orders found.</TableCell>
                      </TableRow>
                    ) : (
                      recentOrders.map((order) => (
                        <TableRow key={order.order_id} hover>
                          <TableCell sx={{ color: 'text.secondary' }}>{order.time || '-'}</TableCell>
                          <TableCell fontWeight="bold">{order.symbol}</TableCell>
                          <TableCell>
                            <Chip size="small" label={order.type || tradeMode} color={order.type === 'PAPER' || tradeMode === 'PAPER' ? 'warning' : 'default'} variant="outlined" />
                          </TableCell>
                          <TableCell sx={{ color: order.side === 'BUY' ? 'success.main' : 'error.main', fontWeight: 'bold' }}>
                            {order.side}
                          </TableCell>
                          <TableCell>{order.quantity}</TableCell>
                          <TableCell>${Number(order.price || 0).toFixed(2)}</TableCell>
                          <TableCell>
                            <Chip 
                              size="small" 
                              label={order.status} 
                              color={order.status === 'COMPLETE' ? 'success' : (order.status === 'PENDING' || order.status === 'OPEN') ? 'warning' : 'default'} 
                            />
                          </TableCell>
                          <TableCell align="right">
                            <Tooltip title="Sync with Broker">
                              <IconButton size="small" color="primary" onClick={() => handleAction('sync_order_status', order.order_id)}>
                                <Refresh fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Modify Order">
                              <IconButton size="small" color="warning" onClick={() => handleAction('modify_order', order.order_id)}>
                                <Edit fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Cancel Order">
                              <IconButton size="small" color="error" onClick={() => handleAction('cancel_order', order.order_id)}>
                                <Cancel fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Card>
          </Grid>
        </Grid>
      </Box>

      {/* Snackbar for Notifications */}
      <Snackbar open={notification.open} autoHideDuration={4000} onClose={handleCloseNotification} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        <Alert onClose={handleCloseNotification} severity={notification.type} variant="filled" sx={{ width: '100%' }}>
          {notification.message}
        </Alert>
      </Snackbar>

    </ThemeProvider>
  );
}