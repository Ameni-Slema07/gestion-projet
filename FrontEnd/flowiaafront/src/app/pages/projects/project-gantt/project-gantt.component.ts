import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin, of } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';

import { Project } from '../../../models/project.model';
import { Task } from '../../../models/task.model';
import { UserDTO } from '../../../models/auth/userDTO';
import { ProjectService } from '../../../services/project.service';
import { AccountService } from '../../../services/auth/account.service';
import { TaskService } from '../../../services/task.service';

type Scale = 'day' | 'week' | 'month';
type GTask = Task & {
  id: any;
  start: Date;
  end: Date;           // borne d’affichage
  progress: number;
  durationH?: number;  // heures utiles
};
type Edge = { x1:number;y1:number;midX:number;x2:number;y2:number };

@Component({
  standalone: true,
  selector: 'app-project-gantt',
  imports: [CommonModule, FormsModule, DatePipe],
  templateUrl: './project-gantt.component.html',
  styleUrls: ['./project-gantt.component.css'],
})
export class ProjectGanttComponent implements OnInit {
  me?: UserDTO;
  projects: Project[] = [];
  tasksByProject = new Map<string, GTask[]>();
  edgesByProject = new Map<string, Edge[]>();

  // fenêtre globale
  viewStart!: Date;
  viewEnd!: Date;
  allDays: Date[] = [];

  // pagination
  pageSize = 21;
  pageStart = 0;

  // en-têtes
  months: { label:string; span:number }[] = [];
  weeks:  { label:string; span:number }[] = [];

  // UI
  scale: Scale = 'day';
  dayPx = 26;
  rowH  = 26;
  loading = false;
  error?: string;
  selectedProjectId = 'ALL';
  q = '';

  // tooltip
  tipShow = false;
  tipX = 0;
  tipY = 0;
  tip?: GTask;

  constructor(
    private projectSvc: ProjectService,
    private accountSvc: AccountService,
    private taskSvc: TaskService,
  ) {}

  private asId(v: unknown){ return v==null ? '' : String(v); }

  // ========= init =========
  ngOnInit(): void {
    this.loading = true;

    this.accountSvc.getPrincipal().pipe(
      switchMap(u => {
        this.me = u;
        const myId = this.asId(u.id);
        return forkJoin({
          m: this.projectSvc.byManager(myId),
          a: this.projectSvc.byMember(myId)
        }).pipe(map(({m,a}) => {
          const mp = new Map<string, Project>();
          [...(m ?? []), ...(a ?? [])].forEach(p => mp.set(this.asId(p.id), p));
          return Array.from(mp.values());
        }));
      }),
      switchMap(ps => {
        this.projects = ps;
        if (!ps.length) return of<{pid:string;ts:GTask[]}[]>([]);
        const calls = ps.map(p =>
          this.taskSvc.listByProject(Number(this.asId(p.id)), this.asId(this.me?.id))
            .pipe(map(ts => (ts ?? []).map(t => this.norm(t))))
        );
        return forkJoin(calls).pipe(map(arr => arr.map((ts,i)=>({ pid: this.asId(ps[i].id), ts }))));
      })
    ).subscribe({
      next: packs => {
        const all: GTask[] = [];
        this.tasksByProject.clear();

        packs.forEach(({pid, ts}) => {
          ts.sort((a,b)=> a.start.getTime()-b.start.getTime() || (a.title||'').localeCompare(b.title||''));
          this.tasksByProject.set(pid, ts);
          all.push(...ts);
        });

        const [s,e] = this.bounds(all);
        this.setWindow(s, e);
        this.computeAllEdges();
        this.loading = false;
      },
      error: () => { this.error = 'Chargement impossible'; this.loading = false; }
    });
  }

  // ========= normalisation =========
  private norm(t: Task): GTask {
    const id:any = (t as any).id;

    const due = t.dueDate ? new Date(t.dueDate as any) : new Date();
    const start = (t as any).startDate ? new Date((t as any).startDate) : new Date(due);
    start.setHours(0,0,0,0);
    due.setHours(0,0,0,0);

    const status = (t as any).status;
    const progress = status === 'DONE' ? 100 : status === 'IN_PROGRESS' ? 50 : 0;

    const durationH = Number((t as any).duration ?? 0);

    // si pas de dueDate, on dérive la fin à partir de durationH (8h = 1 jour)
    const end = t.dueDate
      ? due
      : durationH > 0
        ? new Date(start.getTime() + (Math.ceil(durationH / 8) - 1) * 86_400_000)
        : due;

    return { ...(t as any), id, start, end, progress, durationH };
  }

