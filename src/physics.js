import { CURVES } from "./data.js";

export function magneticStatus(curve,multiple){
 const c=CURVES[curve];
 if(!c||!Number.isFinite(multiple)||multiple<0)return "invalid";
 if(multiple<=c.magMin)return "below";
 if(multiple<c.magMax)return "band";
 return "above";
}
export function estimateTrip(curve,multiple,rated=16){
 const c=CURVES[curve],status=magneticStatus(curve,multiple);
 if(status==="invalid"||!Number.isFinite(rated)||rated<=0||rated>125)return {mechanism:"invalid",seconds:Infinity,description:"Dados inválidos"};
 const conventional=rated<=63?"1 h":"2 h";
 if(multiple<=1.13)return {mechanism:"normal",seconds:Infinity,description:multiple===1.13?"1,13× In: sem disparo no tempo convencional de "+conventional+" (ensaio a frio)":"Sem disparo na animação; não é garantia de operação"};
 if(status==="above")return {mechanism:"magnetic",seconds:.015,description:"Faixa de ensaio magnético: < 0,1 s no limite superior; animação ilustrativa"};
 if(status==="band")return {mechanism:"magnetic-band",seconds:Infinity,description:"Atuação instantânea possível, não garantida; consultar faixa do fabricante"};
 const thermalSeconds=Math.max(.12,Math.min(7200,120/Math.pow(Math.max(multiple-1,.05),2.25)));
 const description=multiple===1.45?"1,45× In: disparo no tempo convencional de "+conventional+" após ensaio a 1,13× In":multiple===2.55?"2,55× In: ensaio a frio, 1–"+(rated<=32?"60":"120")+" s":"Tempo térmico real depende da curva do fabricante; animação ilustrativa";
 return {mechanism:"thermal",seconds:thermalSeconds,description};
}

export function scenarioMultiple(scenario, load){
  if (scenario === "normal") return load.normalMultiple;
  if (scenario === "overload") return 1.65;
  if (scenario === "motorStart") return load.startMultiple;
  if (scenario === "short") return 22;
  return 1;
}

export function mechanismLabel(mechanism){
  return ({
    invalid:"Dados inválidos",
    normal:"Monitorando",
    thermal:"Proteção térmica",
    "magnetic-band":"Faixa magnética",
    magnetic:"Proteção magnética"
  })[mechanism] || "Monitorando";
}

export function formatTime(seconds){
  if (!isFinite(seconds)) return "Sem tempo determinado";
  if (seconds < .1) return `${Math.round(seconds*1000)} ms`;
  if (seconds < 60) return `${seconds.toFixed(seconds < 10 ? 2 : 1)} s`;
  if (seconds < 3600) return `${(seconds/60).toFixed(1)} min`;
  return `${(seconds/3600).toFixed(1)} h`;
}
