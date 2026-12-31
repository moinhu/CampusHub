import {useState,useContext} from 'react';
import {Link,useNavigate} from 'react-router-dom';
import {AuthContext,dashboardFor} from '../context/AuthContext';
import LoadingButton from '../components/LoadingButton';
import {errorMessage} from '../api/api';
import toast from 'react-hot-toast';
export default function Signup(){
 const [form,setForm]=useState({fullName:'',email:'',password:''}),[loading,setLoading]=useState(false);
 const {signup}=useContext(AuthContext),navigate=useNavigate();
 async function submit(e){e.preventDefault();setLoading(true);try{const u=await signup(form);toast.success('Account created');navigate(dashboardFor(u.role));}catch(err){toast.error(errorMessage(err,'Unable to create account'));}finally{setLoading(false);}}
 return <form onSubmit={submit} className="auth-card space-y-5"><h1>Create your account</h1><p className="text-slate-500">Student registration. Club and faculty access is assigned by the administrator.</p>
 <label>Full name<input required maxLength={255} autoComplete="name" value={form.fullName} onChange={e=>setForm({...form,fullName:e.target.value})}/></label>
 <label>Email<input type="email" required autoComplete="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></label>
 <label>Password<input type="password" required minLength={8} autoComplete="new-password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/></label>
 <LoadingButton loading={loading} type="submit" className="primary w-full">Create account</LoadingButton>
 <p>Already registered? <Link className="text-blue-700" to="/login">Sign in</Link></p></form>;
}
