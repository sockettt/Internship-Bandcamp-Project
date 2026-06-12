import {
  useEffect,
  useState,
} from "react";

import {
  useNavigate,
} from "react-router-dom";

import {
  Play,
  Heart,
} from "lucide-react";

import api from "../services/api";

import {
  usePlayer,
} from "../context/PlayerContext";

function LikedSongsPage() {

  const navigate =
    useNavigate();

  const {
    playQueue,
  } = usePlayer();

  const [
    tracks,
    setTracks,
  ] = useState([]);

  const [
    loading,
    setLoading,
  ] = useState(true);

  useEffect(() => {

    fetchLikedSongs();

  }, []);

  async function fetchLikedSongs() {

    try {

      const response =
        await api.get(
          "/music/liked-songs/"
        );

      setTracks(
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

  async function handlePlayAll() {

    if (
      tracks.length === 0
    ) {
      return;
    }

    const queueTracks =
      tracks.map(track => ({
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
      tracks.map(track => ({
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
            width: "220px",
            height: "220px",
            background:
              "linear-gradient(135deg,#8b5cf6,#4c1d95)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            borderRadius: "12px",
          }}
        >

          <Heart
            size={90}
            fill="white"
          />

        </div>

        <div>

          <p>
            Playlist
          </p>

          <h1
            style={{
              fontSize: "4rem",
              margin: 0,
            }}
          >

            Liked Songs

          </h1>

          <br />

          <p
            style={{
              color: "#aaa",
            }}
          >

            {tracks.length}
            {" "}
            song
            {tracks.length !== 1
              ? "s"
              : ""}

          </p>

        </div>

      </div>

      <button
        onClick={
          handlePlayAll
        }
        style={{
          padding: "12px 24px",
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
          marginBottom:
            "30px",
        }}
      >

        <Play size={18} />

        Play Liked Songs

      </button>

      <hr />
      <br></br>

      <h2>
        Tracks
      </h2>

      <br></br>

      {tracks.length === 0 ? (

        <p>
          No liked songs yet.
        </p>

      ) : (

        tracks.map(
          (
            track,
            index
          ) => (

            <div
              key={
                track.track_id
              }
              onClick={() =>
                handleTrackClick(
                  track,
                  index
                )
              }
              style={{
                cursor:
                  "pointer",
                padding:
                  "12px",
                marginBottom:
                  "10px",
                border:
                  "1px solid #333",
                borderRadius:
                  "8px",
              }}
            >

              {index + 1}

              .{" "}

              {track.title}

              {" - "}

              {
                track.artist_name
              }

            </div>

          )
        )

      )}
      <div
        style={{
          height: "100px",
        }}
      />
    </div>

  );

}

export default LikedSongsPage;