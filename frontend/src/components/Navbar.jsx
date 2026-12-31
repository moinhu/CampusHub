import {useContext} from 'react';
import {Link,NavLink,useNavigate} from 'react-router-dom';
import {AuthContext,dashboardFor} from '../context/AuthContext';
export default function Navbar(){
 const {user,logout,loading}=useContext(AuthContext),navigate=useNavigate();
 return <header className="site-header"><nav className="nav-inner"><Link to="/" className="brand"><span className="brand-icon">CH</span>CampusHub</Link>
 <div className="nav-links"><NavLink to="/">Explore</NavLink>{user&&<NavLink to={dashboardFor(user.role)}>Dashboard</NavLink>}
 {['club','admin'].includes(user?.role)&&<NavLink to="/club/events">Manage events</NavLink>}
 {!loading&&(user?<><span className="user-label">{user.fullName} · {user.role}</span><button className="secondary" onClick={()=>{logout();navigate('/');}}>Sign out</button></>:<><Link to="/login">Sign in</Link><Link className="primary" to="/signup">Join CampusHub</Link></>)}</div></nav></header>;
}
