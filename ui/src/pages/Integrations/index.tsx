import React, {useState} from "react";
import useFetch from "../../hooks/useFetch";
import Spinner from "../../components/Spinner";
import EmptyState from "../../components/EmptyState";
import {Alert, Button, Modal} from "react-bootstrap";
import {LuCalendar, LuCloud, LuFolder, LuHardDrive, LuPencil, LuPlug, LuPlus, LuServer, LuTrash2, LuWebhook} from "react-icons/lu";
import IntegrationModal from "./IntegrationModal";
import NewIntegrationModal from "./NewIntegrationModal";
import apiService from "../../services/api.service";
import { toast } from "react-toastify";
import s from "./settings.module.scss";
const integrationListUrl = "integrations";

const NewIntegration = 1;
const UpdateIntegration = 2;

const PROVIDERS: Record<string, {label: string, Icon: React.ComponentType<{size?: number}>}> = {
  localfs: {label: "Local directory", Icon: LuFolder},
  webdav: {label: "WebDAV", Icon: LuServer},
  ftp: {label: "FTP", Icon: LuHardDrive},
  dropbox: {label: "Dropbox", Icon: LuCloud},
  webhook: {label: "Webhook", Icon: LuWebhook},
  ics: {label: "Calendar (ICS)", Icon: LuCalendar},
};

function detail(i: any) {
  return i.Address || i.Path || i.Endpoint || (i.Accesstoken ? "Access token saved" : "");
}

const Integrations = () => {
  const [index, setIndex] = useState(0);
  const { data: integrationList, error, loading } = useFetch(`${integrationListUrl}`, index);
  const [ state, setState ] = useState({showModal: 0, modalIntegration: null});
  const refresh = () =>{
    setIndex(previous => previous+1)
  }

  function openModal(index: number) {
    if (!integrationList) return;
    const integration = integrationList[index];
    setState({
      showModal: UpdateIntegration,
      modalIntegration: integration,
    });
  }
  function closeModal() {
    setState({
      showModal: 0,
      modalIntegration: null,
    });
  }

  if (loading) {
    return <Spinner />
  }

  if (error) {
    return (
      <div className={s.page}>
        <Alert variant="danger">
            <Alert.Heading>An Error Occurred</Alert.Heading>
            {`Error ${error.status}: ${error.statusText}`}
        </Alert>
      </div>
    );
  }

  const newIntegration = e => {
    setState({
      showModal: NewIntegration,
      modalIntegration: null
    });
  }

  const onSave  = () => {
    closeModal();
    refresh();
  }

  const remove = async (e, id, name) => {
    e.preventDefault()
    e.stopPropagation()
    if (!window.confirm(`Are you sure you want to delete integration: ${name}?`))
      return false

    try{
      await apiService.deleteintegration(id)
      refresh()
    } catch(e){
        toast.error('Error:'+ e)
    }
  }

  const addButton = (
    <Button variant="primary" className={s.addBtn} onClick={newIntegration}>
      <LuPlus size={18} /> Add integration
    </Button>
  );

  return (
    <div className={s.page}>
      <header className={s.head}>
        <h1>Integrations</h1>
        {integrationList.length > 0 && addButton}
      </header>
      <p className={s.lede}>Storage and services your reMarkable can open files from or send files to.</p>

      {!integrationList.length ? (
        <EmptyState
          icon={<LuPlug size={40} />}
          title="No integrations yet"
          body="Connect WebDAV, FTP, Dropbox, a webhook or a calendar to use it from your tablet."
          action={addButton}
        />
      ) : (
        <ul className={s.list}>
          {integrationList.map((i, index) => {
            const p = PROVIDERS[i.Provider] || {label: i.Provider, Icon: LuPlug};
            const d = detail(i);
            return (
              <li key={i.ID} className={s.row}>
                <button type="button" className={s.rowMain} onClick={() => openModal(index)}>
                  <span className={s.tile}><p.Icon size={20} /></span>
                  <span className={s.text}>
                    <span className={s.name}>{i.Name}</span>
                    <span className={s.sub}>{p.label}{d && ` · ${d}`}</span>
                  </span>
                </button>
                <div className={s.actions}>
                  <button type="button" className={s.iconBtn} onClick={() => openModal(index)} title="Edit" aria-label={`Edit ${i.Name}`}>
                    <LuPencil size={18} />
                  </button>
                  <button type="button" className={`${s.iconBtn} ${s.danger}`} onClick={(e) => remove(e,i.ID,i.Name)} title="Delete" aria-label={`Delete ${i.Name}`}>
                    <LuTrash2 size={18} />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <Modal show={state.showModal === UpdateIntegration} onHide={closeModal} centered>
        <IntegrationModal integration={state.modalIntegration} onSave={onSave} onClose={closeModal} headerText="Edit integration" />
      </Modal>
      <Modal show={state.showModal === NewIntegration} onHide={closeModal} centered>
        <NewIntegrationModal onSave={onSave} onClose={closeModal} />
      </Modal>
    </div>
  );
};

export default Integrations;
