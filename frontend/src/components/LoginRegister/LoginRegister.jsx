import { useState } from "react";
import {useNavigate} from "react-router-dom";
import "./styles.css";
function LoginForm({onLogin, switchToRegister}) {
    const [creds, setCreds] = useState({});
    const [error, setError] = useState(null);
    const navigate = useNavigate();
    const handleLogin = async () => {
        try {
            const response = await fetch("http://localhost:8888/api/user/login", {
                method: "POST",
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(creds)
            });
            const data = await response.json();
            if (response.ok) {
                localStorage.setItem("token", data.token);
                localStorage.setItem("user", JSON.stringify(data.user));
                onLogin && onLogin(data.user);
                navigate("/");
            } else setError(data.message);
        } catch (error) {
            console.error("Error login:", error);
            setError("Login failed");
        }
    }
    return (
        <div className="form-container">
            <div className="form-group">
                <span>Username:</span>
                <input type="text" onChange={(e) => setCreds({...creds, username: e.target.value})}/>
            </div>
            <div className="form-group">
                <span>Password:</span>
                <input type="password" onChange={(e) => setCreds({...creds, password: e.target.value})}/>
            </div>
            
            <button className="register-button" onClick={handleLogin}>Login</button>
            {error && <p className="error-message">{error}</p>}
            <p>New user? <span onClick={switchToRegister} style={{cursor:'pointer', color:'blue'}}>Register</span></p>
        </div>
    );
}

function RegisterForm({switchToLogin}) {
    const [creds, setCreds] = useState({});
    const [error, setError] = useState(null);
    const navigate = useNavigate();
    const handleRegister = async () => {
        try {
            const response = await fetch("http://localhost:8888/api/user/register", {
                method: 'POST',
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(creds)
            });
            const data = await response.json();
            if (response.ok) {
                console.log("Registered successfully");
                navigate("/");
                switchToLogin(true);
            } else setError(data.message);
        } catch (error) {
            console.error("Register error:", error);
            setError("Register failed");
        }
    }
    return (
        <div className="form-container">
            <div className="form-group">
                <span>Username:</span>
                <input type="text" onChange={e => setCreds({...creds, login_name: e.target.value})}/>
            </div>
            <div className="form-group">
                <span>Password:</span>
                <input type="password" onChange={e => setCreds({...creds, password: e.target.value})}/>
            </div>
            <div className="form-group">
                <span>First_name:</span>
                <input type="text" onChange={e => setCreds({...creds, first_name: e.target.value})}/>
            </div>
            <div className="form-group">
                <span>Last_name:</span>
                <input type="text" onChange={e => setCreds({...creds, last_name: e.target.value})}/>
            </div>
            <div className="form-group">
                <span>Location:</span>
                <input type="text" onChange={e => setCreds({...creds, location: e.target.value})}/>
            </div>
            <div className="form-group">
                <span>Description:</span>
                <input type="text" onChange={e => setCreds({...creds, description: e.target.value})}/>
            </div>
            <div className="form-group">
                <span>Occupation:</span>
                <input type="text" onChange={e => setCreds({...creds, occupation: e.target.value})}/>
            </div>
            <button className="register-button" onClick={handleRegister}>Register</button>
            {error && <p className="error-message">{error}</p>}
            <p>Already have an account?<span onClick={switchToLogin} style={{cursor:'pointer', color:'blue'}}>Login</span></p>
        </div>
    );
}
export default function LoginRegister({onLogin}) {
    const [isLogin, setIsLogin] = useState(true);
    return (
        <div>
            {isLogin? (
                <LoginForm onLogin={onLogin} switchToRegister={() => setIsLogin(false)} />
            ): (
                <RegisterForm switchToLogin={() => setIsLogin(true)}/>
            )
            }
        </div>
    );
}