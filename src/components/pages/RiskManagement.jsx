import React, { useEffect, useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Grid,
  Box,
  Switch,
  FormControlLabel,
  Slider,
  TextField,
  Button,
  CircularProgress,
  Alert,
} from '@mui/material';
import axios from 'axios';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';

const API_URL = 'http://127.0.0.1:8000/api/getrisk';

const RiskManagement = () => {
  // ==========================================
  // RISK SETTINGS
  // ==========================================

  const [autoTrading, setAutoTrading] = useState(true);

  const [dailyLossLimit, setDailyLossLimit] = useState(5000);

  const [maxPositions, setMaxPositions] = useState(20);

  const [orderSize, setOrderSize] = useState(100);

  const [maxPositionSize, setMaxPositionSize] = useState(1000);

  // ==========================================
  // UI STATES
  // ==========================================

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // ==========================================
  // GET RISK SETTINGS
  // ==========================================

  useEffect(() => {
    const fetchRiskSettings = async () => {
      try {
        setLoading(true);
        setError('');

        const token = localStorage.getItem('access_token');

        const response = await axios.get('http://127.0.0.1:8000/api/getrisk' ,{
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        });
        if (!response.ok) {
          throw new Error(
            `Failed to fetch risk settings: ${response.status}`
          );
        }

        const result = await response.json();

        console.log('Risk API Response:', result);

        // Agar response {data: {...}} ke form me hai
        const risk = result.data || result;

        // ==========================================
        // SET API VALUES INTO REACT STATE
        // ==========================================

        setAutoTrading(
          risk.auto_trading_enabled ?? true
        );

        setDailyLossLimit(
          risk.max_daily_loss ?? 5000
        );

        setMaxPositions(
          risk.max_positions ?? 20
        );

        setOrderSize(
          risk.order_size ?? 100
        );

        setMaxPositionSize(
          risk.max_position_size ?? 1000
        );

      } catch (err) {
        console.error('Risk API Error:', err);

        setError(
          err.message || 'Unable to load risk settings'
        );

      } finally {
        setLoading(false);
      }
    };

    fetchRiskSettings();

  }, []);

  // ==========================================
  // SAVE RISK SETTINGS
  // ==========================================

  const handleSave = async () => {
    try {
      setSaving(true);
      setError('');
      setSuccess('');

      const token = localStorage.getItem('access_token');

      const payload = {
        auto_trading_enabled: autoTrading,
        max_daily_loss: Number(dailyLossLimit),
        max_positions: Number(maxPositions),
        order_size: Number(orderSize),
        max_position_size: Number(maxPositionSize),
      };

      console.log('Sending Risk Settings:', payload);

      const response = await axios.put(
        'http://127.0.0.1:8000/api/setrisk',
        payload,
        {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log('Save Risk Response:', response.data);

      setSuccess('Risk settings saved successfully');

    } catch (err) {
      console.error('Save Risk Error:', err);

      console.error('Backend Error:', err.response?.data);

      setError(
        err.response?.data?.detail ||
        err.message ||
        'Unable to save risk settings'
      );

    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <Card
        elevation={2}
        sx={{
          borderRadius: 2,
          mb: 4,
          borderTop: '4px solid',
          borderColor: 'warning.main',
        }}
      >
        <CardContent>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              py: 4,
            }}
          >
            <CircularProgress />
          </Box>
        </CardContent>
      </Card>
    );
  }

  // ==========================================
  // UI
  // ==========================================

  return (
    <Card
      elevation={2}
      sx={{
        borderRadius: 2,
        mb: 4,
        borderTop: '4px solid',
        borderColor: 'warning.main',
      }}
    >
      <CardContent>

        {/* =====================================
          HEADER
        ====================================== */}

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            mb: 3,
          }}
        >
          <WarningAmberIcon
            color="warning"
            sx={{ mr: 1 }}
          />

          <Typography
            variant="h6"
            sx={{
              fontWeight: 'bold',
            }}
          >
            Risk Management
          </Typography>
        </Box>

        {/* =====================================
            ERROR MESSAGE
        ====================================== */}

        {error && (
          <Alert
            severity="error"
            sx={{ mb: 2 }}
          >
            {error}
          </Alert>
        )}

        {/* =====================================
            SUCCESS MESSAGE
        ====================================== */}

        {success && (
          <Alert
            severity="success"
            sx={{ mb: 2 }}
          >
            {success}
          </Alert>
        )}

        <Grid container spacing={4}>

          {/* =====================================
              LEFT SIDE
          ====================================== */}

          <Grid item xs={12} md={6}>

            {/* AUTO TRADING */}

            <Box sx={{ mb: 4 }}>

              <FormControlLabel
                control={
                  <Switch
                    checked={autoTrading}
                    onChange={(e) =>
                      setAutoTrading(
                        e.target.checked
                      )
                    }
                    color={
                      autoTrading
                        ? 'success'
                        : 'error'
                    }
                  />
                }
                label={
                  <Typography
                    sx={{
                      fontWeight: 'bold',
                      color: autoTrading
                        ? 'success.main'
                        : 'error.main',
                    }}
                  >
                    {autoTrading
                      ? 'Global Auto-Trading: ACTIVE'
                      : 'Global Auto-Trading: STOPPED'}
                  </Typography>
                }
              />

              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 1 }}
              >
                Toggle this to instantly halt all
                new trades across all strategies.
              </Typography>

            </Box>

            {/* DAILY LOSS LIMIT */}

            <Box sx={{ mb: 4 }}>

              <Typography gutterBottom>
                Maximum Daily Loss:{' '}
                <b>{dailyLossLimit}</b>
              </Typography>

              <Slider
                value={dailyLossLimit}
                onChange={(e, newValue) =>
                  setDailyLossLimit(newValue)
                }
                step={100}
                min={500}
                max={10000}
                marks
                valueLabelDisplay="auto"
                color="error"
              />

              <Typography
                variant="caption"
                color="text.secondary"
              >
                Maximum loss allowed in a single
                trading day.
              </Typography>

            </Box>

            {/* MAX POSITIONS */}

            <Box>

              <Typography gutterBottom>
                Maximum Open Positions:{' '}
                <b>{maxPositions}</b>
              </Typography>

              <Slider
                value={maxPositions}
                onChange={(e, newValue) =>
                  setMaxPositions(newValue)
                }
                step={1}
                min={1}
                max={50}
                marks
                valueLabelDisplay="auto"
                color="primary"
              />

              <Typography
                variant="caption"
                color="text.secondary"
              >
                Maximum number of open positions
                allowed at one time.
              </Typography>

            </Box>

          </Grid>

          {/* =====================================
              RIGHT SIDE
          ====================================== */}

          <Grid item xs={12} md={6}>

            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
              }}
            >

              {/* ORDER SIZE */}

              <TextField
                label="Order Size"
                variant="outlined"
                value={orderSize}
                onChange={(e) =>
                  setOrderSize(e.target.value)
                }
                size="small"
                type="number"
                fullWidth
                helperText="Default size for a new order"
              />

              {/* MAX POSITION SIZE */}

              <TextField
                label="Max Position Size"
                variant="outlined"
                value={maxPositionSize}
                onChange={(e) =>
                  setMaxPositionSize(
                    e.target.value
                  )
                }
                size="small"
                type="number"
                fullWidth
                helperText="Maximum size allowed for a position"
              />

              {/* AUTO TRADING STATUS */}

              <Box
                sx={{
                  p: 2,
                  borderRadius: 1,
                  backgroundColor: autoTrading
                    ? 'success.light'
                    : 'error.light',
                }}
              >

                <Typography
                  variant="body2"
                  sx={{
                    fontWeight: 600,
                  }}
                >
                  Risk Validation Status
                </Typography>

                <Typography
                  variant="body2"
                  sx={{ mt: 0.5 }}
                >
                  {autoTrading
                    ? 'Orders can be validated and executed.'
                    : 'New orders are currently blocked.'}
                </Typography>

              </Box>

              {/* SAVE */}

              <Button
                variant="contained"
                color="primary"
                disableElevation
                sx={{ mt: 1 }}
                onClick={handleSave}
                disabled={saving}
              >
                {saving
                  ? 'Saving...'
                  : 'Save Risk Settings'}
              </Button>

            </Box>

          </Grid>

        </Grid>

      </CardContent>
    </Card>
  );
};

export default RiskManagement;