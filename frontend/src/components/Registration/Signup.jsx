// This component handles user sign-up functionality, allowing new users to register

import { useState } from "react";
import {
  Box,
  Button,
  Typography,
  Alert,
  InputAdornment,
  FormControl,
  Input,
} from "@mui/material";
import {
  MenuBook,
  Person,
  Email,
  Lock,
  AppRegistrationRounded,
} from "@mui/icons-material";
import { useNavigate } from "react-router";
import axios from "axios";

const SignUpPage = () => {
  // Initial state
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  // Handle user signup
  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    console.log("📝 Signup form submitted with data:");
    console.log({
      username,
      email,
      password,
      confirmPassword,
    });

    // Check if passwords match
    if (password !== confirmPassword) {
      console.warn("⚠️ Passwords do not match!");
      setError("Passwords do not match.");
      return;
    }

    try {
      console.log("🚀 Sending signup request to backend...");

      const response = await axios.post("http://localhost:8000/api/api/auth/register/", {
        username,
        email,
        password1: password, // ✅ Django expects password1
        password2: confirmPassword, // ✅ Django expects password2
        role: "member",
      });

      console.log("✅ Signup response:", response);

      if (response.status === 201 || response.status === 200) {
        console.log("🎉 Signup successful! Redirecting to login page...");
        setSuccess("Signup successful! Redirecting to the login page...");
        setTimeout(() => navigate("/"), 1000);
      }
    } catch (err) {
      console.error("❌ Signup failed:", err);

      if (err.response && err.response.data) {
        const errorData = err.response.data;
        console.log("⚠️ Error details from backend:", errorData);

        if (errorData.username) {
          setError(errorData.username[0]);
        } else if (errorData.email) {
          setError(errorData.email[0]);
        } else if (errorData.password1) {
          setError(errorData.password1[0]);
        } else if (errorData.password2) {
          setError(errorData.password2[0]);
        } else {
          setError("Signup failed. Please check your details and try again.");
        }
      } else {
        setError("Signup failed. Please try again.");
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
      {/* Page header with logo and title */}
      <Box sx={{ display: "flex", alignItems: "center", mb: 3, textAlign: "center" }}>
        <MenuBook sx={{ fontSize: 40, mr: 1, color: "#fff" }} />
        <Typography variant="h3" fontWeight="bold">
          Group Book Reading Club
        </Typography>
      </Box>

      {/* Sign-up title */}
      <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
        <AppRegistrationRounded sx={{ fontSize: 30, mr: 1 }} />
        <Typography variant="h5" fontWeight="bold">
          Sign Up
        </Typography>
      </Box>

      {/* Success message */}
      {success && (
        <Alert severity="success" sx={{ mb: 2, width: "300px" }}>
          {success}
        </Alert>
      )}

      {/* Error message */}
      {error && (
        <Alert severity="error" sx={{ mb: 2, width: "300px" }}>
          {error}
        </Alert>
      )}

      {/* Sign-up form */}
      <Box
        component="form"
        onSubmit={handleSignup}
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
        {/* Username input field */}
        <FormControl fullWidth margin="normal" variant="outlined">
          <Input
            required
            name="username"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            startAdornment={
              <InputAdornment position="start">
                <Person />
              </InputAdornment>
            }
          />
        </FormControl>

        {/* Email input field */}
        <FormControl fullWidth margin="normal" variant="outlined">
          <Input
            required
            name="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            startAdornment={
              <InputAdornment position="start">
                <Email />
              </InputAdornment>
            }
          />
        </FormControl>

        {/* Password input field */}
        <FormControl fullWidth margin="normal" variant="outlined">
          <Input
            required
            name="password"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            startAdornment={
              <InputAdornment position="start">
                <Lock />
              </InputAdornment>
            }
          />
        </FormControl>

        {/* Confirm Password input field */}
        <FormControl fullWidth margin="normal" variant="outlined">
          <Input
            required
            name="confirmPassword"
            type="password"
            placeholder="Confirm Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            startAdornment={
              <InputAdornment position="start">
                <Lock />
              </InputAdornment>
            }
          />
        </FormControl>

        {/* Sign Up button */}
        <Button
          type="submit"
          variant="contained"
          sx={{
            backgroundImage: "linear-gradient(135deg, #08B3E5 30%, #22E4AC 90%)",
            color: "#fff",
          }}
        >
          Sign Up
        </Button>

        {/* Back to Login button */}
        <Button
          variant="text"
          color="primary"
          onClick={() => {
            console.log("↩️ Back to Login clicked");
            navigate("/");
          }}
        >
          Back to Login
        </Button>
      </Box>
    </Box>
  );
};

export default SignUpPage;
