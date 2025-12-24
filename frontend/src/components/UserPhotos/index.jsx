import React, { useState, useEffect } from "react";
import { Typography,  Box,  Paper,  Divider, Avatar, CircularProgress, IconButton, TextField } from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import { useParams, useNavigate } from "react-router-dom";
import fetchModel, { API_BASE_URL } from "../../lib/fetchModelData";
import FeedbackForm from "../Feedback/FeedbackForm";
import CommentItem from "./CommentItem";
function formatDateTime(dateTimeString) {
  return new Date(dateTimeString).toLocaleString();
}

function UserPhotos({loggedInUser}) {
  const { id } = useParams(); 
  const navigate = useNavigate();
  const [photos, setPhotos] = useState([]);
  const [likes, setLikes] = useState();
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
  const handleLike = async (photoId) => {
    try {
      const updatedPhoto =await fetchModel(`/photo/${photoId}/like`, {method: 'POST'});
      setPhotos(photos.map(photo => photo._id === photoId ? updatedPhoto: photo));
    } catch (err) {
      console.error("Error in like function:", err);
    }
  }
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
    <Box sx={{ p: 1 }}> 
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
              <img src={`http://localhost:8888/images/${photo.file_name}`} alt="Post" style={{ maxWidth: "100%", height: "auto", borderRadius: "4px" }}/>
              <Typography variant="caption" display="block" color="textSecondary" sx={{ mt: 1 }}>
                Posted on {formatDateTime(photo.date_time)} - Number of Comments: {photo.comment_count}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <IconButton onClick={() => handleLike(photo._id)}>
                {photo.likes?.includes(loggedInUser?._id.toString()) ? (<FavoriteIcon sx={{ color: 'red' }}/>) : (<FavoriteBorderIcon />)}
              </IconButton>
              <Typography variant="body2">{photo.likes?.length} likes</Typography>
            </Box>

            <Divider sx={{ my: 2 }} />

            <Typography variant="h6" gutterBottom>Comments:</Typography>
            
            {photo.comment && photo.comment.length > 0 ? (
              photo.comment.map((c) => (
                <CommentItem key={c._id} c={c} photoId={photo._id} onUpdate={handleCommentAdded} loggedInUser={loggedInUser}/>
              ))
            ) : (
              <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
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