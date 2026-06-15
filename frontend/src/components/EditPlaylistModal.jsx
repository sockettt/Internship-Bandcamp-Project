import {
  useState,
  useEffect,
} from "react";

import api from "../services/api";

function EditPlaylistModal({
  open,
  onClose,
  playlist,
  onUpdated,
}) {

  const [
    title,
    setTitle,
  ] = useState("");

  const [
    description,
    setDescription,
  ] = useState("");

  useEffect(() => {

    if (playlist) {

      setTitle(
        playlist.title || ""
      );

      setDescription(
        playlist.description || ""
      );

    }

  }, [playlist]);

  if (!open) {
    return null;
  }

  async function handleSave() {

    try {

      const response =
        await api.put(

          `/music/playlists/${playlist.playlist_id}/update/`,

          {
            title,
            description,
          }

        );

      onUpdated(
        response.data.playlist
      );

      onClose();

    }

    catch (error) {

      console.error(error);

      alert(
        "Failed to update playlist."
      );

    }

  }

  return (

    <div className="modal-overlay">

      <div className="playlist-modal">

        <h2>
          Edit Playlist
        </h2>

        <input
          type="text"
          value={title}
          onChange={(e) =>
            setTitle(
              e.target.value
            )
          }
        />

        <textarea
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
            className="cancel-btn"
            onClick={onClose}
          >
            Cancel
          </button>

          <button
            className="create-btn"
            onClick={handleSave}
          >
            Save
          </button>

        </div>

      </div>

    </div>

  );

}

export default EditPlaylistModal;