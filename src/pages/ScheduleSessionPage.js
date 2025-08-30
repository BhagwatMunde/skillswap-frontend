import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { scheduleSession } from "../services/sessionService";
import {
  Container,
  Typography,
  Box,
  Button,
  TextField,
  Alert,
  CircularProgress,
} from "@mui/material";

const ScheduleSessionPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { request } = location.state || {}; // Get the request data passed from the previous page

  const [scheduledTime, setScheduledTime] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (!request) {
    return (
      <Container maxWidth="sm" sx={{ mt: 4 }}>
        <Alert severity="error">
          No request data found. Please go back to the requests page and try
          again.
        </Alert>
      </Container>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      // The scheduledTime from the input is a string, which is what the backend expects
      await scheduleSession(request.id, scheduledTime);
      navigate("/sessions"); // Redirect to the sessions list after scheduling
    } catch (err) {
      setError(err.message || "Failed to schedule session.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="sm" sx={{ mt: 4 }}>
      <Typography variant="h4" gutterBottom>
        Schedule Session for {request.skill.name}
      </Typography>
      <Typography variant="subtitle1" gutterBottom>
        With: {request.requester.name} & {request.receiver.name}
      </Typography>
      <Box component="form" onSubmit={handleSubmit} sx={{ mt: 3 }}>
        <TextField
          label="Scheduled Date and Time"
          type="datetime-local"
          fullWidth
          required
          value={scheduledTime}
          onChange={(e) => setScheduledTime(e.target.value)}
          InputLabelProps={{
            shrink: true,
          }}
        />
        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
        <Button
          type="submit"
          variant="contained"
          fullWidth
          sx={{ mt: 3 }}
          disabled={loading}
        >
          {loading ? <CircularProgress size={24} /> : "Schedule Session"}
        </Button>
      </Box>
    </Container>
  );
};

export default ScheduleSessionPage;