  private bounds(tasks: GTask[]): [Date,Date]{
    if (!tasks.length) {
      const n=new Date(); n.setHours(0,0,0,0);
      const e=new Date(n); e.setDate(e.getDate()+28);
      return [n,e];
    }
    const min = tasks.reduce((a,b)=> a.start < b.start ? a : b).start;
    const max = tasks.reduce((a,b)=> a.end   > b.end   ? a : b).end;
    const s = new Date(min); s.setDate(s.getDate()-7); s.setHours(0,0,0,0);
    const e = new Date(max); e.setDate(e.getDate()+7); e.setHours(0,0,0,0);
    return [s,e];
  }

  // ========= classes =========
  private normStatus(s:any){ return s ? String(s).toUpperCase().replace(/\s+/g,'_') : ''; }
  classForStatus(t:any){
    const s = this.normStatus(t?.status);
    return {
      'st-todo':  s === 'TO_DO',
      'st-ip':    s === 'IN_PROGRESS',
      'st-done':  s === 'DONE',
      'st-block': s === 'BLOCKED',
    };
  }

  // ========= fenêtre & pagination =========
  private buildAllDays(){
    this.allDays = [];
    const c = new Date(this.viewStart);
    while (c <= this.viewEnd) { this.allDays.push(new Date(c)); c.setDate(c.getDate()+1); }
  }

  setWindow(s:Date,e:Date){
    this.viewStart = new Date(s);
    this.viewEnd   = new Date(e);
    this.buildAllDays();
    this.pageStart = 0;
    this.rebuildHeaders();
  }

  get pageDays(): Date[] { return this.allDays.slice(this.pageStart, this.pageStart + this.pageSize); }
  get pageEndIndex(): number { return Math.min(this.pageStart + this.pageSize, this.allDays.length) - 1; }
  get pagesCount(): number { return Math.max(1, Math.ceil(this.allDays.length / this.pageSize)); }
  get pageIndex(): number { return Math.floor(this.pageStart / this.pageSize) + 1; }

  firstPage(){ this.pageStart = 0; this.rebuildHeaders(); }
  prevPage(){ this.pageStart = Math.max(0, this.pageStart - this.pageSize); this.rebuildHeaders(); }
  nextPage(){ this.pageStart = Math.min(this.allDays.length - this.pageSize, this.pageStart + this.pageSize); this.rebuildHeaders(); }
  lastPage(){ this.pageStart = Math.max(0, (this.pagesCount - 1) * this.pageSize); this.rebuildHeaders(); }
  onPageSizeChange(){ this.pageStart = Math.floor(this.pageStart / this.pageSize) * this.pageSize; this.rebuildHeaders(); }

  setScale(sc: Scale){
    this.scale = sc;
    this.dayPx = sc === 'day' ? 26 : sc === 'week' ? 42 : 64;
    this.rebuildHeaders();
    this.computeAllEdges();
  }

  // ========= en-têtes =========
  private rebuildHeaders(){
    this.months = [];
    this.weeks = [];
    const days = this.pageDays;

    // mois
    let i = 0;
    while (i < days.length){
      const m = days[i].getMonth(); let span = 0;
      while (i + span < days.length && days[i + span].getMonth() === m) span++;
      this.months.push({ label: days[i].toLocaleString(undefined, { month:'short', year:'numeric' }), span });
      i += span;
    }

    // semaines ISO
    let j = 0;
    while (j < days.length){
      const w = this.isoWeek(days[j]); let span = 0;
      while (j + span < days.length && this.isoWeek(days[j + span]) === w) span++;
      this.weeks.push({ label: 'W' + w, span });
      j += span;
    }
  }

  todayLeft(): number | null {
    const n = new Date(); n.setHours(0,0,0,0);
    const idx = this.dayIndexGlobal(n);
    if (idx < this.pageStart || idx > this.pageEndIndex) return null;
    return (idx - this.pageStart) * this.dayPx;
  }

  private isoWeek(d:Date){
    const t=new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    const dn=t.getUTCDay()||7; t.setUTCDate(t.getUTCDate()+4-dn);
    const y0=new Date(Date.UTC(t.getUTCFullYear(),0,1));
    return Math.ceil((((t as any)-(y0 as any))/86400000+1)/7);
  }

