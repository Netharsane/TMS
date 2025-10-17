import React, { useState, useEffect, useRef } from "react";
import { FaMoon } from "react-icons/fa";
import { MdSunny } from "react-icons/md";
import { GiHamburgerMenu } from "react-icons/gi";
import { useLocation, useNavigate } from "react-router-dom";
import logo from "../assets/Img/JXG_logo.png";
import userImg from "../assets/Img/user.png";
import Card from "../Components/Cards/Card";

type UserRole = 'Admin' | 'Trainer' | 'Zonal Manager' | '';

const getMenuItems = (role: UserRole) => {
  switch (role) {
    case 'Admin':
      return [
        { label: "Dashboard", route: "/admin_dashboard" },
        { label: "Candidates", route: "/candidates" },
        { label: "Trainings", route: "/trainings" },
        { label: "Feedback", route: "/feedback" },
        { label: "Reports", route: "/reports" },
        { label: "Admin", route: "/admin" },
        // { label: "Milestones", route: "/milestones" },
      ];
    case 'Trainer':
      return [
        { label: "Dashboard", route: "/trainer_dashboard" },
        { label: "Candidates", route: "/candidates" },
        { label: "Trainings", route: "/trainings" },
        { label: "Progress", route: "/progress" },
        { label: "Feedback", route: "/feedback" },
        { label: "Reports", route: "/reports" },
        // { label: "Milestones", route: "/milestones" },
      ];
    case 'Zonal Manager':
      return [
        { label: "Dashboard", route: "/zonalm_dashboard" },
        { label: "Candidates", route: "/candidates" },
        { label: "Trainings", route: "/trainings" },
       // { label: "Feedback", route: "/feedback" },
        { label: "Reports", route: "/reports" },
      ];
    default:
      return [];
  }
};

