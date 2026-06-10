import { Music2 } from "lucide-react";

import { usePlayer } from "../context/PlayerContext";

import {
  Link,
  useNavigate,
} from "react-router-dom";

const TrackCard = ({ track }) => {

  const {
    playQueue,
  } = usePlayer();

  const navigate =
    useNavigate();

  function handleTrackClick() {

    playQueue(
      [track],
      0
    );

    navigate(
      `/tracks/${track.track_id}`
    );

  }

  return (

    <div className="track-card">

      <div
        onClick={
          handleTrackClick
        }
        className="track-art"
        style={{
          cursor: "pointer",
          overflow: "hidden",
        }}
      >

        {track.display_artwork ? (

          <img
            src={
              `http://127.0.0.1:8000${track.display_artwork}`
            }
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

      <div className="track-info">

        <h3
          onClick={
            handleTrackClick
          }
          style={{
            cursor: "pointer",
          }}
        >

          {track.title}

        </h3>

        {track.artist_id ? (

          <Link
            to={`/artists/${track.artist_id}`}
            onClick={(e) =>
              e.stopPropagation()
            }
            style={{
              color: "#b3b3b3",
              textDecoration:
                "none",
              display: "block",
              marginBottom: "8px",
            }}
            onMouseEnter={(e) => {

              e.target.style.textDecoration =
                "underline";

            }}
            onMouseLeave={(e) => {

              e.target.style.textDecoration =
                "none";

            }}
          >

            {track.artist_name
              ? track.artist_name
                .split(" ")
                .map(
                  word =>
                    word.charAt(0).toUpperCase() +
                    word.slice(1)
                )
                .join(" ")
              : "Unknown Artist"}

          </Link>

        ) : (

          <p>

            {track.artist_name
              ? track.artist_name
                .split(" ")
                .map(
                  word =>
                    word.charAt(0).toUpperCase() +
                    word.slice(1)
                )
                .join(" ")
              : "Unknown Artist"}

          </p>

        )}

        <span>

          {track.plays_count}
          {" "}plays

        </span>

      </div>

    </div>

  );
};

export default TrackCard;