import React, { useEffect, useState } from "react";
import { AppBar, Toolbar, Typography, Box, Button } from "@mui/material";
import { useLocation, useNavigate, Link } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData"; 

export default function TopBar({ user, onLogout }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [context, setContext] = useState("Photo Sharing App");
  useEffect(() => {
    const updateContext = async () => {
      const userMatch = location.pathname.match(/^\/users\/([^/]+)$/);
      if (userMatch) {
        try {
          const userData = await fetchModel(`/user/${userMatch[1]}`);
          setContext(`${userData.first_name} ${userData.last_name}`);
        } catch (err) {
          setContext("User Detail");
        }
        return;
      }
      const photosMatch = location.pathname.match(/^\/photos\/([^/]+)$/);
      if (photosMatch) {
        try {
          const userData = await fetchModel(`/user/${photosMatch[1]}`);
          setContext(`Photos of ${userData.first_name} ${userData.last_name}`);
        } catch (err) {
          setContext("User Photos");
        }
        return;
      }
      if (location.pathname === "/photo/new") {
        setContext("Upload New Photo");
        return;
      }

      setContext("Photo Sharing App");
    };

    if (user) updateContext();
  }, [location.pathname, user]);

  return (
    <AppBar position="fixed" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}>
      <Toolbar>
        {/* Bên trái: Tên ứng dụng hoặc Lời chào */}
        <Typography variant="h6" component="div" sx={{ cursor: "pointer" }} onClick={() => navigate("/")}>
          {user ? `Hi ${user.first_name}` : "Photo App"}
        </Typography>
        {/* Ở giữa: Ngữ cảnh (đang xem ai, ảnh của ai) */}
        <Box sx={{ flexGrow: 1, textAlign: "center" }}>
          <Typography variant="h6" color="inherit">
            {context}
          </Typography>
        </Box>

        {/* Bên phải: Các nút chức năng */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          {user && (
            <>
              <Button component={Link} to="/photo/new" variant="contained" color="secondary" size="small">
                Add Photo
              </Button>
              <Button onClick={onLogout} variant="outlined" color="inherit" size="small">
                Logout
              </Button>
            </>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
}
