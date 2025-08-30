import { useState, useEffect } from "react";
import { getAllSkills } from "../services/skillService"; // Public fetch
import {
  createSkill,
  updateSkill,
  deleteSkill,
} from "../services/adminService"; // Admin actions
import {
  Container,
  Typography,
  Box,
  CircularProgress,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
} from "@mui/material";
import { Edit, Delete, Add } from "@mui/icons-material";

const AdminSkillsPage = () => {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentSkill, setCurrentSkill] = useState({
    id: null,
    name: "",
    description: "",
    category: "",
    difficultyLevel: "BEGINNER",
  });

  const fetchSkills = async () => {
    try {
      setLoading(true);
      const allSkills = await getAllSkills();
      setSkills(allSkills);
    } catch (err) {
      setError("Failed to load skills.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSkills();
  }, []);

  const handleOpenDialog = (skill = null) => {
    if (skill) {
      setIsEditing(true);
      setCurrentSkill(skill);
    } else {
      setIsEditing(false);
      setCurrentSkill({
        id: null,
        name: "",
        description: "",
        category: "",
        difficultyLevel: "BEGINNER",
      });
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
  };

  const handleSaveSkill = async () => {
    try {
      if (isEditing) {
        await updateSkill(currentSkill.id, currentSkill);
      } else {
        await createSkill(currentSkill);
      }
      fetchSkills(); // Refresh the list
      handleCloseDialog();
    } catch (err) {
      setError("Failed to save skill. Please check for duplicate names.");
    }
  };

  const handleDeleteSkill = async (skillId) => {
    if (
      window.confirm(
        "Are you sure you want to delete this skill? This cannot be undone."
      )
    ) {
      try {
        await deleteSkill(skillId);
        fetchSkills(); // Refresh the list
      } catch (err) {
        setError("Failed to delete skill.");
      }
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 2,
        }}
      >
        <Typography variant="h4">Manage Skills</Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => handleOpenDialog()}
        >
          Add New Skill
        </Button>
      </Box>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Name</TableCell>
              <TableCell>Category</TableCell>
              <TableCell>Difficulty</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {skills.map((skill) => (
              <TableRow key={skill.id}>
                <TableCell>{skill.id}</TableCell>
                <TableCell>{skill.name}</TableCell>
                <TableCell>{skill.category}</TableCell>
                <TableCell>{skill.difficultyLevel}</TableCell>
                <TableCell align="right">
                  <IconButton onClick={() => handleOpenDialog(skill)}>
                    <Edit />
                  </IconButton>
                  <IconButton
                    onClick={() => handleDeleteSkill(skill.id)}
                    color="error"
                  >
                    <Delete />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Add/Edit Skill Dialog */}
      <Dialog open={dialogOpen} onClose={handleCloseDialog} fullWidth>
        <DialogTitle>{isEditing ? "Edit Skill" : "Add New Skill"}</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Skill Name"
            fullWidth
            variant="outlined"
            value={currentSkill.name}
            onChange={(e) =>
              setCurrentSkill({ ...currentSkill, name: e.target.value })
            }
          />
          <TextField
            margin="dense"
            label="Description"
            fullWidth
            multiline
            rows={3}
            variant="outlined"
            value={currentSkill.description}
            onChange={(e) =>
              setCurrentSkill({ ...currentSkill, description: e.target.value })
            }
          />
          <TextField
            margin="dense"
            label="Category"
            fullWidth
            variant="outlined"
            value={currentSkill.category}
            onChange={(e) =>
              setCurrentSkill({ ...currentSkill, category: e.target.value })
            }
          />
          <FormControl fullWidth margin="dense">
            <InputLabel>Difficulty Level</InputLabel>
            <Select
              value={currentSkill.difficultyLevel}
              label="Difficulty Level"
              onChange={(e) =>
                setCurrentSkill({
                  ...currentSkill,
                  difficultyLevel: e.target.value,
                })
              }
            >
              <MenuItem value="BEGINNER">Beginner</MenuItem>
              <MenuItem value="INTERMEDIATE">Intermediate</MenuItem>
              <MenuItem value="ADVANCED">Advanced</MenuItem>
              <MenuItem value="EXPERT">Expert</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button onClick={handleSaveSkill} variant="contained">
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default AdminSkillsPage;
