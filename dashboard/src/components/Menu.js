import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { getInitials } from "../utils/format";
import { useAuth } from "./AuthContext";

const MENU_ITEMS = [
  { label: "Dashboard", to: "/" },
  { label: "Orders", to: "/orders" },
  { label: "Holdings", to: "/holdings" },
  { label: "Positions", to: "/positions" },
  { label: "Funds", to: "/funds" },
  { label: "Apps", to: "/apps" },
];

const Menu = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);

  useEffect(() => {
    setIsProfileDropdownOpen(false);
  }, [location.pathname]);

  const isActive = (to) =>
    to === "/" ? location.pathname === "/" : location.pathname.startsWith(to);

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="menu-container">
      <Link to="/" className="menu-brand">
        Trade<span>Desk</span>
      </Link>
      <div className="menus">
        <ul>
          {MENU_ITEMS.map((item) => (
            <li key={item.to}>
              <Link style={{ textDecoration: "none" }} to={item.to}>
                <p className={isActive(item.to) ? "menu selected" : "menu"}>
                  {item.label}
                </p>
              </Link>
            </li>
          ))}
        </ul>
        <hr />
        <div className="profile-wrap">
          <div
            className="profile"
            onClick={() => setIsProfileDropdownOpen((open) => !open)}
          >
            <div className="avatar">{getInitials(user?.name)}</div>
            <p className="username">{user?.name || "User"}</p>
          </div>

          {isProfileDropdownOpen && (
            <div className="profile-dropdown">
              <p className="profile-name">{user?.name}</p>
              <p className="profile-email">{user?.email}</p>
              <hr />
              <button type="button" className="logout-btn" onClick={handleLogout}>
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Menu;
