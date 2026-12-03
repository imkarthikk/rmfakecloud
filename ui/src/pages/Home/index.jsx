import { useEffect, useRef, useState } from "react";
import { Link, useHistory } from "react-router-dom";
import moment from "moment";
import { toast } from "react-toastify";
import { LuUpload, LuTablet } from "react-icons/lu";
import apiservice from "../../services/api.service";
import { useAuthState } from "../../common/useAuthContext";
import FileTypeIcon from "../../components/FileTypeIcon";
import EmptyState from "../../components/EmptyState";
import s from "./Home.module.scss";

const TYPES = ["pdf", "epub", "notebook"];

// Files only, newest first, with the name of the folder they live in.
function recent(entries, n = 6) {
  const out = [];
  const walk = (list, folder) =>
    (list || []).forEach((e) => (e.isFolder ? walk(e.children, e.name) : out.push({ ...e, folder })));
  walk(entries, null);
  return out.sort((a, b) => new Date(b.lastModified) - new Date(a.lastModified)).slice(0, n);
}

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

export default function Home() {
  const { state: { user } } = useAuthState();
  const history = useHistory();
  const fileInput = useRef(null);
  const [items, setItems] = useState(null);
  const [error, setError] = useState(false);
  const [uploading, setUploading] = useState(false);

  const load = () => {
    setError(false);
    apiservice
      .listDocument()
      .then((r) => setItems(recent(r.Entries)))
      .catch(() => setError(true));
  };
  useEffect(load, []);

  const upload = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (!files.length) return;
    setUploading(true);
    try {
      await apiservice.upload("root", files);
      toast.success(files.length === 1 ? `Uploaded ${files[0].name}` : `Uploaded ${files.length} files`);
      load();
    } catch (err) {
      toast.error(`Upload failed: ${err.message}`);
    } finally {
      setUploading(false);
    }
  };

  const handle = (user.Email || user.UserID || "").split("@")[0];
  const name = handle.charAt(0).toUpperCase() + handle.slice(1);

  return (
    <div className={s.page}>
      <h1 className={s.title}>{greeting()}{name && `, ${name}`}</h1>

      <div className={s.quick}>
        <button type="button" className="btn btn-primary" disabled={uploading} onClick={() => fileInput.current.click()}>
          {uploading ? <span className="spinner-border spinner-border-sm" aria-hidden="true" /> : <LuUpload size={18} strokeWidth={1.5} />}
          {uploading ? "Uploading…" : "Upload"}
        </button>
        <Link to="/connect" className="btn btn-secondary">
          <LuTablet size={18} strokeWidth={1.5} />Pair tablet
        </Link>
        <input ref={fileInput} type="file" hidden multiple accept=".pdf,.epub,.rmdoc,.zip" onChange={upload} />
      </div>

      <section className={s.section} aria-labelledby="recent-h">
        <div className={s.head}>
          <h2 id="recent-h">Recent</h2>
          {items && items.length > 0 && <Link to="/documents" className={s.all}>View all files</Link>}
        </div>

        {error ? (
          <div className={s.error}>
            <span>Could not load your files.</span>
            <button type="button" className="btn btn-secondary btn-sm" onClick={load}>Try again</button>
          </div>
        ) : items === null ? (
          <ul className={s.list} aria-busy="true" aria-label="Loading recent files">
            {Array.from({ length: 6 }, (_, i) => (
              <li key={i} className={s.skeleton}><span /><span /><span /></li>
            ))}
          </ul>
        ) : items.length === 0 ? (
          <EmptyState
            icon={<FileTypeIcon type="pdf" size={56} />}
            title="No files yet"
            body="Upload a PDF or EPUB, or pair your reMarkable to sync notebooks here."
            action={<button type="button" className="btn btn-primary" onClick={() => fileInput.current.click()}><LuUpload size={18} strokeWidth={1.5} />Upload</button>}
          />
        ) : (
          <ul className={s.list}>
            {items.map((d) => (
              <li key={d.id}>
                <button type="button" className={s.row} onClick={() => history.push(`/documents/${d.id}`)}>
                  <FileTypeIcon type={TYPES.includes(d.type) ? d.type : "unknown"} size={32} />
                  <span className={s.name}>
                    <span>{d.name}</span>
                    <span className={s.where}>{d.folder || "My files"}</span>
                  </span>
                  <time className={s.time} dateTime={d.lastModified} title={moment(d.lastModified).format("LLL")}>
                    {moment(d.lastModified).fromNow()}
                  </time>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
