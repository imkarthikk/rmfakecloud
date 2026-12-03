import { useEffect, useRef, useState } from "react";
import { Dropdown } from "react-bootstrap";
import { toast } from "react-toastify";
import { Document, Page } from "react-pdf";
import { LuArrowLeft, LuChevronDown, LuChevronLeft, LuChevronRight, LuDownload } from "react-icons/lu";
import apiservice from "../../services/api.service";
import constants from "../../common/constants";
import FileTypeIcon from "../../components/FileTypeIcon";
import s from "./Documents.module.scss";

export function downloadDoc(node, type = "pdf") {
  return apiservice
    .download(node.id, type === "pdf" ? undefined : type)
    .then((blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${node.name}.${type}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    })
    .catch(() => toast.error(`Could not download “${node.name}”.`));
}

export default function FileView({ file, parent, onOpen }) {
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(0);
  const [height, setHeight] = useState(0);
  const stage = useRef(null);

  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setHeight(Math.floor(e.contentRect.height)));
    ro.observe(stage.current);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    setPage(1);
    setPages(0);
  }, [file.id]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest("input, textarea, [contenteditable]")) return;
      if (e.key === "ArrowLeft") setPage((p) => Math.max(p - 1, 1));
      if (e.key === "ArrowRight") setPage((p) => Math.min(p + 1, pages || 1));
      if (e.key === "Escape" && parent) onOpen(parent.id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pages, parent, onOpen]);

  return (
    <section className={s.viewer} aria-label={file.name}>
      <header className={s.viewerHead}>
        {parent && (
          <button type="button" className={s.iconBtn} aria-label={`Back to ${parent.name}`} title={`Back to ${parent.name}`} onClick={() => onOpen(parent.id)}>
            <LuArrowLeft size={20} />
          </button>
        )}
        <FileTypeIcon type={file.type} size={24} />
        <h1 className={s.viewerTitle} title={file.name}>{file.name}</h1>

        {pages > 1 && (
          <div className={s.pager}>
            <button type="button" className={s.iconBtn} aria-label="Previous page" disabled={page <= 1} onClick={() => setPage(page - 1)}>
              <LuChevronLeft size={18} />
            </button>
            <span className={s.pagerText} aria-live="polite">{page} / {pages}</span>
            <button type="button" className={s.iconBtn} aria-label="Next page" disabled={page >= pages} onClick={() => setPage(page + 1)}>
              <LuChevronRight size={18} />
            </button>
          </div>
        )}

        <Dropdown align="end">
          <Dropdown.Toggle as="button" type="button" bsPrefix={s.barBtn}>
            <LuDownload size={16} /> Download <LuChevronDown size={14} />
          </Dropdown.Toggle>
          <Dropdown.Menu popperConfig={{ strategy: "fixed" }}>
            <Dropdown.Item onClick={() => downloadDoc(file, "pdf")}>Download PDF</Dropdown.Item>
            <Dropdown.Item onClick={() => downloadDoc(file, "rmdoc")}>Download .rmdoc</Dropdown.Item>
          </Dropdown.Menu>
        </Dropdown>
      </header>

      <div className={s.stage} ref={stage}>
        <Document
          key={file.id}
          file={`${constants.ROOT_URL}/documents/${file.id}`}
          onLoadSuccess={(pdf) => setPages(pdf.numPages)}
          loading={<div className={s.pageSkeleton} />}
          error={<div className={s.viewerError}>This file can’t be previewed. Download it instead.</div>}
          className={s.pdf}
        >
          {height > 0 && (
            <Page
              pageNumber={page}
              height={height - 48}
              className={s.pdfPage}
              loading={<div className={s.pageSkeleton} />}
              renderAnnotationLayer={false}
              renderTextLayer={false}
            />
          )}
        </Document>
      </div>
    </section>
  );
}
