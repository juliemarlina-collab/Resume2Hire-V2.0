import {notify} from './Notices';
import React,{useState} from 'react';
import {ApiService} from '../services/apiService';
interface AuthProps {onLogin:(regNo:string,email:string,code:string,remember:boolean)=>Promise<void>}
const Auth:React.FC<AuthProps>=({onLogin})=>{
  const [regNo,setRegNo]=useState(''), [email,setEmail]=useState(''), [code,setCode]=useState('');
  const [sent,setSent]=useState(false), [busy,setBusy]=useState(false), [remember,setRemember]=useState(false), [message,setMessage]=useState(''), [error,setError]=useState('');
  const valid=/^[A-Z0-9-]{8,30}$/i.test(regNo.trim())&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const request=async(e:React.FormEvent)=>{
    e.preventDefault();setBusy(true);setError('');
    try {
      if(sent) await onLogin(regNo,email,code,remember);
      else {const result=await ApiService.requestCode(regNo,email);setMessage(result.message);setSent(true);notify({title:'Check your email',text:'If your details are on the class list, we sent an 8-character code. Check Spam too.'});}
    }catch(err){setError(err instanceof Error?err.message:'Sign-in failed.');}
    finally{setBusy(false);}
  };
  return <section className="max-w-md mx-auto mt-12 px-4">
    <div className="comic-box p-8 bg-white">
      <h2 className="text-5xl font-head uppercase text-center border-b-4 border-black pb-5 mb-5">Student Sign In</h2>
      <p className="text-sm font-bold mb-5">Use the registration number and email on your lecturer's class list. First-time students should ask their lecturer to add them.</p>
      <ol className="signin-help"><li>We email you an 8-character code.</li><li>It expires in 10 minutes.</li><li>No email? Check Spam, then request again (3 times in 10 minutes at most).</li><li>Still nothing? Ask your lecturer to check your class-list email.</li></ol>
      <form onSubmit={request} className="space-y-4">
        <label className="block font-head text-lg">Registration number
          <input className="comic-input block w-full p-3 rounded-xl" value={regNo} onChange={e=>setRegNo(e.target.value.toUpperCase())} disabled={busy||sent} required autoComplete="username" placeholder="06DSB24F0000"/>
        </label>
        <label className="block font-head text-lg">Registered email
          <input className="comic-input block w-full p-3 rounded-xl" type="email" value={email} onChange={e=>setEmail(e.target.value)} disabled={busy||sent} required autoComplete="email"/>
        </label>
        {sent&&<><p role="status" className="text-sm font-bold">{message}</p><label className="block font-head text-lg">Email verification code
          <input className="comic-input block w-full p-3 rounded-xl" value={code} onChange={e=>setCode(e.target.value.toUpperCase())} disabled={busy} required maxLength={8} autoComplete="one-time-code"/>
        </label></>}
        <label className="flex items-start gap-2 text-sm font-bold"><input className="mt-1" type="checkbox" checked={remember} disabled={busy} onChange={e=>setRemember(e.target.checked)}/> Keep me signed in on this device for 6 hours. Do not tick this on a shared or lab computer.</label>
        {error&&<p role="alert" className="text-sm font-bold text-comic-red">{error}</p>}
        <button className="comic-btn w-full p-4 bg-comic-yellow rounded-xl text-2xl disabled:opacity-50" disabled={busy||!valid||(sent&&!/^[A-F0-9]{8}$/.test(code.trim()))}>{busy?'PLEASE WAIT...':sent?'VERIFY & ENTER →':'SEND SIGN-IN CODE →'}</button>
        {sent&&<button type="button" disabled={busy} onClick={()=>{setSent(false);setCode('');setMessage('');setError('');}} className="underline font-bold text-sm">Change account / request another code</button>}
      </form>
    </div>
  </section>;
};
export default Auth;
