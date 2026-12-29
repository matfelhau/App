// Bare hendelser fra filer MAYA allerede følger. Gamle linjer kan identifisere
// økten, men kan aldri starte en tur. Resten av reglene ligger i aichat.js.
module.exports=d=>{
  const filer=new WeakMap,uuid=/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
  const absolutt=s=>typeof s==='string'&&/^(?:[A-Za-z]:[\\/]|\/|\\\\)/.test(s)&&!s.includes('\0');
  function tilgang(p){
    const b=p.sandbox_policy,approvalPolicy=p.approval_policy;
    if(!absolutt(p.cwd)||!['untrusted','on-request','on-failure','never'].includes(approvalPolicy)||!b||p.permission_profile||p.active_permission_profile)return;
    if(p.approvals_reviewer!=null&&p.approvals_reviewer!=='user')return;
    const skriv=b.type==='workspace-write',felt=['type','network_access'];
    if(skriv)felt.push('writable_roots','exclude_tmpdir_env_var','exclude_slash_tmp');
    if(!skriv&&b.type!=='read-only'||Object.keys(b).some(k=>!felt.includes(k)))return;
    const sandbox={type:skriv?'workspaceWrite':'readOnly',networkAccess:b.network_access===undefined?false:b.network_access};
    if(typeof sandbox.networkAccess!=='boolean')return;
    if(skriv){
      const røtter=b.writable_roots===undefined?[]:b.writable_roots;
      if(!Array.isArray(røtter)||!røtter.every(absolutt))return;
      sandbox.writableRoots=[...røtter];
      for(const [fra,til] of [['exclude_tmpdir_env_var','excludeTmpdirEnvVar'],['exclude_slash_tmp','excludeSlashTmp']]){
        if(!(fra in b))continue;
        if(typeof b[fra]!=='boolean')return;
        sandbox[til]=b[fra]
      }
    }
    return{mappe:p.cwd,rett:{approvalPolicy,sandbox}}
  }
  function nullstill(S){const f=filer.get(S);if(f)f.tur=null}
  const siste=t=>typeof t==='string'?t.slice(t.lastIndexOf('\n')+1):'';
  function linje(S,o,levende){
    const p=o?.payload;
    if(!p||typeof p!=='object')return nullstill(S);
    if(o.type==='session_meta'){
      const app=p.originator==='Codex Desktop'&&p.source==='vscode'&&(p.thread_source==null||p.thread_source==='user');
      const f=filer.get(S);
      if(!app||typeof p.id!=='string'||!uuid.test(p.id)||p.parent_thread_id||p.agent_role||p.agent_nickname||p.agent_path||f&&f.id!==p.id){
        filer.delete(S);return
      }
      if(!f)filer.set(S,{id:p.id,sett:new Set});
      return
    }
    const f=filer.get(S);if(!f)return;
    if(!levende)return nullstill(S);
    const ev=o.type==='event_msg';
    if(ev&&(p.type==='task_started'||p.type==='turn_started')){
      const id=p.turn_id;
      f.tur=typeof id==='string'&&id.length&&id.length<=128&&!f.sett.has(id)?{id}:null;
      return
    }
    const t=f.tur;if(!t)return;
    if(o.type==='turn_context'){
      if(p.turn_id!==t.id)return nullstill(S);
      t.k=tilgang(p)||{avslag:p.sandbox_policy?.type==='danger-full-access'?'tilgang':'tilgang_ukjent'};t.svar='';return
    }
    if(ev&&['turn_aborted','task_aborted','error','turn_failed'].includes(p.type))return nullstill(S);
    if(p.turn_id!=null&&p.turn_id!==t.id)return nullstill(S);
    if(ev&&(p.type==='task_complete'||p.type==='turn_complete')){
      nullstill(S);
      if(p.turn_id!==t.id||p.error||p.status!=null&&p.status!=='completed'||!t.k||!t.svar)return;
      if(p.last_agent_message!=null&&siste(p.last_agent_message)!==t.svar)return;
      f.sett.add(t.id);
      const g=grense.get(S),gyldig=()=>g===grense.get(S)&&g.generasjon===generasjon;
      const send=t.k.avslag?d.avslag:d.svar;
      return send?.({id:'x'+f.id.slice(-12),turnId:t.id,...t.k,tekst:t.svar,...(g?{gyldig}:{})})
    }
    if(!t.k)return;
    let tekst;
    if(ev&&p.type==='agent_message')tekst=p.message;
    else if(o.type==='response_item'&&p.type==='message'&&p.role==='assistant'){
      const del=Array.isArray(p.content)&&p.content.at(-1);if(del?.type==='output_text')tekst=del.text
    }else{
      if(o.type==='response_item'||ev&&p.type==='user_message')t.svar='';
      return
    }
    const s=siste(tekst);
    t.svar=p.phase==='final_answer'&&s.startsWith('MAYA new chat:')&&s.length<=160?s:''
  }
  // Offset gjelder starten av linjen, også når en JSON-linje er delt mellom to lesinger.
  const grense=new WeakMap;let generasjon=0;
  function følg(S,navn,st){
    const før=grense.get(S),fil=JSON.stringify([navn,st.dev,st.ino,st.birthtimeMs]);
    if(!før||før.fil!==fil||før.størrelse>st.size||før.generasjon!==generasjon){
      if(før&&(før.fil!==fil||før.størrelse>st.size))filer.delete(S);
      nullstill(S);grense.set(S,{fil,generasjon,fra:st.size,størrelse:st.size})
    }else før.størrelse=st.size
  }
  function motta(S,o,offset){
    const g=grense.get(S);if(!g||g.generasjon!==generasjon)return;
    return linje(S,o,offset>=g.fra)
  }
  return{linje,nullstill,følg,motta,dvale:()=>{generasjon++}}
};
