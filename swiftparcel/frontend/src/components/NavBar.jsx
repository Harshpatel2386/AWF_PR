import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { token, customer, role, logout } = useAuth();
  const navigate = useNavigate();
  function handleLogout() { logout(); navigate('/'); }
  return <header className="topbar"><Link className="brand" to={token ? '/my-parcels' : '/'}><span className="brand-mark">S</span> SwiftParcel</Link>
    <nav>{token ? <><Link to="/book">Book a parcel</Link><Link to="/my-parcels">My parcels</Link>{role === 'agent' && <Link to="/agent">Agent panel</Link>}<span className="welcome">Hi, {customer?.name?.split(' ')[0]}</span><button className="nav-button" onClick={handleLogout}>Log out</button></> : <span className="nav-note">Fast. Safe. Tracked.</span>}</nav>
  </header>;
}
