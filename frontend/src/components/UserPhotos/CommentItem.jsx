import { useState } from "react";
import fetchModel from "../../lib/fetchModelData";
import {Box, Typography, IconButton, TextField, Button} from "@mui/material";
const CommentItem = ({ c, photoId, onUpdate, loggedInUser }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [editText, setEditText] = useState(c.comment); 
  
    const handleSave = async () => {
      try {
        await fetchModel(`/feedback/${photoId}/${c._id}`, {
          method: "PATCH",
          body: JSON.stringify({comment: editText})
        });
        setIsEditing(false);
        onUpdate(); 
      } catch (err) {
        console.error("Error in editing comment:", err);
      }
    };
    const isOwner = loggedInUser?._id?.toString() === c.user_id?._id?.toString();
    {console.log(isOwner)}
    return (
      <Box sx={{ mb: 2, p: 1.5, bgcolor: "#f9f9f9", borderRadius: "8px" }}>
        <Typography>
          {isOwner && !isEditing && (
            <IconButton size="small" onClick={() => setIsEditing(true)} sx={{ ml: 1 }}>
                Edit
            </IconButton>
          )}
        </Typography>
         {isEditing ? (
           <Box>
             <TextField 
               fullWidth 
               multiline 
               value={editText} 
               onChange={(e) => setEditText(e.target.value)} 
             />
             <Button onClick={handleSave}>Save</Button>
             <Button onClick={() => setIsEditing(false)}>Cancel</Button>
           </Box>
         ) : (
           <>
             <Typography variant="body2">{c.comment}</Typography>
             <IconButton onClick={() => setIsEditing(true)}></IconButton>
           </>
         )}
      </Box>
    );
};
export default CommentItem;