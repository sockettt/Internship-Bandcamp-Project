import {
  useEffect,
  useState,
} from "react";

import {
  useParams,
  useNavigate,
  Link,
} from "react-router-dom";

import {
  ArrowLeft,
  Music2,
  Heart,
  Play,
  Pause,
} from "lucide-react";

import api from "../services/api";

import CommentsSection
  from "../components/CommentsSection";

import {
  usePlayer,
} from "../context/PlayerContext";

function TrackDetailPage() {

  const { trackId } =
    useParams();

  const navigate =
    useNavigate();

  const {
    currentTrack,
    isPlaying,
    playTrack,
    pauseTrack,
    resumeTrack,
  } = usePlayer();

  const [
    track,
    setTrack,
  ] = useState(null);

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    likesCount,
    setLikesCount,
  ] = useState(0);

  const [
    liked,
    setLiked,
  ] = useState(false);

  const [
    playlists,
    setPlaylists,
  ] = useState([]);

  useEffect(() => {

    fetchTrack();

  }, [trackId]);

  async function fetchTrack() {

    try {

      const response =
        await api.get(
          `/music/public/tracks/${trackId}/`
        );

      setTrack(
        response.data
      );

      setLikesCount(
        response.data.likes_count
      );

      setLiked(
        response.data.liked_by_user
      );

    } catch (error) {

      console.error(error);

    } finally {

      setLoading(false);

    }

  }

  async function toggleLike() {

    try {

      const response =
        await api.post(
          `/music/tracks/${trackId}/like/`
        );

      setLikesCount(
        response.data.likes_count
      );

      setLiked(
        response.data.message ===
        "Track liked"
      );

    } catch (error) {

      console.error(error);

      alert(
        "Please login first"
      );

    }

  }

  async function fetchPlaylists() {

    try {

      const response =
        await api.get(
          "/music/playlists/"
        );

      return response.data;

    } catch (error) {

      console.error(error);

      return [];

    }

  }

  async function addToPlaylist() {

    try {

      const playlistData =
        await fetchPlaylists();

      if (
        playlistData.length === 0
      ) {

        alert(
          "You don't have any playlists."
        );

        return;

      }

      const playlistList =
        playlistData
          .map(
            (playlist, index) =>
              `${index + 1}. ${playlist.title}`
          )
          .join("\n");

      const choice =
        prompt(
          `Select Playlist:\n\n${playlistList}`
        );

      if (!choice) {
        return;
      }

      const selectedPlaylist =
        playlistData[
        Number(choice) - 1
        ];

      if (!selectedPlaylist) {

        alert(
          "Invalid playlist."
        );

        return;

      }

      await api.post(

        `/music/playlists/${selectedPlaylist.playlist_id}/add-track/`,

        {
          track_id:
            track.track_id,
        }

      );

      alert(
        "Track added successfully!"
      );

    } catch (error) {

      console.error(error);

      alert(
        "Failed to add track."
      );

    }

  }

  async function handlePlayTrack() {

    if (
      currentTrack?.track_id ===
      track.track_id
    ) {

      if (isPlaying) {

        pauseTrack();

      }

      else {

        resumeTrack();

      }

      return;

    }

    await playTrack({

      track_id:
        track.track_id,

      title:
        track.title,

      artist_name:
        track.artist_name,

      artist_id:
        track.artist_id,

      release_id:
        track.release_id,

    });

  }

  if (loading) {

    return (
      <h2>
        Loading...
      </h2>
    );

  }

  if (!track) {

    return (
      <h2>
        Track not found
      </h2>
    );

  }

  return (

    <div className="track-detail-page">

      {/* BACK BUTTON */}

      <div
        style={{
          marginBottom: "20px",
        }}
      >

        <button
          onClick={() =>
            navigate(-1)
          }
          style={{
            background:
              "transparent",
            border:
              "none",
            color:
              "white",
            cursor:
              "pointer",
            display:
              "flex",
            alignItems:
              "center",
            gap:
              "8px",
            fontSize:
              "16px",
            fontWeight:
              "bold",
          }}
        >

          <ArrowLeft
            size={20}
          />

          Back

        </button>

      </div>

      <div className="track-detail-card">

        <div className="track-art">

          {track.display_artwork ? (

            <img
              src={`http://127.0.0.1:8000${track.display_artwork}`}
              alt={track.title}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
            />

          ) : (

            <Music2 size={64} />

          )}

        </div>

        <div className="track-detail-info">

          <h1>
            {track.title}
          </h1>

          <h3>

            <Link
              to={`/artists/${track.artist_id}`}
              className="artist-link"
            >

              {track.artist_name
                ?.split(" ")
                .map(
                  word =>
                    word.charAt(0).toUpperCase() +
                    word.slice(1)
                )
                .join(" ")}

            </Link>

          </h3>

          <p className="detail-genre">
            {track.genre}
          </p>

          <button
            onClick={
              handlePlayTrack
            }
            style={{
              marginTop: "15px",
              marginBottom: "20px",
              padding:
                "12px 24px",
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
              display:
                "flex",
              alignItems:
                "center",
              gap:
                "8px",
              fontSize:
                "16px",
              fontWeight:
                "bold",
            }}
          >

            {currentTrack?.track_id ===
              track.track_id &&
              isPlaying ? (

              <Pause size={18} />

            ) : (

              <Play size={18} />

            )}

            {currentTrack?.track_id ===
              track.track_id &&
              isPlaying

              ? "Pause"

              : "Play Track"}

          </button>

          <button
            onClick={
              addToPlaylist
            }
            style={{
              marginBottom: "20px",
              marginLeft: "10px",
              padding:
                "12px 24px",
              background:
                "#333",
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

            Add To Playlist

          </button>

          <div className="detail-stats">

            <span>
              ⏱ {track.duration_seconds}s
            </span>

            <span>
              ▶ {track.plays_count} plays
            </span>

            <button
              className="like-button"
              onClick={
                toggleLike
              }
            >

              <Heart
                size={18}
                fill={
                  liked
                    ? "#ef4444"
                    : "none"
                }
                color={
                  liked
                    ? "#ef4444"
                    : "white"
                }
              />

              {likesCount} likes

            </button>

          </div>

          <div className="detail-description">

            <h2>
              Description
            </h2>

            <p>

              {track.description ||

                "No description available."}

            </p>

          </div>

        </div>

      </div>

      <CommentsSection
        trackId={trackId}
      />

    </div>

  );

}

export default TrackDetailPage;