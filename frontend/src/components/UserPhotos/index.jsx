import React, { useState, useEffect } from "react";
import { Typography,  Box,  Paper,  Divider, Avatar, CircularProgress, IconButton } from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import { useParams, useNavigate } from "react-router-dom";
import fetchModel, { API_BASE_URL } from "../../lib/fetchModelData";
import FeedbackForm from "../Feedback/FeedbackForm";

function formatDateTime(dateTimeString) {
  return new Date(dateTimeString).toLocaleString();
}

function UserPhotos({loggedInUser}) {
  const { id } = useParams(); 
  const navigate = useNavigate();
  const [photos, setPhotos] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refresh, setRefresh] = useState(false);
  const userId = id || loggedInUser._id;
  const handleCommentAdded = () => {
    setRefresh(prev => !prev);
  };
  const handlePostDelete = async (photoId) => {
    try {
      const data = await fetchModel(`/photo/${photoId}`, {method: 'DELETE'});
      setPhotos(photos.filter(photo => photo._id !== photoId));
    } catch (err) {
      console.error("Error delete photo:", err);
    }
  };
  useEffect(() => {
    const fetchData = async () => {
      if (!userId) return;
      try {
        if(!user) setLoading(true);
        const [photosData, userData] = await Promise.all([
          fetchModel(`/photo/${userId}`), 
          fetchModel(`/user/${userId}`),
        ]);
        setPhotos(photosData);
        setUser(userData);
      } catch (err) {
        console.error("Error fetching photos:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [userId, refresh]); 

  if (loading) return <Box sx={{ p: 3, textAlign: "center" }}><CircularProgress /></Box>;
  if (!user) return <Box sx={{ p: 3 }}><Typography>User not found</Typography></Box>;

  return (
    <Box sx={{ p: 1 }}> {/* Giảm padding để tránh chiếm dụng không gian đẩy Grid */}
      <Typography variant="h4" gutterBottom>
        Photos of {user.first_name} {user.last_name}
      </Typography>
      <Divider sx={{ mb: 3 }} />

      {photos.length === 0 ? (<Typography variant="body1">No photos available</Typography>): 
        (
        photos.map((photo) => (
          <Paper key={photo._id} elevation={3} sx={{ mb: 4, p: 2, boxSizing: 'border-box', overflow: 'hidden' }}>
            {photo.user_id && loggedInUser?._id && photo.user_id.toString() === loggedInUser._id.toString() && 
            (<IconButton aria-label="delete" color="error" onClick={() => handlePostDelete(photo._id)}>
              <DeleteIcon />
            </IconButton>)}
            <Box sx={{ mb: 2, textAlign: "center" }}>
              <img
                src={`http://localhost:8888/images/${photo.file_name}`}
                alt="Post"
                style={{ maxWidth: "100%", height: "auto", borderRadius: "4px" }}
              />
              <Typography variant="caption" display="block" color="textSecondary" sx={{ mt: 1 }}>
                Posted on {formatDateTime(photo.date_time)}
              </Typography>
            </Box>

            <Divider sx={{ my: 2 }} />

            <Typography variant="h6" gutterBottom>Comments:</Typography>
            
            {photo.comment && photo.comment.length > 0 ? (
              photo.comment.map((c) => (
                <Box key={c._id} sx={{ mb: 2, p: 1.5, bgcolor: "#f9f9f9", borderRadius: "8px", maxWidth: "100%" }}>
                  <Box sx={{ display: "flex", alignItems: "center", mb: 0.5 }}>
                    <Avatar sx={{ width: 24, height: 24, mr: 1, fontSize: "0.8rem" }}>
                      {c.user_id?.first_name?.[0] || "?"}
                    </Avatar>
                    <Typography 
                      variant="subtitle2" 
                      sx={{ fontWeight: "bold", cursor: "pointer", color: "#1976d2" }}
                      onClick={() => navigate(`/users/${c.user_id?._id}`)}
                    >
                      {c.user_id?.first_name} {c.user_id?.last_name}
                    </Typography>
                    <Typography variant="caption" sx={{ ml: "auto", color: "gray" }}>
                      {formatDateTime(c.date_time)}
                    </Typography>
                  </Box>
                  <Typography variant="body2" sx={{ wordBreak: "break-all" }}>
                    {c.comment}
                  </Typography>
                </Box>
              ))
            ) : (
              <Typography variant="body2" color="textSecondary" sx={{ mb: 2,  wordBreak: "break-all" }}>
                No comments yet.
              </Typography>
            )}

            <Box sx={{ mt: 2 }}>
              <FeedbackForm photo_id={photo._id} onCommentAdded={handleCommentAdded} />
            </Box>
          </Paper>
        ))
      )}
    </Box>
  );
}

export default UserPhotos;