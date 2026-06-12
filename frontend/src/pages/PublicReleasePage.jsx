import {
  useEffect,
  useState,
} from "react";

import {
  useNavigate,
  useParams,
  Link,
} from "react-router-dom";

import api from "../services/api";

import {
  usePlayer,
} from "../context/PlayerContext";

function PublicReleasePage() {

  const { releaseId } =
    useParams();

  const navigate =
    useNavigate();

  const { playQueue } =
    usePlayer();

  const [release,
    setRelease] =
    useState(null);

  const [loading,
    setLoading] =
    useState(true);

  const releaseTypeLabels = {
    album: "Album",
    ep: "EP",
    single: "Single",
  };

  useEffect(() => {

    fetchRelease();

  }, []);

  async function fetchRelease() {

    try {

      const response =
        await api.get(
          `/music/public/releases/${releaseId}/`
        );

      setRelease(
        response.data
      );

    } catch (error) {

      console.error(error);

    } finally {

      setLoading(false);

    }

  }

  async function handleTrackClick(
    clickedTrack,
    clickedIndex
  ) {

    const queueTracks =
      release.tracks.map(track => ({

        track_id:
          track.track,

        title:
          track.track_title,

        artist_name:
          release.artist_name,

        artist_id:
          release.artist_id,

        release_id:
          release.release_id,

        display_artwork:
          release.cover_artwork,

      }));

    await playQueue(
      queueTracks,
      clickedIndex
    );

    navigate(
      `/tracks/${clickedTrack.track}`
    );

  }

  function formatDuration(
    totalSeconds
  ) {

    if (!totalSeconds) {

      return "0 sec";

    }

    const minutes =
      Math.floor(
        totalSeconds / 60
      );

    const seconds =
      totalSeconds % 60;

    return (
      `${minutes} min ${seconds} sec`
    );

  }

  if (loading) {

    return (
      <h2>
        Loading...
      </h2>
    );

  }

  if (!release) {

    return (
      <h2>
        Release not found.
      </h2>
    );

  }

  return (

    <div
      className="release-page"
      style={{
        maxWidth: "1400px",
        margin: "0 auto",
        padding: "30px",
      }}
    >

      {/* RELEASE HEADER */}

      <div
        style={{
          textAlign: "center",
          marginBottom: "50px",
        }}
      >

        {release.cover_artwork && (

          <img
            src={`http://127.0.0.1:8000${release.cover_artwork}`}
            alt={release.title}
            style={{
              display: "block",
              margin: "0 auto",
              maxWidth: "100%",
              width: "400px",
              height: "auto",
              marginBottom: "0px",
              borderRadius: "10px",
            }}
          />

        )}

        <br />

        <h1
          style={{
            fontSize: "3rem",
            marginBottom: "10px",
            fontWeight: "bold",
          }}
        >

          {release.title}

        </h1>

        <Link
          to={`/artists/${release.artist_id}`}
          style={{
            color: "#b3b3b3",
            textDecoration: "none",
            fontSize: "1.5rem",
            fontWeight: "bold",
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

          {release.artist_name}

        </Link>

        <p
          style={{
            marginTop: "15px",
            color: "#b3b3b3",
            fontSize: "1.3rem",
            marginBottom: "10px",
          }}
        >

          {
            releaseTypeLabels[
            release.release_type
            ]
          }

        </p>

        <p
          style={{
            color: "#b3b3b3",
            fontSize: "1rem",
            marginBottom: "20px",
          }}
        >

          {release.published_year}

          {" • "}

          {release.track_count}

          {" "}

          {release.track_count === 1
            ? "Track"
            : "Tracks"}

          {" • "}

          {formatDuration(
            release.total_duration_seconds
          )}

        </p>

        {release.description && (

          <p
            style={{
              maxWidth: "800px",
              margin: "20px auto 0",
              color: "#d1d1d1",
              lineHeight: "1.6",
            }}
          >

            {release.description}

          </p>

        )}

      </div>

      {/* TRACKS */}

      <h2
        style={{
          marginBottom: "25px",
        }}
      >

        Tracks

      </h2>

      {release.tracks.length === 0 && (

        <p>
          No tracks available.
        </p>

      )}

      <div
        className="tracks-grid"
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fill, minmax(280px, 1fr))",
          gap: "25px",
        }}
      >

        {release.tracks.map(
          (track, index) => (

            <div
              key={
                track.release_track_id
              }
              onClick={() =>
                handleTrackClick(
                  track,
                  index
                )
              }
              className="track-card"
              style={{
                cursor: "pointer",
                overflow: "hidden",
              }}
            >

              {release.cover_artwork ? (

                <img
                  src={
                    `http://127.0.0.1:8000${release.cover_artwork}`
                  }
                  alt={
                    track.track_title
                  }
                  style={{
                    width: "100%",
                    height: "250px",
                    objectFit: "cover",
                  }}
                />

              ) : (

                <div
                  style={{
                    height: "250px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "4rem",
                  }}
                >

                  🎵

                </div>

              )}

              <div
                style={{
                  padding: "15px",
                }}
              >

                <p
                  style={{
                    color: "#9f6cff",
                    fontWeight: "bold",
                    marginBottom: "8px",
                  }}
                >

                  Track #{track.track_number}

                </p>

                <h3
                  style={{
                    margin: 0,
                  }}
                >

                  {track.track_title}

                </h3>

              </div>

            </div>

          ))}

      </div>
      <br></br><br></br><br></br><br></br>

    </div>

  );

}

export default PublicReleasePage;