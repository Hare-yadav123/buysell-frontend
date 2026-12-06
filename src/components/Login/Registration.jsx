import React, { useState } from "react";
import {
    Avatar,
    Box,
    Button,
    CircularProgress,
    Container,
    Paper,
    Snackbar,
    Alert,
    TextField,
    Typography,
    InputAdornment,
    IconButton
} from "@mui/material";

import PersonAddIcon from "@mui/icons-material/PersonAdd";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";

import { useNavigate } from "react-router-dom";
import axios from "axios";
export default function Register() {

    const navigate = useNavigate();

    const [form, setForm] = useState({
        username: "",
        email: "",
        password: "",
    });

    const [loading, setLoading] = useState(false);

    const [showPassword, setShowPassword] = useState(false);

    const [success, setSuccess] = useState(false);

    const [error, setError] = useState("");

    const handleChange = (e) => {

        setForm({
            ...form,
            [e.target.name]: e.target.value,
        });

    };

    const handleSubmit = async (e) => {

        e.preventDefault();

        setLoading(true);

        setError("");

        try {

            await axios.post("http://127.0.0.1:8000/api/register", form);

            setSuccess(true);

            setTimeout(() => {

                navigate("/login");

            }, 1500);

        } catch (err) {

            if (err.response) {

                setError(err.response.data.detail || "Registration Failed");

            } else {

                setError("Server Not Responding");

            }

        }

        setLoading(false);

    };

    return (

        <Container maxWidth="sm">

            <Paper
                elevation={5}
                sx={{
                    mt: 8,
                    p: 5,
                    borderRadius: 4,
                }}
            >

                <Box
                    display="flex"
                    justifyContent="center"
                >

                    <Avatar
                        sx={{
                            bgcolor: "primary.main",
                            width: 60,
                            height: 60
                        }}
                    >

                        <PersonAddIcon />

                    </Avatar>

                </Box>

                <Typography
                    variant="h4"
                    align="center"
                    mt={2}
                    mb={3}
                >
                    Create Account
                </Typography>

                {error &&

                    <Alert severity="error">

                        {error}

                    </Alert>

                }

                <Box
                    component="form"
                    mt={2}
                    onSubmit={handleSubmit}
                >

                    <TextField
                        fullWidth
                        margin="normal"
                        label="Username"
                        name="username"
                        value={form.username}
                        onChange={handleChange}
                        required
                    />

                    <TextField
                        fullWidth
                        margin="normal"
                        label="Email"
                        name="email"
                        type="email"
                        value={form.email}
                        onChange={handleChange}
                        required
                    />

                    <TextField
                        fullWidth
                        margin="normal"
                        label="Password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        value={form.password}
                        onChange={handleChange}
                        required
                        InputProps={{
                            endAdornment: (
                                <InputAdornment position="end">

                                    <IconButton
                                        onClick={() =>
                                            setShowPassword(!showPassword)
                                        }
                                    >
                                        {
                                            showPassword ?
                                                <VisibilityOff />
                                                :
                                                <Visibility />
                                        }
                                    </IconButton>

                                </InputAdornment>
                            ),
                        }}
                    />

                    <Button
                        fullWidth
                        variant="contained"
                        sx={{ mt: 3 }}
                        size="large"
                        type="submit"
                    >

                        {
                            loading ?

                                <CircularProgress
                                    color="inherit"
                                    size={25}
                                />

                                :

                                "Register"

                        }

                    </Button>

                </Box>

            </Paper>

            <Snackbar
                open={success}
                autoHideDuration={2000}
            >

                <Alert severity="success">

                    Registration Successful

                </Alert>

            </Snackbar>

        </Container>

    );

}