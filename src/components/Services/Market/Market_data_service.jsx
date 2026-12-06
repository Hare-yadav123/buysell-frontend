
import { useEffect, useState } from "react";
import axios from "axios";

import {
  Alert,
  Box,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Grid,
  InputAdornment,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";

import SearchIcon from "@mui/icons-material/Search";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import TrendingDownIcon from "@mui/icons-material/TrendingDown";

export default function MarketPage() {
  const [market, setMarket] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadMarket() {
      try {
        const response = await axios.get("http://127.0.0.1:8000/api/market/overview/");

        if (active) {
          setMarket(response.data);
          setError("");
        }
      } catch {
        if (active) {
          setError("Market data load nahi hua. Backend API check karein.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadMarket();

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", p: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error && !market) {
    return <Alert severity="error">{error}</Alert>;
  }

  const watchlist = (market?.watchlist || []).filter((stock) =>
    (stock.symbol || "")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const stats = [
    {
      label: "Tracked Symbols",
      value: market?.tracked_symbols ?? 0,
    },
    {
      label: "Gainers",
      value: market?.gainers ?? 0,
      color: "success.main",
    },
    {
      label: "Losers",
      value: market?.losers ?? 0,
      color: "error.main",
    },
    {
      label: "Unchanged",
      value: market?.unchanged ?? 0,
    },
  ];

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, bgcolor: "#f5f7fb", minHeight: "100vh" }}>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ sm: "center" }}
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography variant="h4" fontWeight={700}>
            Market
          </Typography>
          <Typography color="text.secondary">
            Market overview and instrument watchlist
          </Typography>
        </Box>

        <Chip
          label={market?.market_status || "UNKNOWN"}
          color={market?.market_open ? "success" : "default"}
          icon={
            market?.market_open
              ? <TrendingUpIcon />
              : <TrendingDownIcon />
          }
        />
      </Stack>

      {error && <Alert severity="warning" sx={{ mb: 2 }}>{error}</Alert>}

      <Grid container spacing={2} sx={{ mb: 3 }}>
        {stats.map((stat) => (
          <Grid item xs={12} sm={6} md={3} key={stat.label}>
            <Card sx={{ height: "100%", borderRadius: 3 }}>
              <CardContent>
                <Typography color="text.secondary" variant="body2">
                  {stat.label}
                </Typography>
                <Typography
                  variant="h4"
                  fontWeight={700}
                  sx={{ mt: 1, color: stat.color || "text.primary" }}
                >
                  {stat.value}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Paper sx={{ p: { xs: 2, md: 3 }, borderRadius: 3 }}>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          justifyContent="space-between"
          spacing={2}
          sx={{ mb: 3 }}
        >
          <Box>
            <Typography variant="h6" fontWeight={700}>
              Market Watchlist
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Last updated: {market?.last_updated || "—"}
            </Typography>
          </Box>

          <TextField
            size="small"
            placeholder="Search symbol..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            sx={{ width: { xs: "100%", sm: 260 } }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
          />
        </Stack>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell><b>Symbol</b></TableCell>
                <TableCell align="right"><b>Last Price</b></TableCell>
                <TableCell align="right"><b>Change</b></TableCell>
                <TableCell align="right"><b>Change %</b></TableCell>
                <TableCell align="right"><b>Volume</b></TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {watchlist.map((stock, index) => {
                const positive = Number(stock.change) >= 0;

                return (
                  <TableRow
                    hover
                    key={`${stock.symbol}-${index}`}
                  >
                    <TableCell>
                      <Typography fontWeight={700}>
                        {stock.symbol || "—"}
                      </Typography>
                    </TableCell>

                    <TableCell align="right">
                      {Number(stock.ltp || 0).toFixed(2)}
                    </TableCell>

                    <TableCell
                      align="right"
                      sx={{
                        color: positive ? "success.main" : "error.main",
                      }}
                    >
                      {positive ? "+" : ""}
                      {Number(stock.change || 0).toFixed(2)}
                    </TableCell>

                    <TableCell
                      align="right"
                      sx={{
                        color: positive ? "success.main" : "error.main",
                      }}
                    >
                      {positive ? "+" : ""}
                      {Number(stock.change_percent || 0).toFixed(2)}%
                    </TableCell>

                    <TableCell align="right">
                      {stock.volume ?? "—"}
                    </TableCell>
                  </TableRow>
                );
              })}

              {watchlist.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} align="center">
                    No market symbols found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
}