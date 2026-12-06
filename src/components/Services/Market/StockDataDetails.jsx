
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import BusinessCenterIcon from "@mui/icons-material/BusinessCenter";
import RefreshIcon from "@mui/icons-material/Refresh";
import { useNavigate, useParams } from "react-router-dom";
import {
  getMarketOverview,
  getDemoStocks,
  getApiErrorMessage,
} from "./MarketData.jsx";

const BG = "#0b1120";
const PANEL = "#111a2e";
const BORDER = "#26344d";
const MUTED = "#8ea0bc";
const GREEN = "#16c784";
const RED = "#ea3943";

const money = (value) =>
  value == null
    ? "—"
    : `₹${Number(value).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`;

const number = (value) =>
  value == null ? "—" : Number(value).toLocaleString("en-IN");

function StatCard({ label, value, subtitle }) {
  return (
    <Card
      sx={{
        bgcolor: PANEL,
        border: `1px solid ${BORDER}`,
        borderRadius: 3,
        color: "#f4f7ff",
        height: "100%",
      }}
    >
      <CardContent>
        <Typography variant="body2" sx={{ color: MUTED }}>
          {label}
        </Typography>
        <Typography variant="h5" fontWeight={800} sx={{ mt: 1 }}>
          {value}
        </Typography>
        {subtitle && (
          <Typography variant="caption" sx={{ color: MUTED, display: "block", mt: 1 }}>
            {subtitle}
          </Typography>
        )}
      </CardContent>
    </Card>
  );
}

