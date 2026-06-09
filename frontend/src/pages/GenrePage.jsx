import {
    useEffect,
    useState,
} from "react";

import {
    useParams,
    useNavigate,
    Link,
} from "react-router-dom";

import {
    MicVocal,
} from "lucide-react";

import api from "../services/api";

function GenrePage() {

    const { genreName } =
        useParams();

    const navigate =
        useNavigate();

    const [genre,
        setGenre] =
        useState(null);

    const [loading,
        setLoading] =
        useState(true);

    useEffect(() => {

        fetchGenre();

    }, [genreName]);

    async function fetchGenre() {

        try {

            const response =
                await api.get(
                    `/music/genres/${genreName}/`
                );

            setGenre(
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

    if (!genre) {

        return (
            <h2>
                Genre not found.
            </h2>
        );

    }

    return (

        <div className="genre-page">

            <div
                style={{
                    textAlign: "center",
                    marginBottom: "40px",
                }}
            >

                <div
                    style={{
                        width: "250px",
                        height: "250px",
                        backgroundColor: "purple",
                        border: "1px solid #333",
                        borderRadius: "12px",
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        margin: "0 auto 20px auto",
                    }}
                >

                    <MicVocal
                        size={120}
                        color="white"
                    />

                </div>

                <br />

                <h1>

                    {genre.genre_name
                        .toUpperCase()}

                </h1>

            </div>

            <br />

            <h2>

                Famous {
                    genre.genre_name
                } Releases

            </h2>

            <br />

            <div
                className="tracks-grid"
            >

                {genre.releases.map(
                    release => (

                        <div
                            key={
                                release.release_id
                            }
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
                                    src={
                                        `http://127.0.0.1:8000${release.cover_artwork}`
                                    }
                                    alt={
                                        release.title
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

                                <h3>

                                    {release.title}

                                </h3>

                                <div
                                    style={{
                                        marginTop: "8px",
                                    }}
                                >

                                    {release.artist_id ? (

                                        <Link
                                            to={`/artists/${release.artist_id}`}
                                            onClick={(e) =>
                                                e.stopPropagation()
                                            }
                                            style={{
                                                color: "#b3b3b3",
                                                textDecoration: "none",
                                                transition:
                                                    "all 0.2s ease",
                                            }}
                                            onMouseEnter={(e) => {

                                                e.target.style.textDecoration =
                                                    "underline";

                                            }}
                                            onMouseLeave={(e) => {

                                                e.target.style.textDecoration =
                                                    "none";

                                            }}
                                        >

                                            {release.artist_name
                                                ? release.artist_name
                                                    .split(" ")
                                                    .map(
                                                        word =>
                                                            word.charAt(0).toUpperCase() +
                                                            word.slice(1)
                                                    )
                                                    .join(" ")
                                                : "Unknown Artist"}

                                        </Link>

                                    ) : (

                                        <span
                                            style={{
                                                color: "#b3b3b3",
                                            }}
                                        >

                                            {release.artist_name
                                                ? release.artist_name
                                                    .split(" ")
                                                    .map(
                                                        word =>
                                                            word.charAt(0).toUpperCase() +
                                                            word.slice(1)
                                                    )
                                                    .join(" ")
                                                : "Unknown Artist"}

                                        </span>

                                    )}

                                </div>

                            </div>

                        </div>

                    )
                )}

            </div>

        </div>

    );

}

export default GenrePage;