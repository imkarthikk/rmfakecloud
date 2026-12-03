import {useState} from "react";
import { toast } from "react-toastify";
import { Alert, Button, Form, Modal } from "react-bootstrap";
import { LuPencil, LuPlus, LuSearch, LuTrash2, LuUsers } from "react-icons/lu";

import useFetch from "../../hooks/useFetch";
import Spinner from "../../components/Spinner";
import UserProfileModal from "./UserProfileModal";
import NewUserModal from "./NewUserModal";
import apiService from "../../services/api.service";
import EmptyState from "../../components/EmptyState";
import s from "../Integrations/settings.module.scss";

const shortDate = (d) => new Date(d).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

const userListUrl = "users";

const NewUser = 1;
const UpdateUser = 2;

export default function UserList() {
  const [index, setIndex] = useState(false);
  const { data: userList, error, loading } = useFetch(`${userListUrl}`, index);
  const [ state, setState ] = useState({showModal: 0, modalUser: null});
  const [query, setQuery] = useState("");
  const refresh = () =>{
    setIndex(previous => previous+1)
  }

  function openModal(index) {
    let user = userList[index];
    setState({
      showModal: UpdateUser,
      modalUser: user,
    });
  }

  function closeModal() {
    setState({
      showModal: 0,
      modalUser: null,
    });
  }

  if (loading) {
    return <Spinner />
  }

  if (error) {
    return (
      <Alert variant="danger">
        <Alert.Heading>An Error Occurred</Alert.Heading>
        {`Error ${error.status}: ${error.statusText}`}
      </Alert>
    );
  }

  const newUser = e => {
    setState({
      showModal: NewUser,
    });
  }

  const onSave  = () => {
    closeModal();
    refresh();
  }

  const remove = async (e, id) => {
    e.preventDefault()
    e.stopPropagation()
    if (!window.confirm(`Are you sure you want to delete user: ${id}?`))
      return false

    try{
      await apiService.deleteuser(id)
      refresh()
    } catch(e){
      toast.error('Error:'+ e)
    }
  }
  // const handleSave = async e => {
  //   e.preventDefault()
  //   try {
  //     await apiService.createuser({
  //       userid: profileForm.userid,
  //       email: profileForm.email,
  //       newPassword: profileForm.password,
  //     });
  //     hide()
  //     refresh()
  //
  //   } catch (e) {
  //     setFormErrors({ error: e.toString()});
  //   }
  // }
  //
  // const handleChange = ({ target }) => {
  //   setProfileForm({ ...profileForm, [target.name]: target.value });
  // }

  const q = query.trim().toLowerCase();
  const shown = userList.filter((x) => !q || [x.userid, x.email, x.name].some((v) => v && v.toLowerCase().includes(q)));

  return (
    <>
      <header className={s.head}>
        <h1>Members</h1>
        <Button variant="primary" className={s.addBtn} onClick={newUser}>
          <LuPlus size={18} /> New user
        </Button>
      </header>
      <p className={s.lede}>People who can sign in to this rmfakecloud and pair a tablet.</p>

      {!userList.length ? (
        <EmptyState icon={<LuUsers size={40} />} title="No users" body="Add the first person who can sign in." />
      ) : (
        <>
          <div className={s.toolbar}>
            <div className={s.search}>
              <LuSearch size={18} />
              <Form.Control type="search" placeholder="Search members" aria-label="Search members" value={query} onChange={(e) => setQuery(e.target.value)} />
            </div>
            <span className={s.count}>{userList.length} {userList.length === 1 ? "member" : "members"}</span>
          </div>
          <div className={`${s.colHead} ${s.memberCols}`}>
            <span>Name</span><span className={s.cell}>Role</span><span className={s.cell}>Added</span><span />
          </div>
          <ul className={s.list} style={{ borderTop: 0 }}>
            {shown.map((x) => {
              const label = x.name || x.Name || x.email || x.userid;
              const index = userList.indexOf(x);
              return (
                <li key={x.userid} className={`${s.row} ${s.member}`}>
                  <button type="button" className={s.rowMain} onClick={() => openModal(index)}>
                    <span className={s.avatar} aria-hidden="true">{label.charAt(0)}</span>
                    <span className={s.text}>
                      <span className={s.name}>{label}</span>
                      {x.email && x.email !== label && <span className={s.sub}>{x.email}</span>}
                      {x.userid !== x.email && <span className={s.sub}>{x.userid}</span>}
                    </span>
                  </button>
                  <span className={`${s.cell} ${s.roleCell}`}>
                    <span className={`${s.pill} ${x.isAdmin ? s.admin : ""}`}>{x.isAdmin ? "Admin" : "Member"}</span>
                  </span>
                  <span className={`${s.cell} ${s.created}`}>{shortDate(x.CreatedAt)}</span>
                  <div className={s.actions}>
                    <button type="button" className={s.iconBtn} onClick={() => openModal(index)} title="Edit" aria-label={`Edit ${x.userid}`}>
                      <LuPencil size={18} />
                    </button>
                    <button type="button" className={`${s.iconBtn} ${s.danger}`} onClick={(e) => remove(e,x.userid)} title="Delete" aria-label={`Delete ${x.userid}`}>
                      <LuTrash2 size={18} />
                    </button>
                  </div>
                </li>
              );
            })}
            {!shown.length && <li className={s.state}>No members match “{query}”.</li>}
          </ul>
        </>
      )}

      <Modal show={state.showModal === UpdateUser} onHide={closeModal} centered>
        <UserProfileModal user={state.modalUser} onSave={onSave} onClose={closeModal} headerText="Edit user" />
      </Modal>
      <Modal show={state.showModal === NewUser} onHide={closeModal} centered>
        <NewUserModal onSave={onSave} onClose={closeModal} />
      </Modal>
    </>
  );
}
