import {useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import api,{errorMessage} from '../../../api/api';
import toast from 'react-hot-toast';
export default function ApprovalsList(){
 const [events,setEvents]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState(''),[comments,setComments]=useState({}),[busy,setBusy]=useState(null);
 async function load(){setLoading(true);setError('');try{setEvents((await api.get('/admin/events/pending')).data.pending);}catch(e){setError(errorMessage(e));}finally{setLoading(false);}}
 useEffect(()=>{load();},[]);
 async function review(id,approve){setBusy(id);try{await api.post('/events/'+id+'/approve',{approve,comment:comments[id]||null});toast.success(approve?'Event approved':'Event rejected');await load();}catch(e){toast.error(errorMessage(e));}finally{setBusy(null);}}
 return <div className="space-y-4"><h2>Pending event approvals</h2>{loading?<p>Loading…</p>:error?<div className="empty">{error} <button onClick={load}>Retry</button></div>:events.length===0?<div className="empty">No pending approvals.</div>:events.map(e=><article key={e.id} className="panel space-y-3"><Link className="text-blue-700 font-bold" to={'/events/'+e.id}>{e.title}</Link><p>{e.Club?.name} · {e.Venue?.name} · {new Date(e.startTime).toLocaleString()}</p><p>{e.description}</p><label>Review comment<textarea value={comments[e.id]||''} maxLength={2000} onChange={v=>setComments({...comments,[e.id]:v.target.value})}/></label><div className="flex gap-2"><button className="primary" disabled={busy===e.id} onClick={()=>review(e.id,true)}>Approve</button><button className="secondary text-red-700" disabled={busy===e.id} onClick={()=>review(e.id,false)}>Reject</button></div></article>)}</div>;
}
