import { useEffect, useState } from "react";
import { Grid, Paper, Box } from "@mui/material";
import { BrowserRouter as Router, Routes, Route, useNavigate, Outlet, Navigate } from "react-router-dom";

import TopBar from "./components/TopBar";
import UserDetail from "./components/UserDetail";
import UserList from "./components/UserList";
import UserPhotos from "./components/UserPhotos";
import NewPhoto from "./components/UserPhotos/NewPhoto";
import LoginRegister from "./components/LoginRegister/LoginRegister";
import ProtectedRoute from "./ProtectedRoute";

function AppLayout({user, onLogout}) {
 
  return (
    <Box sx={{ flexGrow: 1 }}>
      <TopBar user={user} onLogout={onLogout} />
      
      {user ? (
        <Box sx={{display: 'flex', mt: 10, px: 2, gap: 2, width: '100%', boxSizing: 'border-box'}}> 

        <Box sx={{ width: '280px', flexShrink: 0}}>
          <Box sx={{ position: 'sticky', top: '85px' }}>
            <Paper elevation={3} sx={{ p: 2, maxHeight: 'calc(100vh - 120px)', overflowY: 'auto' }}>
              <UserList loggedInUser={user}/>
            </Paper>
          </Box>
        </Box>
        <Box sx={{ flex: 1, minWidth: 0, overflow: 'hidden'}}>
          <Paper elevation={3} sx={{ p: 2, minHeight: 'calc(100vh - 120px)' }}>
            <Outlet />
          </Paper>
        </Box>

      </Box>
      ) : (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh', mt: 10 }}>
          <Paper elevation={3} sx={{ p: 4, maxWidth: 400, width: '100%' }}>
            <Outlet />
          </Paper>
        </Box>
      )}
    </Box>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const token = localStorage.getItem("token");
    if (storedUser && token) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  function handleLogout() {
    setUser(null);
    localStorage.clear();
    navigate("/"); 
  }
  return (
    <Routes>
      <Route path="/" element={<AppLayout user={user} onLogout={handleLogout}/>}>
        <Route index element={user && user._id ?(<UserPhotos loggedInUser={user}/>) :(<LoginRegister onLogin={(u) => setUser(u)}/>)} />
        <Route path="user/:id" element={<ProtectedRoute user={user}><UserDetail /></ProtectedRoute>} />
        <Route path="photo/:id" element={<ProtectedRoute user={user}><UserPhotos /></ProtectedRoute>} />
        <Route path="photo/new" element={<ProtectedRoute user={user}><NewPhoto loggedInUser={user}/></ProtectedRoute>} />
        <Route path="user" element={<ProtectedRoute user={user}><div>Select a user from the list</div></ProtectedRoute>} />
      </Route>
    </Routes>
  );
}