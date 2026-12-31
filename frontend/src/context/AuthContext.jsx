import { createContext,useEffect,useState } from 'react';
import api from '../api/api';
import toast from 'react-hot-toast';
export const AuthContext = createContext();
export const dashboardFor = role => ({student:'/student/dashboard',club:'/club/dashboard',faculty:'/faculty/dashboard',admin:'/admin/dashboard'}[role] || '/');
export function AuthProvider({children}){
 const [user,setUser]=useState(null),[loading,setLoading]=useState(true);
 useEffect(()=>{
   const expired=()=>setUser(null);
   window.addEventListener('campus-session-expired',expired);
   if(localStorage.getItem('token')) api.get('/auth/me').then(r=>setUser(r.data.user)).catch(()=>{localStorage.removeItem('token');setUser(null);}).finally(()=>setLoading(false));
   else setLoading(false);
   return ()=>window.removeEventListener('campus-session-expired',expired);
 },[]);
 function establish(data){localStorage.setItem('token',data.token);setUser(data.user);return data.user;}
 async function login(body){return establish((await api.post('/auth/login',body)).data);}
 async function signup(body){return establish((await api.post('/auth/signup',body)).data);}
 function logout(){localStorage.removeItem('token');setUser(null);toast.success('Logged out');}
 return <AuthContext.Provider value={{user,loading,login,signup,logout}}>{children}</AuthContext.Provider>;
}
