import {
  useNavigate,
} from "react-router-dom";

import {
  User,
} from "lucide-react";

function ArtistCard({
  artist,
}) {

  const navigate =
    useNavigate();

  return (

    <div
      className="track-card"
      onClick={() =>
        navigate(
          `/artists/${artist.artist_id}`
        )
      }
      style={{
        cursor: "pointer",
      }}
    >

      <div
        className="track-art"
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
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />

        ) : (

          <div
            style={{
              width: "100%",
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >

            <User size={80} />

          </div>

        )}

      </div>

      <div
        className="track-info"
      >

        <h3>
          {artist.artist_name}
        </h3>

        <p>
          {artist.total_tracks}
          {" "}
          tracks
        </p>

        <p>
          {artist.total_plays}
          {" "}
          plays
        </p>

      </div>

    </div>

  );

}

export default ArtistCard;