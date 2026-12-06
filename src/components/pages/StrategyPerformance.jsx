import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  CircularProgress,
  Box,
} from "@mui/material";

const StrategyPerformance = () => {
  const [strategies, setStrategies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchStrategies = async () => {

    try {
      setLoading(true);
      const token = localStorage.getItem("access_token");
      console.log("stratgy token",token);
      const response = await axios.get(
        "http://127.0.0.1:8000/api/dashboard",
        
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
         
        }
      );

      // console.log("Dashboard Response:", response.data.strategy);
      setStrategies([response?.data?.strategy]);
    } catch (err) {
      console.error("Strategy API Error:", err);
      setError("Failed to load strategy data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStrategies();
  }, []);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" py={4}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Typography color="error" align="center">
        {error}
      </Typography>
    );
  }

  return (
    <Card elevation={2} sx={{ borderRadius: 2, mb: 4 }}>
      <CardContent>
        <Typography
          variant="h6"
          sx={{ mb: 2, fontWeight: "bold" }}
        >
          Strategy Performance
        </Typography>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>
                  <b>Strategy Name</b>
                </TableCell>

                <TableCell>
                  <b>Last Signal</b>
                </TableCell>

                <TableCell>
                  <b>Win Rate</b>
                </TableCell>

                <TableCell>
                  <b>Total Signals</b>
                </TableCell>

                <TableCell>
                  <b>Status</b>
                </TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {strategies.length >= 0 ? (
                strategies.map((strategy,index) => (
                  // console.log("strategy map",strategy),
                  <TableRow key={index} hover>
                    <TableCell>
                      {strategy?.strategy_name ?? "-"}
                    </TableCell>

                    <TableCell>
                      {strategy?.last_signal ?? "-"}
                    </TableCell>

                    <TableCell>
                      {strategy?.running ? "Yes" : "No"}
                    </TableCell>

                    <TableCell
                      sx={{
                        color:
                          Number(strategy?.total_signals) > 0
                            ? "success.main"
                            : "error.main",
                        fontWeight: "bold",
                      }}
                    >
                      ${strategy?.total_signals}
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={strategy?.status }
                        color={
                          strategy?.status === "Running"
                            ? "success"
                            : "default"
                        }
                        size="small"
                        variant="outlined"
                      />
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    align="center"
                  >
                    No Strategy Found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </CardContent>
    </Card>
  );
};

export default StrategyPerformance;