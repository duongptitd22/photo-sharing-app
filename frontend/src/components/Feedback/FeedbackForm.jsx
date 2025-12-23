
import React, { useState } from "react";
import fetchModel from "../../lib/fetchModelData";

export default function FeedbackForm({ photo_id, onCommentAdded }) {
  const [commentText, setCommentText] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    try {
      const newComment = await fetchModel(`/feedback/${photo_id}`, {
        method: "POST",
        body: JSON.stringify({ comment: commentText })
      });

      setCommentText("");
      onCommentAdded(newComment); 
    } catch (err) {
      alert("Error adding comment: " + err.message);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ marginTop: "10px" }}>
      <input
        type="text"
        value={commentText}
        onChange={(e) => setCommentText(e.target.value)}
        placeholder="Add a comment..."
        style={{ width: "80%", padding: "5px" }}
      />
      <button type="submit" style={{ marginLeft: "5px" }}>Post</button>
    </form>
  );
}