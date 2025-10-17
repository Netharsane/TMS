// Login
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { loginUser } from "../Services/api";
import { FaExclamationCircle, FaEye, FaEyeSlash } from "react-icons/fa"; 
import login from "../assets/Img/login.png";
import logo from "../assets/Img/jxg_main_logo.png";
import { useLocation } from "react-router-dom";

export default function Login() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [usernameError, setUsernameError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [loading, setLoading] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false); 
  const [rememberMe, setRememberMe] = useState(false);
  const location = useLocation();
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    if (location.state?.successMessage) {
      setSuccessMessage(location.state.successMessage);
    }
  }, [location.state]);

  useEffect(() => {
    const savedUsername = localStorage.getItem("username");
    const savedRememberMe = localStorage.getItem("rememberMe") === "true";

    if (savedRememberMe) {
      setUsername(savedUsername || "");
      setRememberMe(savedRememberMe);
    }
  }, []);

  const handleLogin = async (username: string, password: string): Promise<void> => {
    setLoading(true);
    setUsernameError("");
    setPasswordError("");
    try {
      const loginResponse = await loginUser(username, password);
      if (loginResponse && loginResponse.Status === 'Success') {
        sessionStorage.setItem('sessionId', loginResponse.sessionId);      
        if (loginResponse.trainerId) {
          sessionStorage.setItem('trainerId', loginResponse.trainerId);
        }
        const { role } = loginResponse;
        if (role && role.userRole) {
          localStorage.setItem('role', role.userRole);
          localStorage.setItem('roleID', role.roleID); 
          if (rememberMe) {
            localStorage.setItem("username", username);
            localStorage.setItem("rememberMe", "true");
          } else {
            localStorage.removeItem("username");
            localStorage.removeItem("password");
            localStorage.removeItem("rememberMe");
          }
          switch (role.userRole) {
            case 'Admin':
              navigate("/admin_dashboard", { state: { successMessage: "Login successful! Welcome back, Admin." } });
              break;
            case 'Trainer':
              navigate("/trainer_dashboard", { state: { successMessage: "Login successful! Welcome back, Trainer." } });
              break;
            case 'Zonal Manager':
              navigate("/zonalm_dashboard", { state: { successMessage: "Login successful! Welcome back, Zonal Manager." } });
              break;
            default:
              navigate("/dashboard", { state: { successMessage: "Login successful!" } });
              break;
          }          
        } else {
          throw new Error("Role not found in the login response.");
        }
      } else if (loginResponse.Status === "User not found") {
        setUsernameError("No account found for this username! ");
      } else if (loginResponse.Status === "Invalid password") {
        setPasswordError("Your Password is incorrect!");
      } else {
        setUsernameError("Login failed. Please try again.");
      }
    } catch (error: unknown) {
      console.error("Login failed:", error);
      if (error instanceof Error) {
        setUsernameError(error.message || "Login failed. Please try again.");
      } else {
        setUsernameError("Login failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };  

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 h-screen w-full">
      {/* Form Container */}
      <div className="bg-white flex flex-col w-full items-center justify-center p-8 md:p-10">
        <form
          className="bg-slate-50 h-5/6 max-w-md w-full p-6 md:p-8 rounded-lg shadow-md"
          onSubmit={(e) => {
            e.preventDefault();
            handleLogin(username, password);
          }}
        >
          <div
            onClick={() => navigate("/")}
            className="cursor-pointer flex justify-center items-center mb-6"
          >
            <img src={logo} alt="JXG Logo" className="h-14 md:h-16" />
          </div>
          <h3 className="text-center mb-6 text-lg font-semibold text-gray-600">
            Welcome Back! Please enter your details
          </h3>

          {successMessage && (
        <div className="text-green-500 text-center mb-4">{successMessage}</div>
      )}

          <div className="flex flex-col py-2">
            <label className="font-semibold text-gray-500 mb-2">Username</label>
            <input
              className={`border p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${usernameError ? 'border-red-600 border-2' : ''}`}
              type="text"
              placeholder="Enter your username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          {usernameError && (
            <p className="text-red-600 text-sm mt-2 px-5 font-semibold flex items-center">
              <span className="mr-2">
                <FaExclamationCircle className="text-red-600 " />
              </span>
              {usernameError}
            </p>
          )}
          <div className="flex flex-col py-2 relative">
            <label className="font-semibold text-gray-500 mb-2">Password</label>
            <input
              className={`border p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-full ${passwordError ? 'border-red-600 border-2' : ''}`}
              type={passwordVisible ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            {/* Eye icon toggle */}
            <span
              onClick={() => setPasswordVisible(!passwordVisible)}
              className="absolute right-5 bottom-5 cursor-pointer"
            >
              {passwordVisible ? <FaEyeSlash /> : <FaEye />}
            </span>
          </div>

          {passwordError && (
            <p className="text-red-600 text-sm mt-2 px-5 font-semibold flex items-center">
              <span className="mr-2">
                <FaExclamationCircle className="text-red-600 " />
              </span>
              {passwordError}
            </p>
          )}


          <div className="flex justify-between mt-2">
            <p 
              className="flex items-center font-semibold text-gray-700 cursor-pointer"
              onClick={() => setRememberMe(!rememberMe)}
            >
              <input 
                className="mr-2" 
                type="checkbox" 
                checked={rememberMe}
                onChange={() => setRememberMe(!rememberMe)}
              />
              Remember me
            </p>
            <p
              onClick={() => navigate("/forgot_password")}
              className="text-indigo-500 font-semibold hover:underline cursor-pointer"
            >
              Forgot password?
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="text-white bg-yellow-500 w-full mt-5 bg-gradient-to-br from-CustomYellow to-orange-600 hover:bg-gradient-to-bl focus:ring-4 focus:outline-none focus:ring-blue-300 dark:focus:ring-blue-800 rounded-lg text-xl font-semibold h-12 text-center transition-transform duration-300 ease-in-out transform hover:scale-105"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
      </div>

      {/* Image Container */}
      <div className="hidden h-screen md:block">
        <img
          className="w-full h-full object-cover bg-no-repeat bg-center"
          src={login}
          alt="Login Background"
        />
      </div>
    </div>
  );
}
