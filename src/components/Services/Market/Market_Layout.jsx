
import { Box } from "@mui/material";
import MarketOverview from "./Market_overview.jsx";
import MarketDataChart from "./MarketDataChart.jsx";
import StockDataDetails from "./StockDataDetails.jsx";

const MarketLayout = () => {
  return (
    <Box
      component="main"
      sx={{
        minHeight: "100vh",
        width: "100%",
        bgcolor: "#080D18",
        color: "#F1F5F9",
        overflowX: "hidden",
      }}
    >
      <Box
        sx={{
          marginTop: 10,
          width: "100%",
          maxWidth: 1800,
          mx: "auto",
          p: { xs: 1.5, sm: 2.5, lg: 3 },
        }}
      >
        {/* 1. Market summary and market status */}
        <MarketOverview />

        {/* 2. Price chart and market movement */}
        <MarketDataChart />

        {/* 3. Detailed stock information */}
        <StockDataDetails />
      </Box>
    </Box>
  );
};

export default MarketLayout;
