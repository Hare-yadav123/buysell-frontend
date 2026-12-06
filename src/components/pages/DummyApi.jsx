// apiService.js
// Ye function mock latency create karta hai (e.g., 1 second)
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const fetchMarketOverview = async () => {
  await delay(1000); // Simulating network delay
  return [
    { symbol: 'BTC/USDT', price: '$64,230.50', change: '+2.4%', isPositive: true },
    { symbol: 'ETH/USDT', price: '$3,450.20', change: '+1.8%', isPositive: true },
    // ... baki data
  ];
};

export const fetchOpenPositions = async () => {
  await delay(1200);
  return [
    { symbol: 'BTC/USDT', side: 'LONG', leverage: '10x', entryPrice: '$63,100', pnl: '+$1,130', isProfit: true },
    // ... baki data
  ];
};

// Aap real API aane par inhe axios.get('/api/positions') se replace kar denge