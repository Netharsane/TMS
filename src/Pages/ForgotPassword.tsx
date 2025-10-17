import { useState } from "react";
import { useNavigate } from "react-router-dom";
import login from "../assets/Img/login.png";
import logo from "../assets/Img/jxg_main_logo.png";
import { FaExclamationCircle } from "react-icons/fa";
import { sendForgotPasswordLink } from "../Services/api";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [message, setMessage] = useState("");
  const [isEmailSent, setIsEmailSent] = useState(false);
  const navigate = useNavigate();

  const handleSendLink = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!username.trim() || !email.trim()) {
      setMessage("Username and Email are required.");
      return;
    }

    try {
      const data = await sendForgotPasswordLink({ email, username });

      if (data.status === "Success") {
        setMessage(
          "A password reset link has been sent to your email address. Please check your inbox, and if you do not see it within a few minutes, kindly check your spam folder."
        );
        setIsEmailSent(true);
      } else if (data.status === "User not found") {
        setMessage("No account found with this username and email combination.");
      } else {
        setMessage("Error sending reset link.");
      }
    } catch (error) {
      setMessage("Error sending reset link.");
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 h-screen w-full">
      <div className="flex flex-col w-full items-center justify-center p-8 md:p-10 bg-white">
        {!isEmailSent ? (
          <form
            className="bg-slate-50 max-w-md w-full p-6 md:p-8 rounded-lg shadow-md"
            onSubmit={handleSendLink}
          >
            <div
              onClick={() => navigate("/")}
              className="cursor-pointer flex justify-center items-center mb-6"
            >
              <img src={logo} alt="jxg logo" className="h-14 md:h-16" />
            </div>

            <h3 className="text-center mb-6 text-lg font-semibold text-gray-600">
              Enter your username and email to receive a password reset link
            </h3>

            <div className="flex flex-col py-3">
              <label className="font-semibold text-gray-500 mb-3">Username</label>
              <input
                className="border p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                type="text"
                placeholder="Enter your username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>

            <div className="flex flex-col py-3">
              <label className="font-semibold text-gray-500 mb-3">Email</label>
              <input
                className="border p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="text-white bg-yellow-500 w-11/12 ml-5 mt-5 bg-gradient-to-br from-CustomYellow to-orange-600 hover:bg-gradient-to-bl focus:ring-4 focus:outline-none focus:ring-blue-300 dark:focus:ring-blue-800 rounded-lg text-xl font-semibold h-12 text-center transition-transform duration-300 ease-in-out transform hover:scale-105"
            >
              Send Link
            </button>

            {message && (
              <p className="text-red-600 text-sm mt-2 px-5 font-semibold flex items-center">
                <span className="mr-2">
                  <FaExclamationCircle className="text-red-600" />
                </span>
                {message}
              </p>
            )}
          </form>
        ) : (
          <div className="bg-slate-50 max-w-md w-full p-6 md:p-8 rounded-lg shadow-md border-2 border-solid border-black-500">
            <div
              onClick={() => navigate("/")}
              className="cursor-pointer flex justify-center items-center mb-6"
            >
              <img src={logo} alt="jxg logo" className="h-14 md:h-16" />
            </div>

            <h1 className="text-xl text-center font-bold mt-6 mb-6">
              Reset your password
            </h1>

            <h3 className="text-center p-6 mb-10 text-lg font-semibold text-gray-800 bg-slate-100 border-2 border-solid border-indigo-200 rounded-lg shadow-lg">
              {message}
            </h3>

            <button
              onClick={() => navigate("/login")}
              className="text-white bg-yellow-500 w-11/12 ml-5 mt-5 mb-10 bg-gradient-to-br from-CustomYellow to-orange-600 hover:bg-gradient-to-bl focus:ring-4 focus:outline-none focus:ring-blue-300 dark:focus:ring-blue-800 rounded-lg text-xl font-semibold h-12 text-center transition-transform duration-300 ease-in-out transform hover:scale-105"
            >
              Return to Login
            </button>
          </div>
        )}
      </div>

      <div className="hidden lg:block">
        <img
          className="w-full h-screen object-cover bg-no-repeat bg-center"
          src={login}
          alt="Login Background"
        />
      </div>
    </div>
  );
}
