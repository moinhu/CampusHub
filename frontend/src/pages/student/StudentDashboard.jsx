import {useEffect,useState,useContext} from 'react';
import {Link} from 'react-router-dom';
import api,{errorMessage} from '../../api/api';
import {AuthContext} from '../../context/AuthContext';
import Loader from '../../components/Loader';
import QRModal from './components/QRModal';
import toast from 'react-hot-toast';
export default function StudentDashboard(){
 const {user}=useContext(AuthContext),[reg,setReg]=useState([]),[today,setToday]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState(''),[qr,setQr]=useState(null),[busy,setBusy]=useState(null);
 async function load(){setLoading(true);setError('');try{const [r,t]=await Promise.all([api.get('/student/my-registrations'),api.get('/student/today')]);setReg(r.data.events);setToday(t.data.events);}catch(e){setError(errorMessage(e,'Could not load dashboard'));}finally{setLoading(false);}}
 useEffect(()=>{load();},[]);
 async function cancel(id){if(!window.confirm('Cancel this registration?'))return;setBusy(id);try{await api.post('/registrations/'+id+'/cancel');toast.success('Registration cancelled');await load();}catch(e){toast.error(errorMessage(e));}finally{setBusy(null);}}
 if(loading)return <Loader/>;
 return <main className="page space-y-6"><div className="flex justify-between gap-3 flex-wrap"><div><h1>Hi, {user.fullName.split(' ')[0]}</h1><p className="text-slate-500">Your campus registrations and entry passes.</p></div><Link to="/" className="primary">Explore events</Link></div>
 {error?<div className="empty">{error} <button onClick={load}>Retry</button></div>:<><div className="grid grid-cols-2 md:grid-cols-3 gap-3">{[['Confirmed',reg.filter(r=>r.status==='confirmed').length],['Waitlisted',reg.filter(r=>r.status==='waitlisted').length],['Today',today.length]].map(([k,v])=><div className="panel" key={k}><p className="text-slate-500">{k}</p><strong className="text-3xl">{v}</strong></div>)}</div>
 <h2>My registrations</h2>{!reg.length?<div className="empty">No registrations yet. <Link to="/" className="text-blue-700">Discover events</Link></div>:<div className="event-grid">{reg.map(r=><article className="panel space-y-3" key={r.registrationId}><span className="tag">{r.status}</span><h3>{r.event.title}</h3><p>{new Date(r.event.startTime).toLocaleString()}</p><p>{r.event.Venue?.name}</p><div className="flex flex-wrap gap-2"><Link className="secondary" to={'/events/'+r.event.id}>Details</Link>{r.status==='confirmed'&&r.qrCode&&<button className="primary" onClick={()=>setQr(r.qrCode)}>QR pass</button>}{new Date(r.event.startTime)>new Date()&&<button className="secondary" disabled={busy===r.event.id} onClick={()=>cancel(r.event.id)}>Cancel</button>}</div></article>)}</div>}
 <h2>Happening today</h2>{today.length?today.map(e=><Link key={e.id} className="panel block" to={'/events/'+e.id}>{e.title} · {e.Venue?.name}</Link>):<div className="empty">No events scheduled today.</div>}</>}
 <QRModal qr={qr} onClose={()=>setQr(null)}/></main>;
}
