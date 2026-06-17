import {
  useEffect,
  useState,
  useRef,
} from "react";

import {
  useParams,
  useNavigate,
} from "react-router-dom";

import {
  usePlayer,
} from "../context/PlayerContext";

import {
  Play,
  Trash2,
  Music2,
  Pencil,
  ArrowUp,
  ArrowDown,
} from "lucide-react";

import api from "../services/api";

import EditPlaylistModal
  from "../components/EditPlaylistModal";

function PlaylistDetailPage() {

  const { playlistId } =
    useParams();

  const navigate =
    useNavigate();

  const {
    playQueue,
  } = usePlayer();

  const [
    playlist,
    setPlaylist,
  ] = useState(null);

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    uploadingCover,
    setUploadingCover,
  ] = useState(false);

  const [
    showCoverMenu,
    setShowCoverMenu,
  ] = useState(false);

  const fileInputRef =
    useRef(null);

  const [
    editingPlaylist,
    setEditingPlaylist,
  ] = useState(false);

  useEffect(() => {

    fetchPlaylist();

  }, [playlistId]);

  async function fetchPlaylist() {

    try {

      const response =
        await api.get(
          `/music/playlists/${playlistId}/`
        );

      setPlaylist(
        response.data
      );

    }

    catch (error) {

      console.error(error);

    }

    finally {

      setLoading(false);

    }

  }

  async function uploadCover(
    event
  ) {

    const file =
      event.target.files[0];

    if (!file) {
      return;
    }

    const formData =
      new FormData();

    formData.append(
      "cover_artwork",
      file
    );

    try {

      setUploadingCover(
        true
      );

      await api.post(

        `/music/playlists/${playlistId}/cover/`,

        formData,

        {
          headers: {
            "Content-Type":
              "multipart/form-data",
          },
        }

      );

      fetchPlaylist();
      window.dispatchEvent(
        new Event(
          "playlistsChanged"
        )
      );
    }

    catch (error) {

      console.error(error);

      alert(
        "Failed to upload cover artwork."
      );

    }

    finally {

      setUploadingCover(
        false
      );

    }

  }

  async function reorderTrack(
    playlistTrackId,
    direction
  ) {

    try {

      await api.post(
        `/music/playlists/${playlistId}/reorder/`,
        {
          playlist_track_id:
            playlistTrackId,
          direction,
        }
      );

      fetchPlaylist();

      window.dispatchEvent(
        new Event(
          "playlistsChanged"
        )
      );

    }

    catch (error) {

      console.error(error);

      alert(
        "Failed to reorder track."
      );

    }

  }

  async function removeCover() {

    try {

      await api.post(
        `/music/playlists/${playlistId}/cover/remove/`
      );

      fetchPlaylist();
      window.dispatchEvent(
        new Event(
          "playlistsChanged"
        )
      );

      setShowCoverMenu(
        false
      );

    }

    catch (error) {

      console.error(error);

      alert(
        "Failed to remove cover."
      );

    }

  }
  async function revertCover() {

    try {

      await api.post(
        `/music/playlists/${playlistId}/cover/revert/`
      );

      fetchPlaylist();
      window.dispatchEvent(
        new Event(
          "playlistsChanged"
        )
      );

      setShowCoverMenu(
        false
      );

    }

    catch (error) {

      console.error(error);

      alert(
        "Failed to revert cover."
      );

    }

  }

  async function deletePlaylist() {

    const confirmed =
      window.confirm(
        "Are you sure you want to delete this playlist?"
      );

    if (!confirmed) {
      return;
    }

    try {

      await api.delete(
        `/music/playlists/${playlistId}/delete/`
      );

      window.dispatchEvent(
        new Event(
          "playlistsChanged"
        )
      );

      navigate("/");

    }

    catch (error) {

      console.error(error);

      alert(
        "Failed to delete playlist."
      );

    }

  }

  function handlePlaylistUpdated() {

    fetchPlaylist();

    window.dispatchEvent(
      new Event(
        "playlistsChanged"
      )
    );

  }

  function formatDuration() {

    if (
      !playlist ||
      playlist.tracks.length === 0
    ) {
      return "";
    }

    const totalSeconds =
      playlist.tracks.reduce(
        (total, track) =>
          total +
          (track.duration_seconds || 0),
        0
      );

    const hours =
      Math.floor(
        totalSeconds / 3600
      );

    const minutes =
      Math.floor(
        (totalSeconds % 3600) / 60
      );

    const seconds =
      totalSeconds % 60;

    if (hours > 0) {

      return `${hours} hr ${minutes} min`;

    }

    return `${minutes} min ${seconds} sec`;

  }

  async function removeTrack(
    playlistTrackId
  ) {

    const confirmed =
      window.confirm(
        "Remove this track from playlist?"
      );

    if (!confirmed) {
      return;
    }

    try {

      await api.delete(
        `/music/playlists/tracks/${playlistTrackId}/remove/`
      );

      fetchPlaylist();

    }

    catch (error) {

      console.error(error);

      alert(
        "Failed to remove track."
      );

    }

  }

  async function handlePlayPlaylist() {

    if (
      playlist.tracks.length === 0
    ) {
      return;
    }

    const queueTracks =
      playlist.tracks.map(track => ({

        track_id:
          track.track_id,

        title:
          track.track_title,

        artist_name:
          track.artist_name,

        artist_id:
          track.artist_id,

        release_id:
          track.release_id,

        display_artwork:
          track.display_artwork,

      }));

    await playQueue(
      queueTracks,
      0
    );

    navigate(
      `/tracks/${queueTracks[0].track_id}`
    );

  }

  async function handleTrackClick(
    clickedTrack,
    clickedIndex
  ) {

    const queueTracks =
      playlist.tracks.map(track => ({

        track_id:
          track.track_id,

        title:
          track.track_title,

        artist_name:
          track.artist_name,

        artist_id:
          track.artist_id,

        release_id:
          track.release_id,

        display_artwork:
          track.display_artwork,

      }));

    await playQueue(
      queueTracks,
      clickedIndex
    );

    navigate(
      `/tracks/${clickedTrack.track_id}`
    );

  }

  if (loading) {

    return (
      <h2>
        Loading...
      </h2>
    );

  }

  if (!playlist) {

    return (
      <h2>
        Playlist not found
      </h2>
    );

  }

  return (

    <div
      style={{
        maxWidth: "1200px",
        margin: "0 auto",
        padding: "30px",
      }}
    >

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "25px",
          marginBottom: "40px",
        }}
      >

        <div
          style={{
            position: "relative",
            width: "220px",
            height: "220px",
            borderRadius: "12px",
            overflow: "hidden",
            flexShrink: 0,
            background: "linear-gradient(135deg,#8b5cf6,#4c1d95)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >

          {playlist.cover_mode === "custom" &&
            playlist.cover_artwork ? (

            <img
              src={`http://127.0.0.1:8000${playlist.cover_artwork}`}
              alt={playlist.title}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
            />

          ) : playlist.cover_mode === "auto" &&
            playlist.tracks.length > 0 &&
            playlist.tracks[0]?.display_artwork ? (

            <img
              src={
                `http://127.0.0.1:8000${playlist.tracks[0].display_artwork}`
              }
              alt={playlist.title}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
            />

          ) : (

            <Music2
              size={90}
            />

          )}

          <div
            style={{
              position: "absolute",
              bottom: "10px",
              right: "10px",
            }}
          >

            <button
              onClick={() =>
                setShowCoverMenu(
                  !showCoverMenu
                )
              }
              style={{
                background:
                  "rgba(0,0,0,0.8)",
                border: "none",
                borderRadius: "50%",
                padding: "10px",
                cursor: "pointer",
                color: "white",
              }}
            >

              <Pencil
                size={18}
              />

            </button>

            {showCoverMenu && (

              <div
                style={{
                  position: "absolute",
                  right: 0,
                  bottom: "55px",
                  background: "#222",
                  border: "1px solid #444",
                  borderRadius: "8px",
                  minWidth: "180px",
                  overflow: "hidden",
                }}
              >

                <button
                  onClick={() =>
                    fileInputRef.current.click()
                  }
                  style={{
                    width: "100%",
                    padding: "12px",
                    background: "none",
                    border: "none",
                    color: "white",
                    cursor: "pointer",
                    textAlign: "left",
                  }}
                >
                  Upload Image
                </button>

                {playlist.cover_mode !==
                  "auto" && (

                    <button
                      onClick={
                        revertCover
                      }
                      style={{
                        width: "100%",
                        padding: "12px",
                        background: "none",
                        border: "none",
                        color: "white",
                        cursor: "pointer",
                        textAlign: "left",
                      }}
                    >
                      Revert To Original
                    </button>

                  )}

                {playlist.cover_mode !== "none" && (

                  <button
                    onClick={removeCover}
                    style={{
                      width: "100%",
                      padding: "12px",
                      background: "none",
                      border: "none",
                      color: "white",
                      cursor: "pointer",
                      textAlign: "left",
                    }}
                  >
                    Remove Image
                  </button>

                )}

              </div>

            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={
                uploadCover
              }
              style={{
                display: "none",
              }}
            />

          </div>

        </div>

        <div>

          <p>
            Playlist
          </p>
          {uploadingCover && (

            <p
              style={{
                color: "#8b5cf6",
                marginBottom: "10px",
              }}
            >

              Uploading cover...

            </p>

          )}

          <h1
            style={{
              fontSize: "4rem",
              margin: 0,
            }}
          >

            {playlist.title}

          </h1>

          <br />

          {playlist.description && (

            <p
              style={{
                color: "#b3b3b3",
                marginBottom: "15px",
              }}
            >
              {playlist.description}
            </p>

          )}

          <p
            style={{
              color: "#aaa",
            }}
          >

            {playlist.owner_username}

            {" • "}

            {playlist.tracks.length}

            {" "}

            {playlist.tracks.length === 1
              ? "song"
              : "songs"}

            {playlist.tracks.length > 0 && (

              <>
                {" • "}
                {formatDuration()}
              </>

            )}

          </p>

        </div>

      </div>

      <button
        onClick={
          handlePlayPlaylist
        }
        style={{
          padding: "12px 24px",
          background: "#8b5cf6",
          color: "white",
          border: "none",
          borderRadius: "8px",
          cursor: "pointer",
          fontWeight: "bold",
          display: "flex",
          alignItems: "center",
          gap: "8px",
        }}
      >

        <Play size={18} />

        Play Playlist

      </button>
      <br></br>
      <button
        onClick={() =>
          setEditingPlaylist(
            true
          )
        }
        style={{
          padding: "12px 24px",
          background: "#333",
          color: "white",
          border: "none",
          borderRadius: "8px",
          cursor: "pointer",
          fontWeight: "bold",
          marginLeft: "12px",
        }}
      >

        Edit Playlist

      </button>

      <button
        onClick={
          deletePlaylist
        }
        style={{
          padding: "12px 24px",
          background: "#dc2626",
          color: "white",
          border: "none",
          borderRadius: "8px",
          cursor: "pointer",
          fontWeight: "bold",
          marginLeft: "12px",
        }}
      >

        Delete Playlist

      </button>

      <br />
      <br />

      <hr />

      <br />

      <h2>
        Tracks
      </h2>

      <br />

      {playlist.tracks.length === 0 ? (

        <p>
          No tracks yet.
        </p>

      ) : (

        playlist.tracks.map(
          (track, index) => (

            <div
              key={
                track.playlist_track_id
              }
              onClick={() =>
                handleTrackClick(
                  track,
                  index
                )
              }
              style={{
                cursor: "pointer",
                padding: "12px",
                marginBottom: "10px",
                border:
                  "1px solid #333",
                borderRadius:
                  "8px",
                display: "flex",
                justifyContent:
                  "space-between",
                alignItems:
                  "center",
              }}
            >

              <div>

                {track.position}

                .{" "}

                {track.track_title}

                {" - "}

                {track.artist_name}

              </div>

              <div
                style={{
                  display: "flex",
                  gap: "8px",
                }}
              >

                <button
                  onClick={(e) => {

                    e.stopPropagation();

                    reorderTrack(
                      track.playlist_track_id,
                      "up"
                    );

                  }}
                  style={{
                    background: "#333",
                    color: "white",
                    border: "none",
                    borderRadius: "6px",
                    padding: "8px",
                    cursor: "pointer",
                  }}
                >
                  <ArrowUp size={16} />
                </button>

                <button
                  onClick={(e) => {

                    e.stopPropagation();

                    reorderTrack(
                      track.playlist_track_id,
                      "down"
                    );

                  }}
                  style={{
                    background: "#333",
                    color: "white",
                    border: "none",
                    borderRadius: "6px",
                    padding: "8px",
                    cursor: "pointer",
                  }}
                >
                  <ArrowDown size={16} />
                </button>

                <button
                  onClick={(e) => {

                    e.stopPropagation();

                    removeTrack(
                      track.playlist_track_id
                    );

                  }}
                  style={{
                    background: "#dc2626",
                    color: "white",
                    border: "none",
                    borderRadius: "6px",
                    padding: "8px 12px",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                  }}
                >

                  <Trash2 size={16} />

                  Remove

                </button>

              </div>

            </div>
          )
        )
      )}
      <div
        style={{
          height: "100px",
        }}
      />
      <EditPlaylistModal

        open={
          editingPlaylist
        }

        playlist={
          playlist
        }

        onClose={() =>
          setEditingPlaylist(
            false
          )
        }

        onUpdated={() => {

          handlePlaylistUpdated();

          setEditingPlaylist(
            false
          );

        }}

      />
    </div>
  );

}

export default PlaylistDetailPage;