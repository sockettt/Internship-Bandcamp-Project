import {
  useEffect,
  useState,
} from "react";

import {
  useParams,
  useNavigate,
} from "react-router-dom";

import { Music2 } from "lucide-react";

import { FaInstagram, FaYoutube, FaSpotify, FaGlobe } from "react-icons/fa";

import api from "../services/api";

import TrackCard from "../components/TrackCard";

function ArtistPage() {

  const { artistId } =
    useParams();

  const navigate =
    useNavigate();

  const [artist,
    setArtist] =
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

    fetchArtist();

  }, [artistId]);

  async function fetchArtist() {

    try {

      const artistResponse =
        await api.get(
          `/accounts/artists/${artistId}/`
        );

      setArtist(
        artistResponse.data
      );

      const tracksResponse =
        await api.get(
          "/music/public/tracks/"
        );

      const artistTracks =
        tracksResponse.data.filter(
          track =>
            track.artist_name?.toLowerCase() ===
            artistResponse.data.artist_name?.toLowerCase()
        );

      setTracks(
        artistTracks
      );

      const releasesResponse =
        await api.get(
          "/music/public/releases/"
        );

      const artistReleases =
        releasesResponse.data.filter(
          release =>
            release.artist_name?.toLowerCase() ===
            artistResponse.data.artist_name?.toLowerCase()
        );

      setReleases(
        artistReleases
      );

      const token =
        localStorage.getItem(
          "accessToken"
        );

      if (token) {

        const analyticsResponse =
          await api.get(
            `/music/artists/${artistId}/analytics/`,
            {
              headers: {
                Authorization:
                  `Bearer ${token}`,
              },
            }
          );

        setAnalytics(
          analyticsResponse.data
        );
      }

    } catch (error) {

      console.error(
        "ARTIST PAGE ERROR:",
        error
      );

    } finally {

      setLoading(false);

    }
  }

  if (loading) {

    return (
      <h2>
        Loading...
      </h2>
    );
  }

  if (!artist) {

    return (
      <h2>
        Artist not found
      </h2>
    );
  }

  return (

    <div className="artist-page">

      {/* HEADER */}

      <div
        className="artist-header"
        style={{
          display: "flex",
          gap: "40px",
          alignItems: "center",
          marginBottom: "50px",
        }}
      >

        <div className="artist-image">

          {artist.profile_image ? (

            <img
              src={
                `http://127.0.0.1:8000${artist.profile_image}`
              }
              alt={
                artist.artist_name
              }
              style={{
                width: "220px",
                height: "220px",
                objectFit: "cover",
                borderRadius: "12px",
              }}
            />

          ) : (

            <Music2
              size={100}
            />

          )}

        </div>

        <div>

          <h1>

            {artist.artist_name}

          </h1>

          <p
            className="artist-bio"
          >

            {
              artist.bio ||
              "No bio available."
            }

          </p>

          {/* SOCIAL LINKS */}

          {artist.social_links && (

            <div
              style={{
                display: "flex",
                gap: "12px",
                marginTop: "20px",
                flexWrap: "wrap",
              }}
            >

              {artist.social_links.instagram && (

                <a
                  href={`https://${artist.social_links.instagram}`}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "10px 15px",
                    background: "#1a1a1a",
                    borderRadius: "999px",
                    textDecoration: "none",
                    color: "white",
                  }}
                >

                  <FaInstagram />
                  Instagram

                </a>

              )}

              {artist.social_links.youtube && (

                <a
                  href={`https://${artist.social_links.youtube}`}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "10px 15px",
                    background: "#1a1a1a",
                    borderRadius: "999px",
                    textDecoration: "none",
                    color: "white",
                  }}
                >

                  <FaYoutube />
                  YouTube

                </a>

              )}

              {artist.social_links.spotify && (

                <a
                  href={`https://${artist.social_links.spotify}`}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "10px 15px",
                    background: "#1a1a1a",
                    borderRadius: "999px",
                    textDecoration: "none",
                    color: "white",
                  }}
                >

                  <FaSpotify />
                  Spotify

                </a>

              )}

              {artist.social_links.website && (

                <a
                  href={`https://${artist.social_links.website}`}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "10px 15px",
                    background: "#1a1a1a",
                    borderRadius: "999px",
                    textDecoration: "none",
                    color: "white",
                  }}
                >

                  <FaGlobe />
                  Website

                </a>

              )}

            </div>

          )}

          {analytics && (

            <div
              className="artist-stats"
              style={{
                marginTop: "25px",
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

        </div>

      </div>

      {/* RELEASES */}

      <h2>
        Releases
      </h2>

      {releases.length === 0 && (

        <p>
          No releases yet.
        </p>

      )}

      <div className="tracks-grid">

        {releases.map(release => (

          <div
            key={
              release.release_id
            }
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
                alt={
                  release.title
                }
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
            <br></br>
            <div
              style={{
                padding: "0 15px 15px 15px",
                textAlign: "center",
              }}
            >

              <h3
                style={{
                  marginBottom: "10px",
                }}
              >
                {release.title}
              </h3>

              <p
                style={{
                  color: "#aaa",
                  fontSize: "15px",
                }}
              >

                {release.published_at
                  ? new Date(
                    release.published_at
                  ).getFullYear()
                  : "Draft"}

                {" • "}

                {release.release_type === "ep"
                  ? "EP"
                  : release.release_type
                    ?.charAt(0)
                    .toUpperCase() +
                  release.release_type?.slice(1)}

              </p>

            </div>
          </div>

        ))}

      </div>

      <br />

      {/* TRACKS */}

      <h2>
        Tracks
      </h2>

      <div className="tracks-grid">

        {tracks.map(track => (

          <TrackCard
            key={track.track_id}
            track={track}
          />

        ))}

      </div>

    </div>

  );
}

export default ArtistPage;