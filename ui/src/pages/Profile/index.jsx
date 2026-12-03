import { useAuthState } from "../../common/useAuthContext";
import ResetPassword from "./ResetPassword";
import ThemeSwitch from "../../components/ThemeSwitch";
import s from "./Profile.module.scss";

const Row = ({ label, children }) => (
  <div className={s.row}>
    <div className={s.label}>{label}</div>
    <div className={`${s.value} ${s.text}`}>{children}</div>
  </div>
);

const Home = () => {
  const { state: { user } } = useAuthState();
  const isAdmin = user.Roles?.includes("Admin");

  return (
    <div className={s.page}>
      <h1 className={s.title}>Profile</h1>

      <section className={s.section} aria-labelledby="sec-theme">
        <h2 id="sec-theme" className={s.h2}>Theme</h2>
        <p className={s.sectionLead}>System follows your device setting.</p>
        <ThemeSwitch />
      </section>

      <section className={s.section} aria-labelledby="sec-account">
        <h2 id="sec-account" className={s.h2}>Account</h2>
        <Row label="Email">{user.Email || user.UserID}</Row>
        {user.Email && user.Email !== user.UserID && <Row label="User ID">{user.UserID}</Row>}
        <Row label="Role">{isAdmin ? "Admin" : "Member"}</Row>
        <Row label="Sync protocol">
          {user.scopes === "sync15" ? "Sync 1.5" : "Sync 1.0 (legacy)"}
        </Row>
      </section>

      <section className={s.section} aria-labelledby="sec-password">
        <h2 id="sec-password" className={s.h2}>Password</h2>
        <p className={s.sectionLead}>After you change your password, you sign in again.</p>
        <ResetPassword />
      </section>
    </div>
  );
};

export default Home;
