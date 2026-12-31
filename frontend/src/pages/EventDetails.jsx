import {useEffect,useState,useContext} from 'react';
import {useParams,Link} from 'react-router-dom';
import api,{errorMessage} from '../api/api';
import {AuthContext} from '../context/AuthContext';
import QRModal from './student/components/QRModal';
import Loader from '../components/Loader';
import toast from 'react-hot-toast';
export default function EventDetails(){
 const {id}=useParams(),{user,loading:authLoading}=useContext(AuthContext);
 const [event,setEvent]=useState(null),[reg,setReg]=useState(null),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState(''),[qr,setQr]=useState(null),[answers,setAnswers]=useState([]);
 async function load(){setLoading(true);setError('');setReg(null);try{const r=await api.get('/events/'+id);setEvent(r.data.event);if(user?.role==='student'){const {data}=await api.get('/registrations/my');setReg(data.registrations.find(r=>String(r.eventId)===id&&r.status!=='cancelled')||null);}}catch(e){setError(errorMessage(e,'Could not load event'));}finally{setLoading(false);}}
 useEffect(()=>{if(!authLoading)load();},[id,user?.id,authLoading]);
 async function action(cancel=false){setBusy(true);try{await api.post(cancel?'/registrations/'+id+'/cancel':'/registrations',cancel?{}:{eventId:Number(id),answers:(event.registrationFields||[]).map((q,i)=>answers[i]||"")});toast.success(cancel?'Registration cancelled':'Registration saved');await load();}catch(e){toast.error(errorMessage(e));}finally{setBusy(false);}}
 if(loading||authLoading)return <Loader/>;
 if(error||!event)return <div className="page empty">{error||'Event not found'} <button className="secondary" onClick={load}>Retry</button></div>;
 const closed=event.status!=='approved'||new Date(event.registrationDeadline||event.startTime)<=new Date();
 return <main className="page max-w-3xl space-y-5"><Link to="/" className="text-blue-700">← Explore events</Link><article className="panel space-y-5">
 {event.posterUrl&&<img className="w-full max-h-96 object-contain rounded-xl bg-slate-100" src={event.posterUrl} alt="Event poster"/>}
 <span className="tag">{event.mode}</span><h1>{event.title}</h1><p className="text-slate-500">{event.Club?.name} · {event.status}</p>
 <div className="grid sm:grid-cols-2 gap-3"><p><b>Starts:</b> {new Date(event.startTime).toLocaleString()}</p><p><b>Ends:</b> {new Date(event.endTime).toLocaleString()}</p><p><b>Venue:</b> {event.Venue?.name||'TBA'}</p><p><b>Seats left:</b> {event.availableSeats}</p><p><b>Registration closes:</b> {new Date(event.registrationDeadline||event.startTime).toLocaleString()}</p></div>
 <p className="whitespace-pre-wrap">{event.description}</p>
 {reg?<div className="space-y-3"><p>Status: <span className="tag">{reg.status}</span></p><div className="flex gap-2 flex-wrap">{reg.status==='confirmed'&&reg.qrCode&&<button className="primary" onClick={()=>setQr(reg.qrCode)}>Show QR pass</button>}{new Date(event.startTime)>new Date()&&<button className="secondary" disabled={busy} onClick={()=>action(true)}>Cancel registration</button>}</div></div>:!user?<Link className="primary inline-block" to="/login">Sign in to register</Link>:user.role==='student'?<div className="space-y-3">{!closed&&(event.registrationFields||[]).map((q,i)=><label key={i}>{q}<input required maxLength={500} value={answers[i]||""} onChange={e=>setAnswers(a=>{const next=[...a];next[i]=e.target.value;return next;})}/></label>)}<button className="primary" disabled={busy||closed||(event.registrationFields||[]).some((q,i)=>!answers[i]?.trim())} onClick={()=>action()}>{closed?'Registration closed':event.availableSeats===0?'Join waitlist':'Register now'}</button></div>:null}
 </article><QRModal qr={qr} onClose={()=>setQr(null)}/></main>;
}
