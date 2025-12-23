import React, { useEffect, useState } from "react";
import fetchModel from "../../lib/fetchModelData";
import { useNavigate } from "react-router-dom";
import { List, ListItem, ListItemButton, ListItemAvatar, ListItemText, Avatar, Typography, Divider, Paper, Badge} from "@mui/material";
export default function UserList({loggedInUser}) {
    const [users, setUsers] = useState([]);
    const [error, setError] = useState(null);
    const navigate = useNavigate();
    useEffect(() => {
        const fetchUser = async () => {
            try {
                const data = await fetchModel("/user/list");
                setUsers(data);
            } catch (error) {
                console.error("Error fetching user:", error);
                setError(error);
            }
        }
        fetchUser();
    }, []);
    const filteredUser = users.filter(user => loggedInUser._id !== user._id);
    const handleUserClick = (id) => {
        navigate(`/user/${id}`);
    }
    return (
        <Paper elevation={2} sx={{ maxHeight: '80vh', overflow: 'auto', borderRadius: 2 }}>
          <List sx={{ width: '100%', bgcolor: 'background.paper', p: 0 }}>
            {filteredUser.map((user, index) => (
              <React.Fragment key={user._id}>
                <ListItem disablePadding>
                  <ListItemButton  onClick={() => handleUserClick(user._id)} sx={{  '&:hover': { bgcolor: '#f0f7ff' }, py: 1.5}}>
                    <ListItemText
                      primary={
                        <Typography variant="subtitle1" fontWeight="bold">
                          {`${user.first_name} ${user.last_name}`}
                        </Typography>
                      }
                      secondary={
                        <Typography variant="caption" color="text.secondary">
                          {`Photos: ${user.photo_count} • Comments: ${user.feedback_count}`}
                        </Typography>
                      }
                    />
                  </ListItemButton>
                </ListItem>
                {index < filteredUser.length - 1 && <Divider component="li" />}
              </React.Fragment>
            ))}
          </List>
        </Paper>
    );
}