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
    showModal,
    setShowModal,
  ] = useState(false);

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

              <Music2
                size={16}
              />

              {playlist.title}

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