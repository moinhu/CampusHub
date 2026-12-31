import {useState} from 'react';
import UserList from './components/UserList';
import VenueList from './components/VenueList';
import ApprovalsList from './components/ApprovalsList';
import AnalyticsPanel from './components/AnalyticsPanel';
import ChartsPanel from './components/ChartsPanel';
import EventCalendar from './components/EventCalendar';
import ClubsPanel from './components/ClubsPanel';
const tabs={Overview:AnalyticsPanel,Users:UserList,Clubs:ClubsPanel,Venues:VenueList,Approvals:ApprovalsList,Charts:ChartsPanel,Calendar:EventCalendar};
export default function AdminDashboard(){const [tab,setTab]=useState('Overview');const Panel=tabs[tab];return <main className="page space-y-5"><h1>Campus administration</h1><div className="flex gap-2 flex-wrap">{Object.keys(tabs).map(t=><button className={tab===t?'primary':'secondary'} key={t} onClick={()=>setTab(t)}>{t}</button>)}</div><section className="panel"><Panel/></section></main>;}
export function FacultyDashboard(){return <main className="page space-y-5"><h1>Faculty review</h1><section className="panel"><ApprovalsList/></section><section className="panel"><h2>Approved events</h2><EventCalendar/></section></main>;}
