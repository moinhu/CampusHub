import {useState,useRef} from 'react';
import {Scanner} from '@yudiel/react-qr-scanner';
import api,{errorMessage} from '../../api/api';
import toast from 'react-hot-toast';
export default function QRScannerPage(){
 const [result,setResult]=useState(''),[busy,setBusy]=useState(false),[camera,setCamera]=useState(false);
 const locked=useRef(false);
 async function mark(token){if(!token||locked.current)return;locked.current=true;setBusy(true);setCamera(false);try{const res=await api.post('/attendance/mark',{token});setResult(res.data.message);toast.success(res.data.message);}catch(e){const msg=errorMessage(e,'Invalid QR pass');setResult(msg);toast.error(msg);}finally{setBusy(false);locked.current=false;}}
 return <main className="page max-w-lg"><div className="panel space-y-4"><h1>Scan entry pass</h1><p>Ask a registered student to show their QR pass. Attendance is open during the event.</p>{camera?<div className="overflow-hidden rounded-lg"><Scanner onScan={codes=>mark(codes?.[0]?.rawValue)} onError={()=>{setCamera(false);setResult('Camera unavailable. Check browser camera permission and use HTTPS.');}}/></div>:<button className="primary" disabled={busy} onClick={()=>{setResult('');setCamera(true);}}>{busy?'Marking attendance…':'Open camera'}</button>}{result&&<p role="status" className="empty">{result}</p>}</div></main>;
}
