import {
  useEffect,
  useState,
} from "react";

import {
  Link,
} from "react-router-dom";

import { Music2 } from "lucide-react";

import api from "../services/api";

function DashboardPage() {

  const [profile,
    setProfile] =
    useState(null);

  const [tracks,
    setTracks] =
    useState([]);

  const [releases,
    setReleases] =
    useState([]);

  const [analytics,
    setAnalytics] =
    useState(null);

  const [loading,
    setLoading] =
    useState(true);

  useEffect(() => {

    fetchDashboard();

  }, []);

  async function fetchDashboard() {

    try {

      const token =
        localStorage.getItem(
          "accessToken"
        );

      const headers = {
        Authorization:
          `Bearer ${token}`,
      };

      const profileResponse =
        await api.get(
          "/accounts/artist-profile/me/",
          { headers }
        );

      setProfile(
        profileResponse.data
      );

      const tracksResponse =
        await api.get(
          "/music/tracks/",
          { headers }
        );

      setTracks(
        tracksResponse.data
      );

      const releasesResponse =
        await api.get(
          "/music/releases/",
          { headers }
        );

      setReleases(
        releasesResponse.data
      );

      const analyticsResponse =
        await api.get(
          `/music/artists/${profileResponse.data.artist_id}/analytics/`,
          { headers }
        );

      setAnalytics(
        analyticsResponse.data
      );

    } catch (error) {

      console.error(error);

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

      const token =
        localStorage.getItem(
          "accessToken"
        );

      await api.delete(
        `/music/tracks/${trackId}/delete/`,
        {
          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }
      );

      setTracks(
        prev =>
          prev.filter(
            track =>
              track.track_id !==
              trackId
          )
      );

    } catch (error) {

      console.error(error);

    }
  }

  if (loading) {
    return <h2>Loading...</h2>;
  }

  const singles =
    tracks.filter(
      track =>
        !track.release_id
    );

  return (

    <div className="dashboard-page">

      {/* PROFILE HEADER */}

      <div
        style={{
          textAlign: "center",
          marginBottom: "40px",
        }}
      >

        {profile?.profile_image ? (

          <img
            src={
              `http://127.0.0.1:8000${profile.profile_image}`
            }
            alt={profile.artist_name}
            style={{
              width: "150px",
              height: "150px",
              borderRadius: "50%",
              objectFit: "cover",
              marginBottom: "20px",
            }}
          />

        ) : (

          <div
            style={{
              display: "flex",
              justifyContent: "center",
              marginBottom: "20px",
            }}
          >

            <Music2 size={120} />

          </div>

        )}

        <h1>

          Welcome back,{" "}

          <strong>
            {profile?.artist_name}
          </strong>

        </h1>

      </div>
      <div
        style={{
          textAlign: "center",
          marginBottom: "30px",
        }}
      >
        <Link
          to="/dashboard/profile/edit"
        >
          Edit Profile
        </Link>
      </div>

      {/* STATS */}

      {analytics && (

        <div
          className="artist-stats"
          style={{
            marginBottom: "40px",
          }}
        >

          <div>

            <strong>
              {analytics.total_tracks}
            </strong>

            <span>
              {" "}Tracks
            </span>

          </div>

          <div>

            <strong>
              {releases.length}
            </strong>

            <span>
              {" "}Releases
            </span>

          </div>

          <div>

            <strong>
              {analytics.total_plays}
            </strong>

            <span>
              {" "}Plays
            </span>

          </div>

          <div>

            <strong>
              {
                analytics.total_listening_sessions
              }
            </strong>

            <span>
              {" "}Sessions
            </span>

          </div>

        </div>

      )}

      {/* QUICK ACTIONS */}

      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: "20px",
          marginBottom: "50px",
        }}
      >

        <Link
          to="/dashboard/upload"
        >

          + Upload Track

        </Link>

        <Link
          to="/dashboard/releases/create"
        >

          + Create Release

        </Link>

      </div>

      {/* RELEASES */}

      <h2>
        My Releases
      </h2>

      {releases.length === 0 && (

        <p>
          No releases created yet.
        </p>

      )}
      <br></br><br></br>
      <h2>Albums</h2>

      <div
        className="tracks-grid"
      >

        {releases.map(release => (

          <Link
            key={release.release_id}
            to={`/dashboard/releases/${release.release_id}`}
            style={{
              textDecoration: "none",
              color: "inherit",
            }}
          >

            <div
              className="track-card"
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

              <h3
                style={{
                  textAlign: "center",
                }}
              >

                {release.title}

              </h3>
              <br></br>

            </div>

          </Link>

        ))}

      </div>

      {/* SINGLES */}
  <h2
    style={{
      marginTop: "50px",
    }}
  >
    Singles
  </h2>
  {singles.length === 0 && (
      <p>
        No singles yet.
      </p>
    )}
    <div
      className="tracks-grid"
    >
      {singles.map(track => (
        <div
          key={track.track_id}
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
            <div
              className="track-info"
            >

              <h3>
                {track.title}
              </h3>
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
              <span>
                {track.plays_count} plays
              </span>
              <div
                style={{
                  marginTop: "15px",
                  display: "flex",
                  gap: "10px",
                  flexWrap: "wrap",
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

export default DashboardPage;