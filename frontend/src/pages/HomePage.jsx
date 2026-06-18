import {
  useEffect,
  useState,
} from "react";

import api from "../services/api";

import TrackCard from "../components/TrackCard";
import ReleaseCard from "../components/ReleaseCard";
import ArtistCard from "../components/ArtistCard";

function HomePage() {

  const [tracks,
    setTracks] =
    useState([]);

  const [releases,
    setReleases] =
    useState([]);

  const [artists,
    setArtists] =
    useState([]);

  const [loading,
    setLoading] =
    useState(true);

  useEffect(() => {

    fetchHomeData();

  }, []);

  async function fetchHomeData() {

    try {

      const [
        tracksResponse,
        releasesResponse,
        artistsResponse,
      ] = await Promise.all([

        api.get(
          "/music/tracks/trending/"
        ),

        api.get(
          "/music/public/releases/"
        ),

        api.get(
          "/music/artists/top/"
        ),

      ]);

      setTracks(
        tracksResponse.data
      );

      setReleases(
        releasesResponse.data
      );

      setArtists(
        artistsResponse.data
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

  const limitedTracks = [];

  const artistCounts = {};

  tracks.forEach(track => {

    const artistName =
      track.artist_name;

    if (
      !artistCounts[artistName]
    ) {

      artistCounts[
        artistName
      ] = 0;

    }

    if (
      artistCounts[
        artistName
      ] < 3
    ) {

      limitedTracks.push(
        track
      );

      artistCounts[
        artistName
      ] += 1;

    }

  });

  return (

    <div
      className="home-page"
    >

      <h1>
        Discover Music
      </h1>

      <br />

      <h2>
        💿 Featured Releases
      </h2>

      <div
        className="tracks-grid"
      >

        {releases.map(
          release => (

            <ReleaseCard
              key={
                release.release_id
              }
              release={release}
            />

          )
        )}

      </div>

      <h2
        style={{
          marginTop: "40px",
        }}
      >
        🔥 Trending Tracks
      </h2>

      <div
        className="tracks-grid"
      >

        {limitedTracks.map(
          track => (

            <TrackCard
              key={
                track.track_id
              }
              track={track}
            />

          )
        )}

      </div>

      <h2
        style={{
          marginTop: "40px",
        }}
      >
        🎤 Top Artists
      </h2>

      <div
        className="tracks-grid"
      >

        {artists.map(
          artist => (

            <ArtistCard
              key={
                artist.artist_id
              }
              artist={artist}
            />

          )
        )}

      </div>
      <br></br><br></br><br></br><br></br><br></br>

    </div>

  );

}

export default HomePage;