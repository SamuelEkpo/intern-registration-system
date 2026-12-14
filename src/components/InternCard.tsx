"use client";
import {Ring,StatusChip,stagePct,nextAction} from "./ui";
export default function InternCard({i}:{i:any}){
 return(<article className="card"><div className="row"><Ring pct={stagePct(i.status)}/><div className="grow">
 <h3><a href={`/dashboard/interns/${i.id}`}>{i.name}</a> <StatusChip status={i.status}/>
 <span className="chip">{i.track}</span><span className="chip">{i.cohort?.name}{i.cohort?.isDemo?" demo":""}</span></h3>
 <p className="meta">{i.email} · {i.university} · mentor: {i.mentorAssignment?.mentor?.name||"unassigned"}</p>
 <p className="muted">{nextAction(i)}</p>
 <p><a className="btn ghost" href={`/dashboard/interns/${i.id}`}>Open profile</a></p>
 </div></div></article>);}
