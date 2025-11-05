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
import axios from "axios";
import { useNavigate } from "react-router-dom";

// Helper to get CSRF token from cookie
function getCookie(name) {
  let cookieValue = null;
  if (document.cookie && document.cookie !== "") {
    const cookies = document.cookie.split(";");
    for (let i = 0; i < cookies.length; i++) {
      const cookie = cookies[i].trim();
      if (cookie.startsWith(name + "=")) {
        cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
        break;
      }
    }
  }
  return cookieValue;
}

const LoginPage = () => {
  const [formData, setFormData] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      const csrfToken = getCookie("csrftoken");

      // Login request using session auth
      const response = await axios.post(
        "http://127.0.0.1:8000/api/auth/login/",
        {
          username: formData.username,
          password: formData.password,
        },
        {
          withCredentials: true, // Important: sends session cookie
          headers: {
            "X-CSRFToken": csrfToken, // CSRF token for POST
          },
        }
      );

      if (response.data.message === "Login successful") {
        setSuccess("Login successful! Redirecting...");
        localStorage.setItem("username", formData.username);

        // Redirect to home
        setTimeout(() => navigate("/home"), 1000);
      } else {
        setError("Unexpected response from server.");
      }
    } catch (err) {
      console.error("Login failed:", err);
      if (err.response && err.response.status === 401) {
        setError("Invalid username or password.");
      } else if (err.response && err.response.status === 404) {
        setError("Login endpoint not found.");
      } else {
        setError("Something went wrong. Please try again.");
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
      <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
        <MenuBook sx={{ fontSize: 40, mr: 1, color: "#fff" }} />
        <Typography variant="h3" fontWeight="bold">
          Group Book Reading Club
        </Typography>
      </Box>

      <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
        <Login sx={{ fontSize: 30, mr: 1 }} />
        <Typography variant="h5" fontWeight="bold">
          Login
        </Typography>
      </Box>

      {success && <Alert severity="success" sx={{ mb: 2, width: "300px" }}>{success}</Alert>}
      {error && <Alert severity="error" sx={{ mb: 2, width: "300px" }}>{error}</Alert>}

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
        <FormControl fullWidth margin="normal" variant="outlined">
          <Input
            required
            name="username"
            placeholder="Username"
            value={formData.username}
            onChange={handleChange}
            startAdornment={<InputAdornment position="start"><Person /></InputAdornment>}
          />
        </FormControl>

        <FormControl fullWidth margin="normal" variant="outlined">
          <Input
            required
            name="password"
            type="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            startAdornment={<InputAdornment position="start"><Lock /></InputAdornment>}
          />
        </FormControl>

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

        <Typography mt={2} color="grey">
          Don’t have an account?{" "}
          <Link href="/signup" underline="hover" color="primary">Sign Up</Link>
        </Typography>
      </Box>
    </Box>
  );
};

export default LoginPage;
