import { Link } from "react-router-dom";
import s from "../components/shell/Shell.module.scss";

export default function NoMatch() {
  return (
    <div className={s.message}>
      <p className={s.messageCode}>404</p>
      <h1>This page doesn’t exist</h1>
      <p>The link may be broken, or the page may have moved.</p>
      <Link to="/" className="btn btn-primary">Go home</Link>
    </div>
  );
}
