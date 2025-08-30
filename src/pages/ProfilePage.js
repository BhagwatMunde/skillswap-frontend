import { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import {
  getUserSkills,
  removeUserSkill,
  addUserSkill,
  getAllSkills,
} from "../services/skillService";
import { updateUserProfile } from "../services/userService";
import {
  Typography,
  Box,
  Avatar,
  Button,
  CircularProgress,
  Divider,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Grid,
  Card,
  CardContent,
  CardActions,
  TextField,
  Container,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  OutlinedInput,
  ListItemText,
  Checkbox,
} from "@mui/material";
import { Add, Edit, Save, Cancel, Delete } from "@mui/icons-material";

const ProfilePage = () => {
  const { user, logout, refreshUser } = useAuth();
  const [userSkills, setUserSkills] = useState([]);
  const [allSkills, setAllSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [openAddDialog, setOpenAddDialog] = useState(false);
  const [selectedSkillIds, setSelectedSkillIds] = useState([]);
  const [skillType, setSkillType] = useState("CAN_TEACH");

  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState({
    name: user?.name || "",
    bio: user?.bio || "",
  });

  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.name || "",
        bio: user.bio || "",
      });
    }
  }, [user]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");
        if (user?.id) {
          const [userSkillsData, allSkillsData] = await Promise.all([
            getUserSkills(),
            getAllSkills(),
          ]);
          setUserSkills(Array.isArray(userSkillsData) ? userSkillsData : []);
          setAllSkills(Array.isArray(allSkillsData) ? allSkillsData : []);
        }
      } catch (err) {
        setError("Failed to load profile data. Please try again.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (user?.id) {
      fetchData();
    }
  }, [user]);

  const handleAddSkill = async () => {
    if (selectedSkillIds.length === 0) return;
    try {
      setLoading(true);
      setError("");
      const addPromises = selectedSkillIds.map((skillId) =>
        addUserSkill(skillId, skillType)
      );
      await Promise.all(addPromises);

      const updatedSkills = await getUserSkills();
      setUserSkills(updatedSkills);
      setOpenAddDialog(false);
      setSelectedSkillIds([]);
    } catch (err) {
      const errorMessage =
        err.response?.data?.message ||
        err.response?.data ||
        "Failed to add one or more skills.";
      setError(errorMessage);
      console.error("Error adding skill:", err.response || err);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveSkill = async (skillId) => {
    try {
      setLoading(true);
      await removeUserSkill(skillId);
      setUserSkills(userSkills.filter((s) => s.skillId !== skillId));
    } catch (err) {
      setError("Failed to remove skill.");
    } finally {
      setLoading(false);
    }
  };

  const handleProfileInputChange = (e) => {
    const { name, value } = e.target;
    setProfileData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSaveProfile = async () => {
    try {
      setLoading(true);
      await updateUserProfile(user.id, profileData);
      if (refreshUser) await refreshUser();
      setIsEditing(false);
    } catch (err) {
      setError("Failed to update profile.");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectChange = (event) => {
    const {
      target: { value },
    } = event;
    setSelectedSkillIds(typeof value === "string" ? value.split(",") : value);
  };

  if (loading && !user) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>
          {error}
        </Alert>
      )}
      <Grid container spacing={4}>
        <Grid xs={12} md={4}>
          <Card>
            <CardContent sx={{ textAlign: "center" }}>
              <Avatar sx={{ width: 120, height: 120, margin: "auto", mb: 2 }}>
                {user?.name?.charAt(0).toUpperCase()}
              </Avatar>
              {isEditing ? (
                <Box component="form" noValidate autoComplete="off">
                  <TextField
                    label="Full Name"
                    name="name"
                    value={profileData.name}
                    onChange={handleProfileInputChange}
                    fullWidth
                    margin="normal"
                  />
                  <TextField
                    label="Bio"
                    name="bio"
                    value={profileData.bio}
                    onChange={handleProfileInputChange}
                    fullWidth
                    multiline
                    rows={4}
                    margin="normal"
                  />
                </Box>
              ) : (
                <>
                  <Typography variant="h5">{user?.name}</Typography>
                  <Typography color="text.secondary" sx={{ mb: 2 }}>
                    {user?.email}
                  </Typography>
                  <Typography variant="body1">
                    {user?.bio || "No bio yet."}
                  </Typography>
                </>
              )}
            </CardContent>
            <CardActions sx={{ justifyContent: "center", pb: 2 }}>
              {isEditing ? (
                <>
                  <Button
                    startIcon={<Save />}
                    onClick={handleSaveProfile}
                    variant="contained"
                  >
                    Save
                  </Button>
                  <Button
                    startIcon={<Cancel />}
                    onClick={() => setIsEditing(false)}
                  >
                    Cancel
                  </Button>
                </>
              ) : (
                <Button startIcon={<Edit />} onClick={() => setIsEditing(true)}>
                  Edit Profile
                </Button>
              )}
              <Button color="error" onClick={logout}>
                Logout
              </Button>
            </CardActions>
          </Card>
        </Grid>

        <Grid xs={12} md={8}>
          <Card>
            <CardContent>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  mb: 2,
                }}
              >
                <Typography variant="h5">My Skills</Typography>
                <Button
                  variant="contained"
                  startIcon={<Add />}
                  onClick={() => setOpenAddDialog(true)}
                >
                  {" "}
                  Add Skill{" "}
                </Button>
              </Box>
              <Divider sx={{ my: 2 }} />

              <TableContainer component={Paper}>
                <Table sx={{ minWidth: 650 }} aria-label="simple table">
                  <TableHead>
                    <TableRow>
                      <TableCell>Skill Name</TableCell>
                      <TableCell align="right">Type</TableCell>
                      <TableCell align="right">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {userSkills.length > 0 ? (
                      userSkills.map((userSkill) => (
                        <TableRow
                          key={userSkill.skillId}
                          sx={{
                            "&:last-child td, &:last-child th": { border: 0 },
                          }}
                        >
                          <TableCell component="th" scope="row">
                            {userSkill.skillName}
                          </TableCell>
                          <TableCell align="right">
                            {userSkill.offering ? "Teaching" : "Learning"}
                          </TableCell>
                          <TableCell align="right">
                            <IconButton
                              aria-label="delete"
                              color="error"
                              onClick={() =>
                                handleRemoveSkill(userSkill.skillId)
                              }
                            >
                              <Delete />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={3} align="center">
                          You haven't added any skills yet.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Dialog
        open={openAddDialog}
        onClose={() => setOpenAddDialog(false)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>Add New Skills</DialogTitle>
        <DialogContent>
          <FormControl fullWidth sx={{ mt: 2 }}>
            <InputLabel>Skills</InputLabel>
            <Select
              multiple
              value={selectedSkillIds}
              onChange={handleSelectChange}
              input={<OutlinedInput label="Skills" />}
              renderValue={(selected) => {
                const selectedNames = allSkills
                  .filter((skill) => selected.includes(skill.id))
                  .map((skill) => skill.name);
                return selectedNames.join(", ");
              }}
            >
              {/* --- FIX: Use the 'allSkills' list to show every skill --- */}
              {allSkills.map((skill) => (
                <MenuItem key={skill.id} value={skill.id}>
                  <Checkbox checked={selectedSkillIds.indexOf(skill.id) > -1} />
                  <ListItemText primary={skill.name} />
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl fullWidth sx={{ mt: 2 }}>
            <InputLabel>I want to...</InputLabel>
            <Select
              value={skillType}
              label="I want to..."
              onChange={(e) => setSkillType(e.target.value)}
            >
              <MenuItem value="CAN_TEACH">Teach these skills</MenuItem>
              <MenuItem value="WANT_TO_LEARN">Learn these skills</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenAddDialog(false)}>Cancel</Button>
          <Button
            onClick={handleAddSkill}
            variant="contained"
            disabled={selectedSkillIds.length === 0}
          >
            Add
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default ProfilePage;
