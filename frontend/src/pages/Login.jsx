import {useState,useContext} from 'react';
import {Link,useNavigate} from 'react-router-dom';
import {AuthContext,dashboardFor} from '../context/AuthContext';
import LoadingButton from '../components/LoadingButton';
import {errorMessage} from '../api/api';
import toast from 'react-hot-toast';
export default function Login(){
 const [form,setForm]=useState({email:'',password:''}),[loading,setLoading]=useState(false);
 const {login}=useContext(AuthContext), navigate=useNavigate();
 async function submit(e){e.preventDefault();setLoading(true);try{const u=await login(form);toast.success('Welcome back');navigate(dashboardFor(u.role));}catch(err){toast.error(errorMessage(err,'Unable to sign in'));}finally{setLoading(false);}}
 return <form onSubmit={submit} className="auth-card space-y-5"><h1>Welcome back</h1><p className="text-slate-500">Sign in to your campus account.</p>
 <label>Email<input type="email" required autoComplete="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></label>
 <label>Password<input type="password" required autoComplete="current-password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/></label>
 <LoadingButton loading={loading} type="submit" className="primary w-full">Sign in</LoadingButton>
 <p>New to CampusHub? <Link className="text-blue-700" to="/signup">Create an account</Link></p></form>;
}
