import {
  useEffect,
  useState,
} from "react";

import {
  Link,
} from "react-router-dom";

import {
  Heart,
  Music,
  Trash2,
} from "lucide-react";

import api from "../services/api";

function PlaylistPage() {

  const [
    playlists,
    setPlaylists,
  ] = useState([]);

  const [
    title,
    setTitle,
  ] = useState("");

  const [
    description,
    setDescription,
  ] = useState("");

  useEffect(() => {

    fetchPlaylists();

  }, []);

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

  async function createPlaylist() {

    if (!title.trim()) {
      return;
    }

    try {

      await api.post(
        "/music/playlists/create/",
        {
          title,
          description,
        }
      );

      setTitle("");
      setDescription("");

      fetchPlaylists();

    }

    catch (error) {

      console.error(error);

    }

  }

  async function deletePlaylist(
    playlistId
  ) {

    const confirmed =
      window.confirm(
        "Delete playlist?"
      );

    if (!confirmed) {
      return;
    }

    try {

      await api.delete(
        `/music/playlists/${playlistId}/delete/`
      );

      fetchPlaylists();

    }

    catch (error) {

      console.error(error);

    }

  }

  return (

    <div
      style={{
        maxWidth: "1000px",
        margin: "0 auto",
        padding: "30px",
      }}
    >

      <h1
        style={{
          fontSize: "3rem",
          marginBottom: "30px",
        }}
      >

        Your Library

      </h1>

      {/* CREATE PLAYLIST */}

      <div
        style={{
          marginBottom: "50px",
        }}
      >

        <input
          type="text"
          placeholder="Playlist title"
          value={title}
          onChange={(e) =>
            setTitle(
              e.target.value
            )
          }
          style={{
            width: "100%",
            padding: "12px",
          }}
        />

        <br />
        <br />

        <textarea
          placeholder="Description"
          value={description}
          onChange={(e) =>
            setDescription(
              e.target.value
            )
          }
          style={{
            width: "100%",
            padding: "12px",
            minHeight: "100px",
          }}
        />

        <br />
        <br />

        <button
          onClick={
            createPlaylist
          }
        >

          Create Playlist

        </button>

      </div>

      {/* LIKED SONGS */}

      <Link
        to="/liked-songs"
        style={{
          textDecoration: "none",
          color: "inherit",
        }}
      >

        <div
          style={{
            marginBottom: "25px",
            padding: "20px",
            border: "1px solid #333",
            borderRadius: "10px",
            display: "flex",
            alignItems: "center",
            gap: "20px",
            cursor: "pointer",
          }}
        >

          <div
            style={{
              width: "70px",
              height: "70px",
              borderRadius: "8px",
              background:
                "linear-gradient(135deg,#8b5cf6,#4c1d95)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >

            <Heart
              fill="white"
              size={30}
            />

          </div>

          <div>

            <h3
              style={{
                margin: 0,
              }}
            >

              Liked Songs

            </h3>

            <p
              style={{
                color: "#b3b3b3",
                marginTop: "8px",
              }}
            >

              Your favorite tracks

            </p>

          </div>

        </div>

      </Link>

      {/* PLAYLISTS */}

      {playlists.map(
        playlist => (

          <div
            key={
              playlist.playlist_id
            }
            style={{
              marginBottom: "20px",
              padding: "20px",
              border:
                "1px solid #333",
              borderRadius: "10px",
              display: "flex",
              justifyContent:
                "space-between",
              alignItems:
                "center",
            }}
          >

            <Link
              to={`/playlists/${playlist.playlist_id}`}
              style={{
                textDecoration:
                  "none",
                color:
                  "inherit",
                flex: 1,
                display: "flex",
                alignItems: "center",
                gap: "20px",
              }}
            >

              <div
                style={{
                  width: "70px",
                  height: "70px",
                  borderRadius: "8px",
                  background:
                    "#222",
                  display: "flex",
                  alignItems: "center",
                  justifyContent:
                    "center",
                }}
              >

                <Music
                  size={28}
                />

              </div>

              <div>

                <h3
                  style={{
                    margin: 0,
                  }}
                >

                  {playlist.title}

                </h3>

                <p
                  style={{
                    color:
                      "#b3b3b3",
                    marginTop:
                      "8px",
                  }}
                >

                  {
                    playlist.track_count
                  }

                  {" "}

                  track
                  {playlist.track_count !== 1
                    ? "s"
                    : ""}

                </p>

              </div>

            </Link>

            <button
              onClick={() =>
                deletePlaylist(
                  playlist.playlist_id
                )
              }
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

              Delete

            </button>

          </div>

        )
      )}

    </div>

  );

}

export default PlaylistPage;