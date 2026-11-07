"use client";
import { addDoc, collection, deleteDoc, doc, getDoc, getDocs, orderBy, query, serverTimestamp, updateDoc } from "firebase/firestore";
import { getFirebaseServices } from "@/lib/firebase";
import { validateBacktestingConfig } from "./engine";
import type { BacktestingConfig } from "./types";
export type SavedBacktest = { id: string; name: string; config: BacktestingConfig };
function ref() { const {auth,db}=getFirebaseServices(); if (!auth.currentUser) throw new Error("Iniciá sesión para acceder a estrategias guardadas."); return collection(db,"users",auth.currentUser.uid,"backtests"); }
export async function saveBacktest(name: string, config: BacktestingConfig, id?: string) {
 validateBacktestingConfig(config);
 if (!name.trim() || name.length > 100) throw new Error("El nombre debe tener entre 1 y 100 caracteres.");
 const data={unit:"major",name:name.trim(),config:{...config,startDate:config.startDate || "",endDate:config.endDate || "",compareMode:config.compareMode || "LUMP_SUM_SAME_TOTAL"},updatedAt:serverTimestamp()};
 const ownRef=ref();
 if (id) { await updateDoc(doc(ownRef,id),data); return id; }
 return (await addDoc(ownRef,{...data,createdAt:serverTimestamp()})).id;
}
export async function loadBacktest(id: string): Promise<SavedBacktest> {
 const snapshot=await getDoc(doc(ref(),id));
 if (!snapshot.exists()) throw new Error("La estrategia no existe en tu cuenta.");
 const data=snapshot.data();validateBacktestingConfig(data.config);
 return {id:snapshot.id,name:data.name,config:data.config};
}
export async function listBacktests(): Promise<SavedBacktest[]> {
 const snapshot=await getDocs(query(ref(),orderBy("updatedAt","desc")));
 return snapshot.docs.map(item=>({id:item.id,name:item.data().name,config:item.data().config}));
}
export async function deleteBacktest(id: string) { await deleteDoc(doc(ref(),id)); }