  // ========= coords / pixels =========
  private dayIndexGlobal(d:Date){ return Math.floor((d.getTime()-this.viewStart.getTime())/86_400_000); }
  private dayIndexInPage(d:Date){ return this.dayIndexGlobal(d) - this.pageStart; }
  private pxAt(d:Date){ return (this.dayIndexGlobal(d) - this.pageStart) * this.dayPx; }

  // largeur par durée: 1 jour = 8 h
  private spanPxByDuration(t:GTask){
    if (t.durationH && t.durationH > 0) return (t.durationH / 8) * this.dayPx;
    const days = Math.max(1, this.dayIndexInPage(t.end) - this.dayIndexInPage(t.start) + 1);
    return days * this.dayPx;
  }

  barLeftPx(t:GTask){ return Math.max(0, this.pxAt(t.start)); }
  barWidthPx(t:GTask){
    const x0 = this.pxAt(t.start);
    const w  = this.spanPxByDuration(t);
    const x1 = x0 + w;
    const left  = Math.max(0, x0);
    const right = Math.min(this.pageSize * this.dayPx, x1);
    return Math.max(0, right - left);
  }
  barVisible(t:GTask){
    const w = this.barWidthPx(t);
    return w > 0.5; // évite les barres invisibles
  }

  // ========= dépendances (facultatif) =========
  private depsOf(t:any):string[]{
    const out:string[]=[];
    if(Array.isArray(t?.dependencies))   out.push(...t.dependencies.map((x:any)=>String(x)));
    if(Array.isArray(t?.predecessorIds)) out.push(...t.predecessorIds.map((x:any)=>String(x)));
    if(t?.predecessorId!=null)           out.push(String(t.predecessorId));
    return Array.from(new Set(out));
  }
  private barRect(idx:number,t:GTask){ return { x:this.barLeftPx(t), w:this.barWidthPx(t), y:8+idx*this.rowH, h:22 }; }
  private buildEdges(pid:string,tasks:GTask[]):Edge[]{
    const idxById=new Map<string,number>(); tasks.forEach((t,i)=>idxById.set(String((t as any).id),i));
    const edges:Edge[]=[];
    tasks.forEach((to,idxTo)=>{
      const deps=this.depsOf(to); if(!deps.length) return;
      const rectTo=this.barRect(idxTo,to);
      deps.forEach(id=>{
        const i=idxById.get(id); if(i==null) return;
        const from=tasks[i], rectFrom=this.barRect(i,from);
        const x1=rectFrom.x+rectFrom.w, y1=rectFrom.y+11;
        const x2=Math.max(0, rectTo.x),   y2=rectTo.y+11;
        const midX=Math.max(x1+8, x2-10);
        if(x1<-20 && x2<-20) return;
        if(x1>this.pageSize*this.dayPx && x2>this.pageSize*this.dayPx) return;
        edges.push({x1,y1,midX,x2,y2});
      });
    });
    return edges;
  }
  private computeAllEdges(){
    this.edgesByProject.clear();
    for(const p of this.projects){
      const pid=this.asId(p.id);
      const ts=this.tasksByProject.get(pid)||[];
      this.edgesByProject.set(pid, this.buildEdges(pid, ts));
    }
  }

  // ========= helpers template =========
  projectHidden(p:Project){
    if(this.selectedProjectId!=='ALL' && this.asId(p.id)!==this.selectedProjectId) return true;
    if(this.q){
      const n=(p?.name??'').toLowerCase();
      if(!n.includes(this.q.toLowerCase())) return true;
    }
    return false;
  }
  laneH(pid:string){
    const c=(this.tasksByProject.get(pid)||[]).length;
    return Math.max(1,c)*this.rowH + 14;
  }

  // tooltip
  showTip(ev:MouseEvent, t:GTask){ this.tip=t; this.tipShow=true; this.tipX=ev.offsetX+14; this.tipY=ev.offsetY+6; }
  moveTip(ev:MouseEvent){ if(this.tipShow){ this.tipX=ev.offsetX+14; this.tipY=ev.offsetY+6; } }
  hideTip(){ this.tipShow=false; this.tip=undefined; }

  // trackBy
  byId = (_:number, x:any)=> String(x?.id ?? x);
}
