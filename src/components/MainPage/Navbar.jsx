"use client";
import { useState } from "react";
import Image from "next/image";
import "./navbar-logos.css";
const upcoming = [["Sponsors","sponsors"],["Themes","themes"],["Challenges","challenges"],["FAQs","faqs"],["Contact","contact"]];
export default function Navbar({navigate, onCancelNavigate}) {
  const [open,setOpen]=useState(false);
  function go(e,end){e.preventDefault();setOpen(false);navigate(end);}
  function goSchedule(e){
    e.preventDefault();
    setOpen(false);
    onCancelNavigate?.();
    const target=document.getElementById("schedule");
    if(!target)return;
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({behavior:reduced?"auto":"smooth",block:"start"});
    target.focus({preventScroll:true});
    if(window.location.hash!=="#schedule"){
      window.history.replaceState(null,"","#schedule");
    }
  }
  return <header className="header"><a className="brand" href="#home" onClick={e=>go(e,false)} aria-label="SPEC NIT Hamirpur — home"><Image className="spec-logo" src="/images/spec-logo.png" alt="SPEC NIT Hamirpur" width={662} height={373} priority /></a><nav className="nav" id="electrothon-nav" aria-label="Main navigation" data-open={open}><a href="#home" id="navHome" onClick={e=>go(e,false)}>Home</a><a href="#aboutContent" id="navAbout" onClick={e=>go(e,true)}>About</a><a href="#schedule" id="navSchedule" onClick={goSchedule}>Schedule</a>{upcoming.map(([label,id])=><span key={id} aria-disabled="true" title="Section not yet implemented">{label}</span>)}</nav><div className="eventtag mlh-badge-slot">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="mlh-badge" src="https://s3.amazonaws.com/logged-assets/trust-badge/2026/mlh-trust-badge-2026-white.svg" alt="Major League Hacking — Official 2026 Season" /></div><button className="mobile-toggle" type="button" aria-expanded={open} aria-controls="electrothon-nav" onClick={()=>setOpen(v=>!v)}>{open?"Close":"Menu"}</button></header>;
}
