// src/pages/SearchPage.jsx

import {
  useEffect,
  useState,
} from "react";

import {
  useSearchParams,
} from "react-router-dom";

import api from "../services/api";

import TrackCard from "../components/TrackCard";

function SearchPage() {

  const [searchParams] =
    useSearchParams();

  const query =
    searchParams.get("q");

  const [tracks, setTracks] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {

    searchTracks();

  }, [query]);

  async function searchTracks() {

    try {

      const response =
        await api.get(
          `/music/search/?q=${query}`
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

  if (loading) {
    return <h2>Loading...</h2>;
  }

  return (

    <div className="search-page">

      <h1>
        Search Results
      </h1>

      <p>
        Results for:
        <strong> {query}</strong>
      </p>

      <div className="tracks-grid">

        {tracks.length > 0 ? (

          tracks.map(track => (

            <TrackCard
              key={track.track_id}
              track={track}
            />

          ))

        ) : (

          <p>
            No tracks found.
          </p>

        )}

      </div>

    </div>
  );
}

export default SearchPage;