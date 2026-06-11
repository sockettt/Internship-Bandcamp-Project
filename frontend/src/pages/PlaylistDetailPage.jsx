import {
  useEffect,
  useState,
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
} from "lucide-react";

import api from "../services/api";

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

      <h1
        style={{
          fontSize: "3rem",
          marginBottom: "10px",
        }}
      >
        {playlist.title}
      </h1>
      <br></br>

      {playlist.description && (

        <h4
          style={{
            color: "#b3b3b3",
            fontWeight: "normal",
            marginBottom: "20px",
          }}
        >
          {playlist.description}
        </h4>

      )}

      <p
        style={{
          color: "#b3b3b3",
          fontSize: "1rem",
          marginBottom: "25px",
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

                .

                {" "}

                {track.track_title}

                {" - "}

                {track.artist_name}

              </div>

              <button
                onClick={(e) => {

                  e.stopPropagation();

                  removeTrack(
                    track.playlist_track_id
                  );

                }}
                style={{
                  background:
                    "#dc2626",
                  color:
                    "white",
                  border:
                    "none",
                  borderRadius:
                    "6px",
                  padding:
                    "8px 12px",
                  cursor:
                    "pointer",
                  display:
                    "flex",
                  alignItems:
                    "center",
                  gap:
                    "6px",
                }}
              >

                <Trash2
                  size={16}
                />

                Remove

              </button>

            </div>

          )
        )

      )}

    </div>

  );

}

export default PlaylistDetailPage;