"use client";
import { useEffect, useRef } from "react";
export function useDialogFocus(open:boolean,onClose:()=>void) {
 const close=useRef(onClose);
 useEffect(()=>{close.current=onClose;},[onClose]);
 useEffect(()=>{
  if(!open)return;
  const previous=document.activeElement as HTMLElement|null;
  const frame=requestAnimationFrame(()=>document.querySelector<HTMLElement>('[role="dialog"] input, [role="dialog"] button')?.focus());
  const key=(e:KeyboardEvent)=>{
   if(e.key==="Escape"){e.preventDefault();close.current();return;}
   if(e.key!=="Tab")return;
   const elements=Array.from(document.querySelectorAll<HTMLElement>('[role="dialog"] button:not([disabled]), [role="dialog"] input:not([disabled]), [role="dialog"] select, [role="dialog"] a[href]')).filter(el=>el.getClientRects().length);
   const first=elements[0],last=elements.at(-1);if(!first)return;
   if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
  };
  document.addEventListener('keydown',key);
  return ()=>{cancelAnimationFrame(frame);document.removeEventListener('keydown',key);previous?.focus();};
 },[open]);
}
