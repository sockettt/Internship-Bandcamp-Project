import {
  useEffect,
  useState,
} from "react";

import {
  useSearchParams,
  useNavigate,
} from "react-router-dom";

import api from "../services/api";

function SearchPage() {

  const [searchParams] =
    useSearchParams();

  const navigate =
    useNavigate();

  const query =
    searchParams.get("q");

  const [results,
    setResults] =
    useState(null);

  const [loading,
    setLoading] =
    useState(true);

  useEffect(() => {

    fetchResults();

  }, [query]);

  async function fetchResults() {

    setLoading(true);

    try {

      const response =
        await api.get(
          `/music/search/details/?q=${query}`
        );

      setResults(
        response.data
      );

    } catch (error) {

      console.error(error);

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

  if (
    !results ||
    results.best_match_type ===
    "none"
  ) {

    return (
      <h2>
        No results found.
      </h2>
    );

  }

  return (

    <div className="search-page">

      <h1>
        Search Results
      </h1>

      <p>

        Results for:

        {" "}

        <strong>
          {query}
        </strong>

      </p>

      <br />

      {/* GENRE SEARCH */}

      {results.best_match_type === "genre" && (

        <>

          <h2>
            Genre
          </h2>
          <br></br>

          <div
            className="track-card"
            style={{
              maxWidth: "350px",
              cursor: "pointer",
              marginBottom: "40px",
            }}
            onClick={() =>
              navigate(
                `/genres/${results.genres[0].slug}`
              )
            }
          >

            <div
              style={{
                width: "100%",
                height: "250px",
                background:
                  "linear-gradient(135deg, #9f6cff, #6a00ff)",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                fontSize: "3rem",
                fontWeight: "bold",
                color: "white",
                textTransform: "uppercase",
              }}
            >

              {results.genres[0].name}

            </div>

          </div>

          <h2>
            Releases
          </h2>

          <div className="tracks-grid">

            {results.releases.map(
              release => (

                <div
                  key={release.release_id}
                  className="track-card"
                  style={{
                    cursor: "pointer",
                  }}
                  onClick={() =>
                    navigate(
                      `/releases/${release.release_id}`
                    )
                  }
                >

                  {release.cover_artwork && (

                    <img
                      src={`http://127.0.0.1:8000${release.cover_artwork}`}
                      alt={release.title}
                      style={{
                        width: "100%",
                        height: "220px",
                        objectFit: "cover",
                      }}
                    />

                  )}

                  <div className="track-info">

                    <h3>
                      {release.title}
                    </h3>

                    <p>
                      {release.artist_name}
                    </p>

                  </div>

                </div>

              )
            )}

          </div>

          <br />

          <h2>
            Artists
          </h2>

          <div className="tracks-grid">

            {results.artists.map(
              artist => (

                <div
                  key={artist.artist_id}
                  className="track-card"
                  style={{
                    cursor: "pointer",
                  }}
                  onClick={() =>
                    navigate(
                      `/artists/${artist.artist_id}`
                    )
                  }
                >

                  {artist.profile_image && (

                    <img
                      src={`http://127.0.0.1:8000${artist.profile_image}`}
                      alt={artist.artist_name}
                      style={{
                        width: "100%",
                        height: "220px",
                        objectFit: "cover",
                      }}
                    />

                  )}

                  <div className="track-info">

                    <h3>
                      {artist.artist_name}
                    </h3>

                  </div>

                </div>

              )
            )}

          </div>

        </>

      )}

      {/* ARTIST SEARCH */}

      {results.best_match_type ===
        "artist" && (

          <>

            <h2>
              Artist
            </h2>

            <div
              className="track-card"
              style={{
                maxWidth: "350px",
                cursor: "pointer",
                marginBottom: "40px",
              }}
              onClick={() =>
                navigate(
                  `/artists/${results.artist.artist_id}`
                )
              }
            >

              {results.artist.profile_image && (

                <img
                  src={
                    `http://127.0.0.1:8000${results.artist.profile_image}`
                  }
                  alt={
                    results.artist.artist_name
                  }
                  style={{
                    width: "100%",
                    height: "250px",
                    objectFit: "cover",
                  }}
                />

              )}

              <div
                className="track-info"
              >

                <h2>
                  {
                    results.artist.artist_name
                  }
                </h2>

              </div>

            </div>

            <h2>
              Releases
            </h2>

            <div className="tracks-grid">

              {results.releases.map(
                release => (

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
                    style={{
                      cursor: "pointer",
                    }}
                  >

                    {release.cover_artwork && (

                      <img
                        src={
                          `http://127.0.0.1:8000${release.cover_artwork}`
                        }
                        alt={
                          release.title
                        }
                        style={{
                          width: "100%",
                          height: "220px",
                          objectFit: "cover",
                        }}
                      />

                    )}

                    <div
                      className="track-info"
                    >

                      <h3>
                        {release.title}
                      </h3>

                    </div>

                  </div>

                )
              )}

            </div>

            <br />

            <h2>
              Tracks
            </h2>

            <div className="tracks-grid">

              {results.tracks.map(
                track => (

                  <div
                    key={
                      track.track_id
                    }
                    className="track-card"
                    style={{
                      cursor: "pointer",
                    }}
                    onClick={() =>
                      navigate(
                        `/tracks/${track.track_id}`
                      )
                    }
                  >

                    <>

                      {track.display_artwork && (

                        <img
                          src={`http://127.0.0.1:8000${track.display_artwork}`}
                          alt={track.title}
                          style={{
                            width: "100%",
                            height: "220px",
                            objectFit: "cover",
                          }}
                        />

                      )}

                      <div className="track-info">

                        <h3>
                          {track.title}
                        </h3>

                      </div>

                    </>

                  </div>

                )
              )}

            </div>

          </>

        )}

      {/* RELEASE SEARCH */}

      {results.best_match_type ===
        "release" && (

          <>

            <h2>
              Release
            </h2>

            <div
              className="track-card"
              style={{
                maxWidth: "350px",
                cursor: "pointer",
              }}
              onClick={() =>
                navigate(
                  `/releases/${results.release.release_id}`
                )
              }
            >

              {results.release.cover_artwork && (

                <img
                  src={
                    `http://127.0.0.1:8000${results.release.cover_artwork}`
                  }
                  alt={
                    results.release.title
                  }
                  style={{
                    width: "100%",
                    height: "250px",
                    objectFit: "cover",
                  }}
                />

              )}

              <div
                className="track-info"
              >

                <h2>
                  {results.release.title}
                </h2>

              </div>

            </div>

            <br />

            <h2>
              Artist
            </h2>

            <div
              className="track-card"
              style={{
                maxWidth: "350px",
                cursor: "pointer",
              }}
              onClick={() =>
                navigate(
                  `/artists/${results.artist.artist_id}`
                )
              }
            >

              {results.artist.profile_image && (

                <img
                  src={
                    `http://127.0.0.1:8000${results.artist.profile_image}`
                  }
                  alt={
                    results.artist.artist_name
                  }
                  style={{
                    width: "100%",
                    height: "250px",
                    objectFit: "cover",
                  }}
                />

              )}

              <div
                className="track-info"
              >

                <h2>
                  {results.artist.artist_name}
                </h2>

              </div>

            </div>

            <br />

            <h2>
              Tracks
            </h2>

            <div className="tracks-grid">

              {results.tracks.map(
                track => (

                  <div
                    key={
                      track.track_id
                    }
                    className="track-card"
                    onClick={() =>
                      navigate(
                        `/tracks/${track.track_id}`
                      )
                    }
                    style={{
                      cursor: "pointer",
                    }}
                  >

                    <>

                      {track.display_artwork && (

                        <img
                          src={`http://127.0.0.1:8000${track.display_artwork}`}
                          alt={track.title}
                          style={{
                            width: "100%",
                            height: "220px",
                            objectFit: "cover",
                          }}
                        />

                      )}

                      <div className="track-info">

                        <h3>
                          {track.title}
                        </h3>

                      </div>

                    </>

                  </div>

                )
              )}

            </div>

          </>

        )}

      {/* TRACK SEARCH */}

      {results.best_match_type ===
        "track" && (

          <>

            <h2>
              Track
            </h2>

            <div
              className="track-card"
              style={{
                maxWidth: "350px",
                cursor: "pointer",
              }}
              onClick={() =>
                navigate(
                  `/tracks/${results.track.track_id}`
                )
              }
            >

              <>

                {results.track.display_artwork && (

                  <img
                    src={`http://127.0.0.1:8000${results.track.display_artwork}`}
                    alt={results.track.title}
                    style={{
                      width: "100%",
                      height: "250px",
                      objectFit: "cover",
                    }}
                  />

                )}

                <div className="track-info">

                  <h2>
                    {results.track.title}
                  </h2>

                </div>

              </>

            </div>

            <br />

            {results.release && (

              <>

                <h2>
                  Release
                </h2>

                <div
                  className="track-card"
                  style={{
                    maxWidth: "350px",
                    cursor: "pointer",
                  }}
                  onClick={() =>
                    navigate(
                      `/releases/${results.release.release_id}`
                    )
                  }
                >

                  <>

                    {results.release.cover_artwork && (

                      <img
                        src={`http://127.0.0.1:8000${results.release.cover_artwork}`}
                        alt={results.release.title}
                        style={{
                          width: "100%",
                          height: "250px",
                          objectFit: "cover",
                        }}
                      />

                    )}

                    <div className="track-info">

                      <h2>
                        {results.release.title}
                      </h2>

                    </div>

                  </>

                </div>

              </>

            )}

            <br />

            <h2>
              Artist
            </h2>

            <div
              className="track-card"
              style={{
                maxWidth: "350px",
                cursor: "pointer",
              }}
              onClick={() =>
                navigate(
                  `/artists/${results.artist.artist_id}`
                )
              }
            >

              {results.artist.profile_image && (

                <img
                  src={
                    `http://127.0.0.1:8000${results.artist.profile_image}`
                  }
                  alt={
                    results.artist.artist_name
                  }
                  style={{
                    width: "100%",
                    height: "250px",
                    objectFit: "cover",
                  }}
                />

              )}

              <div
                className="track-info"
              >

                <h2>
                  {
                    results.artist.artist_name
                  }
                </h2>

              </div>

            </div>

            <br />

            <h2>
              More From This Release
            </h2>

            <div className="tracks-grid">

              {results.related_tracks.map(
                track => (

                  <div
                    key={
                      track.track_id
                    }
                    className="track-card"
                    style={{
                      cursor: "pointer",
                    }}
                    onClick={() =>
                      navigate(
                        `/tracks/${track.track_id}`
                      )
                    }
                  >

                    <>

                      {track.display_artwork && (

                        <img
                          src={`http://127.0.0.1:8000${track.display_artwork}`}
                          alt={track.title}
                          style={{
                            width: "100%",
                            height: "220px",
                            objectFit: "cover",
                          }}
                        />

                      )}

                      <div className="track-info">

                        <h3>
                          {track.title}
                        </h3>

                      </div>

                    </>

                  </div>

                )
              )}

            </div>

          </>

        )}

    </div>

  );

}

export default SearchPage;