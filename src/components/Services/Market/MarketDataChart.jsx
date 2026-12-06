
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
import ShowChartIcon from "@mui/icons-material/ShowChart";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import TrendingDownIcon from "@mui/icons-material/TrendingDown";
import RefreshIcon from "@mui/icons-material/Refresh";
import {
  getMarketOverview,
  getDemoStocks,
  getApiErrorMessage,
} from "./MarketData.jsx"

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

function buildDemoHistory(price, changePercent = 0) {
  const direction = changePercent >= 0 ? 1 : -1;
  const count = 36;

  return Array.from({ length: count }, (_, index) => {
    const progress = index / (count - 1);
    const wave =
      Math.sin(index * 0.8) * price * 0.002 +
      Math.cos(index * 0.35) * price * 0.0012;

    return {
      time: `${String(9 + Math.floor(index / 6)).padStart(2, "0")}:${String(
        (index % 6) * 10
      ).padStart(2, "0")}`,
      price:
        price * (1 - direction * (changePercent / 100) * (1 - progress)) +
        wave,
    };
  });
}

function normalizeHistory(history) {
  if (!Array.isArray(history)) return [];

  return history
    .map((item, index) => {
      if (typeof item === "number") {
        return { time: String(index + 1), price: item };
      }

      const price = Number(
        item.close ?? item.price ?? item.last_price ?? item.c
      );

      if (!Number.isFinite(price)) return null;

      return {
        time: String(item.time ?? item.timestamp ?? index + 1),
        price,
      };
    })
    .filter(Boolean);
}

function PriceChart({ points, positive }) {
  const width = 900;
  const height = 300;
  const padding = 18;

  const values = points.map((point) => point.price);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;

  const coordinates = points.map((point, index) => ({
    x: padding + (index / Math.max(points.length - 1, 1)) * (width - padding * 2),
    y: height - padding - ((point.price - min) / range) * (height - padding * 2),
  }));

  const line = coordinates
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
    .join(" ");

  const area = `${line} L ${width - padding} ${height - padding} L ${padding} ${
    height - padding
  } Z`;

  const color = positive ? GREEN : RED;

  return (
    <Box sx={{ width: "100%", overflow: "hidden" }}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label="Stock price chart"
        style={{ display: "block", width: "100%", minHeight: 210 }}
      >
        <defs>
          <linearGradient id="marketChartFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.25" />
            <stop offset="100%" stopColor={color} stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {[0.2, 0.4, 0.6, 0.8].map((ratio) => (
          <line
            key={ratio}
            x1={padding}
            x2={width - padding}
            y1={height * ratio}
            y2={height * ratio}
            stroke={BORDER}
            strokeDasharray="5 6"
          />
        ))}

        <path d={area} fill="url(#marketChartFill)" />
        <path
          d={line}
          fill="none"
          stroke={color}
          strokeWidth="3"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <circle
          cx={coordinates[coordinates.length - 1].x}
          cy={coordinates[coordinates.length - 1].y}
          r="5"
          fill={color}
        />
      </svg>

      <Stack direction="row" justifyContent="space-between" sx={{ mt: 1 }}>
        <Typography variant="caption" color={MUTED}>
          {points[0]?.time || "Start"}
        </Typography>
        <Typography variant="caption" color={MUTED}>
          {points[Math.floor(points.length / 2)]?.time || "Mid"}
        </Typography>
        <Typography variant="caption" color={MUTED}>
          {points[points.length - 1]?.time || "Latest"}
        </Typography>
      </Stack>
    </Box>
  );
}

function Metric({ label, value }) {
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography variant="caption" sx={{ color: MUTED }}>
        {label}
      </Typography>
      <Typography
        variant="body1"
        sx={{ mt: 0.5, fontWeight: 700, color: "#f4f7ff" }}
      >
        {value}
      </Typography>
    </Box>
  );
}

