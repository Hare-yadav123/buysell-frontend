
import axios from "axios";

const API_BASE_URL = (
  process.env.REACT_APP_API_URL || "http://127.0.0.1:8000"
).replace(/\/+$/, "");

export const MARKET_OVERVIEW_URL = `${API_BASE_URL}/api/market/overview/`;


export const DEMO_STOCKS = [
  {
    symbol: "AAPL",
    name: "Apple Inc.",
    price: 245.0,
    change: 2.5,
    changePercent: 1.03,
    open: 242.5,
    high: 246.8,
    low: 241.7,
    previousClose: 242.5,
    volume: 52000000,
    sector: "Technology",
  },
  {
    symbol: "MSFT",
    name: "Microsoft Corporation",
    price: 510.0,
    change: 3.2,
    changePercent: 0.63,
    open: 507.0,
    high: 512.4,
    low: 505.8,
    previousClose: 506.8,
    volume: 22000000,
    sector: "Technology",
  },
  {
    symbol: "NVDA",
    name: "NVIDIA Corporation",
    price: 180.0,
    change: -1.8,
    changePercent: -0.99,
    open: 182.0,
    high: 183.5,
    low: 178.9,
    previousClose: 181.8,
    volume: 41000000,
    sector: "Semiconductors",
  },
  {
    symbol: "AMZN",
    name: "Amazon.com Inc.",
    price: 225.0,
    change: 1.5,
    changePercent: 0.67,
    open: 223.0,
    high: 226.5,
    low: 222.2,
    previousClose: 223.5,
    volume: 26000000,
    sector: "Consumer & Retail",
  },
  {
    symbol: "TSLA",
    name: "Tesla Inc.",
    price: 440.0,
    change: -5.0,
    changePercent: -1.12,
    open: 446.0,
    high: 448.0,
    low: 437.5,
    previousClose: 445.0,
    volume: 35000000,
    sector: "Automotive",
  },
  {
    symbol: "GOOGL",
    name: "Alphabet Inc.",
    price: 250.0,
    change: 2.0,
    changePercent: 0.81,
    open: 248.0,
    high: 251.2,
    low: 247.3,
    previousClose: 248.0,
    volume: 18000000,
    sector: "Communication Services",
  },
];

const getAuthHeaders = () => {
  const token = localStorage.getItem("access_token");

  return {
    Accept: "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

function findRows(payload) {
  if (Array.isArray(payload)) return payload;

  if (!payload || typeof payload !== "object") return [];

  const possibleKeys = [
    "ticks",
    "all_ticks",
    "market_data",
    "stocks",
    "watchlist",
    "results",
    "prices",
    "data",
  ];

  for (const key of possibleKeys) {
    const value = payload[key];

    if (Array.isArray(value)) return value;

    if (value && typeof value === "object") {
      const nestedRows = findRows(value);
      if (nestedRows.length) return nestedRows;
    }
  }

  // API kabhi { "RELIANCE": {...}, "TCS": {...} } bhi return kar sakti hai.
  const entries = Object.entries(payload).filter(
    ([key, value]) =>
      value &&
      typeof value === "object" &&
      !Array.isArray(value) &&
      (value.symbol || value.price != null || value.last_price != null)
  );

  return entries.map(([symbol, value]) => ({
    symbol,
    ...value,
  }));
}

function toNumber(value) {
  if (value === null || value === undefined || value === "") return null;

  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

export function normalizeStock(row, fallbackSymbol = "") {
  if (!row || typeof row !== "object") return null;

  const symbol = String(
    row.symbol || row.ticker || row.tradingsymbol || fallbackSymbol
  ).toUpperCase();

  const price = toNumber(
    row.price ?? row.current_price ?? row.last_price ?? row.ltp ?? row.c
  );

  // Price ke bina row ko valid market quote nahi maanenge.
  if (!symbol || price === null) return null;

  const change = toNumber(row.change ?? row.net_change ?? row.d) ?? 0;
  const explicitPercent = toNumber(
    row.change_percent ?? row.changePercent ?? row.percent_change ?? row.dp
  );

  const previousClose = toNumber(
    row.previousClose ?? row.previous_close ?? row.prev_close
  );

  const changePercent =
    explicitPercent ??
    (previousClose && previousClose !== 0
      ? (change / previousClose) * 100
      : 0);

  return {
    symbol,
    name: row.name || row.company_name || row.company || symbol,
    price,
    change,
    changePercent,
    open: toNumber(row.open ?? row.open_price ?? row.o),
    high: toNumber(row.high ?? row.high_price ?? row.h),
    low: toNumber(row.low ?? row.low_price ?? row.l),
    previousClose,
    volume: toNumber(row.volume ?? row.traded_volume ?? row.v),
    sector: row.sector || row.industry || "—",
    timestamp: row.timestamp ?? row.updated_at ?? row.time ?? null,
    history:
      row.history ??
      row.historical_prices ??
      row.chart_data ??
      row.candles ??
      [],
  };
}

export async function getMarketOverview() {
  const response = await axios.get(MARKET_OVERVIEW_URL, {
    headers: getAuthHeaders(),
    timeout: 12000,
  });

  const payload = response.data;
  const rawRows = findRows(payload);

  const stocks = rawRows
    .map((row) => normalizeStock(row))
    .filter(Boolean);

  return {
    payload,
    stocks,
    // Market data tabhi LIVE hogi jab API se valid stock prices milenge.
    source: stocks.length > 0 ? "LIVE" : "DEMO",
  };
}

export function getDemoStocks() {
  return DEMO_STOCKS.map((stock) => ({
    ...stock,
    history: [],
    timestamp: null,
  }));
}

export function getApiErrorMessage(error) {
  if (error.response?.status === 401) {
    return "Authentication required. Please sign in again if your API requires a token.";
  }

  if (error.response?.status === 403) {
    return "The API denied access to market data.";
  }

  if (error.response?.status === 404) {
    return "Market overview endpoint was not found. Check your FastAPI route.";
  }

  if (error.code === "ECONNABORTED") {
    return "Market API timed out.";
  }

  if (!error.response) {
    return "Cannot connect to the market API. Showing demo data.";
  }

  return error.response.data?.detail || `Market API error (${error.response.status}).`;
}
