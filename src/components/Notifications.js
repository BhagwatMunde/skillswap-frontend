import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getNotifications, markAsRead } from "../services/notificationService";
import {
  IconButton,
  Badge,
  Popover,
  List,
  ListItem,
  ListItemText,
  Typography,
  Divider,
  Box,
} from "@mui/material";
import NotificationsIcon from "@mui/icons-material/Notifications";

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [anchorEl, setAnchorEl] = useState(null);
  const navigate = useNavigate();

  // Fetch notifications when the component mounts
  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const data = await getNotifications();
        setNotifications(data);
      } catch (error) {
        console.error("Failed to fetch notifications:", error);
      }
    };
    fetchNotifications();
    // For a real-time app, you might use polling or WebSockets here
    // to keep the notifications updated.
  }, []);

  const handleOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleNotificationClick = async (notification) => {
    handleClose(); // Close the popover first
    if (!notification.isRead) {
      try {
        await markAsRead(notification.id);
        // Update the state to reflect the change immediately
        setNotifications(
          notifications.map((n) =>
            n.id === notification.id ? { ...n, isRead: true } : n
          )
        );
      } catch (error) {
        console.error("Failed to mark notification as read:", error);
      }
    }
    // Navigate to the link associated with the notification
    if (notification.link) {
      navigate(notification.link);
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const open = Boolean(anchorEl);

  return (
    <>
      <IconButton color="inherit" onClick={handleOpen}>
        <Badge badgeContent={unreadCount} color="error">
          <NotificationsIcon />
        </Badge>
      </IconButton>
      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "right",
        }}
      >
        <Box sx={{ width: 360 }}>
          <Typography sx={{ p: 2 }} variant="h6">
            Notifications
          </Typography>
          <Divider />
          <List sx={{ p: 0 }}>
            {notifications.length > 0 ? (
              notifications.map((notification) => (
                <ListItem
                  button
                  key={notification.id}
                  onClick={() => handleNotificationClick(notification)}
                  sx={{
                    backgroundColor: notification.isRead
                      ? "transparent"
                      : "#f0f2f5",
                  }}
                >
                  <ListItemText
                    primary={notification.message}
                    secondary={new Date(
                      notification.createdAt
                    ).toLocaleString()}
                  />
                </ListItem>
              ))
            ) : (
              <ListItem>
                <ListItemText primary="You have no new notifications." />
              </ListItem>
            )}
          </List>
        </Box>
      </Popover>
    </>
  );
};

export default Notifications;
