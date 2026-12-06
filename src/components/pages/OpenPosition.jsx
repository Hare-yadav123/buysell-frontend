import React from 'react';
import { 
  Card, CardContent, Typography, Table, TableBody, TableCell, 
  TableContainer, TableHead, TableRow, Chip, Button, Box
} from '@mui/material';

// Dummy data for open positions
const openPositionsData = [
  { symbol: 'BTC/USDT', side: 'LONG', leverage: '10x', entryPrice: '$63,100.00', currentPrice: '$64,230.50', pnl: '+$1,130.50', pnlPercent: '+1.79%' },
  { symbol: 'ETH/USDT', side: 'SHORT', leverage: '5x', entryPrice: '$3,500.00', currentPrice: '$3,450.20', pnl: '+$249.00', pnlPercent: '+1.42%' },
  { symbol: 'SOL/USDT', side: 'LONG', leverage: '10x', entryPrice: '$150.00', currentPrice: '$145.80', pnl: '-$42.00', pnlPercent: '-2.80%' },
];

const OpenPositions = () => {
  return (
    <Card elevation={2} sx={{ borderRadius: 2, mb: 4 }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
            Open Positions
          </Typography>
          <Button variant="outlined" color="error" size="small">
            Close All
          </Button>
        </Box>
        <TableContainer>
          <Table size="medium">
            <TableHead sx={{ backgroundColor: 'background.default' }}>
              <TableRow>
                <TableCell><b>Symbol</b></TableCell>
                <TableCell><b>Side</b></TableCell>
                <TableCell><b>Entry Price</b></TableCell>
                <TableCell><b>Mark Price</b></TableCell>
                <TableCell><b>Unrealized PnL</b></TableCell>
                <TableCell align="right"><b>Action</b></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {openPositionsData.map((row, index) => {
                const isProfit = row.pnl.startsWith('+');
                return (
                  <TableRow key={index} hover>
                    <TableCell sx={{ fontWeight: 'bold' }}>
                      {row.symbol} <Chip label={row.leverage} size="small" sx={{ ml: 1, height: 20, fontSize: '0.7rem' }} />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ 
                        color: row.side === 'LONG' ? 'success.main' : 'error.main', 
                        fontWeight: 'bold' 
                      }}>
                        {row.side}
                      </Typography>
                    </TableCell>
                    <TableCell>{row.entryPrice}</TableCell>
                    <TableCell>{row.currentPrice}</TableCell>
                    <TableCell>
                      <Typography sx={{ color: isProfit ? 'success.main' : 'error.main', fontWeight: 'bold' }}>
                        {row.pnl} ({row.pnlPercent})
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Button variant="contained" color="error" size="small" disableElevation>
                        Close
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </CardContent>
    </Card>
  );
};

export default OpenPositions;