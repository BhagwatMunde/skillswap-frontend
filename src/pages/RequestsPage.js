import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  getSentRequests,
  getReceivedRequests,
  updateRequestStatus,
} from "../services/requestService";
import {
  Container,
  Typography,
  Box,
  CircularProgress,
  Alert,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Button,
  Divider,
  Chip,
} from "@mui/material";

const RequestsPage = () => {
  const [sentRequests, setSentRequests] = useState([]);
  const [receivedRequests, setReceivedRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const [sent, received] = await Promise.all([
        getSentRequests(),
        getReceivedRequests(),
      ]);
      setSentRequests(sent);
      setReceivedRequests(received);
    } catch (err) {
      setError("Failed to load requests.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleStatusUpdate = async (requestId, status) => {
    try {
      await updateRequestStatus(requestId, status);
      fetchRequests();
    } catch (err) {
      setError("Failed to update request status.");
    }
  };

  const handleSchedule = (request) => {
    navigate("/sessions/schedule", { state: { request } });
  };

  const getStatusChip = (status) => {
    const color =
      status === "ACCEPTED"
        ? "success"
        : status === "REJECTED"
        ? "error"
        : "default";
    return <Chip label={status} color={color} size="small" />;
  };

  const renderRequestActions = (req) => {
    if (req.status === "PENDING") {
      return (
        <>
          <Button
            size="small"
            variant="contained"
            color="success"
            sx={{ mr: 1 }}
            onClick={() => handleStatusUpdate(req.id, "ACCEPTED")}
          >
            Accept
          </Button>
          <Button
            size="small"
            variant="outlined"
            color="error"
            onClick={() => handleStatusUpdate(req.id, "REJECTED")}
          >
            Reject
          </Button>
        </>
      );
    }

    // --- FIX: Logic to show "Schedule" button or status chip ---
    if (req.status === "ACCEPTED") {
      if (req.sessionId) {
        // If a session exists, show its status
        return (
          <Chip
            label={`Session ${req.sessionStatus}`}
            color="info"
            size="small"
          />
        );
      } else {
        // If no session exists yet, show the schedule button
        return (
          <Button
            size="small"
            variant="contained"
            onClick={() => handleSchedule(req)}
          >
            Schedule
          </Button>
        );
      }
    }

    return getStatusChip(req.status);
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="md" sx={{ mt: 4 }}>
      <Typography variant="h4" gutterBottom>
        Skill Requests
      </Typography>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Box sx={{ mb: 4 }}>
        <Typography variant="h5" gutterBottom>
          Received Requests
        </Typography>
        <List sx={{ bgcolor: "background.paper" }}>
          {receivedRequests.length > 0 ? (
            receivedRequests.map((req) => (
              <ListItem key={req.id} divider>
                <ListItemText
                  primary={`${req.requester.name} wants to learn ${req.skill.name}`}
                  secondary={req.message}
                />
                <ListItemSecondaryAction>
                  {renderRequestActions(req)}
                </ListItemSecondaryAction>
              </ListItem>
            ))
          ) : (
            <ListItem>
              <ListItemText primary="You have no new incoming requests." />
            </ListItem>
          )}
        </List>
      </Box>

      <Divider />

      <Box sx={{ mt: 4 }}>
        <Typography variant="h5" gutterBottom>
          Sent Requests
        </Typography>
        <List sx={{ bgcolor: "background.paper" }}>
          {sentRequests.length > 0 ? (
            sentRequests.map((req) => (
              <ListItem key={req.id} divider>
                <ListItemText
                  primary={`Request for ${req.skill.name} sent to ${req.receiver.name}`}
                />
                <ListItemSecondaryAction>
                  {/* Also update the logic for sent requests */}
                  {req.status === "ACCEPTED" && req.sessionId ? (
                    <Chip
                      label={`Session ${req.sessionStatus}`}
                      color="info"
                      size="small"
                    />
                  ) : (
                    getStatusChip(req.status)
                  )}
                </ListItemSecondaryAction>
              </ListItem>
            ))
          ) : (
            <ListItem>
              <ListItemText primary="You haven't sent any requests yet." />
            </ListItem>
          )}
        </List>
      </Box>
    </Container>
  );
};

export default RequestsPage;
