import React from "react";
import { useAuth } from "../../../hooks/useAuth";
import { logout } from "../../../firebase/firebaseAuth";
import Dropdown from "../../common/Dropdown/Dropdown.jsx";
import Avatar from "../../common/Avatar/Avatar.jsx";
export default function Header() {
  const { user, setUser } = useAuth();
  const name = user?.displayName || user?.email || "User";
  const onLogout = async () => {
    try {
      await logout();
      setUser(null);
    } catch (error) {
      console.error("Logout failed", error);
    }
  };
  return (
    <header className="admin-header">
      <div className="admin-header__brand-mobile">Guruji Admin</div>
      <div className="ms-auto d-flex align-items-center gap-3">
        <Dropdown
          align="end"
          trigger={
            <span className="admin-user-menu">
              <Avatar name={name} size={34} />
              <span>{name}</span>
              <i className="bi bi-chevron-down" />
            </span>
          }
          items={[
            {
              label: "Sign out",
              icon: <i className="bi bi-box-arrow-right me-2" />,
              onClick: onLogout,
            },
          ]}
        />
      </div>
    </header>
  );
}
