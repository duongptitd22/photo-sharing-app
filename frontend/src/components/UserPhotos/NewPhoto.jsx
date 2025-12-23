import React, { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function NewPhoto({loggedInUser}) {
    const navigate = useNavigate();
    const uploadInput = useRef(null);
    const [alert, setAlert] = useState("");
    const handleUpload = async (e) => {
        e.preventDefault();
        if (uploadInput.current.files.length > 0) {
            const formData = new FormData();
            formData.append("photo", uploadInput.current.files[0]);

            try {
                await fetch("http://localhost:8888/api/photo/new", {
                    method: "POST",
                    body: formData,
                    headers: {
                        "Authorization": `Bearer ${localStorage.getItem("token")}`
                    }
                });
                setAlert("Upload successful!");
                navigate("/"); 
            } catch (err) {
                console.error("Upload error:", err);
                setAlert("Upload failed");
            }
        }
    };

    return (
        <div style={{ padding: "20px" }}>
            <h2>Add New Photo</h2>
            <form onSubmit={handleUpload}>
                <input type="file" accept="image/*" ref={uploadInput} required />
                <button type="submit" style={{ marginLeft: "10px" }}>Upload</button>
            </form>
            <p>{alert}</p>
        </div>
    );
}