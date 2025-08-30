import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  getUserSessions,
  updateSessionStatus,
} from "../services/sessionService";
import {
  Container,
  Typography,
  Box,
  CircularProgress,
  Alert,
  List,
  ListItem,
  ListItemText,
  Button,
  Chip,
  Divider,
} from "@mui/material";

const SessionsPage = () => {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate(); // Initialize navigate

  const fetchSessions = async () => {
    try {
      setLoading(true);
      const userSessions = await getUserSessions();
      setSessions(userSessions);
    } catch (err) {
      setError("Failed to load sessions.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, []);

  const handleStatusUpdate = async (sessionId, status) => {
    try {
      await updateSessionStatus(sessionId, status);
      fetchSessions(); // Refresh the list
    } catch (err) {
      setError("Failed to update session status.");
    }
  };

  const renderSessionItem = (session) => (
    <ListItem key={session.id} divider>
      <ListItemText
        primary={`Session for ${session.skillRequest.skill.name}`}
        secondary={`With ${session.skillRequest.requester.name} & ${
          session.skillRequest.receiver.name
        } on ${new Date(session.scheduledTime).toLocaleString()}`}
      />
      {session.status === "SCHEDULED" && (
        <>
          {/* --- NEW: Join Session Button --- */}
          <Button
            size="small"
            variant="contained"
            color="primary"
            sx={{ mr: 1 }}
            onClick={() => navigate(`/session/${session.id}`)}
          >
            Join Session
          </Button>
          <Button
            size="small"
            variant="outlined"
            color="error"
            onClick={() => handleStatusUpdate(session.id, "CANCELLED")}
          >
            Cancel
          </Button>
        </>
      )}
    </ListItem>
  );

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  const scheduledSessions = sessions.filter((s) => s.status === "SCHEDULED");
  const completedSessions = sessions.filter((s) => s.status === "COMPLETED");

  return (
    <Container maxWidth="md" sx={{ mt: 4 }}>
      <Typography variant="h4" gutterBottom>
        My Sessions
      </Typography>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Typography variant="h5" gutterBottom>
        Scheduled
      </Typography>
      <List sx={{ bgcolor: "background.paper", mb: 4 }}>
        {scheduledSessions.length > 0 ? (
          scheduledSessions.map(renderSessionItem)
        ) : (
          <ListItem>
            <ListItemText primary="No upcoming sessions." />
          </ListItem>
        )}
      </List>

      <Divider />

      <Typography variant="h5" gutterBottom sx={{ mt: 4 }}>
        Completed
      </Typography>
      <List sx={{ bgcolor: "background.paper" }}>
        {completedSessions.length > 0 ? (
          completedSessions.map((s) => (
            <ListItem key={s.id} divider>
              <ListItemText
                primary={`Session for ${s.skillRequest.skill.name}`}
                secondary={`Completed on ${new Date(
                  s.scheduledTime
                ).toLocaleString()}`}
              />
              <Chip label="COMPLETED" color="success" size="small" />
            </ListItem>
          ))
        ) : (
          <ListItem>
            <ListItemText primary="No completed sessions." />
          </ListItem>
        )}
      </List>
    </Container>
  );
};

export default SessionsPage;