export default function StockDetails() {
  const { symbol: routeSymbol } = useParams();
  const navigate = useNavigate();

  const [stocks, setStocks] = useState([]);
  const [selectedSymbol, setSelectedSymbol] = useState(
    routeSymbol?.toUpperCase() || ""
  );
  const [source, setSource] = useState("DEMO");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  const loadMarket = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const result = await getMarketOverview();

      if (result.stocks.length > 0) {
        setStocks(result.stocks);
        setSource("LIVE");
        setError("");
        setLastUpdated(new Date());
      } else {
        setStocks(getDemoStocks());
        setSource("DEMO");
        setError("API returned no valid stock quotes. Showing demo data.");
      }
    } catch (err) {
      setStocks(getDemoStocks());
      setSource("DEMO");
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadMarket();

    const timer = setInterval(() => loadMarket(true), 15000);
    return () => clearInterval(timer);
  }, [loadMarket]);

  useEffect(() => {
    if (routeSymbol) {
      setSelectedSymbol(routeSymbol.toUpperCase());
    }
  }, [routeSymbol]);

  useEffect(() => {
    if (stocks.length && !stocks.some((item) => item.symbol === selectedSymbol)) {
      setSelectedSymbol(stocks[0].symbol);
    }
  }, [stocks, selectedSymbol]);

  const stock = useMemo(
    () => stocks.find((item) => item.symbol === selectedSymbol) || stocks[0],
    [stocks, selectedSymbol]
  );

  const positive = (stock?.change ?? 0) >= 0;

  const cardSx = {
    bgcolor: PANEL,
    border: `1px solid ${BORDER}`,
    borderRadius: 3,
    color: "#f4f7ff",
  };

  const handleStockChange = (event) => {
    const nextSymbol = event.target.value;
    setSelectedSymbol(nextSymbol);

    // Agar app mein /stock/:symbol route configured hai,
    // to URL bhi selected stock ke saath update hoga.
    navigate(`/stock/${encodeURIComponent(nextSymbol)}`);
  };

  if (loading && !stocks.length) {
    return (
      <Box
        sx={{
          minHeight: "70vh",
          display: "grid",
          placeItems: "center",
          bgcolor: BG,
          color: "#fff",
        }}
      >
        <Stack alignItems="center" spacing={2}>
          <CircularProgress size={32} />
          <Typography sx={{ color: MUTED }}>Loading stock details...</Typography>
        </Stack>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: BG,
        color: "#f4f7ff",
        p: { xs: 2, md: 4 },
      }}
    >
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "stretch", sm: "center" }}
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Box>
          <Stack direction="row" spacing={1} alignItems="center">
            <BusinessCenterIcon sx={{ color: "#70a5ff", fontSize: 30 }} />
            <Typography variant="h4" fontWeight={800}>
              Stock Details
            </Typography>
            <Chip
              label={source}
              color={source === "LIVE" ? "success" : "warning"}
              size="small"
            />
          </Stack>
          <Typography sx={{ color: MUTED, mt: 1 }}>
            Detailed quote and trading statistics
          </Typography>
        </Box>

        <Stack direction="row" spacing={1}>
          <TextField
            select
            size="small"
            label="Select stock"
            value={stock?.symbol || ""}
            onChange={handleStockChange}
            sx={{
              minWidth: 190,
              "& .MuiInputBase-root": { color: "#fff" },
              "& .MuiInputLabel-root": { color: MUTED },
              "& .MuiOutlinedInput-notchedOutline": { borderColor: BORDER },
            }}
          >
            {stocks.map((item) => (
              <MenuItem key={item.symbol} value={item.symbol}>
                {item.symbol}
              </MenuItem>
            ))}
          </TextField>

          <Chip
            clickable
            icon={<RefreshIcon />}
            label={refreshing ? "Refreshing" : "Refresh"}
            onClick={() => loadMarket(true)}
            variant="outlined"
            sx={{ color: "#fff", borderColor: BORDER }}
          />
        </Stack>
      </Stack>

      {error && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {stock && (
        <>
          <Card sx={{ ...cardSx, mb: 3 }}>
            <CardContent sx={{ p: { xs: 2, md: 3 } }}>
              <Stack
                direction={{ xs: "column", md: "row" }}
                justifyContent="space-between"
                spacing={3}
              >
                <Box>
                  <Typography variant="h5" fontWeight={800}>
                    {stock.name}
                  </Typography>
                  <Typography sx={{ color: MUTED, mt: 0.5 }}>
                    {stock.symbol} · {stock.sector}
                  </Typography>

                  <Typography
                    variant="h3"
                    fontWeight={800}
                    sx={{ mt: 3, letterSpacing: "-1px" }}
                  >
                    {money(stock.price)}
                  </Typography>

                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 1 }}>
                    {positive ? (
                      <ArrowUpwardIcon sx={{ color: GREEN }} />
                    ) : (
                      <ArrowDownwardIcon sx={{ color: RED }} />
                    )}

                    <Typography
                      fontWeight={700}
                      sx={{ color: positive ? GREEN : RED }}
                    >
                      {positive ? "+" : ""}
                      {money(stock.change)} ({positive ? "+" : ""}
                      {stock.changePercent.toFixed(2)}%)
                    </Typography>
                    <Typography variant="body2" sx={{ color: MUTED }}>
                      vs. previous close
                    </Typography>
                  </Stack>
                </Box>

                <Box sx={{ minWidth: { md: 220 }, textAlign: { md: "right" } }}>
                  <Chip
                    label={source === "LIVE" ? "LIVE QUOTE" : "DEMO QUOTE"}
                    color={source === "LIVE" ? "success" : "warning"}
                  />
                  <Typography variant="body2" sx={{ color: MUTED, mt: 2 }}>
                    Last API update
                  </Typography>
                  <Typography fontWeight={600}>
                    {lastUpdated ? lastUpdated.toLocaleTimeString() : "Demo values"}
                  </Typography>
                  <Typography variant="caption" sx={{ color: MUTED, display: "block", mt: 1 }}>
                    Refresh interval: 15 seconds
                  </Typography>
                </Box>
              </Stack>
            </CardContent>
          </Card>

          {source === "DEMO" && (
            <Alert severity="info" sx={{ mb: 3 }}>
              The API is unavailable or returned no usable prices. The displayed
              quote and statistics are illustrative demo data, not real-time market prices.
            </Alert>
          )}

          <Typography variant="h6" fontWeight={800} sx={{ mb: 2 }}>
            Price Statistics
          </Typography>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "repeat(1, minmax(0, 1fr))",
                sm: "repeat(2, minmax(0, 1fr))",
                lg: "repeat(4, minmax(0, 1fr))",
              },
              gap: 2,
              mb: 3,
            }}
          >
            <StatCard label="Open Price" value={money(stock.open)} />
            <StatCard label="Day High" value={money(stock.high)} />
            <StatCard label="Day Low" value={money(stock.low)} />
            <StatCard label="Previous Close" value={money(stock.previousClose)} />
            <StatCard label="Trading Volume" value={number(stock.volume)} />
            <StatCard
              label="Net Change"
              value={`${positive ? "+" : ""}${money(stock.change)}`}
              subtitle="Change in price"
            />
            <StatCard
              label="Change Percentage"
              value={`${positive ? "+" : ""}${stock.changePercent.toFixed(2)}%`}
              subtitle="Compared with previous close"
            />
            <StatCard label="Sector" value={stock.sector || "—"} />
          </Box>

          <Card sx={cardSx}>
            <CardContent sx={{ p: { xs: 2, md: 3 } }}>
              <Typography variant="h6" fontWeight={800} sx={{ mb: 2 }}>
                Day Range
              </Typography>

              {stock.low != null && stock.high != null && stock.high >= stock.low ? (
                <>
                  <Box
                    sx={{
                      height: 8,
                      borderRadius: 10,
                      bgcolor: "#26344d",
                      overflow: "hidden",
                      mb: 1.5,
                    }}
                  >
                    <Box
                      sx={{
                        width: `${
                          stock.high === stock.low
                            ? 100
                            : Math.max(
                                0,
                                Math.min(
                                  100,
                                  ((stock.price - stock.low) /
                                    (stock.high - stock.low)) *
                                    100
                                )
                              )
                        }%`,
                        height: "100%",
                        borderRadius: 10,
                        bgcolor: positive ? GREEN : RED,
                      }}
                    />
                  </Box>

                  <Stack direction="row" justifyContent="space-between">
                    <Box>
                      <Typography variant="caption" sx={{ color: MUTED }}>
                        DAY LOW
                      </Typography>
                      <Typography fontWeight={700}>{money(stock.low)}</Typography>
                    </Box>
                    <Box sx={{ textAlign: "right" }}>
                      <Typography variant="caption" sx={{ color: MUTED }}>
                        DAY HIGH
                      </Typography>
                      <Typography fontWeight={700}>{money(stock.high)}</Typography>
                    </Box>
                  </Stack>
                </>
              ) : (
                <Typography sx={{ color: MUTED }}>
                  The API has not provided the day high and low for this stock.
                </Typography>
              )}

              <Divider sx={{ borderColor: BORDER, my: 2 }} />

              <Typography variant="body2" sx={{ color: MUTED }}>
                Data source: {source === "LIVE" ? "Market overview API" : "Built-in demo dataset"}.
                Values depend on the fields returned by your backend.
              </Typography>
            </CardContent>
          </Card>
        </>
      )}
    </Box>
  );
}
