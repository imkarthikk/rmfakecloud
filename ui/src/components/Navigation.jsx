import { useEffect, useState } from "react";
import { NavLink, useHistory, useLocation } from "react-router-dom";
import Dropdown from "react-bootstrap/Dropdown";
import {
  LuHome, LuFolder, LuPlug, LuTablet, LuScreenShare, LuShield,
  LuHelpCircle, LuSettings, LuSearch, LuUser, LuLogOut,
} from "react-icons/lu";
import { logout } from "../common/actions";
import { useAuthState } from "../common/useAuthContext";
import PasscodeResets from "./PasscodeResets";
import ThemeSwitch from "./ThemeSwitch";
import s from "./shell/Shell.module.scss";

const NAV = [
  { to: "/", label: "Home", icon: LuHome, exact: true },
  { to: "/documents", label: "Files", icon: LuFolder },
  { to: "/integrations", label: "Integrations", icon: LuPlug },
  { to: "/connect", label: "Pair", icon: LuTablet, also: ["/pair"] },
  { to: "/screenshare", label: "Screen", icon: LuScreenShare },
  { to: "/admin", label: "Admin", icon: LuShield, admin: true },
];

function RailItem({ to, label, icon: Icon, exact, also, className }) {
  return (
    <NavLink
      to={to}
      exact={exact}
      className={`${s.item} ${className || ""}`}
      activeClassName={s.active}
      isActive={(match, loc) => !!match || (also || []).some((p) => loc.pathname.startsWith(p))}
    >
      <span className={s.icon}><Icon size={20} strokeWidth={1.5} /></span>
      <span className={s.label}>{label}</span>
    </NavLink>
  );
}

function Search() {
  const history = useHistory();
  const location = useLocation();
  const urlQ = new URLSearchParams(location.search).get("q") || "";
  const [q, setQ] = useState(urlQ);
  useEffect(() => setQ(urlQ), [urlQ]);

  const submit = (e) => {
    e.preventDefault();
    const term = q.trim();
    history.push(term ? `/documents?q=${encodeURIComponent(term)}` : "/documents");
  };

  return (
    <form className={s.search} role="search" onSubmit={submit}>
      <LuSearch size={18} strokeWidth={1.5} aria-hidden="true" />
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search"
        aria-label="Search files"
      />
    </form>
  );
}

function AvatarMenu({ user, onLogout }) {
  const email = user.Email || user.UserID || "";
  return (
    <Dropdown align="end">
      <Dropdown.Toggle as="button" bsPrefix={s.avatar} aria-label="Account menu">
        {(email[0] || "?").toUpperCase()}
      </Dropdown.Toggle>
      <Dropdown.Menu className={s.menu}>
        <div className={s.menuHead}>
          <span className={s.avatarLg}>{(email[0] || "?").toUpperCase()}</span>
          <span className={s.menuEmail}>{email}</span>
        </div>
        <Dropdown.Divider />
        <div className={s.menuTheme}>
          <span>Theme</span>
          <ThemeSwitch />
        </div>
        <Dropdown.Divider />
        <Dropdown.Item as={NavLink} to="/profile"><LuUser size={18} strokeWidth={1.5} />Profile</Dropdown.Item>
        <Dropdown.Item as="button" onClick={onLogout}><LuLogOut size={18} strokeWidth={1.5} />Log out</Dropdown.Item>
      </Dropdown.Menu>
    </Dropdown>
  );
}

export default function Shell({ children }) {
  const { state: { user }, dispatch } = useAuthState();
  const { pathname } = useLocation();

  if (!user || pathname === "/login") return children;

  const isAdmin = user.Roles && user.Roles[0] === "Admin";

  return (
    <div className={s.shell}>
      <nav className={s.rail} aria-label="Main">
        <NavLink to="/" exact className={s.brand} aria-label="rmfakecloud home">
          <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
            <rect width="32" height="32" rx="9" fill="var(--ink)" />
            <rect x="10" y="7" width="12" height="18" rx="2" fill="none" stroke="var(--cream)" strokeWidth="2" />
            <path d="M13 12h6M13 16h4" stroke="var(--cream)" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </NavLink>
        {NAV.filter((n) => !n.admin || isAdmin).map((n) => <RailItem key={n.to} {...n} />)}
        <div className={s.spacer} />
        <a className={`${s.item} ${s.desktopOnly}`} href="https://ddvk.github.io/rmfakecloud/" target="_blank" rel="noreferrer">
          <span className={s.icon}><LuHelpCircle size={20} strokeWidth={1.5} /></span>
          <span className={s.label}>Help</span>
        </a>
        <RailItem to="/profile" label="Settings" icon={LuSettings} className={s.desktopOnly} />
      </nav>
      <div className={s.main}>
        <header className={s.topbar}>
          <Search />
          <div id="topbar-actions" className={s.actions} />
          <AvatarMenu user={user} onLogout={() => logout(dispatch)} />
        </header>
        <PasscodeResets />
        <div className={s.content}>{children}</div>
      </div>
    </div>
  );
}
