import {
  useEffect,
  useState,
} from "react";

import {
  useParams,
  Link,
  useNavigate,
} from "react-router-dom";

import {
  Music2,
} from "lucide-react";

import api from "../services/api";

function ReleaseDetailPage() {

  const { releaseId } =
    useParams();

  const navigate =
    useNavigate();

  const [release,
    setRelease] =
    useState(null);

  const [tracks,
    setTracks] =
    useState([]);

  const [loading,
    setLoading] =
    useState(true);

  useEffect(() => {

    fetchRelease();
    fetchTracks();

  }, []);

  async function fetchRelease() {

    try {

      const response =
        await api.get(
          `/music/releases/${releaseId}/`
        );

      console.log(
        response.data
      );

      setRelease(
        response.data
      );

    } catch (error) {

      console.error(
        error
      );

    }

  }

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

      console.error(
        error
      );

    } finally {

      setLoading(false);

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
      fetchRelease();

    } catch (error) {

      console.error(
        error
      );

    }

  }

  async function deleteRelease() {

    const confirmDelete =
      window.confirm(
        "Delete this release and all its tracks?"
      );

    if (!confirmDelete) {
      return;
    }

    try {

      await api.delete(
        `/music/releases/${releaseId}/delete/`
      );

      navigate(
        "/dashboard"
      );

    } catch (error) {

      console.error(
        error
      );

      alert(
        "Failed to delete release"
      );

    }

  }

  async function tryPublish(
    forcePublish = false
  ) {

    try {

      await api.post(
        `/music/releases/${releaseId}/publish/`,
        {
          force_publish:
            forcePublish
        }
      );

      alert(
        "Release published successfully!"
      );

      fetchRelease();
      fetchTracks();

    } catch (error) {

      const data =
        error?.response?.data;

      if (
        data?.requires_confirmation
      ) {

        const confirmed =
          window.confirm(
            `${data.warning}\n\n${data.suggestion}\n\nPublish anyway?`
          );

        if (confirmed) {

          await tryPublish(
            true
          );

        }

        return;

      }

      alert(
        data?.error ||
        "Failed to publish release"
      );

    }

  }

  async function publishRelease() {

    await tryPublish(
      false
    );

  }

  async function unpublishRelease() {

    const confirmed =
      window.confirm(
        "Unpublish this release?"
      );

    if (!confirmed) {
      return;
    }

    try {

      await api.delete(
        `/music/releases/${releaseId}/publish/`
      );

      alert(
        "Release unpublished successfully!"
      );

      fetchRelease();
      fetchTracks();

    } catch (error) {

      console.error(
        error
      );

      alert(
        "Failed to unpublish release"
      );

    }

  }

  if (
    loading ||
    !release
  ) {

    return (
      <h2>
        Loading...
      </h2>
    );

  }

  return (

    <div className="release-detail-page">

      <div
        style={{
          display: "flex",
          gap: "30px",
          marginBottom: "40px",
          alignItems: "center",
          flexWrap: "wrap",
        }}
      >

        {release.cover_artwork ? (

          <img
            src={
              `http://127.0.0.1:8000${release.cover_artwork}`
            }
            alt={release.title}
            style={{
              width: "250px",
              height: "250px",
              objectFit: "cover",
              borderRadius: "12px",
            }}
          />

        ) : (

          <div
            style={{
              width: "250px",
              height: "250px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              border: "1px solid #333",
              borderRadius: "12px",
            }}
          >

            <Music2 size={80} />

          </div>

        )}

        <div>

          <p
            style={{
              color: "#9f6cff",
              marginBottom: "10px",
            }}
          >

            {release.release_type
              ?.toUpperCase()}

          </p>

          <h1>
            {release.title}
          </h1> <br></br>

          <p>

            {release.track_count === 0
              ? "No Tracks"
              : release.track_count === 1
              ? "1 Track"
              : `${release.track_count} Tracks`}

          </p>

          <br />

          <div>

            <p>

              Publication:
              {" "}

              {release.is_published
                ? "Published"
                : "Draft"}

            </p>

            <br />

            <p>

              Visibility:
              {" "}

              {release.visibility_status
                ?.charAt(0)
                .toUpperCase() +
                release.visibility_status
                  ?.slice(1)}

            </p>

          </div>

        </div>

      </div>

      <div
        style={{
          display: "flex",
          gap: "15px",
          flexWrap: "wrap",
          marginBottom: "40px",
        }}
      >

        <Link
          to={`/dashboard/releases/${releaseId}/edit`}
        >

          Edit Release

        </Link>

        <Link
          to={`/dashboard/releases/${releaseId}/tracks/create`}
        >

          Add Track

        </Link>

        {release.is_published ? (

          <button
            onClick={
              unpublishRelease
            }
          >

            Unpublish Release

          </button>

        ) : (

          <button
            onClick={
              publishRelease
            }
          >

            Publish Release

          </button>

        )}

        <button
          onClick={
            deleteRelease
          }
        >

          Delete Release

        </button>

      </div>

      <h2
        style={{
          marginBottom: "25px",
        }}
      >

        Tracks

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
                  {" "}
                  plays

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
      <br></br><br></br><br></br><br></br><br></br><br></br>

    </div>

  );

}

export default ReleaseDetailPage;