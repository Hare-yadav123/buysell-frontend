import React from 'react';
import { useEffect,useState } from 'react';
import axios from 'axios';
import { 
  Card, CardContent, Typography, Table, TableBody, TableCell, 
  TableContainer, TableHead, TableRow, Chip ,Box,CircularProgress
} from '@mui/material';


const getStatusColor = (status) => {
  switch(status) {
    case 'Filled': return 'success';
    case 'Pending': return 'warning';
    case 'Failed': return 'error';
    default: return 'default';
  }
};

const RecentOrders = () => {

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchStrategies = async () => {

    try {
      setLoading(true);
      const token = localStorage.getItem("access_token");
      console.log("stratgy token",token);
      const response = await axios.get(
        "http://127.0.0.1:8000/api/dashboard",
        
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
         
        }
      );

      // console.log("Dashboard recenct orders Response:", response.data.recent_orders);
      setOrders(response?.data?.recent_orders || []);
    } catch (err) {
      console.error("Strategy API Error:", err);
      setError("Failed to load strategy data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStrategies();
  }, []);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" py={4}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Typography color="error" align="center">
        {error}
      </Typography>
    );
  }

  return (
    <Card elevation={2} sx={{ borderRadius: 2 }}>
      <CardContent>
        <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
          Recent Orders
        </Typography>
        <TableContainer>
          <Table size="small">
            <TableHead sx={{ backgroundColor: 'background.default' }}>
              <TableRow>
                <TableCell><b>Order ID</b></TableCell>
                <TableCell><b>Time</b></TableCell>
                <TableCell><b>Symbol</b></TableCell>
                <TableCell><b>Type</b></TableCell>
                <TableCell><b>Price</b></TableCell>
                <TableCell><b>Status</b></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {orders.map((order, index) => (
                // console.log("order",order),

                <TableRow key={index} hover>
                  <TableCell sx={{ color: 'text.secondary' }}>{order?.order_id}</TableCell>
                  <TableCell>{order?.created_at}</TableCell>
                  <TableCell sx={{ fontWeight: '500' }}>{order?.symbol}</TableCell>
                  <TableCell>
                    <Chip 
                      label={order?.side} 
                      color={order?.side === 'BUY' ? 'success' : 'error'} 
                      size="small" 
                      sx={{ borderRadius: 1, minWidth: '60px' }}
                    />
                  </TableCell>
                  <TableCell>{order?.price}</TableCell>
                  <TableCell>
                    <Chip 
                      label={order?.status} 
                      color={getStatusColor(order.status)} 
                      size="small"
                      variant="filled"
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </CardContent>
    </Card>
  );
};

export default RecentOrders;