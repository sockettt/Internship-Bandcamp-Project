import {
  useNavigate,
} from "react-router-dom";

function ReleaseCard({
  release,
}) {

  const navigate =
    useNavigate();

  return (

    <div
      className="track-card"
      onClick={() =>
        navigate(
          `/releases/${release.release_id}`
        )
      }
    >

      {release.cover_artwork ? (

        <img
          src={
            `http://127.0.0.1:8000${release.cover_artwork}`
          }
          alt={release.title}
          style={{
            width: "100%",
            height: "300px",
            objectFit: "cover",
            borderRadius: "6px",
            marginBottom: "10px",
          }}
        />

      ) : (

        <div
          style={{
            height: "180px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          No Cover
        </div>

      )}

      <h3 align="center">
        {release.title}
      </h3>
      <br></br>

      <p align="center">
        {release.artist_name}
      </p>
      <br></br>

    </div>

  );
}

export default ReleaseCard;