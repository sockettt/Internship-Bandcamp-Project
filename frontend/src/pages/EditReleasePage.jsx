import {
  useEffect,
  useState,
} from "react";

import {
  useNavigate,
  useParams,
} from "react-router-dom";

import {
  ArrowUp,
  ArrowDown,
} from "lucide-react";

import api from "../services/api";

function EditReleasePage() {

  const { releaseId } =
    useParams();

  const navigate =
    useNavigate();

  const [genres,
    setGenres] =
    useState([]);

  const [tracks,
    setTracks] =
    useState([]);

  const [coverArtwork,
    setCoverArtwork] =
    useState(null);

  const [formData,
    setFormData] =
    useState({
      title: "",
      description: "",
      genre: "",
      release_type:
        "album",
      visibility_status:
        "draft",
    });

  useEffect(() => {

    fetchRelease();
    fetchGenres();
    fetchTracks();

  }, []);

  async function fetchGenres() {

    try {

      const response =
        await api.get(
          "/music/genres/"
        );

      setGenres(
        response.data
      );

    } catch (error) {

      console.error(error);

    }
  }

  async function fetchRelease() {

    try {

      const response =
        await api.get(
          "/music/releases/"
        );

      const release =
        response.data.find(
          r =>
            r.release_id ===
            releaseId
        );

      if (!release) {
        return;
      }

      setFormData({
        title:
          release.title,
        description:
          release.description ||
          "",
        genre:
          release.genre ||
          "",
        release_type:
          release.release_type,
        visibility_status:
          release.visibility_status,
      });

    } catch (error) {

      console.error(error);

    }
  }
  async function fetchTracks() {

    try {

      const response =
        await api.get(
          `/music/releases/${releaseId}/tracks/`
        );

      setTracks(
        response.data.sort(
          (a, b) =>
            a.track_number -
            b.track_number
        )
      );

    } catch (error) {

      console.error(error);

    }

  }
  async function reorderTrack(
    releaseTrackId,
    direction
  ) {

    try {

      await api.post(
        `/music/releases/${releaseId}/reorder/`,
        {
          release_track_id:
            releaseTrackId,
          direction,
        }
      );

      fetchTracks();

    } catch (error) {

      console.error(error);

      alert(
        "Failed to reorder tracks."
      );

    }

  }

  function handleChange(e) {

    setFormData({
      ...formData,
      [e.target.name]:
        e.target.value,
    });
  }

  async function handleSubmit(e) {

    e.preventDefault();

    try {

      const data =
        new FormData();

      data.append(
        "title",
        formData.title
      );

      data.append(
        "description",
        formData.description
      );

      data.append(
        "genre",
        formData.genre
      );

      data.append(
        "release_type",
        formData.release_type
      );

      data.append(
        "visibility_status",
        formData.visibility_status
      );

      if (
        coverArtwork
      ) {

        data.append(
          "cover_artwork",
          coverArtwork
        );

      }

      await api.put(
        `/music/releases/${releaseId}/update/`,
        data,
        {
          headers: {
            "Content-Type":
              "multipart/form-data",
          },
        }
      );

      navigate(
        "/dashboard"
      );

    } catch (error) {

      console.error(error);

      alert(
        "Failed to update release"
      );
    }
  }

  return (

    <div className="dashboard-page">

      <h1><u>
        Edit Release
      </u></h1>
      <br></br>

      <form
        onSubmit={handleSubmit}
      >
        Name:
        <input
          type="text"
          name="title"
          value={formData.title}
          onChange={
            handleChange
          }
          placeholder="Title"
        />
        <br></br><br></br>
        Description:
        <textarea
          name="description"
          value={
            formData.description
          }
          onChange={
            handleChange
          }
          placeholder="Description"
        />
        <br></br><br></br>
        Genre:
        <select
          name="genre"
          value={
            formData.genre
          }
          onChange={
            handleChange
          }
        >
          <option value="">
            Select Genre
          </option>

          {genres.map(
            genre => (

              <option
                key={
                  genre.genre_id
                }
                value={
                  genre.genre_id
                }
              >
                {genre.name}
              </option>

            )
          )}

        </select>
        <br></br><br></br>
        Release Type:
        <select
          name="release_type"
          value={
            formData.release_type
          }
          onChange={
            handleChange
          }
        >

          <option value="album">
            Album
          </option>

          <option value="ep">
            EP
          </option>

          <option value="single">
            Single
          </option>

        </select>
        <br></br><br></br>
        Visibility Status:
        <select
          name="visibility_status"
          value={
            formData.visibility_status
          }
          onChange={
            handleChange
          }
        >

          <option value="draft">
            Draft
          </option>

          <option value="private">
            Private
          </option>

          <option value="public">
            Public
          </option>

          <option value="unlisted">
            Unlisted
          </option>

        </select>
        <br></br>
        <div
          style={{
            marginTop: "10px",
          }}
        >
          <label>
            Change Cover Artwork:
          </label>

          <br />

          <input
            type="file"
            accept="image/*"
            onChange={(e) =>
              setCoverArtwork(
                e.target.files[0]
              )
            }
          />

        </div>
        <hr
          style={{
            marginTop: "30px",
            marginBottom: "30px",
          }}
        />

        <h2>
          Reorder Tracks
        </h2>

        <br />

        {tracks.length === 0 ? (

          <p>
            No tracks in this release.
          </p>

        ) : (

          tracks.map(
            (
              track,
              index
            ) => (

              <div
                key={
                  track.release_track_id
                }
                style={{
                  display: "flex",
                  justifyContent:
                    "space-between",
                  alignItems:
                    "center",
                  marginBottom:
                    "15px",
                  padding:
                    "10px 15px",
                  border:
                    "1px solid #333",
                  borderRadius:
                    "8px",
                }}
              >

                <div>

                  <strong>

                    Track #
                    {
                      track.track_number
                    }

                  </strong>

                  {" - "}

                  {
                    track.track_title
                  }

                </div>

                <div
                  style={{
                    display: "flex",
                    gap: "10px",
                  }}
                >

                  <button
                    type="button"
                    disabled={
                      index === 0
                    }
                    onClick={() =>
                      reorderTrack(
                        track.release_track_id,
                        "up"
                      )
                    }
                  >

                    <ArrowUp
                      size={18}
                    />

                  </button>

                  <button
                    type="button"
                    disabled={
                      index ===
                      tracks.length - 1
                    }
                    onClick={() =>
                      reorderTrack(
                        track.release_track_id,
                        "down"
                      )
                    }
                  >

                    <ArrowDown
                      size={18}
                    />

                  </button>

                </div>

              </div>

            )
          )

        )}
        <button
          type="submit"
          style={{
            marginTop: "15px",
          }}
        >
          Save Changes
        </button>

      </form>

    </div>
  );
}

export default EditReleasePage;