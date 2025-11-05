import React, { useState, useEffect } from "react";
import {
  Box,
  TextField,
  Typography,
  Button,
  IconButton,
  Paper,
  Grid,
  CircularProgress,
} from "@mui/material";
import { AddCircleOutline, RemoveCircleOutline } from "@mui/icons-material";
import axios from "axios";
import { useNavigate, useLocation } from "react-router-dom";

// Helper to get CSRF cookie from browser
function getCookie(name) {
  let cookieValue = null;
  if (document.cookie && document.cookie !== "") {
    const cookies = document.cookie.split(";");
    for (let i = 0; i < cookies.length; i++) {
      const cookie = cookies[i].trim();
      // Does this cookie string begin with the name we want?
      if (cookie.startsWith(name + "=")) {
        cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
        break;
      }
    }
  }
  return cookieValue;
}

const Group = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const book = location.state?.book;

  const [groupName, setGroupName] = useState("");
  const [readingGoals, setReadingGoals] = useState([{ goal: "", startDate: "", endDate: "" }]);
  const [isFormValid, setIsFormValid] = useState(false);
  const [loading, setLoading] = useState(false);

  // Form validation
  useEffect(() => {
    const validGoals = readingGoals.every(r => r.goal.trim() && r.startDate && r.endDate);
    setIsFormValid(groupName.trim() && validGoals);
  }, [groupName, readingGoals]);

  const handleAddGoal = () => {
    setReadingGoals([...readingGoals, { goal: "", startDate: "", endDate: "" }]);
  };

  const handleRemoveGoal = (index) => {
    setReadingGoals(readingGoals.filter((_, i) => i !== index));
  };

  const handleGoalChange = (index, field, value) => {
    const updated = [...readingGoals];
    updated[index][field] = value;
    setReadingGoals(updated);
  };

  const handleSubmit = async () => {
    if (!isFormValid) return;
    setLoading(true);

    try {
      const csrfToken = getCookie("csrftoken"); // Get CSRF from cookie

      const response = await axios.post(
        `http://127.0.0.1:8000/api/groups/book/${book.id}/`,
        {
          name: groupName,
          reading_goals: readingGoals,
          start_date: readingGoals[0].startDate,
          end_date: readingGoals[0].endDate,
        },
        {
          withCredentials: true, // Send session cookie
          headers: {
            "X-CSRFToken": csrfToken,
          },
        }
      );

      alert("✅ Group created successfully!");
      navigate(`/books/${book.id}`, { state: { refreshGroups: true } });

    } catch (error) {
      console.error("Error creating group:", error);
      alert("Failed to create group. Try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!book) return (
    <Box sx={{ textAlign: "center", mt: 10 }}>
      <CircularProgress />
      <Typography mt={2}>Loading book details...</Typography>
    </Box>
  );

  return (
    <Paper sx={{ p: 4, maxWidth: 700, mx: "auto", mt: 5 }}>
      <Typography variant="h5" fontWeight="bold" mb={2}>Create Reading Group</Typography>
      <Typography variant="subtitle1" sx={{ mb: 2 }}>
        <strong>Book:</strong> {book.title} by {book.author}
      </Typography>

      <TextField
        label="Group Name"
        fullWidth
        sx={{ mb: 3 }}
        value={groupName}
        onChange={(e) => setGroupName(e.target.value)}
        required
      />

      <Typography variant="subtitle1" sx={{ mb: 1 }}>Reading Goals</Typography>
      {readingGoals.map((goal, index) => (
        <Grid container spacing={2} key={index} sx={{ mb: 2 }}>
          <Grid item xs={12} md={5}>
            <TextField
              label={`Goal ${index + 1}`}
              value={goal.goal}
              onChange={(e) => handleGoalChange(index, "goal", e.target.value)}
              fullWidth
              required
            />
          </Grid>
          <Grid item xs={6} md={3}>
            <TextField
              label="Start Date"
              type="date"
              InputLabelProps={{ shrink: true }}
              value={goal.startDate}
              onChange={(e) => handleGoalChange(index, "startDate", e.target.value)}
              fullWidth
              required
            />
          </Grid>
          <Grid item xs={6} md={3}>
            <TextField
              label="End Date"
              type="date"
              InputLabelProps={{ shrink: true }}
              value={goal.endDate}
              onChange={(e) => handleGoalChange(index, "endDate", e.target.value)}
              fullWidth
              required
            />
          </Grid>
          {readingGoals.length > 1 && (
            <Grid item xs={12} md={1}>
              <IconButton color="error" onClick={() => handleRemoveGoal(index)}>
                <RemoveCircleOutline />
              </IconButton>
            </Grid>
          )}
        </Grid>
      ))}

      <IconButton color="primary" onClick={handleAddGoal}>
        <AddCircleOutline />
      </IconButton>

      <Box sx={{ mt: 3, textAlign: "center" }}>
        <Button variant="contained" disabled={!isFormValid || loading} onClick={handleSubmit}>
          {loading ? "Creating..." : "Create Group"}
        </Button>
      </Box>
    </Paper>
  );
};

export default Group;
