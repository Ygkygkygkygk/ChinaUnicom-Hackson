'use strict'
const fs=require('node:fs')
const path=require('node:path')

const fields=['name','industry','person','role','phone','pain','need','budget','time','next','tags','services','summary','region','manager']
function normalize(value){
 if(!value||typeof value.id!=='string'||!/^[a-z0-9-]{1,64}$/i.test(value.id)||
   typeof value.name!=='string'||!value.name.trim()||!Number.isSafeInteger(value.at)||value.at<0)return null
 const record={id:value.id,at:value.at}
 for(const key of fields){
  if(typeof value[key]==='string')record[key]=value[key]
 }
 if(Array.isArray(value.notes))record.notes=value.notes.slice(0,30).map(note=>({at:note?.at,text:note?.text})).filter(note=>Number.isSafeInteger(note.at)&&typeof note.text==='string')
 return record
}

module.exports=function customersApi(dataFile,seed){
 const initial=seed.map((record,i)=>({...record,at:Date.parse('2026-12-20T17:00:00+08:00')-i*86400000}))
 function savedRecords(){
  try{return new Map(JSON.parse(fs.readFileSync(dataFile,'utf8')).map(record=>[record.id,record]))}
  catch(error){if(error.code==='ENOENT')return new Map();throw error}
 }
 return async(req,send)=>{
  try{
   if(req.method==='GET'){
    const records=new Map(initial.map(record=>[record.id,record]))
    for(const [id,record] of savedRecords()){
     const original=records.get(id)
     records.set(id,original?{region:original.region,manager:original.manager,...record}:record)
    }
    return send(200,{customers:[...records.values()].sort((a,b)=>b.at-a.at)})
   }
   if(req.method!=='POST')return send(405,{error:'method'})
   let body=''
   req.setEncoding('utf8')
   for await(const part of req){
    body+=part
    if(body.length>250000)return send(413,{error:'length'})
   }
   let customer
   try{customer=normalize(JSON.parse(body))}catch{}
   if(!customer)return send(400,{error:'customer'})
   const records=savedRecords(),previous=records.get(customer.id)
   if(previous&&previous.at>=customer.at)return send(200,{customer:previous})
   records.set(customer.id,customer)
   fs.mkdirSync(path.dirname(dataFile),{recursive:true,mode:0o700})
   const temp=dataFile+'.tmp'
   fs.writeFileSync(temp,JSON.stringify([...records.values()]),{mode:0o600})
   fs.renameSync(temp,dataFile)
   return send(200,{customer})
  }catch(error){
   console.warn('Customer store unavailable:',error.code||error.name)
   return send(503,{error:'customers unavailable'})
  }
 }
}