export default function MarketChart() {
  
  const [stocks, setStocks] = useState([]);
  const [selectedSymbol, setSelectedSymbol] = useState("");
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
        setError("API returned no usable stock prices. Showing demo data.");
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
    if (stocks.length && !stocks.some((stock) => stock.symbol === selectedSymbol)) {
      setSelectedSymbol(stocks[0].symbol);
    }
  }, [stocks, selectedSymbol]);

  const stock = useMemo(
    () => stocks.find((item) => item.symbol === selectedSymbol) || stocks[0],
    [stocks, selectedSymbol]
  );

  const apiHistory = normalizeHistory(stock?.history);
  const hasRealHistory = source === "LIVE" && apiHistory.length >= 2;

  const chartPoints = useMemo(() => {
    if (!stock) return [];
    if (hasRealHistory) return apiHistory;

    return buildDemoHistory(stock.price, stock.changePercent);
  }, [stock, hasRealHistory, apiHistory]);

  const positive = (stock?.change ?? 0) >= 0;

  const cardSx = {
    bgcolor: PANEL,
    border: `1px solid ${BORDER}`,
    borderRadius: 3,
    color: "#f4f7ff",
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
          <Typography color={MUTED}>Loading market data...</Typography>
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
            <ShowChartIcon sx={{ color: GREEN, fontSize: 30 }} />
            <Typography variant="h4" fontWeight={800}>
              Market Chart
            </Typography>
            <Chip
              size="small"
              label={source}
              color={source === "LIVE" ? "success" : "warning"}
            />
          </Stack>
          <Typography sx={{ color: MUTED, mt: 1 }}>
            Stock price analysis and market overview
          </Typography>
        </Box>

        <Stack direction="row" spacing={1}>
          <TextField
            select
            size="small"
            label="Select stock"
            value={stock?.symbol || ""}
            onChange={(event) => setSelectedSymbol(event.target.value)}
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

      {!hasRealHistory && stock && (
        <Alert severity="info" sx={{ mb: 2 }}>
          {source === "LIVE"
            ? "The current quote came from the API, but historical candles were not provided. The chart line below is illustrative demo data."
            : "The API is unavailable or returned no valid quotes. All displayed prices and chart values are demo data."}
        </Alert>
      )}

      {stock && (
        <>
          <Card sx={{ ...cardSx, mb: 3 }}>
            <CardContent sx={{ p: { xs: 2, md: 3 } }}>
              <Stack
                direction={{ xs: "column", sm: "row" }}
                justifyContent="space-between"
                spacing={2}
              >
                <Box>
                  <Typography variant="h5" fontWeight={800}>
                    {stock.name}
                  </Typography>
                  <Typography sx={{ color: MUTED, mt: 0.5 }}>
                    {stock.symbol} · {stock.sector}
                  </Typography>
                  <Stack
                    direction="row"
                    spacing={1}
                    alignItems="center"
                    sx={{ mt: 2 }}
                  >
                    <Typography variant="h3" fontWeight={800}>
                      {money(stock.price)}
                    </Typography>
                    {positive ? (
                      <TrendingUpIcon sx={{ color: GREEN }} />
                    ) : (
                      <TrendingDownIcon sx={{ color: RED }} />
                    )}
                  </Stack>
                  <Typography
                    sx={{
                      color: positive ? GREEN : RED,
                      mt: 0.5,
                      fontWeight: 700,
                    }}
                  >
                    {positive ? "+" : ""}
                    {money(stock.change)} ({positive ? "+" : ""}
                    {stock.changePercent.toFixed(2)}%)
                  </Typography>
                </Box>

                <Box sx={{ textAlign: { xs: "left", sm: "right" } }}>
                  <Chip
                    label={source === "LIVE" ? "LIVE QUOTE" : "DEMO QUOTE"}
                    color={source === "LIVE" ? "success" : "warning"}
                    size="small"
                  />
                  <Typography variant="caption" display="block" sx={{ color: MUTED, mt: 1 }}>
                    {lastUpdated
                      ? `Last API update: ${lastUpdated.toLocaleTimeString()}`
                      : "Demo values"}
                  </Typography>
                </Box>
              </Stack>
            </CardContent>
          </Card>

          <Card sx={{ ...cardSx, mb: 3 }}>
            <CardContent sx={{ p: { xs: 2, md: 3 } }}>
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                sx={{ mb: 2 }}
              >
                <Box>
                  <Typography variant="h6" fontWeight={800}>
                    Price Movement
                  </Typography>
                  <Typography variant="caption" color={MUTED}>
                    {hasRealHistory ? "API historical data" : "Illustrative chart"}
                  </Typography>
                </Box>
                <Chip
                  label={hasRealHistory ? "API HISTORY" : "DEMO CHART"}
                  size="small"
                  color={hasRealHistory ? "success" : "warning"}
                  variant="outlined"
                />
              </Stack>

              {chartPoints.length > 1 ? (
                <PriceChart points={chartPoints} positive={positive} />
              ) : (
                <Typography color={MUTED}>No chart data available.</Typography>
              )}
            </CardContent>
          </Card>

          <Card sx={cardSx}>
            <CardContent sx={{ p: { xs: 2, md: 3 } }}>
              <Typography variant="h6" fontWeight={800} sx={{ mb: 2 }}>
                Market Statistics
              </Typography>
              <Divider sx={{ borderColor: BORDER, mb: 2 }} />
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "repeat(2, minmax(0, 1fr))",
                    md: "repeat(3, minmax(0, 1fr))",
                  },
                  gap: 3,
                }}
              >
                <Metric label="Open" value={money(stock.open)} />
                <Metric label="Day High" value={money(stock.high)} />
                <Metric label="Day Low" value={money(stock.low)} />
                <Metric label="Previous Close" value={money(stock.previousClose)} />
                <Metric label="Volume" value={number(stock.volume)} />
                <Metric label="Change %" value={`${stock.changePercent.toFixed(2)}%`} />
              </Box>
            </CardContent>
          </Card>
        </>
      )}
    </Box>
  );
}
