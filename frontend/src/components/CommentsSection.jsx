import {
  useEffect,
  useState,
} from "react";

import api from "../services/api";

function CommentsSection({
  trackId,
}) {

  const [comments, setComments] =
    useState([]);

  const [content, setContent] =
    useState("");

  useEffect(() => {

    fetchComments();

  }, [trackId]);

  async function fetchComments() {

    try {

      const response =
        await api.get(
          `/music/tracks/${trackId}/comments/`
        );

      setComments(
        response.data
      );

    } catch (error) {

      console.error(error);
    }
  }

  async function submitComment() {

    if (!content.trim()) return;

    try {

      await api.post(
        `/music/tracks/${trackId}/comment/`,
        {
          content,
        }
      );

      setContent("");

      fetchComments();

    } catch (error) {

      console.error(error);

      alert(
        "You must be logged in."
      );
    }
  }

  return (
    <div className="comments-section">

      <h3>Write a Comment</h3>
      <textarea
        value={content}
        onChange={(e) =>
          setContent(
            e.target.value
          )
        }
        rows={3}
      />
      <br></br>

      <button
        onClick={submitComment}
      >
        Post
      </button>
      <br></br><br></br>

      <h2><u>Comments</u></h2>

      {comments.map(
        (comment) => (
          <div
            key={
              comment.comment_id
            }
            className="comment"
          >
            <h3><b>
              {comment.username}
            </b></h3>
            <h4>
              {comment.content}
            </h4>
          </div>
        )
      )}

    </div>
  );
}

export default CommentsSection;