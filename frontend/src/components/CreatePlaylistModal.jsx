import {
  useState,
} from "react";

import api from "../services/api";

function CreatePlaylistModal({
  open,
  onClose,
  onCreated,
}) {

  const [
    title,
    setTitle,
  ] = useState("");

  const [
    description,
    setDescription,
  ] = useState("");

  if (!open) {
    return null;
  }

  async function handleCreate() {

    if (!title.trim()) {
      return;
    }

    try {

      const response =
        await api.post(
          "/music/playlists/create/",
          {
            title,
            description,
          }
        );

      onCreated(
        response.data
      );

      setTitle("");
      setDescription("");

      onClose();

    }

    catch (error) {

      console.error(
        error
      );

      alert(
        "Failed to create playlist."
      );

    }

  }

  return (

    <div
      className="modal-overlay"
    >

      <div
        className="playlist-modal"
      >

        <h2>
          Create Playlist
        </h2>

        <input
          type="text"
          placeholder="Playlist Name"
          value={title}
          onChange={(e) =>
            setTitle(
              e.target.value
            )
          }
        />

        <textarea
          placeholder="Description"
          value={description}
          onChange={(e) =>
            setDescription(
              e.target.value
            )
          }
        />

        <div
          className="modal-actions"
        >

          <button
            onClick={onClose}
            className="cancel-btn"
          >
            Cancel
          </button>

          <button
            onClick={
              handleCreate
            }
            className="create-btn"
          >
            Create
          </button>

        </div>

      </div>

    </div>

  );

}

export default CreatePlaylistModal;