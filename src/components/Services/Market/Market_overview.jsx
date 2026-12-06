
import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";

import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  IconButton,
  InputAdornment,
  Paper,
  Skeleton,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";

import {
  SearchRounded,
  RefreshRounded,
  TrendingUpRounded,
  TrendingDownRounded,
  ShowChartRounded,
  AccessTimeRounded,
  WifiRounded,
  WifiOffRounded,
  KeyboardArrowUpRounded,
  KeyboardArrowDownRounded,
} from "@mui/icons-material";

// --------------------------------------------------
// API CONFIGURATION
// --------------------------------------------------

const API_BASE_URL = (
  process.env.REACT_APP_API_URL || "http://127.0.0.1:8000"
).replace(/\/+$/, "");

const MARKET_API_PREFIX =
  process.env.REACT_APP_MARKET_API_PREFIX ||
  "/api/market/overview/";

const MARKET_OVERVIEW_URL =
  `${API_BASE_URL}/${MARKET_API_PREFIX.replace(/^\/+/, "")}`
    .replace(/\/+$/, "") + "/";

const REFRESH_INTERVAL = 15000;

const COLORS = {
  bg: "#080D18",
  panel: "#101827",
  panelHover: "#151F31",
  border: "rgba(148, 163, 184, 0.13)",
  text: "#F1F5F9",
  muted: "#8492A8",
  green: "#21C995",
  red: "#F16B78",
  blue: "#7397FF",
  yellow: "#F5BC55",
};

// --------------------------------------------------
// AXIOS CLIENT
// --------------------------------------------------

const marketApi = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    Accept: "application/json",
  },
});

