import React, { useEffect, useState } from "react";
import axios from "axios";

import {
  Card,
  CardContent,
  Typography,
  Grid,
  Box,
  CircularProgress,
} from "@mui/material";

import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import TrendingDownIcon from "@mui/icons-material/TrendingDown";

const MarketOverview = () => {
  const [marketData, setMarketData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchMarketOverview = async () => {
    try {
      setLoading(true);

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

      console.log("Market Overview:", response.data.market);
      console.log("Watchlist:", response.data.market.watchlist);
      console.log("Length:", response.data.market.watchlist.length);
      setMarketData([response?.data?.market]  || []);
    } catch (err) {
      console.error(err);
      setError("Failed to load market overview");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMarketOverview();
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
      <Typography color="error">
        {error}
      </Typography>
    );
  }

  return (
    <Box sx={{ mb: 4 }}>

      <Typography
        variant="h6"
        sx={{
          mb: 2,
          fontWeight: "bold",
        }}
      >
        Market Overview
      </Typography>

      <Grid container spacing={3}>

        {marketData[0]?.watchlist.length > 0 ? (

          marketData[0]?.watchlist.map((data) => (
            console.log("console market data:",data),
            <Grid item xs={12} sm={6} md={3} key={data?.symbol}>

              <Card
                elevation={2}
                sx={{
                  borderRadius: 3,
                  transition: "0.3s",

                  "&:hover": {
                    transform: "translateY(-4px)",
                    boxShadow: 6,
                  },
                }}
              >

                <CardContent>

                  <Typography
                    color="text.secondary"
                    gutterBottom
                  >
                    {data.symbol}
                  </Typography>

                  <Typography
                    variant="h5"
                    fontWeight="bold"
                  >
                    ₹ {Number(data.ltp).toFixed(2)}
                  </Typography>

                  <Box
                    display="flex"
                    alignItems="center"
                    mt={1}
                  >

                    {data.direction === "up" ? (
                      <TrendingUpIcon
                        color="success"
                        fontSize="small"
                        sx={{ mr: 0.5 }}
                      />
                    ) : (
                      <TrendingDownIcon
                        color="error"
                        fontSize="small"
                        sx={{ mr: 0.5 }}
                      />
                    )}

                    <Typography
                      variant="body2"
                      sx={{
                        fontWeight: "bold",
                        color:
                          data.direction === "up"
                            ? "success.main"
                            : "error.main",
                      }}
                    >
                      {data.change} ({data.change_percent}%)
                    </Typography>

                  </Box>

                </CardContent>

              </Card>

            </Grid>

          ))

        ) : (

          <Grid item xs={12}>
            <Card elevation={1}>
              <CardContent>
                <Typography align="center">
                  No Market Data Available
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        )}
      </Grid>
    </Box>
  );
};

export default MarketOverview;