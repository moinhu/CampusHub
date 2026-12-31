import {useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import api,{errorMessage} from '../api/api';
import Loader from '../components/Loader';
const categories=['all','Technical','Cultural','Sports','Workshop','Fest'];
export default function Home(){
 const [events,setEvents]=useState([]),[filter,setFilter]=useState('all'),[query,setQuery]=useState(''),[loading,setLoading]=useState(true),[error,setError]=useState('');
 async function load(){setLoading(true);setError('');try{setEvents((await api.get('/events',{params:{upcomingOnly:true}})).data.events);}catch(e){setError(errorMessage(e,'Could not load campus events'));}finally{setLoading(false);}}
 useEffect(()=>{load();},[]);
 const filtered=events.filter(e=>(filter==='all'||e.mode===filter)&&[e.title,e.description,e.Club?.name,e.Venue?.name].join(' ').toLowerCase().includes(query.toLowerCase()));
 return <main className="page space-y-8"><section className="hero"><div><p className="eyebrow">CAMPUS EVENTS</p><h1>Make campus life<br/>count.</h1><p>Discover workshops, competitions and cultural events. Reserve your place and carry a digital entry pass.</p></div><div className="hero-stat"><strong>{loading?'—':events.length}</strong><span>Upcoming events</span></div></section>
 <section className="space-y-4"><div className="flex flex-wrap justify-between gap-4 items-center"><h2>Explore events</h2><input className="search" placeholder="Search events, clubs, venues" aria-label="Search events" value={query} onChange={e=>setQuery(e.target.value)}/></div>
 <div className="flex gap-2 flex-wrap">{categories.map(c=><button key={c} className={filter===c?'primary':'secondary'} onClick={()=>setFilter(c)}>{c==='all'?'All events':c}</button>)}</div>
 {loading?<Loader/>:error?<div className="empty">{error} <button onClick={load} className="secondary">Retry</button></div>:!filtered.length?<div className="empty">No upcoming events match your search.</div>:<div className="event-grid">{filtered.map(e=><article className="event-card" key={e.id}>
 {e.posterUrl?<img className="event-poster" src={e.posterUrl} alt={e.title+' poster'}/>:<div className={'event-art category-'+e.mode.toLowerCase()}><span>{e.mode}</span><strong>{new Date(e.startTime).toLocaleDateString(undefined,{day:'numeric',month:'short'})}</strong></div>}
 <div className="p-5 space-y-3"><span className="tag">{e.mode}</span><h3>{e.title}</h3><p className="text-slate-600">{e.Club?.name} · {e.Venue?.name||'TBA'}</p><p className="text-sm text-slate-500">{new Date(e.startTime).toLocaleString()}</p><Link className="primary inline-block" to={'/events/'+e.id}>View event</Link></div></article>)}</div>}</section></main>;
}
