import {
  useEffect,
  useState,
} from "react";

import {
  useParams,
  Link,
} from "react-router-dom";

import {
  Music2,
} from "lucide-react";

import api from "../services/api";

function ReleaseDetailPage() {

  const { releaseId } =
    useParams();

  const [tracks,
    setTracks] =
    useState([]);

  const [myTracks,
    setMyTracks] =
    useState([]);

  const [selectedTrack,
    setSelectedTrack] =
    useState("");

  const [trackNumber,
    setTrackNumber] =
    useState("");

  const [loading,
    setLoading] =
    useState(true);

  useEffect(() => {

    fetchTracks();
    fetchMyTracks();

  }, []);

  async function fetchTracks() {

    try {

      const response =
        await api.get(
          `/music/releases/${releaseId}/tracks/`
        );

      setTracks(
        response.data
      );

    } catch (error) {

      console.error(error);

    } finally {

      setLoading(false);

    }

  }

  async function fetchMyTracks() {

    try {

      const response =
        await api.get(
          "/music/tracks/"
        );

      setMyTracks(
        response.data
      );

    } catch (error) {

      console.error(error);

    }

  }

  async function addTrack() {

    if (
      !selectedTrack ||
      !trackNumber
    ) {

      alert(
        "Please select a track and track number"
      );

      return;

    }

    try {

      await api.post(
        `/music/releases/${releaseId}/add-track/`,
        {
          track:
            selectedTrack,

          track_number:
            trackNumber,
        }
      );

      setSelectedTrack("");
      setTrackNumber("");

      fetchTracks();
      fetchMyTracks();

    } catch (error) {

      console.error(error);

      alert(
        "Failed to add track"
      );

    }

  }

  async function deleteTrack(
    trackId
  ) {

    const confirmDelete =
      window.confirm(
        "Delete this track?"
      );

    if (!confirmDelete) {
      return;
    }

    try {

      await api.delete(
        `/music/tracks/${trackId}/delete/`
      );

      fetchTracks();
      fetchMyTracks();

    } catch (error) {

      console.error(error);

    }

  }

  async function publishRelease() {

    try {

      await api.post(
        `/music/releases/${releaseId}/publish/`
      );

      alert(
        "Release published successfully!"
      );

    } catch (error) {

      console.error(error);

      alert(
        error?.response?.data?.error ||
        "Failed to publish release"
      );

    }

  }

  if (loading) {

    return (
      <h2>
        Loading...
      </h2>
    );

  }

  return (

    <div className="release-detail-page">

      <h1>
        Release Details
      </h1>

      <br />
      <br />

      {/* ADD TRACK */}

      <h2>
        Add Track
      </h2>

      <br />

      <div
        style={{
          display: "flex",
          gap: "10px",
          marginBottom: "20px",
          flexWrap: "wrap",
        }}
      >

        <select
          value={selectedTrack}
          onChange={(e) =>
            setSelectedTrack(
              e.target.value
            )
          }
        >

          <option value="">
            Select Track
          </option>

          {myTracks
            .filter(
              track =>
                !track.release_id
            )
            .map(track => (

              <option
                key={track.track_id}
                value={track.track_id}
              >

                {track.title}

              </option>

          ))}

        </select>

        <input
          type="number"
          placeholder="Track Number"
          value={trackNumber}
          onChange={(e) =>
            setTrackNumber(
              e.target.value
            )
          }
        />

        <button
          onClick={addTrack}
        >
          Add Track
        </button>

      </div>

      {/* PUBLISH */}

      <button
        onClick={publishRelease}
        style={{
          marginBottom: "40px",
        }}
      >

        Publish Release

      </button>

      {/* TRACKS */}

      <h2
        style={{
          marginTop: "20px",
          marginBottom: "25px",
        }}
      >

        Tracks In This Release

      </h2>

      {tracks.length === 0 && (

        <p>
          No tracks added yet.
        </p>

      )}

      <div
        className="tracks-grid"
      >

        {[...tracks]
          .sort(
            (a, b) =>
              a.track_number -
              b.track_number
          )
          .map(track => (

          <div
            key={
              track.release_track_id
            }
            className="track-card"
          >

            <div
              className="track-art"
            >

              {track.display_artwork ? (

                <img
                  src={
                    `http://127.0.0.1:8000${track.display_artwork}`
                  }
                  alt={
                    track.track_title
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
                    display: "flex",
                    justifyContent:
                      "center",
                    alignItems:
                      "center",
                    height: "100%",
                  }}
                >

                  <Music2
                    size={64}
                  />

                </div>

              )}

            </div>

            <div
              className="track-info"
            >

              <p
                style={{
                  color: "#9f6cff",
                  marginBottom:
                    "5px",
                  fontWeight:
                    "bold",
                }}
              >

                Track #
                {track.track_number}

              </p>

              <h3>
                {track.track_title}
              </h3>

              <span>

                {track.plays_count}
                {" "}plays

              </span>

              <div
                style={{
                  marginTop: "15px",
                  display: "flex",
                  gap: "10px",
                  flexWrap:
                    "wrap",
                }}
              >

                <Link
                  to={`/tracks/${track.track_id}`}
                >
                  View
                </Link>

                |

                <Link
                  to={`/dashboard/tracks/${track.track_id}/edit`}
                >
                  Edit
                </Link>

                |

                <button
                  onClick={() =>
                    deleteTrack(
                      track.track_id
                    )
                  }
                >
                  Delete
                </button>

              </div>

            </div>

          </div>

        ))}

      </div>

    </div>

  );

}

export default ReleaseDetailPage;