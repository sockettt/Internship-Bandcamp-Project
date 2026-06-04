import {
  useNavigate,
} from "react-router-dom";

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
    >
      <br></br>
      <h3 align="center">
        {artist.artist_name}
      </h3> <br></br>

      <p align="center">
        {artist.total_tracks}
        {" "}
        tracks
      </p> <br></br>

      <p align="center">
        {artist.total_plays}
        {" "}
        plays
      </p> <br></br>

    </div>

  );
}

export default ArtistCard;