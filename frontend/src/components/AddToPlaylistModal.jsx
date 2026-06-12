import {
  useEffect,
  useState,
} from "react";

import api from "../services/api";

function AddToPlaylistModal({
  isOpen,
  onClose,
  trackId,
}) {

  const [
    playlists,
    setPlaylists,
  ] = useState([]);

  const [
    selectedPlaylists,
    setSelectedPlaylists,
  ] = useState([]);

  const [
    loading,
    setLoading,
  ] = useState(false);

  useEffect(() => {

    if (isOpen) {

      fetchPlaylists();

    }

  }, [isOpen]);

  async function fetchPlaylists() {

    try {

      const response =
        await api.get(
          "/music/playlists/"
        );

      setPlaylists(
        response.data
      );

    }

    catch (error) {

      console.error(error);

    }

  }

  function togglePlaylist(
    playlistId
  ) {

    if (
      selectedPlaylists.includes(
        playlistId
      )
    ) {

      setSelectedPlaylists(

        selectedPlaylists.filter(
          id => id !== playlistId
        )

      );

    }

    else {

      setSelectedPlaylists([
        ...selectedPlaylists,
        playlistId,
      ]);

    }

  }

  async function handleAdd() {

    if (
      selectedPlaylists.length === 0
    ) {
      return;
    }

    setLoading(true);

    try {

      await Promise.all(

        selectedPlaylists.map(
          playlistId =>

            api.post(

              `/music/playlists/${playlistId}/add-track/`,

              {
                track_id: trackId,
              }

            )
        )

      );

      alert(
        "Track added successfully!"
      );

      onClose();

    }

    catch (error) {

      console.error(error);

      alert(
        "Failed to add track."
      );

    }

    finally {

      setLoading(false);

    }

  }

  if (!isOpen) {
    return null;
  }

  return (

    <div
      style={{
        position: "fixed",
        inset: 0,
        background:
          "rgba(0,0,0,0.75)",
        display: "flex",
        justifyContent:
          "center",
        alignItems:
          "center",
        zIndex: 9999,
      }}
    >

      <div
        style={{
          background: "#18181b",
          padding: "30px",
          borderRadius: "12px",
          width: "450px",
          maxWidth: "90%",
        }}
      >

        <h2
          style={{
            marginBottom: "20px",
          }}
        >

          Add To Playlist

        </h2>

        {playlists.length === 0 ? (

          <>
            <p>
              No playlists created.
            </p>

            <div
              style={{
                display: "flex",
                justifyContent:
                  "flex-end",
                marginTop: "25px",
              }}
            >

              <button
                onClick={onClose}
                style={{
                  padding:
                    "10px 18px",
                  background:
                    "#444",
                  color:
                    "white",
                  border:
                    "none",
                  borderRadius:
                    "8px",
                  cursor:
                    "pointer",
                }}
              >

                Cancel

              </button>

            </div>
          </>

        ) : (

          <>
            <div
              style={{
                display: "flex",
                flexDirection:
                  "column",
                gap: "12px",
                marginBottom:
                  "25px",
              }}
            >

              {playlists.map(
                playlist => (

                  <label
                    key={
                      playlist.playlist_id
                    }
                    style={{
                      display: "flex",
                      alignItems:
                        "center",
                      gap: "10px",
                      cursor:
                        "pointer",
                    }}
                  >

                    <input
                      type="checkbox"
                      checked={
                        selectedPlaylists.includes(
                          playlist.playlist_id
                        )
                      }
                      onChange={() =>
                        togglePlaylist(
                          playlist.playlist_id
                        )
                      }
                    />

                    {playlist.title}

                  </label>

                )
              )}

            </div>

            <div
              style={{
                display: "flex",
                justifyContent:
                  "flex-end",
                gap: "10px",
              }}
            >

              <button
                onClick={onClose}
                style={{
                  padding:
                    "10px 18px",
                  background:
                    "#444",
                  color:
                    "white",
                  border:
                    "none",
                  borderRadius:
                    "8px",
                  cursor:
                    "pointer",
                }}
              >

                Cancel

              </button>

              <button
                onClick={
                  handleAdd
                }
                disabled={
                  loading
                }
                style={{
                  padding:
                    "10px 18px",
                  background:
                    "#8b5cf6",
                  color:
                    "white",
                  border:
                    "none",
                  borderRadius:
                    "8px",
                  cursor:
                    "pointer",
                }}
              >

                Add

              </button>

            </div>
          </>

        )}

      </div>

    </div>

  );

}

export default AddToPlaylistModal;