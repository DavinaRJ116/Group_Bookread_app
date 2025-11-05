import { useState } from "react";
import {
  Box,
  Button,
  Typography,
  Link,
  FormControl,
  Input,
  InputAdornment,
} from "@mui/material";
import Alert from "@mui/material/Alert";
import { Person, Lock, MenuBook, Login } from "@mui/icons-material";
import client from "../../api/client";
import { useNavigate } from "react-router-dom";

const LoginPage = () => {
  // intial states
  // Manage form input values
  const [formData, setFormData] = useState({ username: "", password: "" });

  // Manage success/error messages
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // For navigation after successful login
  const navigate = useNavigate();

  // Updates state when user types for error handling
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  // Handles login form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      console.log("🔄 Sending login request with:", formData.username);

      // ✅Make POST request to Django endpoint
      const response = await client.post("api/auth/login/", {
        username: formData.username,
        password: formData.password,
      });

      console.log("Backend Response:", response.data);

      // Check if backend confirmed successful login
      if (response.data.message === "Login successful") {
        console.log("🎉 Login successful for user:", formData.username);

        // Save username locally (optional)-------
        localStorage.setItem("username", formData.username);

        // save token if backend sends it (optional) -------
        if (response.data.access) {
          localStorage.setItem("accessToken", response.data.access);
        }

        // Show visual confirmation
        setSuccess("Login successful! Redirecting to home...");

        // Redirect to home after 1 second
        setTimeout(() => navigate("/home"), 1000);
      } else {
        console.warn("⚠️ Unexpected login response:", response.data);
        setError("Unexpected response from server.");
      }
    } catch (err) {
      console.error("❌ Login failed:", err);
      if (err.response && err.response.status === 401) {
        setError("Invalid username or password.");
      } else if (err.response && err.response.status === 404) {
        setError("Login endpoint not found. Check your Django URL path.");
      } else {
        setError("Something went wrong. Please try again later.");
      }
    }
  };

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100vh",
        background: "linear-gradient(135deg, #08B3E5 30%, #22E4AC 90%)",
        color: "#ffffff",
      }}
    >
      {/* 🔹 App Header */}
      <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
        <MenuBook sx={{ fontSize: 40, mr: 1, color: "#fff" }} />
        <Typography variant="h3" fontWeight="bold">
          Group Book Reading Club
        </Typography>
      </Box>

      {/* 🔹 Login Heading */}
      <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
        <Login sx={{ fontSize: 30, mr: 1 }} />
        <Typography variant="h5" fontWeight="bold">
          Login
        </Typography>
      </Box>

      {/* 🔹 Alerts */}
      {success && (
        <Alert severity="success" sx={{ mb: 2, width: "300px" }}>
          {success}
        </Alert>
      )}
      {error && (
        <Alert severity="error" sx={{ mb: 2, width: "300px" }}>
          {error}
        </Alert>
      )}

      {/* 🔹 Login Form */}
      <Box
        component="form"
        onSubmit={handleSubmit}
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 2,
          width: "300px",
          backgroundColor: "rgba(255, 255, 255, 0.8)",
          p: 3,
          borderRadius: 2,
          boxShadow: 3,
        }}
      >
        {/* Username Input */}
        <FormControl fullWidth margin="normal" variant="outlined">
          <Input
            required
            name="username"
            placeholder="Username"
            value={formData.username}
            onChange={handleChange}
            startAdornment={
              <InputAdornment position="start">
                <Person />
              </InputAdornment>
            }
          />
        </FormControl>

        {/* Password Input */}
        <FormControl fullWidth margin="normal" variant="outlined">
          <Input
            required
            name="password"
            type="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            startAdornment={
              <InputAdornment position="start">
                <Lock />
              </InputAdornment>
            }
          />
        </FormControl>

        {/* Login Button */}
        <Button
          type="submit"
          variant="contained"
          sx={{
            backgroundImage: "linear-gradient(135deg, #08B3E5 30%, #22E4AC 90%)",
            color: "#fff",
          }}
        >
          Login
        </Button>

        {/* Signup Link */}
        <Typography mt={2} color="grey">
          Don’t have an account?{" "}
          <Link href="/signup" underline="hover" color="primary">
            Sign Up
          </Link>
        </Typography>
      </Box>
    </Box>
  );
};

export default LoginPage;
