import { useEffect, useRef, useState, useCallback } from "react";
import { useParams, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import {
  Container,
  Typography,
  Box,
  Button,
  Grid,
  Paper,
  Alert,
  // IconButton, <--- FIX: Removed unused import
  Stack,
} from "@mui/material";
import MicIcon from "@mui/icons-material/Mic";
import MicOffIcon from "@mui/icons-material/MicOff";
import StopScreenShareIcon from "@mui/icons-material/StopScreenShare";
import ScreenShareIcon from "@mui/icons-material/ScreenShare";

const SessionRoomPage = () => {
  const { sessionId } = useParams();
  const location = useLocation();
  const { user } = useAuth();
  const queryParams = new URLSearchParams(location.search);
  const otherUserName = queryParams.get("otherUser");

  // Refs for video elements and WebRTC objects
  const localVideoRef = useRef();
  const remoteVideoRef = useRef();
  const peerConnection = useRef(null);
  const ws = useRef(null);

  // --- NEW: Ref to store the local stream for cleanup ---
  const localStreamRef = useRef(null);

  const iceCandidateBuffer = useRef([]);

  const [isSharing, setIsSharing] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("Connecting...");

  const sendMessage = useCallback((message) => {
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify(message));
    }
  }, []);

  const initializePeerConnection = useCallback(() => {
    const servers = {
      iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
    };
    peerConnection.current = new RTCPeerConnection(servers);

    peerConnection.current.onicecandidate = (event) => {
      if (event.candidate) {
        sendMessage({ type: "ice-candidate", candidate: event.candidate });
      }
    };

    peerConnection.current.ontrack = (event) => {
      if (remoteVideoRef.current && event.streams[0]) {
        remoteVideoRef.current.srcObject = event.streams[0];
        setStatus(`Receiving stream from ${otherUserName}`);
      }
    };
  }, [sendMessage, otherUserName]);

  useEffect(() => {
    if (!user) return;

    const socket = new WebSocket(
      `ws://localhost:8080/signaling?sessionId=${sessionId}&userId=${user.id}`
    );
    ws.current = socket;

    socket.onopen = () => {
      setStatus("Connected to signaling server.");
      console.log("WebSocket connected");
    };

    socket.onmessage = async (event) => {
      const message = JSON.parse(event.data);
      console.log("Received message:", message);

      if (!peerConnection.current) {
        initializePeerConnection();
      }

      switch (message.type) {
        case "offer":
          console.log("Received offer");
          await peerConnection.current.setRemoteDescription(
            new RTCSessionDescription(message.offer)
          );
          const answer = await peerConnection.current.createAnswer();
          await peerConnection.current.setLocalDescription(answer);
          sendMessage({ type: "answer", answer: answer });

          processBufferedCandidates();
          break;

        case "answer":
          console.log("Received answer");
          await peerConnection.current.setRemoteDescription(
            new RTCSessionDescription(message.answer)
          );

          processBufferedCandidates();
          break;

        case "ice-candidate":
          console.log("Received ICE candidate");
          try {
            if (peerConnection.current.remoteDescription) {
              await peerConnection.current.addIceCandidate(
                new RTCIceCandidate(message.candidate)
              );
            } else {
              console.log("Buffering ICE candidate");
              iceCandidateBuffer.current.push(message.candidate);
            }
          } catch (e) {
            console.error("Error adding received ice candidate", e);
          }
          break;

        case "hang-up":
          if (remoteVideoRef.current) {
            remoteVideoRef.current.srcObject = null;
          }
          setStatus(`${otherUserName || "Peer"} has stopped sharing.`);
          break;

        default:
          console.log("Unknown message type:", message.type);
      }
    };

    socket.onclose = () => {
      setStatus("Disconnected.");
      console.log("WebSocket disconnected");
    };
    socket.onerror = (err) => {
      setError("WebSocket connection failed.");
      console.error("WebSocket error:", err);
    };

    return () => {
      // --- FIX: Cleanup local stream tracks ---
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((track) => track.stop());
      }
      if (ws.current) {
        ws.current.close();
      }
      if (peerConnection.current) {
        peerConnection.current.close();
      }
    };
  }, [sessionId, user, initializePeerConnection, sendMessage, otherUserName]);

  const processBufferedCandidates = async () => {
    console.log(
      `Processing ${iceCandidateBuffer.current.length} buffered candidates.`
    );
    while (iceCandidateBuffer.current.length > 0) {
      const candidate = iceCandidateBuffer.current.shift();
      try {
        await peerConnection.current.addIceCandidate(
          new RTCIceCandidate(candidate)
        );
      } catch (e) {
        console.error("Error adding buffered ice candidate", e);
      }
    }
  };

  // --- FIX: Updated function to capture both screen and mic ---
  const handleStartShare = async () => {
    try {
      if (!peerConnection.current) {
        initializePeerConnection();
      }
      setError("");

      // Step 1: Get screen video stream
      const screenStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
      });

      // Step 2: Get microphone audio stream
      const audioStream = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });

      // Step 3: Combine streams
      const screenTrack = screenStream.getVideoTracks()[0];
      const audioTrack = audioStream.getAudioTracks()[0];

      const combinedStream = new MediaStream([screenTrack, audioTrack]);
      localStreamRef.current = combinedStream; // Store stream for cleanup

      // Add tracks to the peer connection individually
      peerConnection.current.addTrack(screenTrack, combinedStream);
      peerConnection.current.addTrack(audioTrack, combinedStream);

      if (localVideoRef.current) {
        // The local preview will be muted, so we only need to see the video.
        localVideoRef.current.srcObject = new MediaStream([screenTrack]);
      }
      setIsSharing(true);
      setIsMuted(false);
      setStatus("Sharing your screen and microphone.");

      // When the user clicks the "Stop sharing" button in the browser's native UI
      screenTrack.onended = () => {
        handleStopShare();
      };

      const offer = await peerConnection.current.createOffer();
      await peerConnection.current.setLocalDescription(offer);
      sendMessage({ type: "offer", offer: offer });
    } catch (err) {
      console.error("Error starting screen share:", err);
      setError("Could not start share. Please grant all permissions.");
    }
  };

  const handleStopShare = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => track.stop());
      localStreamRef.current = null;
    }
    // Set local video to null
    if (localVideoRef.current) {
      localVideoRef.current.srcObject = null;
    }

    if (peerConnection.current) {
      // Close the connection gracefully
      peerConnection.current.close();
      // Re-initialize for a potential new share
      initializePeerConnection();
    }
    sendMessage({ type: "hang-up" });
    setIsSharing(false);
    setStatus("Screen share ended.");
  };

  const handleToggleMute = () => {
    if (localStreamRef.current) {
      const audioTracks = localStreamRef.current.getAudioTracks();
      if (audioTracks.length > 0) {
        audioTracks[0].enabled = !audioTracks[0].enabled;
        setIsMuted(!audioTracks[0].enabled);
      }
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      <Typography variant="h4" gutterBottom>
        Session Room with {otherUserName || "your peer"}
      </Typography>
      <Typography variant="subtitle1" color="textSecondary" gutterBottom>
        Session ID: {sessionId}
      </Typography>
      <Paper sx={{ p: 2, mb: 2 }}>
        <Typography variant="body1">Status: {status}</Typography>
      </Paper>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <Typography variant="h6">Their Screen</Typography>
          <Box
            component="video"
            ref={remoteVideoRef}
            autoPlay
            playsInline
            sx={{ width: "100%", backgroundColor: "black", minHeight: "300px" }}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <Typography variant="h6">Your Preview</Typography>
          <Box
            component="video"
            ref={localVideoRef}
            autoPlay
            playsInline
            muted
            sx={{ width: "100%", backgroundColor: "black", minHeight: "300px" }}
          />
        </Grid>
      </Grid>
      <Box sx={{ mt: 2, display: "flex", justifyContent: "center", gap: 2 }}>
        {!isSharing ? (
          <Button
            variant="contained"
            startIcon={<ScreenShareIcon />}
            onClick={handleStartShare}
          >
            Start Screen Share
          </Button>
        ) : (
          <Stack direction="row" spacing={2}>
            <Button
              variant="contained"
              color={isMuted ? "default" : "primary"}
              startIcon={isMuted ? <MicOffIcon /> : <MicIcon />}
              onClick={handleToggleMute}
            >
              {isMuted ? "Unmute" : "Mute"}
            </Button>
            <Button
              variant="contained"
              color="error"
              startIcon={<StopScreenShareIcon />}
              onClick={handleStopShare}
            >
              Stop Sharing
            </Button>
          </Stack>
        )}
      </Box>
    </Container>
  );
};

export default SessionRoomPage;
