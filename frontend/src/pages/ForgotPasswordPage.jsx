import {
  useState,
} from "react";

import {
  useNavigate,
} from "react-router-dom";

function ForgotPasswordPage() {

  const navigate =
    useNavigate();

  const [username,
    setUsername] =
    useState("");

  function handleNext() {

    if (!username.trim()) {

      alert(
        "Please enter a username."
      );

      return;

    }

    navigate(

      `/forgot-password/reset?username=${username}`

    );

  }

  return (

    <div
      style={{
        maxWidth: "700px",
        margin: "0 auto",
      }}
    >

      <h1>
        Forgot Password
      </h1>

      <br />

      <label>
        Username
      </label>
      <br></br><br></br>

      <input
        type="text"
        value={username}
        onChange={(e) =>
          setUsername(
            e.target.value
          )
        }
        className="search-input"
        style={{
          width: "100%",
          marginBottom: "30px",
        }}
      />

      <button
        className="search-btn"
        style={{
          width: "100%",
        }}
        onClick={handleNext}
      >

        Next

      </button>

    </div>

  );

}

export default ForgotPasswordPage;