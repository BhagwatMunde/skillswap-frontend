import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { Container, Typography, Box, Button, Grid, Paper } from "@mui/material";
import SchoolIcon from "@mui/icons-material/School";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";
import ConnectWithoutContactIcon from "@mui/icons-material/ConnectWithoutContact";
import { keyframes } from "@emotion/react";

// --- Animation Definitions ---
const fadeInUp = keyframes`
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const pulse = keyframes`
  0% {
    box-shadow: 0 0 0 0 rgba(25, 118, 210, 0.4);
  }
  70% {
    box-shadow: 0 0 0 10px rgba(25, 118, 210, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(25, 118, 210, 0);
  }
`;

// --- Feature Card Component ---
const FeatureCard = ({ icon, title, description, delay }) => (
  <Paper
    elevation={3}
    sx={{
      p: 4,
      textAlign: "center",
      height: "100%",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: 2,
      animation: `${fadeInUp} 0.8s ease-out forwards`,
      opacity: 0,
      animationDelay: delay, // Use the passed delay
      transition: "transform 0.3s ease-in-out, box-shadow 0.3s ease-in-out",
      "&:hover": {
        transform: "translateY(-8px)",
        boxShadow: 6,
      },
    }}
  >
    <Box sx={{ color: "primary.main", fontSize: "48px" }}>{icon}</Box>
    <Typography variant="h6" fontWeight="bold">
      {title}
    </Typography>
    <Typography variant="body1" color="text.secondary">
      {description}
    </Typography>
  </Paper>
);

export default function HomePage() {
  const { user } = useAuth();

  return (
    <Box sx={{ overflowX: "hidden" }}>
      {/* --- Hero Section --- */}
      <Box
        sx={{
          bgcolor: "primary.main",
          color: "white",
          py: { xs: 8, md: 12 },
          textAlign: "center",
        }}
      >
        <Container maxWidth="md">
          <Typography
            variant="h2"
            fontWeight="bold"
            sx={{ animation: `${fadeInUp} 0.5s ease-out forwards`, opacity: 0 }}
          >
            Welcome to SkillSwap!
          </Typography>
          <Typography
            variant="h5"
            sx={{
              mt: 2,
              mb: 4,
              animation: `${fadeInUp} 0.5s ease-out forwards`,
              opacity: 0,
              animationDelay: "0.2s",
            }}
          >
            The platform where knowledge meets opportunity. Learn new skills,
            share your expertise, and grow together.
          </Typography>
          <Button
            variant="contained"
            color="secondary"
            size="large"
            component={Link}
            to={user ? "/profile" : "/register"}
            sx={{
              animation: `${fadeInUp} 0.5s ease-out forwards, ${pulse} 2s infinite`,
              opacity: 0,
              animationDelay: "0.4s",
            }}
          >
            Get Started
          </Button>
        </Container>
      </Box>

      {/* --- Features Section --- */}
      <Box sx={{ bgcolor: "grey.50" }}>
        <Container sx={{ py: 8 }} maxWidth="lg">
          <Typography
            variant="h4"
            fontWeight="bold"
            textAlign="center"
            gutterBottom
            sx={{
              mb: 6,
              animation: `${fadeInUp} 1s ease-out forwards`,
              opacity: 0,
              animationDelay: "0.4s",
            }}
          >
            Why Choose SkillSwap?
          </Typography>
          <Grid container spacing={4}>
            <Grid item xs={12} md={4}>
              <FeatureCard
                icon={<SchoolIcon fontSize="inherit" />}
                title="Peer-to-Peer Learning"
                description="Connect with peers who are experts in the skills you want to learn, and share what you know in return."
                delay="0.6s"
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <FeatureCard
                icon={<VerifiedUserIcon fontSize="inherit" />}
                title="Skill Verification"
                description="Build trust with our unique verification system, including peer reviews and skill tests to validate expertise."
                delay="0.8s"
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <FeatureCard
                icon={<ConnectWithoutContactIcon fontSize="inherit" />}
                title="Find Your Match"
                description="Our smart matching system helps you find the perfect learning partner based on the skills you offer and want to learn."
                delay="1s"
              />
            </Grid>
          </Grid>
        </Container>
      </Box>
    </Box>
  );
}
