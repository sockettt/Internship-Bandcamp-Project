import {
  useState,
} from "react";

import {
  useNavigate,
  useSearchParams,
} from "react-router-dom";

import api from "../services/api";

function ForgotPasswordResetPage() {

  const navigate =
    useNavigate();

  const [searchParams] =
    useSearchParams();

  const username =
    searchParams.get(
      "username"
    );

  const [newPassword,
    setNewPassword] =
    useState("");

  const [confirmPassword,
    setConfirmPassword] =
    useState("");

  async function resetPassword() {

    try {

      const response =
        await api.post(
          "/accounts/forgot-password/",
          {
            username,
            new_password:
              newPassword,

            confirm_password:
              confirmPassword,
          }
        );

      alert(
        response.data.message
      );

      navigate(
        "/login"
      );

    } catch (error) {

      alert(

        error.response?.data?.error ||

        "Failed to reset password."

      );

    }

  }

  return (

    <div
      style={{
        maxWidth: "700px",
        margin: "0 auto",
      }}
    >

      <h1>
        Reset Password
      </h1>

      <br />

      <p>

        Username:
        {" "}
        <strong>
          {username}
        </strong>

      </p>

      <br />

      <label>
        New Password
      </label>
      <br></br><br></br>

      <input
        type="password"
        value={newPassword}
        onChange={(e) =>
          setNewPassword(
            e.target.value
          )
        }
        className="search-input"
        style={{
          width: "100%",
          marginBottom: "20px",
        }}
      />

      <label>
        Confirm Password
      </label>
      <br></br><br></br>

      <input
        type="password"
        value={confirmPassword}
        onChange={(e) =>
          setConfirmPassword(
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
        onClick={resetPassword}
      >

        Reset Password

      </button>

    </div>

  );

}

export default ForgotPasswordResetPage;