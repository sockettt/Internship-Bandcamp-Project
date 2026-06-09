import {
  useState,
} from "react";

import {
  useNavigate,
} from "react-router-dom";

import api from "../services/api";

function PasswordResetPage() {

  const navigate =
    useNavigate();

  const [currentPassword,
    setCurrentPassword] =
    useState("");

  const [newPassword,
    setNewPassword] =
    useState("");

  const [confirmPassword,
    setConfirmPassword] =
    useState("");

  async function changePassword() {

    try {

      const response =
        await api.post(
          "/accounts/change-password/",
          {
            current_password:
              currentPassword,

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
        "/account"
      );

    } catch (error) {

      alert(

        error.response?.data?.error ||

        "Failed to change password."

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
        Change Password
      </h1>

      <br />

      <label>
        Current Password
      </label>

      <input
        type="password"
        value={currentPassword}
        onChange={(e) =>
          setCurrentPassword(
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
        New Password
      </label>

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
        Confirm New Password
      </label>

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
        onClick={changePassword}
      >

        Change Password

      </button>

    </div>

  );

}

export default PasswordResetPage;