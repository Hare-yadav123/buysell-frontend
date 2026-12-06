import React, { useState } from "react";
import {
    Container,
    Paper,
    Typography,
    TextField,
    Button,
    Box,
    Alert,
    CircularProgress
} from "@mui/material";

import { useNavigate } from "react-router-dom";
import axios from "axios";

export default function Login() {

    const navigate = useNavigate();

    const [email, setEmail] = useState("");

    const [password, setPassword] = useState("");

    const [loading, setLoading] = useState(false);

    const [error, setError] = useState("");

    const login = async (e) => {

        e.preventDefault();

        setLoading(true);

        setError("");

        try {
            // const token = localStorage.setItem("access_token");
            // console.log("token",token);
            const response = await axios.post(
                "http://127.0.0.1:8000/api/login/",
                {
                    email,
                    password
                }
            );

            console.log("login data",response.data);
            localStorage.setItem("access_token", response.data.data.access_token);
           
            localStorage.setItem("refresh_token", response.data.data.refresh_token);
            console.log(localStorage.getItem("access_token"));
            navigate("/dashboard");

        }catch (err) {

            setError("Invalid Email or Password");

        }

        setLoading(false);
    };

    return (

        <Container maxWidth="sm">

            <Paper elevation={4}
                sx={{
                    p:4,
                    mt:10
                }}
            >

                <Typography
                    variant="h4"
                    align="center"
                    gutterBottom
                >
                    Login
                </Typography>

                {error &&

                    <Alert severity="error">
                        {error}
                    </Alert>

                }

                <Box
                    component="form"
                    onSubmit={login}
                    sx={{mt:3}}
                >

                    <TextField

                        fullWidth

                        label="Email"

                        value={email}

                        onChange={(e)=>setEmail(e.target.value)}

                        margin="normal"

                    />

                    <TextField

                        fullWidth

                        type="password"

                        label="Password"

                        value={password}

                        onChange={(e)=>setPassword(e.target.value)}

                        margin="normal"

                    />

                    <Button

                        fullWidth

                        variant="contained"

                        type="submit"

                        sx={{mt:3}}

                    >

                        {
                            loading ?
                            <CircularProgress size={22}/>
                            :
                            "Login"
                        }

                    </Button>

                </Box>

            </Paper>

        </Container>
    );

}