"use client";

import React, {useEffect,useState} from "react";
import {getFirebaseServices} from "@/lib/firebase";
import { StatusIndicator } from "@/components/shared/status-indicator";
import { Server, Database, Layers, RefreshCw, Cpu } from "lucide-react";

export default function HealthCheckPage() {
  const [revision,setRevision]=useState(0);
  const [status,setStatus]=useState<{frontend:"UP";backend:"UP"|"ERROR"|"CHECKING";details:object|null;lastChecked:string}>({frontend:"UP",backend:"CHECKING",details:null,lastChecked:""});
  useEffect(()=>{let active=true;Promise.resolve().then(()=>{try{getFirebaseServices();if(active)setStatus({frontend:"UP",backend:"UP",details:{firebaseSdk:"Inicializado",network:"No comprobada",rules:"Publicación y aislamiento pendientes de verificar"},lastChecked:new Date().toLocaleString("es-AR")});}catch{if(active)setStatus({frontend:"UP",backend:"ERROR",details:{error:"Configuración Firebase incompleta"},lastChecked:new Date().toLocaleString("es-AR")});}});return ()=>{active=false;};},[revision]);
  const isLoading=status.backend==="CHECKING";
  const recheck=()=>setRevision(r=>r+1);

  return (
    <div className="min-h-screen bg-surface-subtle text-dark flex flex-col font-sans">


      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-8 sm:px-6">
        {/* Intro */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-mono uppercase tracking-widest text-text-muted">
              Diagnóstico de Infraestructura
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight mb-2 text-dark">
            Panel Técnico de Configuración
          </h1>
          <p className="text-sm text-text-secondary">
            Comprueba la carga del frontend y la configuración local del SDK. No certifica conexión, permisos ni reglas publicadas.
          </p>
        </div>

        {/* Status Indicators Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <StatusIndicator
            label="Frontend (Next.js 16 / React 19)"
            status={status.frontend}
            description="App Router operativo en puerto 3000"
          />

          <StatusIndicator
            label="Configuración Firebase SDK"
            status={status.backend}
            description="Configuración local; conexión remota sin verificar"
          />
        </div>

        {/* Diagnostics & Technical Details */}
        <div className="border border-line-subtle rounded-none bg-white p-6 shadow-xs mb-8 space-y-6">
          <div className="flex items-center justify-between border-b border-line-subtle pb-4">
            <div className="flex items-center gap-2">
              <Server className="w-5 h-5 text-electric-blue" />
              <h2 className="text-base font-semibold text-dark">
                Diagnóstico local
              </h2>
            </div>
            <button
              onClick={recheck}
              disabled={isLoading}
              className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-xs bg-dark text-white hover:bg-deep-blue disabled:opacity-50 transition-colors cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`}
              />
              Revisar configuración
            </button>
          </div>

          {/* Raw JSON Payload */}
          <div>
            <span className="text-xs font-mono text-text-muted uppercase tracking-wider block mb-2">
              Resultado
            </span>
            <pre className="p-4 rounded-none bg-dark text-emerald-400 text-xs font-mono overflow-x-auto border border-line-dark">
              {status.details
                ? JSON.stringify(status.details, null, 2)
                : JSON.stringify({ status: "CHECKING..." }, null, 2)}
            </pre>
          </div>

          {/* Meta Info */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-xs">
            <div className="p-3 bg-surface-subtle border-l-2 border-electric-blue">
              <div className="flex items-center gap-1.5 text-text-muted mb-1">
                <Database className="w-3.5 h-3.5" />
                <span className="font-semibold text-dark">Base de Datos</span>
              </div>
              <p className="font-mono text-text-secondary">
                Cloud Firestore
              </p>
            </div>

            <div className="p-3 bg-surface-subtle border-l-2 border-hot-orange">
              <div className="flex items-center gap-1.5 text-text-muted mb-1">
                <Layers className="w-3.5 h-3.5" />
                <span className="font-semibold text-dark">Autenticación</span>
              </div>
              <p className="font-mono text-text-secondary">Firebase Authentication</p>
            </div>

            <div className="p-3 bg-surface-subtle border-l-2 border-deep-blue">
              <div className="flex items-center gap-1.5 text-text-muted mb-1">
                <Cpu className="w-3.5 h-3.5" />
                <span className="font-semibold text-dark">Último chequeo</span>
              </div>
              <p className="font-mono text-text-secondary">
                {status.lastChecked}
              </p>
            </div>
          </div>
        </div>

      </main>


    </div>
  );
}
