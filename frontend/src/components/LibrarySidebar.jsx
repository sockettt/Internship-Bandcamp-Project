import {
  useEffect,
  useState,
} from "react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import {
  Plus,
  Heart,
  Music2,
} from "lucide-react";

import CreatePlaylistModal
  from "./CreatePlaylistModal";

import api
  from "../services/api";

function LibrarySidebar() {

  const navigate =
    useNavigate();

  const [
    playlists,
    setPlaylists,
  ] = useState([]);

  const [
    followedArtists,
    setFollowedArtists,
  ] = useState([]);

  const [
    showModal,
    setShowModal,
  ] = useState(false);

  useEffect(() => {

    fetchPlaylists();

    fetchFollowedArtists();

    function handleFollowChange() {

      fetchFollowedArtists();

    }

    function handlePlaylistChange() {
      fetchPlaylists();

    }

    window.addEventListener(
      "followedArtistsChanged",
      handleFollowChange
    );

    window.addEventListener(
      "playlistsChanged",
      handlePlaylistChange
    );

    return () => {

      window.removeEventListener(
        "followedArtistsChanged",
        handleFollowChange
      );
      window.removeEventListener(
        "playlistsChanged",
        handlePlaylistChange
      );

    };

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

      console.error(
        error
      );

    }

  }

  async function fetchFollowedArtists() {

    try {

      const response =
        await api.get(
          "/music/followed-artists/"
        );

      setFollowedArtists(
        response.data
      );

    }

    catch (error) {

      console.error(
        error
      );

    }

  }

  return (

    <aside
      className="library-sidebar"
    >

      <div
        className="library-header"
      >

        <h2>
          Your Library
        </h2>

      </div>

      <button
        className="create-playlist-btn"
        onClick={() =>
          setShowModal(
            true
          )
        }
      >

        <Plus size={18} />

        Create Playlist

      </button>

      <Link
        to="/liked-songs"
        className="liked-songs-link"
      >

        <Heart size={18} />

        Liked Songs

      </Link>

      <div
        className="library-divider"
      />

      {/* PLAYLISTS */}

      <h4
        style={{
          color: "#aaa",
          marginTop: "15px",
          marginBottom: "12px",
          fontSize: "14px",
        }}
      >

        Playlists

      </h4>

      <div
        className="playlist-list"
      >

        {playlists.map(
          playlist => (

            <Link
              key={
                playlist.playlist_id
              }
              to={
                `/playlists/${playlist.playlist_id}`
              }
              className="playlist-link"
            >

              {playlist.playlist_display_artwork ? (

                <img
                  src={
                    `http://127.0.0.1:8000${playlist.playlist_display_artwork}`
                  }
                  alt={
                    playlist.title
                  }
                  style={{
                    width: "36px",
                    height: "36px",
                    borderRadius: "6px",
                    objectFit: "cover",
                    flexShrink: 0,
                  }}
                />

              ) : (

                <div
                  style={{
                    width: "36px",
                    height: "36px",
                    borderRadius: "6px",
                    background:
                      "linear-gradient(135deg,#8b5cf6,#4c1d95)",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    flexShrink: 0,
                  }}
                >

                  <Music2
                    size={16}
                  />

                </div>

              )}

              <span>

                {playlist.title}

              </span>

            </Link>

          )
        )}

      </div>

      <div
        className="library-divider"
        style={{
          marginTop: "16px",
        }}
      />

      {/* FOLLOWED ARTISTS */}

      <h4
        style={{
          color: "#aaa",
          marginTop: "15px",
          marginBottom: "12px",
          fontSize: "14px",
        }}
      >

        Followed Artists

      </h4>

      <div
        className="playlist-list"
      >

        {followedArtists.map(
          artist => (

            <Link
              key={
                artist.artist_id
              }
              to={
                `/artists/${artist.artist_id}`
              }
              className="playlist-link"
            >

              {artist.profile_image ? (

                <img
                  src={
                    `http://127.0.0.1:8000${artist.profile_image}`
                  }
                  alt={
                    artist.artist_name
                  }
                  style={{
                    width: "36px",
                    height: "36px",
                    borderRadius: "50%",
                    objectFit: "cover",
                    flexShrink: 0,
                  }}
                />

              ) : (

                <div
                  style={{
                    width: "36px",
                    height: "36px",
                    borderRadius: "50%",
                    background: "#333",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    flexShrink: 0,
                  }}
                >

                  <Music2
                    size={16}
                  />

                </div>

              )}

              <span>

                {artist.artist_name}

              </span>

            </Link>

          )
        )}

      </div>

      <CreatePlaylistModal

        open={
          showModal
        }

        onClose={() =>
          setShowModal(
            false
          )
        }

        onCreated={(
          newPlaylist
        ) => {

          fetchPlaylists();

          navigate(
            `/playlists/${newPlaylist.playlist_id}`
          );

        }}

      />

    </aside>

  );

}

export default LibrarySidebar;