import UserList from "./UserList";
import s from "../Integrations/settings.module.scss";

const Home = () => {
  return (
    <div className={s.page}>
      <UserList />
    </div>
  );
};

export default Home;
