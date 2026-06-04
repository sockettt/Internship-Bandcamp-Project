import { useEffect, useState } from "react";

import api from "../services/api";

import TrackCard from "../components/TrackCard";

function TrendingPage() {
  const [tracks, setTracks] = useState([]);

  useEffect(() => {
    fetchTrendingTracks();
  }, []);

  async function fetchTrendingTracks() {
    try {
      const response = await api.get(
        "/music/tracks/trending/"
      );

      setTracks(response.data);
    } catch (error) {
      console.error(
        "Error fetching trending tracks",
        error
      );
    }
  }

  return (
    <div>
      <h1>Trending Tracks</h1>

      <div className="tracks-grid">
        {tracks.map((track) => (
          <TrackCard
            key={track.track_id}
            track={track}
          />
        ))}
      </div>
    </div>
  );
}

export default TrendingPage;