const DefaultLayout = ({ children }: { children: React.ReactNode }) => {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileCardOpen, setIsProfileCardOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const profileCardRef = useRef<HTMLDivElement | null>(null);
  // const notificationCardRef = useRef<HTMLDivElement | null>(null);
  const username = localStorage.getItem('username') || 'User';
   // Retrieve user role from local storage
   const userRole = localStorage.getItem('role') as UserRole; 
   const menuItems = getMenuItems(userRole);

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.classList.toggle("dark", !isDarkMode);
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  // const handleClickOutside = (event: MouseEvent) => {
  //   if (
  //     profileCardRef.current &&
  //     !profileCardRef.current.contains(event.target as Node)
  //   ) {
  //     setIsProfileCardOpen(false);
  //   }
  //   if (
  //     notificationCardRef.current &&
  //     !notificationCardRef.current.contains(event.target as Node)
  //   ) {
  //   }
  // };

  // useEffect(() => {
  //   document.addEventListener("mousedown", handleClickOutside);
  //   return () => {
  //     document.removeEventListener("mousedown", handleClickOutside);
  //   };
  // }, []);

  useEffect(() => {
  const handleResize = () => {
    if (window.innerWidth >= 1024) {
      setIsMenuOpen(false);
    }
  };

  window.addEventListener("resize", handleResize);
  
  return () => {
    window.removeEventListener("resize", handleResize);
  };
}, []);


  const profileItems = [
    { label: "Profile", path: "/profile" },
    { label: "Logout", path: "/" },
  ];

  return (
    <div className={`min-h-screen flex flex-col space-y-3 ${
      isDarkMode ? "dark" : ""
      } 
       dark:bg-gray-900`}>
      {/* Header bar */}
      <header
        className={`bg-black shadow-md py-4 px-2 sm:py-5 sm:px-3 flex justify-between items-center top-0 left-0 w-full mb-0 z-20 flex-shrink-0 ${
          isDarkMode ? "dark" : ""
        } dark:bg-gray-800`}
      >
        {/* Logo */}
        <div className="flex items-center space-x-4">
          <img
            // onClick={() => navigate("/")}
            src={logo}
            alt="logo"
            className={`h-8 cursor-pointer transition-all duration-1000 ${isMenuOpen ? "hidden" : "block"}`}
          />
          {/* Hamburger Menu for Mobile */}
          <GiHamburgerMenu
            className={`h-8 w-8 text-white cursor-pointer lg:hidden ${isMenuOpen ? "fixed top-5 left-5 z-30" : "p-1"}`}
            onClick={toggleMenu}
          />
        </div>

        {/* Menu Items */}
        <nav className={`flex-col lg:flex-row lg:flex xl:space-x-7  ${isMenuOpen ? "flex" : "hidden"} lg:flex`}>
          {menuItems.map((item, index) => {
            const isActive = location.pathname === item.route;

            return (
              <li
                key={index}
                className="flex items-center cursor-pointer list-none"
                onClick={() => {
                  setIsMenuOpen(false);
                  navigate(item.route);
                }}
              >
                <p
                  className={`text-xl sm:text-lg md:text-xl lg:text-lg font-semibold hover:text-CustomYellow transition-all duration-200 ${
                    isActive
                      ? "text-CustomYellow dark:text-CustomYellow"
                      : "text-gray-400"
                  } hover:bg-zinc-800 hover:dark:bg-gray-700 px-2 py-1 rounded`}
                  style={{
                    transitionDelay: `${index * 10}ms`,
                  }}
                >
                  {item.label}
                </p>
              </li>
            );
          })}
        </nav>

        {/* Right-side Icons */}
        <div className="flex items-center space-x-3 sm:space-x-10 lg:space-x-5 ">

          {/* Display Username */}
          <div className="text-white font-semibold hidden sm:flex items-center space-x-2">
            <span>👋</span> 
            <span>
              Hi, {username}!
            </span>
          </div>

          <div className="relative">
          <img
              onClick={() => setIsProfileCardOpen(!isProfileCardOpen)} // Toggle profile card
              // onClick={toggleNotificationCard} // Navigate to the profile page
              src={userImg}
              alt="user"
              className="h-10 w-10 sm:h-8 sm:w-8 rounded-full cursor-pointer flex"
            />
           
            {isProfileCardOpen && (
              <div
                ref={profileCardRef}
                className="absolute top-16 right-4 sm:right-12 z-30 w-40 sm:w-48 bg-white dark:bg-gray-800 shadow-lg rounded-lg"
              >
                <Card 
                  title="Profile" 
                  items={profileItems} 
                  size="small"
                  onItemClick={() => setIsProfileCardOpen(false)}
                />
              </div>
            )}
          </div>
          
          {/* Dark Mode Toggle */}
          <div className="relative flex items-center">
           <label htmlFor="toggle" className="flex items-center cursor-pointer">
              <div className="relative">
                <input
                  type="checkbox"
                  id="toggle"
                  className="sr-only"
                  checked={isDarkMode}
                  onChange={toggleDarkMode}
                />
                <div className="block w-14 px-1 h-8 bg-gray-200 dark:bg-CustomYellow rounded-full"></div>
                <div
                  className={`absolute left-1 top-1 w-6 h-6 bg-white rounded-full transition-transform duration-300 ${
                    isDarkMode ? "translate-x-[25px]" : "translate-x-0"
                  }`}
                >
                </div>
                <div className="absolute inset-y-0 left-1 flex items-center transition-all duration-300 pointer-events-none">
                  {isDarkMode ? (
                    <FaMoon className="h-5 w-5 text-gray-900 ml-[27px]" />
                  ) : (
                    <MdSunny className="h-5 w-5 text-yellow-400 ml-[2px]" />
                  )}
                </div>
              </div>
            </label>
          </div>
        </div>
      </header>

      <main 
        className={`flex-1 overflow-auto mt-[72px] sm:mt-[80px] p-4 w-full ${
          isDarkMode ? "dark" : "" 
          } dark:bg-CustomGray ${isMenuOpen ? "blur-sm" : ""}`}
      >
          {children}
      </main>
    </div>
  );
};
export default DefaultLayout;