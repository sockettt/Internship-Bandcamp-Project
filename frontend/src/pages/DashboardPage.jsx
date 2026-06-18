import {
  useEffect,
  useState,
} from "react";

import {
  Link,
} from "react-router-dom";

import {
  Music2,
} from "lucide-react";

import api from "../services/api";

function DashboardPage() {

  const [profile,
    setProfile] =
    useState(null);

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

  const albums =
    releases.filter(
      release =>
        release.release_type ===
        "album"
    );

  const eps =
    releases.filter(
      release =>
        release.release_type ===
        "ep"
    );

  const singles =
    releases.filter(
      release =>
        release.release_type ===
        "single"
    );

  function renderReleaseGrid(
    releaseList
  ) {

    return (

      <div
        className="tracks-grid"
      >

        {releaseList.map(
          release => (

            <Link
              key={release.release_id}
              to={`/dashboard/releases/${release.release_id}`}
              style={{
                textDecoration:
                  "none",
                color:
                  "inherit",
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
                      width:
                        "100%",
                      height:
                        "300px",
                      objectFit:
                        "cover",
                      borderRadius:
                        "6px",
                      marginBottom:
                        "10px",
                    }}
                  />

                ) : (

                  <div
                    style={{
                      height:
                        "300px",
                      display:
                        "flex",
                      justifyContent:
                        "center",
                      alignItems:
                        "center",
                    }}
                  >

                    <Music2
                      size={80}
                    />

                  </div>

                )}

                <h3
                  style={{
                    textAlign:
                      "center",
                  }}
                >

                  {release.title}

                </h3>
                <br></br>

                <p
                  style={{
                    textAlign:
                      "center",
                    opacity:
                      0.7,
                  }}
                >
                  {release.track_count === 1 ? (
                    "1 track"
                  ) : (
                    `${release.track_count} tracks`
                  )}
                </p>
                <br></br>

              </div>

            </Link>

          )
        )}

      </div>

    );

  }

  if (loading) {

    return (
      <h2>
        Loading...
      </h2>
    );

  }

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

            <Music2
              size={120}
            />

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
          to="/dashboard/releases/create"
        >

          + Create Release

        </Link>

      </div>

      <h2>
        My Releases
      </h2>

      {releases.length === 0 && (

        <p>
          No releases created yet.
        </p>

      )}

      <br />
      <br />

      {/* ALBUMS */}

      <h2>
        Albums
      </h2>

      {albums.length === 0 && (

        <p>
          No albums yet.
        </p>

      )}

      {renderReleaseGrid(
        albums
      )}

      <br />
      <br />

      {/* EPS */}

      <h2>
        EPs
      </h2>

      {eps.length === 0 && (

        <p>
          No EPs yet.
        </p>

      )}

      {renderReleaseGrid(
        eps
      )}

      <br />
      <br />

      {/* SINGLES */}

      <h2>
        Singles
      </h2>

      {singles.length === 0 && (

        <p>
          No singles yet.
        </p>

      )}

      {renderReleaseGrid(
        singles
      )}
      <br></br><br></br><br></br><br></br><br></br><br></br><br></br>
    </div>

  );

}

export default DashboardPage;