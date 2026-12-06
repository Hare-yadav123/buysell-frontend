import React from 'react';
import { Card, CardContent, Typography, Grid, Button } from '@mui/material';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import StopIcon from '@mui/icons-material/Stop';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import SettingsIcon from '@mui/icons-material/Settings';

const QuickActions = () => {
  return (
    <Card elevation={2} sx={{ borderRadius: 2, mb: 4 }}>
      <CardContent>
        <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
          Quick Actions
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={6} sm={3}>
            <Button 
              fullWidth 
              variant="contained" 
              color="success" 
              startIcon={<PlayArrowIcon />}
              disableElevation
            >
              Start All Bots
            </Button>
          </Grid>
          <Grid item xs={6} sm={3}>
            <Button 
              fullWidth 
              variant="contained" 
              color="error" 
              startIcon={<StopIcon />}
              disableElevation
            >
              Panic Sell & Stop
            </Button>
          </Grid>
          <Grid item xs={6} sm={3}>
            <Button 
              fullWidth 
              variant="outlined" 
              color="primary" 
              startIcon={<AccountBalanceWalletIcon />}
            >
              Deposit Funds
            </Button>
          </Grid>
          <Grid item xs={6} sm={3}>
            <Button 
              fullWidth 
              variant="outlined" 
              color="secondary" 
              startIcon={<SettingsIcon />}
            >
              Bot Settings
            </Button>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
};

export default QuickActions;