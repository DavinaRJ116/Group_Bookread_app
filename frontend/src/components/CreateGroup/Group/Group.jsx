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
  Chip,
  List,
  ListItem,
  ListItemButton,
} from "@mui/material";
import { AddCircleOutline, RemoveCircleOutline } from "@mui/icons-material";
import axios from "axios";
import { useDispatch } from "react-redux";
import { addGroup } from "../Slice/groupSlice";
import { useLocation, useNavigate } from "react-router-dom";

const Group = ({ token }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const book = location.state?.book;

  const [groupName, setGroupName] = useState("");
  const [readingGoals, setReadingGoals] = useState([
    { goal: "", startDate: "", endDate: "" },
  ]);
  const [memberQuery, setMemberQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [isFormValid, setIsFormValid] = useState(false);
  const [loading, setLoading] = useState(false);

  // Loader while book not loaded
  if (!book) {
    return (
      <Box sx={{ textAlign: "center", mt: 10 }}>
        <CircularProgress />
        <Typography mt={2}>Loading book details...</Typography>
      </Box>
    );
  }

  // ✅ Validate form
  useEffect(() => {
    const validGoals = readingGoals.every(
      (r) => r.goal.trim() && r.startDate && r.endDate
    );
    setIsFormValid(groupName.trim() && validGoals);
  }, [groupName, readingGoals]);

  // 🧠 Search users dynamically
  useEffect(() => {
    const fetchUsers = async () => {
      if (memberQuery.length < 2) return setSuggestions([]);
      try {
        const res = await axios.get(`/api/users/search/?q=${memberQuery}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setSuggestions(res.data);
      } catch (err) {
        console.error("Error fetching user suggestions", err);
      }
    };
    const delay = setTimeout(fetchUsers, 400);
    return () => clearTimeout(delay);
  }, [memberQuery, token]);

  // ➕ Add/Remove reading goals
  const handleAddGoal = () => {
    setReadingGoals([...readingGoals, { goal: "", startDate: "", endDate: "" }]);
  };
  const handleRemoveGoal = (index) => {
    const updated = readingGoals.filter((_, i) => i !== index);
    setReadingGoals(updated);
  };
  const handleGoalChange = (index, field, value) => {
    const updated = [...readingGoals];
    updated[index][field] = value;
    setReadingGoals(updated);
  };

  // ➕ Add member
  const handleAddMember = (member) => {
    if (!selectedMembers.some((m) => m.email === member.email)) {
      setSelectedMembers([...selectedMembers, member]);
    }
    setMemberQuery("");
    setSuggestions([]);
  };

  // ❌ Remove member
  const handleRemoveMember = (email) => {
    setSelectedMembers(selectedMembers.filter((m) => m.email !== email));
  };

  // ✅ Submit handler
  const handleSubmit = async () => {
    if (!isFormValid) return;

    setLoading(true);
    const payload = {
      name: groupName,
      reading_goals: JSON.stringify(readingGoals),
      start_date: readingGoals[0].startDate,
      end_date: readingGoals[0].endDate,
      members: selectedMembers.map((m) => m.email),
    };

    try {
      await dispatch(addGroup({ bookId: book.id, payload, token })).unwrap();

      alert("✅ Group created successfully! Notifications sent to all members.");

      // 🧭 Navigate to "Your Groups" page after successful creation
      navigate("/your-groups");

    } catch (error) {
      console.error("Error creating group:", error);
      alert("Failed to create group. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Paper sx={{ p: 4, maxWidth: 700, mx: "auto", mt: 5 }}>
      <Typography variant="h5" fontWeight="bold" mb={2}>
        Create Reading Group
      </Typography>

      <Typography variant="subtitle1" sx={{ mb: 2 }}>
        <strong>Book:</strong> {book?.title} by {book?.author}
      </Typography>

      <TextField
        label="Group Name"
        fullWidth
        sx={{ mb: 3 }}
        value={groupName}
        onChange={(e) => setGroupName(e.target.value)}
        required
      />

      {/* 👥 Add members */}
      <Typography variant="subtitle1">Add Members by Email</Typography>
      <TextField
        label="Enter email"
        fullWidth
        sx={{ my: 2 }}
        value={memberQuery}
        onChange={(e) => setMemberQuery(e.target.value)}
      />
      {Array.isArray(suggestions) && suggestions.length > 0 && (
  <List sx={{ border: "1px solid #ccc", borderRadius: 1, mb: 1 }}>
    {suggestions.map((user) => (
      <ListItem key={user.email} disablePadding>
        <ListItemButton onClick={() => handleAddMember(user)}>
          {user.email}
        </ListItemButton>
      </ListItem>
    ))}
  </List>
)}

      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mb: 3 }}>
        {selectedMembers.map((m) => (
          <Chip
            key={m.email}
            label={m.email}
            onDelete={() => handleRemoveMember(m.email)}
            color="primary"
          />
        ))}
      </Box>

      {/* 📚 Reading Goals */}
      <Typography variant="subtitle1" sx={{ mb: 1 }}>
        Reading Goals
      </Typography>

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
              onChange={(e) =>
                handleGoalChange(index, "startDate", e.target.value)
              }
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
              onChange={(e) =>
                handleGoalChange(index, "endDate", e.target.value)
              }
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
        <Button
          variant="contained"
          disabled={!isFormValid || loading}
          onClick={handleSubmit}
        >
          {loading ? "Creating..." : "Create Group"}
        </Button>
      </Box>
    </Paper>
  );
};

export default Group;
