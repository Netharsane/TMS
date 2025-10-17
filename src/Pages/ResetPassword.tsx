// Login- ForgotPassword
import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import logo from "../assets/Img/jxg_main_logo.png";
import login from "../assets/Img/login.png"; 
import { resetPassword } from "../Services/api";

export default function ResetPassword() {
  const navigate = useNavigate();
  const location = useLocation();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const resetToken = new URLSearchParams(location.search).get("token");
  const togglePasswordVisibility = () => setShowPassword(!showPassword);
  const toggleConfirmPasswordVisibility = () => setShowConfirmPassword(!showConfirmPassword);

  const handleResetPassword = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (newPassword !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }
  
    try {
      await resetPassword(resetToken || "", newPassword);
      navigate("/login", {
        state: {
          successMessage: "Password reset successful. Please log in with your new password.",
        },
      });
    } catch (error: any) {
      setMessage(error.message || "Failed to reset password.");
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 h-screen w-full">
      {/* Form Container */}
      <div className="flex flex-col w-full items-center justify-center p-8 lg:p-10 bg-white">
        <form
          className="bg-slate-50 max-w-lg w-full h-4/5 p-6 md:p-8 rounded-lg shadow-md"
          onSubmit={handleResetPassword}
        >
          <div
            onClick={() => navigate("/")}
            className="cursor-pointer flex justify-center items-center mb-6"
          >
            <img src={logo} alt="jxg logo" className="h-14 md:h-16" />
          </div>
          <div>
            <h3 className="text-center mb-6 text-lg font-semibold text-gray-600">
              Reset your Password! Please enter your new password
            </h3>
          </div>

          {/* New Password Field */}
          <div className="flex flex-col py-3 relative">
            <label className="font-semibold text-gray-500 mb-2">New Password</label>
            <div className="relative">
              <input
                className="border p-2 pr-10 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your new password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
              <button
                type="button"
                onClick={togglePasswordVisibility}
                className="absolute inset-y-0 right-3 flex items-center text-gray-500"
              >
                {showPassword ? <EyeOff size={20} className="block" /> : <Eye size={20} className="block" />}
              </button>
            </div>
          </div>

          {/* Confirm Password Field */}
          <div className="flex flex-col py-2 relative">
            <label className="font-semibold text-gray-500 mb-2">Confirm Password</label>
            <div className="relative">
              <input
                className="border p-2 pr-10 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm your new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
              <button
                type="button"
                onClick={toggleConfirmPasswordVisibility}
                className="absolute inset-y-0 right-3 flex items-center text-gray-500"
              >
                {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div> 
          </div>

          <button
            type="submit"
            className="text-white bg-yellow-500 w-11/12 ml-5 mt-5 bg-gradient-to-br from-CustomYellow to-orange-600 hover:bg-gradient-to-bl focus:ring-4 focus:outline-none focus:ring-blue-300 dark:focus:ring-blue-800 rounded-lg text-xl font-semibold h-12 text-center transition-transform duration-300 ease-in-out transform hover:scale-105"
          >
            Reset Password
          </button>

          {message && (
            <div className="mt-4 text-center text-red-500">{message}</div>
          )}
        </form>
      </div>

      {/* Image Container */}
      <div className="hidden lg:block">
        <img
          className="w-full h-screen object-cover bg-no-repeat bg-center"
          src={login} 
          alt="Reset Password Background"
        />
      </div>
    </div>
  );
}
