import { useState, useEffect } from "react";
import { getDashboardData } from "../services/dashboardService";
import {
  Container,
  Typography,
  Box,
  CircularProgress,
  Alert,
  Grid,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemText,
  Divider,
} from "@mui/material";
import SchoolIcon from "@mui/icons-material/School";
import RecordVoiceOverIcon from "@mui/icons-material/RecordVoiceOver";
import WhatshotIcon from "@mui/icons-material/Whatshot";

const StatCard = ({ title, value, icon }) => (
  <Card sx={{ height: "100%" }}>
    <CardContent>
      <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
        {icon}
        <Typography variant="h6" component="div" sx={{ ml: 1 }}>
          {title}
        </Typography>
      </Box>
      <Typography variant="h4" color="text.primary">
        {value}
      </Typography>
    </CardContent>
  </Card>
);

const DashboardPage = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const data = await getDashboardData();
        setDashboardData(data);
      } catch (err) {
        setError("Failed to load dashboard data.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Alert severity="error">{error}</Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      <Typography variant="h4" gutterBottom>
        Dashboard
      </Typography>

      {/* User Stats Section */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Sessions Taught"
            value={dashboardData?.userStats?.sessionsTaught || 0}
            icon={<RecordVoiceOverIcon color="primary" />}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Sessions Learned"
            value={dashboardData?.userStats?.sessionsLearned || 0}
            icon={<SchoolIcon color="secondary" />}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Skills Offered"
            value={dashboardData?.userStats?.skillsOffered || 0}
            icon={<RecordVoiceOverIcon color="primary" />}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Skills Wanted"
            value={dashboardData?.userStats?.skillsWanted || 0}
            icon={<SchoolIcon color="secondary" />}
          />
        </Grid>
      </Grid>

      {/* Most In-Demand Skills Section */}
      <Card>
        <CardContent>
          <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
            <WhatshotIcon color="error" />
            <Typography variant="h6" component="div" sx={{ ml: 1 }}>
              Most In-Demand Skills
            </Typography>
          </Box>
          <List>
            {dashboardData?.mostInDemandSkills?.length > 0 ? (
              dashboardData.mostInDemandSkills.map((skill, index) => (
                <ListItem key={index} divider>
                  <ListItemText
                    primary={skill.skillName}
                    secondary={`${skill.demandCount} users want to learn this`}
                  />
                </ListItem>
              ))
            ) : (
              <ListItem>
                <ListItemText primary="No skill demand data available yet." />
              </ListItem>
            )}
          </List>
        </CardContent>
      </Card>
    </Container>
  );
};

export default DashboardPage;
