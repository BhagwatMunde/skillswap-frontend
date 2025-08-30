import { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { getAllSkills } from "../services/skillService";
import {
  findUsersBySkill,
  findUsersWhoWantToLearn,
} from "../services/userService";
import { createRequest } from "../services/requestService";
import {
  Container,
  Typography,
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  Alert,
  List,
  ListItem,
  ListItemAvatar,
  Avatar,
  ListItemText,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  ToggleButtonGroup,
  ToggleButton,
} from "@mui/material";

const FindMatchPage = () => {
  const { user: currentUser } = useAuth();
  const [allSkills, setAllSkills] = useState([]);
  const [selectedSkill, setSelectedSkill] = useState("");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [searchMode, setSearchMode] = useState("teachers"); // 'teachers' or 'learners'

  const [dialogOpen, setDialogOpen] = useState(false);
  const [currentTarget, setCurrentTarget] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchSkills = async () => {
      try {
        const skills = await getAllSkills();
        setAllSkills(skills);
      } catch (err) {
        setError("Failed to load skills list.");
      }
    };
    fetchSkills();
  }, []);

  const handleSearch = async (skillId) => {
    if (!skillId) {
      setUsers([]);
      return;
    }
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      let foundUsers;
      if (searchMode === "teachers") {
        foundUsers = await findUsersBySkill(skillId);
      } else {
        foundUsers = await findUsersWhoWantToLearn(skillId);
      }
      const otherUsers = foundUsers.filter(
        (user) => user.id !== currentUser.id
      );
      setUsers(otherUsers);
    } catch (err) {
      setError(`Failed to find ${searchMode}.`);
    } finally {
      setLoading(false);
    }
  };

  const handleSkillChange = (event) => {
    const skillId = event.target.value;
    setSelectedSkill(skillId);
    handleSearch(skillId);
  };

  const handleModeChange = (event, newMode) => {
    if (newMode !== null) {
      setSearchMode(newMode);
      setUsers([]); // Clear results when changing mode
      if (selectedSkill) {
        // Re-run search with the new mode if a skill is already selected
        handleSearch(selectedSkill);
      }
    }
  };

  const handleOpenDialog = (user) => {
    setCurrentTarget({ userId: user.id, skillId: selectedSkill });
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setMessage("");
    setCurrentTarget(null);
  };

  const handleSendRequest = async () => {
    if (!currentTarget) return;
    setLoading(true);
    try {
      await createRequest(currentTarget.userId, currentTarget.skillId, message);
      setSuccess("Request sent successfully!");
      handleCloseDialog();
    } catch (err) {
      setError(err.message || "Could not send request.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4 }}>
      <Typography variant="h4" gutterBottom>
        Find a Match
      </Typography>

      <ToggleButtonGroup
        color="primary"
        value={searchMode}
        exclusive
        onChange={handleModeChange}
        sx={{ mb: 2 }}
      >
        <ToggleButton value="teachers">Find a Teacher</ToggleButton>
        <ToggleButton value="learners">Find a Learner</ToggleButton>
      </ToggleButtonGroup>

      {error && (
        <Alert severity="error" onClose={() => setError("")}>
          {error}
        </Alert>
      )}
      {success && (
        <Alert severity="success" onClose={() => setSuccess("")}>
          {success}
        </Alert>
      )}

      <FormControl fullWidth sx={{ mb: 3 }}>
        <InputLabel>Select a Skill</InputLabel>
        <Select
          value={selectedSkill}
          label="Select a Skill"
          onChange={handleSkillChange}
        >
          <MenuItem value="">
            <em>-- Please select --</em>
          </MenuItem>
          {allSkills.map((skill) => (
            <MenuItem key={skill.id} value={skill.id}>
              {skill.name}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      {loading && (
        <Box sx={{ display: "flex", justifyContent: "center" }}>
          <CircularProgress />
        </Box>
      )}

      <List>
        {users.length > 0
          ? users.map((user) => (
              <ListItem key={user.id} divider>
                <ListItemAvatar>
                  {/* --- FIX: Safely handle cases where user.name is null --- */}
                  <Avatar>
                    {user.name ? user.name.charAt(0).toUpperCase() : "?"}
                  </Avatar>
                </ListItemAvatar>
                {/* --- FIX: Use email as a fallback if name is not available --- */}
                <ListItemText
                  primary={user.name || user.email}
                  secondary={user.bio || "No bio available."}
                />
                <Button
                  variant="contained"
                  onClick={() => handleOpenDialog(user)}
                >
                  Send Request
                </Button>
              </ListItem>
            ))
          : selectedSkill &&
            !loading && <Typography>No users found.</Typography>}
      </List>

      <Dialog open={dialogOpen} onClose={handleCloseDialog}>
        <DialogTitle>Send Skill Request</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Message (Optional)"
            type="text"
            fullWidth
            multiline
            rows={4}
            variant="outlined"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button
            onClick={handleSendRequest}
            variant="contained"
            disabled={loading}
          >
            {loading ? <CircularProgress size={24} /> : "Send"}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default FindMatchPage;