marketApi.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("access_token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

const toNumber = (value) => {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

const money = (value) => {
  const amount = toNumber(value);

  if (amount === null) return "—";

  return amount.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

const formatNumber = (value) => {
  const parsed = toNumber(value);
  return parsed === null ? "—" : parsed.toLocaleString("en-US");
};

const getSymbol = (item) =>
  String(item?.symbol ?? item?.ticker ?? "").toUpperCase();

const getErrorMessage = (error) => {
  if (error.response) {
    const status = error.response.status;

    if (status === 401) {
      return "401 Unauthorized: please log in again or check your access token.";
    }

    if (status === 403) {
      return "403 Forbidden: your account cannot access this endpoint.";
    }

    if (status === 404) {
      return `404 Not Found: check the API URL: ${MARKET_OVERVIEW_URL}`;
    }

    const detail =
      error.response.data?.detail ||
      error.response.data?.message;

    return detail
      ? `API error (${status}): ${detail}`
      : `Market API returned HTTP ${status}.`;
  }

  if (error.code === "ECONNABORTED") {
    return "The market API request timed out. Please try again.";
  }

  if (error.request) {
    return "Cannot connect to FastAPI. Check whether your backend is running and CORS is configured.";
  }

  return error.message || "Unable to load market data.";
};

// Supports arrays, symbol-keyed objects, and common API wrappers.
const normalizeRows = (payload) => {
  const source =
    payload?.ticks?.ticks ??
    payload?.ticks?.all_ticks ??
    payload?.ticks?.data ??
    payload?.ticks ??
    payload?.all_ticks ??
    payload?.watchlist ??
    payload?.stocks ??
    payload?.market_data ??
    payload?.prices ??
    payload?.data ??
    payload?.results ??
    [];

  let entries = [];

  if (Array.isArray(source)) {
    entries = source.map((item) => [getSymbol(item), item]);
  } else if (source && typeof source === "object") {
    entries = Object.entries(source).map(([key, value]) => [
      String(value?.symbol ?? value?.ticker ?? key).toUpperCase(),
      typeof value === "number" ? { price: value } : value ?? {},
    ]);
  }

  const latestBySymbol = new Map();

  entries.forEach(([symbol, item]) => {
    if (!symbol || !item || typeof item !== "object") return;

    latestBySymbol.set(symbol, {
      symbol,
      name: item.name ?? item.company_name ?? symbol,
      price: toNumber(
        item.price ??
        item.current_price ??
        item.last_price ??
        item.close ??
        item.c
      ),
      change: toNumber(item.change ?? item.d),
      changePercent: toNumber(
        item.change_percent ??
        item.changePercent ??
        item.percent_change ??
        item.dp
      ),
      timestamp: item.timestamp ?? item.t,
    });
  });

  return [...latestBySymbol.values()];
};

const getMarketOpen = (payload) => {
  const value =
    payload?.market_open ??
    payload?.is_market_open ??
    payload?.market_status ??
    payload?.status;

  if (typeof value === "boolean") return value;

  if (typeof value === "string") {
    const normalized = value.trim().toUpperCase();

    if (["OPEN", "TRUE", "ACTIVE"].includes(normalized)) return true;
    if (["CLOSED", "FALSE", "INACTIVE"].includes(normalized)) return false;
  }

  return null;
};

// --------------------------------------------------
// REUSABLE UI COMPONENTS
// --------------------------------------------------

function Panel({ children, sx = {}, ...props }) {
  return (
    <Paper
      elevation={0}
      {...props}
      sx={{
        bgcolor: COLORS.panel,
        color: COLORS.text,
        border: `1px solid ${COLORS.border}`,
        borderRadius: "16px",
        ...sx,
      }}
    >
      {children}
    </Paper>
  );
}

function StatCard({ title, value, caption, color, icon, loading }) {
  return (
    <Panel sx={{ p: 2.25, minWidth: 0 }}>
      <Stack direction="row" justifyContent="space-between" gap={1}>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="body2" sx={{ color: COLORS.muted }}>
            {title}
          </Typography>

          {loading ? (
            <Skeleton width={100} sx={{ bgcolor: "#263247", mt: 1 }} />
          ) : (
            <Typography
              sx={{
                fontSize: { xs: 23, sm: 27 },
                fontWeight: 750,
                mt: 1,
                letterSpacing: "-0.8px",
              }}
            >
              {value}
            </Typography>
          )}

          <Typography
            variant="caption"
            sx={{ color: COLORS.muted, display: "block", mt: 0.5 }}
          >
            {caption}
          </Typography>
        </Box>

        <Avatar
          variant="rounded"
          sx={{
            bgcolor: `${color}18`,
            color,
            width: 42,
            height: 42,
            borderRadius: "12px",
          }}
        >
          {icon}
        </Avatar>
      </Stack>
    </Panel>
  );
}

function ChangeValue({ value, isPercent = false }) {
  const amount = toNumber(value);
  const positive = amount !== null && amount >= 0;

  return (
    <Typography
      component="span"
      sx={{
        fontSize: 13,
        fontWeight: 650,
        color:
          amount === null
            ? COLORS.muted
            : positive
              ? COLORS.green
              : COLORS.red,
        whiteSpace: "nowrap",
      }}
    >
      {amount === null
        ? "—"
        : `${positive ? "+" : ""}${amount.toFixed(2)}${isPercent ? "%" : ""}`}
    </Typography>
  );
}

// This is an illustrative sparkline, not historical market data.
function Sparkline({ positive = true, seed = 1 }) {
  const points = Array.from({ length: 16 }, (_, index) => {
    const wave =
      Math.sin((index + seed) * 1.1) * 4 +
      Math.cos((index + seed) * 0.55) * 3;

    const trend = positive ? index * 0.55 : -index * 0.35;

    return 17 - wave - trend;
  });

  const min = Math.min(...points);
  const max = Math.max(...points);

  const coordinates = points
    .map(
      (point, index) =>
        `${(index / (points.length - 1)) * 100},${
          5 + ((point - min) / (max - min || 1)) * 26
        }`
    )
    .join(" ");

  return (
    <svg width="82" height="38" viewBox="0 0 100 38" aria-hidden="true">
      <polyline
        points={coordinates}
        fill="none"
        stroke={positive ? COLORS.green : COLORS.red}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// --------------------------------------------------
// MAIN COMPONENT
// --------------------------------------------------

export default function MarketOverview() {
  const [payload, setPayload] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  // Only one API is called: /api/market/overview/
  const loadMarketData = useCallback(async (manual = false) => {
    if (manual) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const response = await marketApi.get(MARKET_OVERVIEW_URL);
      const data = response.data;

      if (!data || typeof data !== "object") {
        throw new Error("The overview API returned an unexpected response.");
      }

      setPayload(data);
      setLastUpdated(new Date());
      setError("");
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    let intervalId;

    const initialLoad = async () => {
      if (!active) return;
      await loadMarketData();

      if (active) {
        intervalId = window.setInterval(() => {
          if (active) loadMarketData(true);
        }, REFRESH_INTERVAL);
      }
    };

    initialLoad();

    return () => {
      active = false;
      if (intervalId) window.clearInterval(intervalId);
    };
  }, [loadMarketData]);

  const rows = useMemo(() => normalizeRows(payload), [payload]);

  const filteredRows = useMemo(() => {
    const query = search.trim().toLowerCase();

    return rows.filter(
      (row) =>
        row.symbol.toLowerCase().includes(query) ||
        row.name.toLowerCase().includes(query)
    );
  }, [rows, search]);

  const gainers = useMemo(
    () =>
      rows
        .filter((row) => (row.changePercent ?? 0) > 0)
        .sort(
          (a, b) =>
            (b.changePercent ?? 0) - (a.changePercent ?? 0)
        ),
    [rows]
  );

  const losers = useMemo(
    () =>
      rows
        .filter((row) => (row.changePercent ?? 0) < 0)
        .sort(
          (a, b) =>
            (a.changePercent ?? 0) - (b.changePercent ?? 0)
        ),
    [rows]
  );

  const marketOpen = getMarketOpen(payload);

  const marketStatus =
    payload?.market_status ??
    (marketOpen === true
      ? "OPEN"
      : marketOpen === false
        ? "CLOSED"
        : "STATUS UNAVAILABLE");

  const unchangedCount = rows.filter(
    (row) => row.changePercent === 0
  ).length;

  const summaryGainers =
    toNumber(payload?.gainers ?? payload?.total_gainers) ??
    gainers.length;

  const summaryLosers =
    toNumber(payload?.losers ?? payload?.total_losers) ??
    losers.length;

  const serverUpdated = (() => {
    const value =
      payload?.last_updated ??
      payload?.updated_at ??
      payload?.timestamp;

    if (!value) return null;

    const date =
      typeof value === "number"
        ? new Date(value < 1e12 ? value * 1000 : value)
        : new Date(value);

    return Number.isNaN(date.getTime())
      ? null
      : date.toLocaleTimeString();
  })();

  const statusColor =
    marketOpen === true
      ? COLORS.green
      : marketOpen === false
        ? COLORS.red
        : COLORS.yellow;

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: COLORS.bg,
        color: COLORS.text,
        px: { xs: 1.5, md: 3.5 },
        py: 3,
        fontFamily: "Inter, Roboto, sans-serif",
      }}
    >
      <Box sx={{ maxWidth: 1600, mx: "auto" }}>
        {/* Header */}
        <Stack
          direction={{ xs: "column", md: "row" }}
          alignItems={{ xs: "stretch", md: "center" }}
          justifyContent="space-between"
          gap={2.5}
          sx={{ mb: 4 }}
        >
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <Avatar
              variant="rounded"
              sx={{
                width: 44,
                height: 44,
                bgcolor: "#1B2C4D",
                color: COLORS.blue,
                borderRadius: "13px",
              }}
            >
              <ShowChartRounded />
            </Avatar>

            <Box>
              <Typography sx={{ fontWeight: 800, fontSize: 18 }}>
                Trade<span style={{ color: COLORS.blue }}>Pilot</span>
              </Typography>
              <Typography variant="caption" sx={{ color: COLORS.muted }}>
                MARKET TERMINAL
              </Typography>
            </Box>
          </Stack>

          <Stack
            direction="row"
            alignItems="center"
            gap={1.25}
            flexWrap="wrap"
          >
            <TextField
              size="small"
              placeholder="Search symbol or company..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              inputProps={{ "aria-label": "Search stocks" }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchRounded sx={{ color: COLORS.muted }} />
                  </InputAdornment>
                ),
              }}
              sx={{
                width: { xs: "100%", sm: 270 },
                "& .MuiOutlinedInput-root": {
                  bgcolor: COLORS.panel,
                  color: COLORS.text,
                  borderRadius: "10px",
                  "& fieldset": { borderColor: COLORS.border },
                  "&:hover fieldset": { borderColor: "#42516B" },
                },
                "& input::placeholder": {
                  color: COLORS.muted,
                  opacity: 1,
                },
              }}
            />

            <Tooltip title="Refresh market data">
              <span>
                <IconButton
                  aria-label="Refresh market data"
                  onClick={() => loadMarketData(true)}
                  disabled={refreshing}
                  sx={{
                    bgcolor: COLORS.panel,
                    color: COLORS.text,
                    border: `1px solid ${COLORS.border}`,
                    borderRadius: "10px",
                  }}
                >
                  {refreshing ? (
                    <CircularProgress size={19} color="inherit" />
                  ) : (
                    <RefreshRounded />
                  )}
                </IconButton>
              </span>
            </Tooltip>

            <Avatar sx={{ bgcolor: "#344667", width: 38, height: 38 }}>
              T
            </Avatar>
          </Stack>
        </Stack>

        {/* Page title and market status */}
        <Stack
          direction={{ xs: "column", sm: "row" }}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", sm: "center" }}
          gap={2}
          sx={{ mb: 3 }}
        >
          <Box>
            <Typography
              sx={{
                fontSize: { xs: 27, md: 34 },
                fontWeight: 800,
                letterSpacing: "-1.1px",
              }}
            >
              Market Overview
            </Typography>

            <Typography sx={{ color: COLORS.muted, mt: 0.6, fontSize: 14 }}>
              Monitor market movement and track your favorite stocks.
            </Typography>
          </Box>

          <Stack direction="row" alignItems="center" gap={1}>
            <Box
              sx={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                bgcolor: statusColor,
                boxShadow:
                  marketOpen === true
                    ? `0 0 12px ${COLORS.green}80`
                    : "none",
              }}
            />

            <Typography
              sx={{
                color: statusColor,
                fontWeight: 750,
                fontSize: 12,
                letterSpacing: 1,
              }}
            >
              {String(marketStatus).toUpperCase()}
            </Typography>

            <Divider
              orientation="vertical"
              flexItem
              sx={{ mx: 1, borderColor: COLORS.border }}
            />

            <AccessTimeRounded sx={{ fontSize: 17, color: COLORS.muted }} />

            <Typography variant="caption" sx={{ color: COLORS.muted }}>
              {serverUpdated ||
                lastUpdated?.toLocaleTimeString() ||
                "Waiting for data"}
            </Typography>
          </Stack>
        </Stack>

        {error && (
          <Alert
            severity="error"
            action={
              <Button
                color="inherit"
                size="small"
                onClick={() => loadMarketData(true)}
              >
                Retry
              </Button>
            }
            sx={{
              mb: 2.5,
              bgcolor: "#302027",
              color: "#FFD8DE",
              "& .MuiAlert-icon": { color: COLORS.red },
            }}
          >
            {error}
          </Alert>
        )}

        {/* Summary cards */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, minmax(0, 1fr))",
              lg: "repeat(4, minmax(0, 1fr))",
            },
            gap: 2,
            mb: 3,
          }}
        >
          <StatCard
            title="Market Status"
            value={String(marketStatus).toUpperCase()}
            caption="Based on backend status"
            color={statusColor}
            icon={<AccessTimeRounded />}
            loading={loading && !payload}
          />

          <StatCard
            title="Tracked Symbols"
            value={formatNumber(rows.length)}
            caption="Symbols returned by overview API"
            color={COLORS.blue}
            icon={<ShowChartRounded />}
            loading={loading && !payload}
          />

          <StatCard
            title="Gainers"
            value={formatNumber(summaryGainers)}
            caption={`${unchangedCount} unchanged`}
            color={COLORS.green}
            icon={<TrendingUpRounded />}
            loading={loading && !payload}
          />

          <StatCard
            title="Losers"
            value={formatNumber(summaryLosers)}
            caption="Negative price movement"
            color={COLORS.red}
            icon={<TrendingDownRounded />}
            loading={loading && !payload}
          />
        </Box>

        {/* Market table and movers */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              xl: "minmax(0, 1.8fr) minmax(300px, 0.8fr)",
            },
            gap: 2.5,
            alignItems: "start",
          }}
        >
          <Panel sx={{ overflow: "hidden" }}>
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              sx={{ p: 2.5 }}
              gap={1}
            >
              <Box>
                <Typography sx={{ fontWeight: 750, fontSize: 17 }}>
                  Market Watch
                </Typography>

                <Typography variant="caption" sx={{ color: COLORS.muted }}>
                  Overview feed · {rows.length} symbols
                </Typography>
              </Box>

              <Chip
                icon={error ? <WifiOffRounded /> : <WifiRounded />}
                label={error ? "Connection error" : "API status"}
                size="small"
                sx={{
                  bgcolor: error ? "#3B2028" : "#12362F",
                  color: error ? COLORS.red : COLORS.green,
                  "& .MuiChip-icon": { color: "inherit" },
                  fontWeight: 700,
                }}
              />
            </Stack>

            <Divider sx={{ borderColor: COLORS.border }} />

            <Box sx={{ overflowX: "auto" }}>
              <Box sx={{ minWidth: 690 }}>
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: "1.3fr 1fr 0.8fr 0.9fr 95px",
                    gap: 1,
                    px: 2.5,
                    py: 1.5,
                    bgcolor: "#0D1523",
                  }}
                >
                  {["ASSET", "LAST PRICE", "CHANGE", "CHANGE %", "TREND"].map(
                    (heading) => (
                      <Typography
                        key={heading}
                        sx={{
                          color: COLORS.muted,
                          fontSize: 10,
                          fontWeight: 800,
                          letterSpacing: 0.9,
                        }}
                      >
                        {heading}
                      </Typography>
                    )
                  )}
                </Box>

                {loading && !payload ? (
                  Array.from({ length: 5 }).map((_, index) => (
                    <Box key={index} sx={{ px: 2.5, py: 2 }}>
                      <Skeleton sx={{ bgcolor: "#263247" }} />
                    </Box>
                  ))
                ) : filteredRows.length === 0 ? (
                  <Box sx={{ p: 5, textAlign: "center" }}>
                    <ShowChartRounded
                      sx={{ color: COLORS.muted, fontSize: 32, mb: 1 }}
                    />

                    <Typography fontWeight={650}>
                      {search
                        ? "No matching symbols"
                        : "No market data available"}
                    </Typography>

                    <Typography
                      variant="body2"
                      sx={{ color: COLORS.muted, mt: 0.75 }}
                    >
                      {search
                        ? "Try another ticker or company name."
                        : "Check the JSON structure returned by your overview endpoint."}
                    </Typography>
                  </Box>
                ) : (
                  filteredRows.map((row, index) => {
                    const positive = (row.changePercent ?? 0) >= 0;

                    return (
                      <Box
                        key={row.symbol}
                        sx={{
                          display: "grid",
                          gridTemplateColumns: "1.3fr 1fr 0.8fr 0.9fr 95px",
                          gap: 1,
                          alignItems: "center",
                          px: 2.5,
                          py: 1.65,
                          borderBottom:
                            index === filteredRows.length - 1
                              ? "none"
                              : `1px solid ${COLORS.border}`,
                          transition: "background 0.15s",
                          "&:hover": { bgcolor: COLORS.panelHover },
                        }}
                      >
                        <Stack
                          direction="row"
                          alignItems="center"
                          gap={1.25}
                        >
                          <Avatar
                            variant="rounded"
                            sx={{
                              width: 35,
                              height: 35,
                              borderRadius: "10px",
                              bgcolor: index % 2 ? "#202D43" : "#1A2940",
                              color: COLORS.blue,
                              fontSize: 12,
                              fontWeight: 800,
                            }}
                          >
                            {row.symbol.slice(0, 2)}
                          </Avatar>

                          <Box sx={{ minWidth: 0 }}>
                            <Typography sx={{ fontSize: 13, fontWeight: 750 }}>
                              {row.symbol}
                            </Typography>

                            <Typography
                              noWrap
                              sx={{
                                color: COLORS.muted,
                                fontSize: 11,
                                maxWidth: 120,
                              }}
                            >
                              {row.name}
                            </Typography>
                          </Box>
                        </Stack>

                        <Typography
                          sx={{
                            fontSize: 13,
                            fontWeight: 650,
                            whiteSpace: "nowrap",
                          }}
                        >
                          {money(row.price)}
                        </Typography>

                        <ChangeValue value={row.change} />

                        <ChangeValue
                          value={row.changePercent}
                          isPercent
                        />

                        <Sparkline positive={positive} seed={index + 1} />
                      </Box>
                    );
                  })
                )}
              </Box>
            </Box>

            <Divider sx={{ borderColor: COLORS.border }} />

            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              sx={{ px: 2.5, py: 1.75 }}
              gap={1}
            >
              <Typography variant="caption" sx={{ color: COLORS.muted }}>
                Data source: overview API
              </Typography>

              <Button
                size="small"
                endIcon={<RefreshRounded />}
                onClick={() => loadMarketData(true)}
                disabled={refreshing}
                sx={{ color: COLORS.blue, textTransform: "none" }}
              >
                Refresh
              </Button>
            </Stack>
          </Panel>

          {/* Movers sidebar */}
          <Stack gap={2.5}>
            <Panel sx={{ p: 2.5 }}>
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                sx={{ mb: 2.5 }}
              >
                <Box>
                  <Typography sx={{ fontWeight: 750, fontSize: 16 }}>
                    Top Gainers
                  </Typography>
                  <Typography variant="caption" sx={{ color: COLORS.muted }}>
                    Best positive movers
                  </Typography>
                </Box>

                <Avatar
                  variant="rounded"
                  sx={{
                    bgcolor: "#12362F",
                    color: COLORS.green,
                    width: 36,
                    height: 36,
                    borderRadius: "10px",
                  }}
                >
                  <KeyboardArrowUpRounded />
                </Avatar>
              </Stack>

              {gainers.slice(0, 5).map((row) => (
                <Stack
                  key={row.symbol}
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                  sx={{ py: 1.25, gap: 1 }}
                >
                  <Stack direction="row" alignItems="center" gap={1.25}>
                    <Avatar
                      sx={{
                        width: 34,
                        height: 34,
                        bgcolor: "#1C2B3C",
                        color: COLORS.green,
                        fontSize: 11,
                        fontWeight: 800,
                      }}
                    >
                      {row.symbol.slice(0, 2)}
                    </Avatar>

                    <Box>
                      <Typography sx={{ fontSize: 13, fontWeight: 750 }}>
                        {row.symbol}
                      </Typography>
                      <Typography variant="caption" sx={{ color: COLORS.muted }}>
                        {money(row.price)}
                      </Typography>
                    </Box>
                  </Stack>

                  <ChangeValue value={row.changePercent} isPercent />
                </Stack>
              ))}

              {!loading && gainers.length === 0 && (
                <Typography variant="body2" sx={{ color: COLORS.muted }}>
                  No positive movers in the current feed.
                </Typography>
              )}
            </Panel>

            <Panel sx={{ p: 2.5 }}>
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                sx={{ mb: 2.5 }}
              >
                <Box>
                  <Typography sx={{ fontWeight: 750, fontSize: 16 }}>
                    Top Losers
                  </Typography>
                  <Typography variant="caption" sx={{ color: COLORS.muted }}>
                    Biggest negative movers
                  </Typography>
                </Box>

                <Avatar
                  variant="rounded"
                  sx={{
                    bgcolor: "#3A202B",
                    color: COLORS.red,
                    width: 36,
                    height: 36,
                    borderRadius: "10px",
                  }}
                >
                  <KeyboardArrowDownRounded />
                </Avatar>
              </Stack>

              {losers.slice(0, 5).map((row) => (
                <Stack
                  key={row.symbol}
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                  sx={{ py: 1.25, gap: 1 }}
                >
                  <Stack direction="row" alignItems="center" gap={1.25}>
                    <Avatar
                      sx={{
                        width: 34,
                        height: 34,
                        bgcolor: "#33232F",
                        color: COLORS.red,
                        fontSize: 11,
                        fontWeight: 800,
                      }}
                    >
                      {row.symbol.slice(0, 2)}
                    </Avatar>

                    <Box>
                      <Typography sx={{ fontSize: 13, fontWeight: 750 }}>
                        {row.symbol}
                      </Typography>
                      <Typography variant="caption" sx={{ color: COLORS.muted }}>
                        {money(row.price)}
                      </Typography>
                    </Box>
                  </Stack>

                  <ChangeValue value={row.changePercent} isPercent />
                </Stack>
              ))}

              {!loading && losers.length === 0 && (
                <Typography variant="body2" sx={{ color: COLORS.muted }}>
                  No negative movers in the current feed.
                </Typography>
              )}
            </Panel>

            <Panel
              sx={{
                p: 2.5,
                background: "linear-gradient(135deg, #14233D 0%, #101827 80%)",
              }}
            >
              <Stack direction="row" alignItems="center" gap={1.25} mb={1.5}>
                <Avatar
                  variant="rounded"
                  sx={{
                    bgcolor: "#263B63",
                    color: COLORS.blue,
                    borderRadius: "10px",
                  }}
                >
                  <ShowChartRounded />
                </Avatar>

                <Typography sx={{ fontWeight: 750 }}>Market Feed</Typography>
              </Stack>

              <Typography
                variant="body2"
                sx={{ color: COLORS.muted, lineHeight: 1.8 }}
              >
                Market data is supplied by your configured backend. Confirm
                that the feed is current before using it for trading decisions.
                The chart lines are illustrative, not historical price data.
              </Typography>

              <Divider sx={{ my: 2, borderColor: COLORS.border }} />

              <Stack direction="row" justifyContent="space-between" gap={1}>
                <Typography variant="caption" sx={{ color: COLORS.muted }}>
                  Last successful fetch
                </Typography>

                <Typography variant="caption" fontWeight={700}>
                  {lastUpdated ? lastUpdated.toLocaleTimeString() : "—"}
                </Typography>
              </Stack>
            </Panel>
          </Stack>
        </Box>

        <Typography
          sx={{
            color: "#62718A",
            fontSize: 11,
            textAlign: "center",
            mt: 4,
            pb: 1,
          }}
        >
          TRADEPILOT · MARKET DATA FOR INFORMATIONAL PURPOSES
        </Typography>
      </Box>
    </Box>
  );
}
