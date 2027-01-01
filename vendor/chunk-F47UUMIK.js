var ar=Object.create;var Fe=Object.defineProperty;var tr=Object.getOwnPropertyDescriptor;var rr=Object.getOwnPropertyNames;var or=Object.getPrototypeOf,sr=Object.prototype.hasOwnProperty;var mr=(e,a)=>()=>{try{return a||e((a={exports:{}}).exports,a),a.exports}catch(t){throw a=0,t}},fr=(e,a)=>{for(var t in a)Fe(e,t,{get:a[t],enumerable:!0})},lr=(e,a,t,r)=>{if(a&&typeof a=="object"||typeof a=="function")for(let o of rr(a))!sr.call(e,o)&&o!==t&&Fe(e,o,{get:()=>a[o],enumerable:!(r=tr(a,o))||r.enumerable});return e};var xr=(e,a,t)=>(t=e!=null?ar(or(e)):{},lr(a||!e||!e.__esModule?Fe(t,"default",{value:e,enumerable:!0}):t,e));var ne=["profile","books","entities","relationships","readingSessions","readingGoals","readingLists","notes","covers","settings","importHistory"],n=Object.fromEntries(ne.map(e=>[e,[]])),T=()=>crypto.randomUUID?.()||"10000000-1000-4000-8000-100000000000".replace(/[018]/g,e=>(+e^crypto.getRandomValues(new Uint8Array(1))[0]&15>>+e/4).toString(16)),G=()=>new Date().toISOString(),M=(e=new Date)=>[e.getFullYear(),String(e.getMonth()+1).padStart(2,"0"),String(e.getDate()).padStart(2,"0")].join("-"),X=["Want to Read","Not Started","Currently Reading","Paused","Completed","Did Not Finish"],hr=["Character","Location","Concept","Organisation","Event","Object","Glossary","Custom"],Ot={},j=(e,a)=>Ot[e]?.get(a),L=e=>j("books",e),i,g,ae;function Ut(e){return new Promise((a,t)=>{e.oncomplete=a,e.onabort=()=>t(e.error||new Error("Storage transaction cancelled"))})}async function _t(e){let a=ae.transaction(e,"readonly"),t=Ut(a);for(let r of e){let o=a.objectStore(r).getAll();o.onsuccess=()=>{n[r]=o.result,Ot[r]=new Map(n[r].map(s=>[s.id,s]))}}await t,g=n.profile[0],i=n.settings[0]}async function gr(){if(ae=await new Promise((e,a)=>{let t=indexedDB.open("bookverse",2);t.onupgradeneeded=r=>{if(r.oldVersion<1)for(let o of ne)t.result.createObjectStore(o,{keyPath:"id"});if(r.oldVersion<2)for(let o of["books","entities","relationships","notes","readingSessions","covers","importHistory"]){let s=t.transaction.objectStore(o);for(let d of o==="books"?["title","reading_status","date_added"]:["book_id",...o==="readingSessions"?["date"]:[]])s.createIndex(d,d)}},t.onsuccess=()=>e(t.result),t.onerror=()=>a(t.error),t.onblocked=()=>a(new Error("Close older Bookverse tabs and reload."))}),ae.onversionchange=()=>ae.close(),await _t(ne),!g||!i){let e=T();await b({profile:[g||{id:e,profile_id:e,display_name:"Reader",bio:"",favourite_authors:"",favourite_genres:"",preferred_theme:"Midnight Library",created_at:G(),updated_at:G()}],settings:[i||{id:T(),step:1,font:16,theme:"Midnight Library",spoiler:"Current Progress",volume:45,mode:"Silent",loop:!0,quality:"Auto",physics:55,rate:1}]})}}async function b(e={},a={},t=!1){let r=t?ne:[...new Set([...Object.keys(e),...Object.keys(a)])];if(!r.length)return;let o=ae.transaction(r,"readwrite"),s=Ut(o);try{for(let d of r){let f=o.objectStore(d);t&&f.clear();for(let m of a[d]||[])f.delete(m);for(let m of e[d]||[])f.put(m)}}catch(d){throw o.abort(),await s.catch(()=>{}),d}await s,await _t(r)}var $t=Promise.resolve();function O(e){let a=$t.then(()=>b({settings:[{...i,...e}]}));return $t=a.catch(()=>{}),a}var K=(e,a={})=>b({profile:[{...g,...e,updated_at:G()}],settings:[{...i,...a}]});function Ht(e){let a=L(e.book_id);if(!a)return!1;let t=i.spoiler;if(t==="Full Knowledge")return!0;let r=e.spoiler_level;return r==null||String(r).trim()===""?a.unrated===!0:Number.isFinite(+r)&&+r>=0&&+r<=(t==="No Spoilers"?0:a.progress_percentage||0)}function Et(e){let a=n.entities.filter(r=>(!e||r.book_id===e)&&Ht(r)),t=new Set(a.map(r=>r.id));return{nodes:a,edges:n.relationships.filter(r=>Ht(r)&&t.has(r.source)&&t.has(r.target))}}var kt={};fr(kt,{ArrowDown:()=>Te,ArrowLeft:()=>$e,ArrowLeftRight:()=>qe,ArrowRight:()=>He,ArrowUp:()=>Oe,AudioLines:()=>Ue,Award:()=>_e,Book:()=>We,BookCopy:()=>Ee,BookMarked:()=>me,BookOpen:()=>Ge,BookOpenText:()=>Ve,BookPlus:()=>ze,Bookmark:()=>Ie,Box:()=>Ne,CalendarDays:()=>Xe,Camera:()=>je,ChartNoAxesCombined:()=>Ke,Check:()=>Je,CheckCheck:()=>Ze,ChevronDown:()=>Qe,ChevronLeft:()=>Ye,ChevronRight:()=>ea,CircleAlert:()=>te,CircleCheck:()=>xe,CircleHelp:()=>re,CirclePlus:()=>ce,Clock:()=>aa,CloudRain:()=>ta,Coffee:()=>ra,Compass:()=>oa,Database:()=>sa,Download:()=>fa,Ellipsis:()=>oe,Expand:()=>la,ExternalLink:()=>da,Eye:()=>pa,EyeOff:()=>ua,FileDown:()=>ia,FileText:()=>na,FileUp:()=>ma,Filter:()=>he,Flame:()=>xa,Focus:()=>ca,Folder:()=>ha,Globe:()=>ga,Grid2x2:()=>ge,Headphones:()=>Ca,Heart:()=>Sa,Image:()=>ka,Info:()=>va,KeyRound:()=>wa,Layers:()=>Ce,LayoutDashboard:()=>ya,Library:()=>ba,LibraryBig:()=>Ma,Link:()=>Aa,List:()=>Pa,ListOrdered:()=>La,LockKeyhole:()=>Ba,Maximize:()=>Da,Menu:()=>Ra,Mic:()=>Fa,Minimize:()=>Ta,Moon:()=>qa,MoreHorizontal:()=>oe,Move:()=>$a,Network:()=>Ha,Orbit:()=>Oa,Palette:()=>Ua,PanelLeft:()=>Se,Pause:()=>_a,Pencil:()=>Ea,Piano:()=>Va,Play:()=>Ga,Plus:()=>za,RefreshCw:()=>Wa,RotateCcw:()=>Ia,Save:()=>Na,Scan:()=>Xa,ScrollText:()=>ja,Search:()=>Ka,Settings:()=>Za,ShieldCheck:()=>Ja,SkipForward:()=>Qa,SlidersHorizontal:()=>Ya,Sparkles:()=>ke,Square:()=>et,SquareArrowOutUpRight:()=>se,Star:()=>at,Sun:()=>rt,SunMoon:()=>tt,Target:()=>ot,Timer:()=>st,Trash2:()=>ve,Trees:()=>ft,Trophy:()=>lt,Upload:()=>dt,UserRound:()=>we,Users:()=>ut,Volume1:()=>pt,Volume2:()=>it,VolumeX:()=>nt,WandSparkles:()=>ye,Wifi:()=>xt,WifiOff:()=>mt,Wind:()=>ct,X:()=>ht,Zap:()=>gt,ZoomIn:()=>Ct,ZoomOut:()=>St});/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Te=[["path",{d:"M12 5v14"}],["path",{d:"m19 12-7 7-7-7"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var qe=[["path",{d:"M8 3 4 7l4 4"}],["path",{d:"M4 7h16"}],["path",{d:"m16 21 4-4-4-4"}],["path",{d:"M20 17H4"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var $e=[["path",{d:"m12 19-7-7 7-7"}],["path",{d:"M19 12H5"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var He=[["path",{d:"M5 12h14"}],["path",{d:"m12 5 7 7-7 7"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Oe=[["path",{d:"m5 12 7-7 7 7"}],["path",{d:"M12 19V5"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Ue=[["path",{d:"M2 10v3"}],["path",{d:"M6 6v11"}],["path",{d:"M10 3v18"}],["path",{d:"M14 8v7"}],["path",{d:"M18 5v13"}],["path",{d:"M22 10v3"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var _e=[["path",{d:"m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526"}],["circle",{cx:"12",cy:"8",r:"6"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var me=[["path",{d:"M10 2v7.751a.25.25 0 0 0 .407.195l2.28-1.834a.5.5 0 0 1 .627 0l2.28 1.834A.25.25 0 0 0 16 9.751V2"}],["path",{d:"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Ee=[["path",{d:"M5 7a2 2 0 0 0-2 2v11"}],["path",{d:"M5.803 18H5a2 2 0 0 0 0 4h9.5a.5.5 0 0 0 .5-.5V21"}],["path",{d:"M9 15V4a2 2 0 0 1 2-2h9.5a.5.5 0 0 1 .5.5v14a.5.5 0 0 1-.5.5H11a2 2 0 0 1 0-4h10"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Ve=[["path",{d:"M12 5v16"}],["path",{d:"M16 13h2"}],["path",{d:"M16 9h2"}],["path",{d:"M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z"}],["path",{d:"M6 13h2"}],["path",{d:"M6 9h2"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Ge=[["path",{d:"M12 5v16"}],["path",{d:"M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var ze=[["path",{d:"M12 7v6"}],["path",{d:"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"}],["path",{d:"M9 10h6"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var We=[["path",{d:"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Ie=[["path",{d:"M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Ne=[["path",{d:"M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"}],["path",{d:"m3.3 7 8.7 5 8.7-5"}],["path",{d:"M12 22V12"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Xe=[["path",{d:"M8 2v3"}],["path",{d:"M16 2v3"}],["rect",{x:"3",y:"3",width:"18",height:"18",rx:"2"}],["path",{d:"M3 9h18"}],["path",{d:"M8 13h.01"}],["path",{d:"M12 13h.01"}],["path",{d:"M16 13h.01"}],["path",{d:"M8 17h.01"}],["path",{d:"M12 17h.01"}],["path",{d:"M16 17h.01"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var je=[["path",{d:"M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z"}],["circle",{cx:"12",cy:"13",r:"3"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Ke=[["path",{d:"M12 16v5"}],["path",{d:"M16 14.639V21"}],["path",{d:"M20 10.656V21"}],["path",{d:"m22 3-8.646 8.646a.5.5 0 0 1-.708 0L9.354 8.354a.5.5 0 0 0-.707 0L2 15"}],["path",{d:"M4 18.463V21"}],["path",{d:"M8 14.656V21"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Ze=[["path",{d:"M18 6 7 17l-5-5"}],["path",{d:"m22 10-7.5 7.5L13 16"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Je=[["path",{d:"M20 6 9 17l-5-5"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Qe=[["path",{d:"m6 9 6 6 6-6"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Ye=[["path",{d:"m15 18-6-6 6-6"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var ea=[["path",{d:"m9 18 6-6-6-6"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var xe=[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"m16 9-5.5 5.5L8 12"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var te=[["circle",{cx:"12",cy:"12",r:"10"}],["line",{x1:"12",x2:"12",y1:"8",y2:"12"}],["line",{x1:"12",x2:"12.01",y1:"16",y2:"16"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var ce=[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M8 12h8"}],["path",{d:"M12 8v8"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var re=[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M9 9.5a3 2.5 0 0 1 6 0c0 2-2 2-3 3.5"}],["path",{d:"M12 17h.01"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var aa=[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M12 6v6l4 2"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var ta=[["path",{d:"M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"}],["path",{d:"M16 14v6"}],["path",{d:"M8 14v6"}],["path",{d:"M12 16v6"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var ra=[["path",{d:"M10 2v2"}],["path",{d:"M14 2v2"}],["path",{d:"M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"}],["path",{d:"M6 2v2"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var oa=[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var sa=[["ellipse",{cx:"12",cy:"5",rx:"9",ry:"3"}],["path",{d:"M3 5v14a9 3 0 0 0 18 0V5"}],["path",{d:"M3 12a9 3 0 0 0 18 0"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var fa=[["path",{d:"M12 15V3"}],["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"}],["path",{d:"m7 10 5 5 5-5"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var oe=[["circle",{cx:"12",cy:"12",r:"1"}],["circle",{cx:"19",cy:"12",r:"1"}],["circle",{cx:"5",cy:"12",r:"1"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var la=[["path",{d:"m15 15 6 6"}],["path",{d:"m15 9 6-6"}],["path",{d:"M21 16v5h-5"}],["path",{d:"M21 8V3h-5"}],["path",{d:"M3 16v5h5"}],["path",{d:"m3 21 6-6"}],["path",{d:"M3 8V3h5"}],["path",{d:"M9 9 3 3"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var da=[["path",{d:"M15 3h6v6"}],["path",{d:"M10 14 21 3"}],["path",{d:"M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var ua=[["path",{d:"M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.8 10.8 0 0 1-1.444 2.49"}],["path",{d:"M14.084 14.158a3 3 0 0 1-4.242-4.242"}],["path",{d:"M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"}],["path",{d:"m2 2 20 20"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var pa=[["path",{d:"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"}],["circle",{cx:"12",cy:"12",r:"3"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var ia=[["path",{d:"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"}],["path",{d:"M14 2v5a1 1 0 0 0 1 1h5"}],["path",{d:"M12 18v-6"}],["path",{d:"m9 15 3 3 3-3"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var na=[["path",{d:"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"}],["path",{d:"M14 2v5a1 1 0 0 0 1 1h5"}],["path",{d:"M10 9H8"}],["path",{d:"M16 13H8"}],["path",{d:"M16 17H8"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var ma=[["path",{d:"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"}],["path",{d:"M14 2v5a1 1 0 0 0 1 1h5"}],["path",{d:"M12 12v6"}],["path",{d:"m15 15-3-3-3 3"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var xa=[["path",{d:"M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var ca=[["circle",{cx:"12",cy:"12",r:"3"}],["path",{d:"M3 7V5a2 2 0 0 1 2-2h2"}],["path",{d:"M17 3h2a2 2 0 0 1 2 2v2"}],["path",{d:"M21 17v2a2 2 0 0 1-2 2h-2"}],["path",{d:"M7 21H5a2 2 0 0 1-2-2v-2"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var ha=[["path",{d:"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var he=[["path",{d:"M10 20a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .517-1.341L21.74 4.67A1 1 0 0 0 21 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14z"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var ga=[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"}],["path",{d:"M2 12h20"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var ge=[["path",{d:"M12 3v18"}],["path",{d:"M3 12h18"}],["rect",{x:"3",y:"3",width:"18",height:"18",rx:"2"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Ca=[["path",{d:"M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Sa=[["path",{d:"M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var ka=[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2",ry:"2"}],["circle",{cx:"9",cy:"9",r:"2"}],["path",{d:"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var va=[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M12 16v-4"}],["path",{d:"M12 8h.01"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var wa=[["path",{d:"M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z"}],["circle",{cx:"16.5",cy:"7.5",r:".5",fill:"currentColor"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var ya=[["rect",{width:"7",height:"9",x:"3",y:"3",rx:"1"}],["rect",{width:"7",height:"5",x:"14",y:"3",rx:"1"}],["rect",{width:"7",height:"9",x:"14",y:"12",rx:"1"}],["rect",{width:"7",height:"5",x:"3",y:"16",rx:"1"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Ma=[["rect",{width:"8",height:"18",x:"3",y:"3",rx:"1"}],["path",{d:"M7 3v18"}],["path",{d:"M20.4 18.9c.2.5-.1 1.1-.6 1.3l-1.9.7c-.5.2-1.1-.1-1.3-.6L11.1 5.1c-.2-.5.1-1.1.6-1.3l1.9-.7c.5-.2 1.1.1 1.3.6Z"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var ba=[["path",{d:"m16 6 4 14"}],["path",{d:"M12 6v14"}],["path",{d:"M8 8v12"}],["path",{d:"M4 4v16"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Ce=[["path",{d:"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"}],["path",{d:"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12"}],["path",{d:"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Aa=[["path",{d:"m11 6 1.5-1.5a5 5 0 0 1 8.415 3.51A5 5 0 0 1 19.5 11.5L18 13"}],["path",{d:"m13 18-1.5 1.5a5 5 0 0 1-8.415-3.51A5 5 0 0 1 4.5 12.5L6 11"}],["path",{d:"m9 15 6-6"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var La=[["path",{d:"M11 5h10"}],["path",{d:"M11 12h10"}],["path",{d:"M11 19h10"}],["path",{d:"M4 4h1v5"}],["path",{d:"M4 9h2"}],["path",{d:"M6.5 20H3.4c0-1 2.6-1.925 2.6-3.5a1.5 1.5 0 0 0-2.6-1.02"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Pa=[["path",{d:"M3 5h.01"}],["path",{d:"M3 12h.01"}],["path",{d:"M3 19h.01"}],["path",{d:"M8 5h13"}],["path",{d:"M8 12h13"}],["path",{d:"M8 19h13"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Ba=[["circle",{cx:"12",cy:"16",r:"1"}],["rect",{x:"3",y:"10",width:"18",height:"12",rx:"2"}],["path",{d:"M7 10V7a5 5 0 0 1 10 0v3"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Da=[["path",{d:"M8 3H5a2 2 0 0 0-2 2v3"}],["path",{d:"M21 8V5a2 2 0 0 0-2-2h-3"}],["path",{d:"M3 16v3a2 2 0 0 0 2 2h3"}],["path",{d:"M16 21h3a2 2 0 0 0 2-2v-3"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Ra=[["path",{d:"M4 5h16"}],["path",{d:"M4 12h16"}],["path",{d:"M4 19h16"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Fa=[["path",{d:"M12 19v3"}],["path",{d:"M19 10v2a7 7 0 0 1-14 0v-2"}],["rect",{x:"9",y:"2",width:"6",height:"13",rx:"3"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Ta=[["path",{d:"M8 3v3a2 2 0 0 1-2 2H3"}],["path",{d:"M21 8h-3a2 2 0 0 1-2-2V3"}],["path",{d:"M3 16h3a2 2 0 0 1 2 2v3"}],["path",{d:"M16 21v-3a2 2 0 0 1 2-2h3"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var qa=[["path",{d:"M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var $a=[["path",{d:"M12 2v20"}],["path",{d:"m15 19-3 3-3-3"}],["path",{d:"m19 9 3 3-3 3"}],["path",{d:"M2 12h20"}],["path",{d:"m5 9-3 3 3 3"}],["path",{d:"m9 5 3-3 3 3"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Ha=[["rect",{x:"16",y:"16",width:"6",height:"6",rx:"1"}],["rect",{x:"2",y:"16",width:"6",height:"6",rx:"1"}],["rect",{x:"9",y:"2",width:"6",height:"6",rx:"1"}],["path",{d:"M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3"}],["path",{d:"M12 12V8"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Oa=[["path",{d:"M20.341 6.484A10 10 0 0 1 10.266 21.85"}],["path",{d:"M3.659 17.516A10 10 0 0 1 13.74 2.152"}],["circle",{cx:"12",cy:"12",r:"3"}],["circle",{cx:"19",cy:"5",r:"2"}],["circle",{cx:"5",cy:"19",r:"2"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Ua=[["path",{d:"M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z"}],["circle",{cx:"13.5",cy:"6.5",r:".5",fill:"currentColor"}],["circle",{cx:"17.5",cy:"10.5",r:".5",fill:"currentColor"}],["circle",{cx:"6.5",cy:"12.5",r:".5",fill:"currentColor"}],["circle",{cx:"8.5",cy:"7.5",r:".5",fill:"currentColor"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Se=[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M9 3v18"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var _a=[["rect",{x:"14",y:"3",width:"5",height:"18",rx:"1"}],["rect",{x:"5",y:"3",width:"5",height:"18",rx:"1"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Ea=[["path",{d:"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"}],["path",{d:"m15 5 4 4"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Va=[["path",{d:"M10 13v4"}],["path",{d:"M14 13v4"}],["path",{d:"M18 13v4"}],["path",{d:"M2 13h20"}],["path",{d:"M22 11.5A3.5 3.5 0 0 0 18.5 8a3.52 3.52 0 0 1-3.173-2A7 7 0 0 0 2 9v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2z"}],["path",{d:"M6 13v4"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Ga=[["path",{d:"M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var za=[["path",{d:"M5 12h14"}],["path",{d:"M12 5v14"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Wa=[["path",{d:"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"}],["path",{d:"M21 3v5h-5"}],["path",{d:"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"}],["path",{d:"M8 16H3v5"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Ia=[["path",{d:"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"}],["path",{d:"M3 3v5h5"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Na=[["path",{d:"M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"}],["path",{d:"M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7"}],["path",{d:"M7 3v4a1 1 0 0 0 1 1h7"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Xa=[["path",{d:"M3 7V5a2 2 0 0 1 2-2h2"}],["path",{d:"M17 3h2a2 2 0 0 1 2 2v2"}],["path",{d:"M21 17v2a2 2 0 0 1-2 2h-2"}],["path",{d:"M7 21H5a2 2 0 0 1-2-2v-2"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var ja=[["path",{d:"M15 12h-5"}],["path",{d:"M15 8h-5"}],["path",{d:"M19 17V5a2 2 0 0 0-2-2H4"}],["path",{d:"M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Ka=[["path",{d:"m21 21-4.34-4.34"}],["circle",{cx:"11",cy:"11",r:"8"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Za=[["path",{d:"M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915"}],["circle",{cx:"12",cy:"12",r:"3"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Ja=[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"}],["path",{d:"m9 12 2 2 4-4"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Qa=[["path",{d:"M21 4v16"}],["path",{d:"M6.029 4.285A2 2 0 0 0 3 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Ya=[["path",{d:"M10 5H3"}],["path",{d:"M12 19H3"}],["path",{d:"M14 3v4"}],["path",{d:"M16 17v4"}],["path",{d:"M21 12h-9"}],["path",{d:"M21 19h-5"}],["path",{d:"M21 5h-7"}],["path",{d:"M8 10v4"}],["path",{d:"M8 12H3"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var ke=[["path",{d:"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"}],["path",{d:"M20 2v4"}],["path",{d:"M22 4h-4"}],["circle",{cx:"4",cy:"20",r:"2"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var se=[["path",{d:"M21 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h6"}],["path",{d:"m21 3-9 9"}],["path",{d:"M15 3h6v6"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var et=[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var at=[["path",{d:"M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var tt=[["path",{d:"M12 2v2"}],["path",{d:"M14.837 16.385a6 6 0 1 1-7.223-7.222c.624-.147.97.66.715 1.248a4 4 0 0 0 5.26 5.259c.589-.255 1.396.09 1.248.715"}],["path",{d:"M16 12a4 4 0 0 0-4-4"}],["path",{d:"m19 5-1.256 1.256"}],["path",{d:"M20 12h2"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var rt=[["circle",{cx:"12",cy:"12",r:"4"}],["path",{d:"M12 2v2"}],["path",{d:"M12 20v2"}],["path",{d:"m4.93 4.93 1.41 1.41"}],["path",{d:"m17.66 17.66 1.41 1.41"}],["path",{d:"M2 12h2"}],["path",{d:"M20 12h2"}],["path",{d:"m6.34 17.66-1.41 1.41"}],["path",{d:"m19.07 4.93-1.41 1.41"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var ot=[["circle",{cx:"12",cy:"12",r:"10"}],["circle",{cx:"12",cy:"12",r:"6"}],["circle",{cx:"12",cy:"12",r:"2"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var st=[["line",{x1:"10",x2:"14",y1:"2",y2:"2"}],["line",{x1:"12",x2:"15",y1:"14",y2:"11"}],["circle",{cx:"12",cy:"14",r:"8"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var ve=[["path",{d:"M10 11v6"}],["path",{d:"M14 11v6"}],["path",{d:"M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"}],["path",{d:"M3 6h18"}],["path",{d:"M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var ft=[["path",{d:"M10 10v.2A3 3 0 0 1 8.9 16H5a3 3 0 0 1-1-5.8V10a3 3 0 0 1 6 0"}],["path",{d:"M7 16v6"}],["path",{d:"M13 19v3"}],["path",{d:"M12 19h8.3a1 1 0 0 0 .7-1.7L18 14h.3a1 1 0 0 0 .7-1.7L16 9h.2a1 1 0 0 0 .8-1.7L13 3l-1.4 1.5"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var lt=[["path",{d:"M10 14.66V17a1 1 0 0 1-1 1 2 2 0 0 0-2 2v2"}],["path",{d:"M14 14.66V17a1 1 0 0 0 1 1 2 2 0 0 1 2 2v2"}],["path",{d:"M17.916 10H19.5A2.5 2.5 0 0 0 22 7.5V5a1 1 0 0 0-1-1h-3"}],["path",{d:"M4 22h16"}],["path",{d:"M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z"}],["path",{d:"M6.084 10H4.5A2.5 2.5 0 0 1 2 7.5V5a1 1 0 0 1 1-1h3"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var dt=[["path",{d:"M12 3v12"}],["path",{d:"m17 8-5-5-5 5"}],["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var we=[["circle",{cx:"12",cy:"8",r:"5"}],["path",{d:"M20 21a8 8 0 0 0-16 0"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var ut=[["path",{d:"M14 22v-1a3 3 0 0 0-3-3H5a3 3 0 0 0-3 3v1"}],["path",{d:"M22 16v-1a3 3 0 0 0-3-3h-4"}],["circle",{cx:"16",cy:"5",r:"3"}],["circle",{cx:"8",cy:"11",r:"3"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var pt=[["path",{d:"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"}],["path",{d:"M16 9a5 5 0 0 1 0 6"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var it=[["path",{d:"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"}],["path",{d:"M16 9a5 5 0 0 1 0 6"}],["path",{d:"M19.364 18.364a9 9 0 0 0 0-12.728"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var nt=[["path",{d:"M11 4.702a.7.7 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.7.7 0 0 0 11 19.298z"}],["path",{d:"m16.5 14.5 5-5"}],["path",{d:"m16.5 9.5 5 5"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var ye=[["path",{d:"m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72"}],["path",{d:"m14 7 3 3"}],["path",{d:"M5 6v4"}],["path",{d:"M19 14v4"}],["path",{d:"M10 2v2"}],["path",{d:"M7 8H3"}],["path",{d:"M21 16h-4"}],["path",{d:"M11 3H9"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var mt=[["path",{d:"M12 20h.01"}],["path",{d:"M8.5 16.429a5 5 0 0 1 7 0"}],["path",{d:"M5 12.859a10 10 0 0 1 5.17-2.69"}],["path",{d:"M19 12.859a10 10 0 0 0-2.007-1.523"}],["path",{d:"M2 8.82a15 15 0 0 1 4.177-2.643"}],["path",{d:"M22 8.82a15 15 0 0 0-11.288-3.764"}],["path",{d:"m2 2 20 20"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var xt=[["path",{d:"M12 20h.01"}],["path",{d:"M2 8.82a15 15 0 0 1 20 0"}],["path",{d:"M5 12.859a10 10 0 0 1 14 0"}],["path",{d:"M8.5 16.429a5 5 0 0 1 7 0"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var ct=[["path",{d:"M12.8 19.6A2 2 0 1 0 14 16H2"}],["path",{d:"M17.5 8a2.5 2.5 0 1 1 2 4H2"}],["path",{d:"M9.8 4.4A2 2 0 1 1 11 8H2"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var ht=[["path",{d:"M18 6 6 18"}],["path",{d:"m6 6 12 12"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var gt=[["path",{d:"M15.914 4a1.5 1.5 0 0 0-2.474-1.561l-9 9A1.5 1.5 0 0 0 5.5 14h4.002a.5.5 0 0 1 .471.666L8.086 20a1.5 1.5 0 0 0 2.475 1.56l9-9A1.5 1.5 0 0 0 18.5 10h-3.997a.5.5 0 0 1-.472-.667z"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Ct=[["circle",{cx:"11",cy:"11",r:"8"}],["line",{x1:"21",x2:"16.65",y1:"21",y2:"16.65"}],["line",{x1:"11",x2:"11",y1:"8",y2:"14"}],["line",{x1:"8",x2:"14",y1:"11",y2:"11"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var St=[["circle",{cx:"11",cy:"11",r:"8"}],["line",{x1:"21",x2:"16.65",y1:"21",y2:"16.65"}],["line",{x1:"8",x2:"14",y1:"11",y2:"11"}]];/**
 * @license lucide v1.98.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var c=(e,a=document)=>a.querySelector(e),Bl=(e,a=document)=>Array.from(a.querySelectorAll(e)),u=e=>String(e??"").replace(/[&<>"']/g,a=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[a]),S=(e,a=19)=>e?`<svg aria-hidden="true" width="${a}" height="${a}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${kt[e]?.map(([t,r])=>`<${t} ${Object.entries(r).map(([o,s])=>o+'="'+s+'"').join(" ")}/>`).join("")||""}</svg>`:"",l=(e,a,t="",r="",o="",s="")=>`<button type="button" data-action="${a}" data-val="${u(o)}" class="${r}" ${s}>${S(t)}${u(e)}</button>`,A=(e,a,t,r="",o="")=>l("",a,t,"icon "+o,r,`title="${u(e)}" aria-label="${u(e)}"`),x=(e,a,t="",r="text",o="")=>`<label>${u(e)}${r==="textarea"?`<textarea name="${a}" rows="3" ${o}>${u(t)}</textarea>`:`<input type="${r}" name="${a}" value="${u(t)}" ${o}>`}</label>`,v=(e,a,t,r,o="")=>`<label>${u(e)}<select name="${a}" aria-label="${u(e||a)}" ${o}>${t.map(s=>{let[d,f]=Array.isArray(s)?s:[s,s];return`<option value="${u(d)}" ${d==r?"selected":""}>${u(f)}</option>`}).join("")}</select></label>`,le=(e,a,t)=>`<label class="check"><input type="checkbox" name="${a}" ${t?"checked":""}>${u(e)}</label>`,q=(e="Save")=>`<button type="submit" class="primary">${u(e)}</button>`,de=e=>Object.fromEntries(new FormData(e)),p={},$={},_={},C={route:"home",book:"",cleanup:null},z=()=>L(C.book)||n.books[0],Gt=(e="pick",a=z()?.id)=>v("Book",e,n.books.map(t=>[t.id,t.title]),a),U=(e,a="")=>`<div class="between heading"><h1>${u(e)}</h1><div class="row">${a}</div></div>`,Z=(e,a,t,r="")=>`<section class="empty"><span class="seal">${S(e,30)}</span><h2>${u(a)}</h2><p>${u(t)}</p><div class="row center">${r}</div></section>`,vt=l("Add book","editBook","Plus","primary"),Me=()=>Z("BookOpen","Your library starts here","Add your first book to get started.",vt),wt="\xA9 Copyright 2027 Subin Khullar. All rights reserved.",yt="Your Books. Your Characters. Your Universe.",Mt='<span class="brand"><img src="assets/icons/bookverse.svg" alt=""><span>BOOKVERSE <em>3D</em><small>by Subin Khullar</small></span></span>',zt=e=>`<span class="ring"><svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="18" /><circle pathLength="100" stroke-dasharray="${Math.min(100,+e||0)} 100" cx="22" cy="22" r="18"/></svg>${Math.round(e||0)}%</span>`,W=e=>`<progress max="100" value="${Math.min(100,+e||0)}" aria-label="${Math.round(e||0)}%"></progress>`,Wt=(e,a)=>String(e??"").toLowerCase().includes(String(a||"").trim().toLowerCase()),be=e=>typeof e=="string"&&/^data:image\/(jpeg|png|webp);base64,[a-z0-9+/=]+$/i.test(e)?e:"";function Dl(e,a,t="text/plain"){let r=document.createElement("a");r.download=e,r.href=URL.createObjectURL(a instanceof Blob?a:new Blob([a],{type:t})),r.click(),setTimeout(()=>URL.revokeObjectURL(r.href),2e4)}var Vt,H=e=>{if(c("#dialog[open] .error")){c("#dialog .error").textContent=e;return}let a=c("#toast");a.textContent=e,a.classList.add("show"),clearTimeout(Vt),Vt=setTimeout(()=>a.classList.remove("show"),3800)};function Ae(e){let a=e.name==="QuotaExceededError"?"Storage full. Free browser space or export a backup.":e.message||String(e);c("#dialog[open] .error")?c("#dialog .error").textContent=a:H(a),e.name!=="Error"&&console.error(e)}var fe=()=>{c("#dialog").close(),c("#dialog").innerHTML=""};function P(e,a,t,r=!1){let o=c("#dialog");o.className=r?"wide":"",o.innerHTML=`<div class="between"><h2 id="dialogtitle">${u(e)}</h2>${A("Close","close","X")}</div><form id="modalform"><div class="stack">${a}</div><div class="error" role="alert"></div></form>`;let s=c("form",o);return s.onsubmit=async d=>{if(d.preventDefault(),!(!t||s.busy)){s.busy=!0;try{await t(de(s),s)}catch(f){Ae(f)}finally{s.busy=!1}}},o.showModal(),o.scrollTop=0,(c("[autofocus]",o)||c("button",o))?.focus(),s}var I=(e,a,t,r,o)=>{P(e,`<p>${u(a)}</p><div class="row end">${l(o?"Keep hidden":"Cancel",o?"decline":"close")}${q(t)}</div>`,async()=>{fe(),await r()}),p.decline=()=>(fe(),o?.())};function w(){C.cleanup?.(),C.cleanup=null,C.draw()}async function E(e,a){fe(),a&&(C.book=a),i.step&&await O({step:0}),e!=="graph"&&e!=="glossary"&&(C.limit=null,C.q="",C.category="",C.graphMode="Complete Book",C.focus=""),C.route=e,w(),scrollTo(0,0),c("#main")?.focus({preventScroll:!0})}async function V(e,a){fe(),i.step&&a>11?await E("home"):(i.step&&a&&await O({step:a}),w()),e&&H(e)}Object.assign(p,{close:fe,go:e=>E(e),selectBook:e=>{C.book=e,w()}});document.addEventListener("click",async e=>{let a=e.target.closest("[data-action]");if(!a||a.disabled||a.busy)return;let t=a.dataset.action;try{a.busy=!0,await p[t](a.dataset.val,a)}catch(r){Ae(r)}finally{a.busy=!1}});for(let[e,a]of[["change","change"],["input","input"]])document.addEventListener(e,async t=>{let r=t.target,o=r.dataset[a];if(o)try{await p[o](r.value,r)}catch(s){Ae(s)}});window.addEventListener("unhandledrejection",e=>Ae(e.reason));var ue={"Midnight Library":["#091321","#101f31","#192d43","#f6efdf","#b2c0d0","#edc582","#604328"],"Dark Academia":["#1c1413","#2b1f1c","#422b24","#f8e7ce","#d7bda6","#eab17f","#783f27"],"Ivory Reader":["#faf6ef","#fffdf9","#eee5da","#34261c","#705c4c","#865718","#af7d48"],"Forest Retreat":["#0b1f1a","#132e24","#204336","#f3f1db","#b4cdbf","#cfda91","#765232"],"Cosmic Bookverse":["#130e29","#20193d","#312655","#faf4ff","#c2bde4","#bcacff","#3d3879"],"Minimal Monochrome":["#151515","#202020","#343434","#ffffff","#c1c1c1","#dedede","#424242"]},It=matchMedia("(prefers-color-scheme:light)"),Fl=()=>document.body.classList.contains("reduce")||matchMedia("(prefers-reduced-motion:reduce)").matches,Tl=e=>getComputedStyle(document.documentElement).getPropertyValue("--"+e).trim();function bt(e){let a=document.documentElement,t=e.theme==="System"?It.matches?"Ivory Reader":"Midnight Library":e.theme,r=[...ue[t]||ue["Midnight Library"]];/^#[\da-f]{6}$/i.test(e.accent)&&(r[5]=e.accent);let o=t==="Ivory Reader";a.style.colorScheme=o?"light":"dark";let s=d=>d.slice(1).match(/../g).reduce((f,m,h)=>f+[.2126,.7152,.0722][h]*((parseInt(m,16)/255+.055)/1.055)**2.4,0);a.style.setProperty("--ink",s(r[5])>.18?"#080c11":"#fff"),r.forEach((d,f)=>a.style.setProperty("--"+["bg","panel","raised","text","muted","gold","wood"][f],d)),a.style.setProperty("--accent",(o?s(r[5])<.15:s(r[5])>.36)?r[5]:ue[t][5]),a.style.fontSize=(+e.font||16)+"px",document.body.classList.toggle("reduce",!!e.motion),document.body.classList.toggle("contrast",!!e.contrast),document.querySelector("meta[name=theme-color]").content=r[0]}It.onchange=()=>dispatchEvent(new Event("themechange"));function Bt(e,a,{date:t=M(),duration:r=0,notes:o="",start:s=e.current_page,manual:d=!1,session:f=!1,edit:m=!1}={}){let h=+a.page_count,y=+a.current_page||0;a.reading_status==="Completed"&&h?y=h:!m&&h&&y===h&&(a.reading_status="Completed"),a.current_page=y,h&&(a.progress_percentage=Math.round(y/h*100)),a.reading_status==="Completed"?(a.progress_percentage=100,a.completion_date=a.completion_date||t):a.completion_date="",!a.start_date&&["Currently Reading","Completed","Paused"].includes(a.reading_status)&&(a.start_date=a.completion_date||t);let D={books:[a]},F=n.readingSessions.filter(k=>k.book_id===a.id).reduce((k,N)=>Math.max(k,N.end_page),e.current_page||0);return(f||y!==e.current_page||a.progress_percentage!==e.progress_percentage||o||d)&&(D.readingSessions=[{id:T(),book_id:a.id,date:t,start_page:+s,end_page:y,pages:Math.max(0,y-Math.max(F,+s)),duration:r,notes:o,created_at:G(),progress:a.progress_percentage}]),D}var J=(e,a)=>{let t=new Date(e+"T12:00:00");return t.setDate(t.getDate()+a),M(t)};function Y(e="",a="9999"){let t=f=>f&&f>=e&&f<=a,r=n.readingSessions.filter(f=>t(f.date)),o=new Set(r.filter(f=>f.duration||f.pages||f.progress).map(f=>f.date)),s=0,d=M();for(o.has(d)||(d=J(d,-1));o.has(d);)s++,d=J(d,-1);return{streak:s,books:n.books.filter(f=>f.reading_status==="Completed"&&t(f.completion_date)).length,pages:r.reduce((f,m)=>f+m.pages,0),minutes:Math.floor(r.reduce((f,m)=>f+m.duration,0)/60),sessions:r.length}}var At=["Books per month","Books per year","Pages per day","Pages per week","Reading minutes per day","Custom challenge"],Lt=["books","books","pages","pages","minutes","books"];function Q(e){let a=new Date,t=M(a),r=a.getFullYear(),o=a.getMonth();if(e===0)return[M(new Date(r,o,1)),M(new Date(r,o+1,0))];if(e===1)return[r+"-01-01",r+"-12-31"];if(e===3){let s=J(t,-((a.getDay()+6)%7));return[s,J(s,6)]}return[t,e===5?J(t,30):t]}function De(e){let a=Y(e.start,e.end)[e.unit],t=Math.floor(a/e.target*100);return{status:M()<e.start?"Not Started":t>=100?"Completed":M()>e.end?"Expired":e.paused?"Paused":"Active",count:a,pct:t}}var Nt=(e,a=!0)=>{let{status:t,count:r,pct:o}=De(e);return`<article class="card stack"><div class="between"><div><small>${t} \xB7 ${u(e.end)}</small><h3>${u(e.name)}</h3><p>${r} of ${e.target} ${e.unit}</p></div>${zt(o)}</div>
 ${a?`<div class="row">${[25,50,75,100].map(s=>`<span class="chip ${o>=s?"active":""}">${s}%</span>`).join("")}</div><div class="row">${l("Edit","editGoal","Pencil","",e.id)+(t==="Active"||t==="Paused"?l(e.paused?"Resume":"Pause","pauseGoal",e.paused?"Play":"Pause","",e.id):"")+A("Delete goal","delGoal","Trash2",e.id,"danger")}</div>`:l("View goals","go","ArrowRight","flat reverse","goals")}</article>`};p.yearGoal=async e=>{let a=n.readingGoals.find(t=>t.profile&&t.start===Q(1)[0]);e?await b({readingGoals:[{profile:!0,id:a?.id||T(),name:"Annual reading goal",unit:"books",kind:1,target:+e,start:Q(1)[0],end:Q(1)[1]}]}):a&&await b({},{readingGoals:[a.id]})};p.editGoal=e=>{let a=j("readingGoals",e)||{},t=a.kind??1,o=P(e?"Edit goal":"Create reading goal",`${v("Goal type","kind",At.map((s,d)=>[d,s]),t)+x("Name","name",a.name||At[t],"text","required")+v("Measure","unit",["books","pages","minutes","sessions"],a.unit||Lt[t])+x("Target","target",a.target||12,"number",'min="1" required')}
 <div class="grid2">${x("From","start",a.start||Q(t)[0],"date","required")+x("Until","end",a.end||Q(t)[1],"date","required")}</div>
 ${le("Daily reminder while the app is open","remind",a.remind)+x("Reminder time","time",a.time||"18:00","time")+q("Save goal")}`,async s=>{if(s.end<s.start)throw Error("Choose an end date after the start.");let f={readingGoals:[{...a,...s,id:e||T(),kind:+s.kind,target:+s.target,unit:+s.kind==5?s.unit:Lt[s.kind],remind:!!s.remind}]};a.profile&&(f.profile=[{...g,reading_goal:s.target}]),await b(f),await V("Goal saved",11)}).elements;o.unit.disabled=t!==5,o.kind.onchange=()=>{let s=+o.kind.value;o.unit.disabled=s!==5,o.unit.value=Lt[s],o.name.value=At[s],[o.start.value,o.end.value]=Q(s)}};p.pauseGoal=async e=>{let a=j("readingGoals",e);await b({readingGoals:[{...a,paused:!a.paused}]}),w()};p.delGoal=e=>I("Delete goal?","Your reading history will remain available.","Delete",async()=>{await b(j("readingGoals",e).profile?{profile:[{...g,reading_goal:""}]}:{},{readingGoals:[e]}),w()});$.goals=()=>U("Reading Goals",l("Create goal","editGoal","Plus","primary"))+(n.readingGoals.length?`<div class="grid2">${n.readingGoals.map(e=>Nt(e)).join("")}</div>`:Z("Target","Choose a reading goal","Track books, pages, minutes or a personal challenge.",l("Create reading goal","editGoal","Plus")));var Pt=e=>e?Math.floor((e.elapsed+(e.since?Math.max(0,Date.now()-e.since):0))/1e3):0,Dt=e=>[Math.floor(e/3600),Math.floor(e%3600/60),Math.floor(e%60)].map(a=>String(a).padStart(2,"0")).join(":");p.start=async e=>{let a=L(e)||z();if(!a)return p.editBook("");if(i.timer)e&&e!==i.timer.book_id&&H("Finish the current session first.");else{let t={book_id:a.id,start:a.current_page,elapsed:0,since:Date.now(),date:M()};await b({settings:[{...i,timer:t}],books:[{...a,start_date:a.start_date||M(),reading_status:a.reading_status==="Completed"?"Completed":"Currently Reading"}]})}await E("reading",i.timer.book_id)};p.pause=async()=>{let e=i.timer;await O({timer:{...e,elapsed:e.elapsed+(e.since?Date.now()-e.since:0),since:e.since?0:Date.now()}}),w()};p.stop=async()=>{i.timer.since&&await p.pause(),p.progress(i.timer.book_id,null,!0)};p.discard=()=>I("Discard session?","The current timer will be cleared.","Discard",async()=>{await O({timer:null}),w()});p.progress=(e,a,t=!1,r=!1)=>{let o=L(e)||z();if(!o)return p.editBook("");let s=t?i.timer:null,d=P(s?"Finish session":r?"Log reading session":"Update progress",`<h3>${u(o.title)}</h3>${s?`<p>${Dt(Pt(s))} \xB7 From page ${s.start}</p>`:""}
 ${r?x("Start page","start",o.current_page,"number",'min="0" required')+x("Minutes","minutes",0,"number",'min="0" required'):""}
 <div class="grid2">${x("Current page","current_page",o.current_page,"number",'min="0" required')+x("Total pages","page_count",o.page_count,"number",'min="1" placeholder="Unknown"')}</div>
 ${x("Progress % when pages are unknown","progress_percentage",o.progress_percentage,"number",'min="0" max="100"')+v("Status","reading_status",X,["Want to Read","Not Started"].includes(o.reading_status)?"Currently Reading":o.reading_status)+x("Reading date","date",s?.date||M(),"date",'required max="'+M()+'"')+x("Session notes","notes","","textarea")+q(s||r?"Save session":"Save progress")}`,async f=>{if(+f.page_count&&+f.current_page>+f.page_count)throw Error("Current page exceeds the book length.");if(r&&+f.start>+f.current_page)throw Error("Start page exceeds end page.");let m={...o,reading_status:f.reading_status,current_page:+f.current_page,page_count:+f.page_count||null,progress_percentage:+f.progress_percentage||0},h=Bt(o,m,{date:f.date,duration:s?Pt(s):Number(f.minutes||0)*60,notes:f.notes,start:s?.start??f.start??o.current_page,manual:r,session:!!s});s&&(h.settings=[{...i,timer:null}]),await b(h),s&&i.timerSounds&&p.tone(),await V("Reading saved")});d.elements.progress_percentage.disabled=!!o.page_count,d.elements.page_count.oninput=()=>d.elements.progress_percentage.disabled=!!d.elements.page_count.value};p.log=e=>p.progress(e,null,!1,!0);var Le="pages";p.measure=e=>{Le=e,w()};p.activity=e=>P(e,n.readingSessions.filter(a=>a.date===e).map(a=>Rt(a)).join("")||"<p>No reading logged.</p>");p.sessionDetails=e=>P("Reading session",Rt(j("readingSessions",e))+l("Reading history","go","BookOpen","","reading"));var Rt=e=>`<div class="line"><strong>${u(L(e.book_id)?.title)}</strong><small>${u(e.date)} \xB7 pp. ${e.start_page}\u2013${e.end_page} \xB7 ${Dt(e.duration)}</small><p>${u(e.notes)}</p>${e.notes?A("Read notes aloud","speak","Volume2",e.notes):""}</div>`;function dr(){let e=Y(),a=Array.from({length:7},(o,s)=>{let d=J(M(),s-6);return[d,Y(d,d)[Le]]}),t=Math.max(1,...a.map(o=>o[1])),r=[...new Set(n.books.map(o=>o.genre||"Unspecified"))];return`<h2>Reading insights</h2><div class="metrics">${[["Books completed",e.books],["Pages read",e.pages],["Minutes read",e.minutes],["Day streak",e.streak]].map(([o,s])=>`<div class="card"><small>${o}</small><h2>${s}</h2></div>`).join("")}</div>
 <div class="grid2"><div class="card stack"><div class="between"><h3>Last seven days</h3>${v("","Activity",["pages","minutes","sessions"],Le,'data-change="measure"')}</div><div class="chart">${a.map(([o,s])=>`<button data-action="activity" data-val="${o}" title="${o} \xB7 ${s} ${Le}">${s}<i style="height:${s/t*100+2}px"></i>${o.slice(5)}</button>`).join("")}</div></div>
 <div class="card stack"><h3>Genres</h3>${r.map(o=>{let s=n.books.filter(d=>(d.genre||"Unspecified")===o).length;return`<button class="genre" data-action="genre" data-val="${u(o)}">${u(o)} \xB7 ${s}${W(100*s/n.books.length)}</button>`}).join("")}</div></div>`}p.genre=e=>P(e,Be(n.books.filter(a=>(a.genre||"Unspecified")===e),!0));$.reading=()=>{let e=i.timer,a=L(e?.book_id)||z();return U("Reading",a?l("Log session","log","Plus","",a.id):"")+(a?`<section class="card stack">${e?`<h2>${u(a.title)}</h2>`:Gt()}<div class="row session">${pe(a)}<div class="stack"><div class="timer" data-clock>${Dt(Pt(e))}</div><div class="row">${e?l(e.since?"Pause":"Resume","pause",e.since?"Pause":"Play","primary")+l("Stop","stop","Square")+A("Discard session","discard","Trash2"):l("Start reading","start","Play","primary",a.id)}${l("Update progress","progress","Bookmark","",a.id)}</div><small>Page ${a.current_page} \xB7 ${a.progress_percentage}%</small>${W(a.progress_percentage)}</div></div></section>
 ${dr()}<section class="card stack"><h2>Reading history</h2>${[...n.readingSessions].sort((t,r)=>r.created_at.localeCompare(t.created_at)).map(Rt).join("")||"<p>Saved sessions will appear here.</p>"}</section>`:Me())};_.reading=()=>{let e=c("[name=pick]");e&&(e.onchange=()=>p.selectBook(e.value))};$.home=()=>{let e=Y(),a=Pe().filter(o=>o.reading_status==="Currently Reading"),t=L(i.timer?.book_id)||a[0],r=n.readingGoals.find(o=>De(o).status==="Active");return U("Welcome back, "+g.display_name+"!",l("Import CSV","importWizard","Upload")+l("Add book","editBook","Plus","primary"))+`<div class="split home"><section class="card feature stack">${t?`<div class="session row">${pe(t)}<div class="stack"><span class="eyebrow">Currently reading</span><h2>${u(t.title)}</h2><div>${u(t.author)}</div><small>${t.progress_percentage}% \xB7 page ${t.current_page}</small>${W(t.progress_percentage)}<div class="row">${l(i.timer?"View timer":"Start reading","start","Play","primary",t.id)+A("Update progress","progress","Pencil",t.id)}</div></div></div>`:`<span class="eyebrow">Your reading space</span><h2>${n.books.length?"Ready for another chapter?":"Begin your library"}</h2><p>${n.books.length?"Choose a book and start a reading session.":"Save your books, track your reading and discover the connections between characters."}</p><div>${n.books.length?l("Start reading","go","Play","primary","reading"):l("Add your first book","editBook","BookPlus","primary")}</div>`}</section>
 <aside class="stack">${r?Nt(r,!1):`<div class="card between"><span><small>Reading goals</small><h3>Set your pace</h3></span>${l("Create goal","editGoal","Target")}</div>`}<div class="metrics two"><div class="card">${S("BookOpen")}<h2>${e.books}</h2>Books completed</div><div class="card">${S("Flame")}<h2>${e.streak} days</h2>Reading streak</div></div></aside></div>
 <div class="grid2">${[["shelf","LibraryBig","Open bookshelf",n.books.length+(n.books.length===1?" book":" books")],["graph","Orbit","Knowledge graph",n.entities.length+(n.entities.length===1?" entity":" entities")]].map(([o,s,d,f])=>`<button class="card between" data-action="go" data-val="${o}"><span class="row">${S(s,27)}<span>${d}<small>${f}</small></span></span>${S("ArrowRight")}</button>`).join("")}</div>
 <div class="between"><h2>Recently added</h2>${l("My Library","go","ChevronRight","reverse flat","library")}</div>${n.books.length?Be(Pe().slice(0,5)):Z("LibraryBig","Your shelves are ready","New books will appear here.")}`};var ur=()=>`<span class="avatar">${be(g.profile_image)?`<img alt="Profile" src="${g.profile_image}">`:u(g.display_name.trim().split(/\s+/).map(e=>e[0]).slice(0,2).join("").toUpperCase())}</span>`,jt=()=>`<div class="row photo">${ur()}<label class="button">${S("Camera")}${g.profile_image?"Change picture":"Upload picture"}<input class="hiddenInput" type="file" data-change="crop" accept="image/png,image/jpeg,image/webp"></label>${g.profile_image?A("Remove picture","removePic","Trash2"):""}</div>`,Kt=()=>`<div class="themes">${Object.entries(ue).map(([e,a])=>`<button type="button" data-action="theme" data-val="${e}" aria-pressed="${i.theme===e}" style="background:${a[0]};color:${a[3]}"><span>${[a[2],a[4],a[5]].map(t=>`<i style="background:${t}"></i>`).join("")}</span>${e} ${i.theme===e?S("Check",15):""}</button>`).join("")}</div>${l("Follow system theme","theme","SunMoon",i.theme==="System"?"active":"","System")}`;async function Ft(e){if(!e||!["image/png","image/jpeg","image/webp"].includes(e.type)||e.size>12*1024**2)throw Error("Choose a JPG, PNG or WebP image under 12 MB.");let a=await createImageBitmap(e);if(a.width*a.height>48e6)throw a.close(),Error("Choose an image under 48 megapixels.");return a}p.crop=async(e,a)=>{let t=await Ft(a.files[0]);a.value="";let r=P("Frame your picture",`<canvas id="crop" width="480" height="480" aria-label="Preview"></canvas>${["Zoom","Horizontal position","Vertical position"].map((s,d)=>x(s,"p"+d,d?50:100,"range",d?'min="0" max="100"':'min="100" max="400"')).join("")}${q("Use picture")}`,async()=>{await K({profile_image:c("#crop").toDataURL("image/webp",.85)}),t.close(),await V("Profile picture saved")}),o=()=>{let{p0:s,p1:d,p2:f}=de(r),m=Math.min(t.width,t.height)*100/s,h=c("#crop").getContext("2d");h.clearRect(0,0,480,480),h.drawImage(t,(t.width-m)*d/100,(t.height-m)*f/100,m,m,0,0,480,480)};r.oninput=o,o()};p.removePic=async()=>{await K({profile_image:""}),w()};p.theme=async e=>{await K({preferred_theme:e},{theme:e,accent:""}),bt(i),w()};p.step=async e=>{if(!+e||+e>11)return E("home");await O({step:+e}),w(),scrollTo(0,0)};p.next=()=>p.step(i.step+1);var pr='<span class="glint">\u2726</span>';function Zl(){let e=i.step,a=z(),t=`<main class="intro"><div class="kicker">${pr} Welcome to <i></i></div>
 <h1>BOOKVERSE <em>3D</em></h1>
 <div class="byline">by Subin Khullar</div>
 <p>${yt}</p>
 <div class="row introactions">${l("Get started","next","ArrowRight","primary reverse")}${l("Restore backup","restorePicker","Upload","glass")}</div>
 <div class="features"><span>${S("LibraryBig",22)}3D Bookshelf</span><span>${S("Orbit",23)}Knowledge Graph</span><span>${S("BookOpenText",22)}Reading Tracker</span></div></main>`,r=[null,null,["What should we call you?","Your reading space is private to this browser.",`<form id="name" class="stack">${x("Display name","display_name",g.display_name==="Reader"?"":g.display_name,"text",'autofocus required maxlength="60" placeholder="Your name"')}${q("Continue")}</form>`],["Make it yours","Choose a profile picture or keep your initials.",jt()],["Choose your theme","Switch themes anytime in Settings.",e===4?Kt():""],["Add your first book","Find a title online or enter the details yourself.",l("Add book","editBook","BookPlus","primary")],["Find a cover",a?"Search for a cover for "+a.title+" or upload one from your device.":"Add a book to look up its cover.",a?l("Find cover","findCover","Search","primary",a.id):l("Add book","editBook","Plus","primary")],["One simple CSV","Use four columns to map characters, places and ideas. The sample shows how they connect.",l("Download blank CSV","template","FileDown","primary","blank")+l("Download sample CSV","template","FileDown","","sample")],["Import book knowledge","Review every connection before saving.",a?l("Import CSV","importWizard","Upload","primary",a.id):l("Add book","editBook","Plus","primary")],["Explore your universe","Rotate, zoom and follow connections in the knowledge graph.",l("Explore graph","tourGraph","Orbit","primary")],["Set a reading goal","Choose a pace that suits you.",l("Create goal","editGoal","Target","primary")],["Build a reading list","Organise your next reads.",l("Create list","editList","ListOrdered","primary")]],[o,s,d]=r[e]||[];return`<div class="welcome ${e===1?"first":""}"><header>${Mt}<div class="row">${A("Soundscapes","audio","AudioLines","","glass")}${l("Skip setup","step","ArrowRight","reverse glass","0")}</div></header>
 ${e===1?t:`<main class="wizard stack"><div class="between"><span class="eyebrow">Getting started \xB7 ${e} / 11</span>${A("Back","step","ArrowLeft",e-1)}</div><progress value="${e}" max="11" aria-label="Setup"></progress><h1>${u(o)}</h1><p>${u(s)}</p><div class="stack">${d}</div>${e!==2?`<div class="row end">${l(e===11?"Finish setup":[3,4,7].includes(e)?"Continue":"Skip this step","next","ArrowRight","reverse "+([3,4,7,11].includes(e)?"primary":"flat"))}</div>`:""}</main>`}
 <footer><span>${wt}</span><span>${S("ShieldCheck",16)} Private &amp; stored locally</span></footer></div>`}function Jl(){c("#name")&&(c("#name input").focus(),c("#name").onsubmit=async e=>{e.preventDefault();let a=de(e.target).display_name.trim();if(!a)return H("Enter a name or skip setup.");await K({display_name:a},{step:3}),w()})}$.profile=()=>{let e=Y();return U("My Profile")+`<div class="split"><section class="card stack">${jt()}<form id="profile" class="stack">
 ${x("Display name","display_name",g.display_name,"text",'maxlength="60" required')+x("Biography","bio",g.bio,"textarea")+x("Favourite genres \u2022 comma separated","favourite_genres",g.favourite_genres)+x("Favourite authors \u2022 comma separated","favourite_authors",g.favourite_authors)+x("Reading goal \u2022 books this year","reading_goal",g.reading_goal,"number",'min="1"')+v("Preferred format","format",["Any","Print","E-book","Audiobook"],g.format)+q("Save profile")}</form></section>
 <aside class="stack"><section class="card stack"><h2>Reading journey</h2>${[["Books in library",n.books.length],["Completed",e.books],["Reading streak",e.streak+" days"],["Active goals",n.readingGoals.filter(a=>De(a).status==="Active").length],["Favourite genres",g.favourite_genres||"\u2014"],["Theme",i.theme]].map(([a,t])=>`<div class="between"><span>${a}</span><b>${u(t)}</b></div>`).join("")}</section>
 <section class="card stack"><h2>Achievements</h2>${[["First addition",n.books.length],["First book completed",e.books],["Seven-day streak",e.streak>=7],["World builder",n.entities.length]].map(([a,t])=>`<span class="row ${t?"gold":"muted"}">${S(t?"Award":"LockKeyhole")}${a}</span>`).join("")}</section></aside></div>`};_.profile=()=>{c("#profile").onsubmit=async e=>{e.preventDefault();let a=de(e.target);if(a.display_name=a.display_name.trim(),!a.display_name)return H("Enter a display name.");await K(a),await p.yearGoal(a.reading_goal),await V("Profile saved")}};var Xt={Book:"#efbe60",Character:"#529ffa",Location:"#57c580",Organisation:"#bd8aff",Event:"#ff9449",Concept:"#4cd5f8",Glossary:"#25b5a7",Object:"#abb4c4",Custom:"#b2b6be"};$.settings=()=>U("Settings",l("My Profile","go","UserRound","","profile"))+`<div class="split"><div class="stack"><section class="card stack"><h2>Appearance</h2>${Kt()}
 ${x("Custom accent","accent",i.accent||"#edc582","color")+x("Font size","font",i.font,"range",'min="14" max="22"')+le("Reduced motion","motion",i.motion)+le("High contrast","contrast",i.contrast)}</section>
 <section class="card stack"><h2>Reading & privacy</h2>${v("Spoiler protection","spoiler",["No Spoilers","Current Progress","Full Knowledge"],i.spoiler)}
 <p>Rated knowledge unlocks at its progress threshold. No Spoilers shows only level zero. Unrated entries require a decision for each book.</p>
 ${l("Review spoiler decisions","decisions","Eye")+l("Audio & speech settings","audio","AudioLines")+l("Replay setup","step","RefreshCw","","1")}</section></div>
 <div class="stack"><section class="card stack"><h2>3D scenes</h2>${v("Graphics quality","quality",["Auto","Low","High"],i.quality)+v("Shelf material","wood",["Theme","Walnut","Oak","Ebony"],i.wood)+x("Graph repulsion","physics",i.physics,"range",'min="10" max="120"')}
 <details><summary>Graph colours</summary><div class="grid2">${Object.keys(Xt).map(e=>x(e,"color"+e,i["color"+e]||Xt[e],"color")).join("")}</div></details></section>
 <section class="card stack"><h2>Data & offline access</h2>${v("Import delimiter","delimiter",["Automatic","Comma","Tab","Semicolon"],i.delimiter)+v("Graph export format","export",["JSON","CSV","GraphML","PNG"],i.export)}
 <p id="cacheInfo">Checking local storage\u2026</p>${l("Refresh offline cache","cache","RefreshCw")+l("Backup & restore","go","Database","","data")+l("About BOOKVERSE 3D","about","Info")}</section></div></div>`;_.settings=async()=>{c("#main").onchange=async a=>{let t=a.target;if(!t.name)return;let r=async()=>{await O({[t.name]:t.type==="checkbox"?t.checked:t.value}),bt(i),H("Preference saved")};if(t.name==="spoiler"&&t.value==="Full Knowledge")return t.value=i.spoiler,I("Reveal spoilers?","This reveals every imported entry across all books.","Reveal all",()=>(t.value="Full Knowledge",r()));await r()};let e=await navigator.storage?.estimate?.();c("#cacheInfo")&&(c("#cacheInfo").textContent=(navigator.serviceWorker?.controller?"Offline shell installed":globalThis.BOOK_WORKER?"Single-file edition":"Open over HTTPS or localhost for offline installation")+(e?" \xB7 "+((e.usage||0)/1048576).toFixed(1)+" MB used":""))};p.decisions=()=>P("Unrated knowledge",n.books.map(e=>`<div class="between"><span>${u(e.title)} \xB7 ${e.unrated==null?"Ask":e.unrated?"Visible":"Hidden"}</span>${l("Review","review","Eye","",e.id)}</div>`).join("")||"<p>No books yet.</p>");p.about=()=>P("About",`${Mt}<p>${yt}</p><p>Version 4.0 \xB7 Created by Subin Khullar</p><p>${wt}</p>${l("Third-party licences","licences","ScrollText")}`);var Pe=()=>[...n.books].sort((e,a)=>a.date_added.localeCompare(e.date_added)),Qt=e=>be(n.covers.find(a=>a.book_id===e.id)?.data),pe=e=>{let a=Qt(e);return a?`<img class="cover" loading="lazy" src="${a}" alt="">`:`<span class="cover placeholder" style="--h:${parseInt(e.id.slice(0,3),16)%360}"><small>${u(e.author)}</small><strong>${u(e.title)}</strong>${S("BookOpen",24)}</span>`},Be=(e,a=!1)=>`<div class="${a?"booklist":"books"}">${e.map(t=>`<article class="bookcard"><button class="booklink" data-action="details" data-val="${t.id}">${pe(t)}<span class="bookmeta"><strong>${u(t.title)}</strong><small>${u(t.author||"Unknown author")}</small>${W(t.progress_percentage)}<small>${u(t.reading_status)} \xB7 ${t.progress_percentage}%</small></span></button>${A(t.favourite?"Remove favourite":"Favourite","favourite","Heart",t.id,"fav "+(t.favourite?"liked":""))}</article>`).join("")}</div>`;p.favourite=async e=>{await b({books:[{...L(e),favourite:!L(e).favourite}]}),w()};var B={q:"",status:"",sort:"date_added",collection:"",genre:""},qt=()=>Pe().filter(e=>Wt([e.title,e.author,e.isbn,e.tags,e.series,e.genre,e.collection].join(" "),B.q)&&["status","collection","genre"].every(a=>!B[a]||B[a]===e[a==="status"?"reading_status":a])).sort((e,a)=>B.sort==="date_added"?0:String(e[B.sort]||"").localeCompare(a[B.sort]||"")),Yt=()=>qt().length?Be(qt(),C.layout==="list"):Z("Search","No matching titles","Try a different search.",l("Clear filters","clearFilter","X"));p.clearFilter=()=>{Object.assign(B,{q:"",status:"",genre:"",collection:""}),w()};p.layout=e=>(C.layout=e,E(e==="3d"?"shelf":"library"));var ir=e=>[...new Set(n.books.map(a=>a[e]).filter(Boolean))];function nr(){let e=C.route==="shelf";return U(e?"3D Bookshelf":"My Library",vt)+(n.books.length?`<div class="between tools"><div class="row">
 ${e?"":x("Search","q",B.q,"search",'placeholder="Title, author or tag"')+v("Status","status",[["","All statuses"],...X],B.status)+["genre","collection"].map(a=>v(a==="genre"?"Genre":"Collection",a,[["","All"],...ir(a)],B[a])).join("")}
 ${v("Sort by","sort",[["date_added","Date added"],["title","Title"],["author","Author"],["genre","Genre"],["series","Series"],["reading_status","Reading status"]],B.sort)}</div>
 <div class="row segmented">${[["3d","Box","3D bookshelf"],["grid","Grid2x2","Cover grid"],["list","List","List view"]].map(([a,t,r])=>A(r,"layout",t,a,(e?"3d":C.layout==="list"?"list":"grid")===a?"active":"")).join("")}</div></div>
 <div id="catalog">${e?'<div class="shimmer"></div>':Yt()}</div>`:Me())}$.shelf=$.library=nr;_.library=_.shelf=async()=>{if(!c("#catalog"))return;let e=C.route==="shelf";if(c(".tools").oninput=a=>{B[a.target.name]=a.target.value,e?w():c("#catalog").innerHTML=Yt()},e){Object.assign(B,{q:"",status:"",genre:"",collection:""});let a=c("#catalog"),{shelfScene:t}=await import("./bookshelf-KAAQZHP6.js");a.isConnected&&t(a,qt())}};p.details=e=>{let a=L(e);if(!a)return;let{nodes:t}=Et(e);P(a.title,`<div class="detail">${pe(a)}<div class="stack">
 <h3>${u(a.author||"Unknown author")}</h3><p>${u([a.series,a.genre,a.publication_year,a.publisher,a.language,a.isbn].filter(Boolean).join(" \xB7 "))}</p>
 <div>${u(a.reading_status)} \xB7 ${u(a.current_page||0)} / ${u(a.page_count||"?")} pages \xB7 ${a.progress_percentage}%${W(a.progress_percentage)}</div>
 <small>${t.filter(r=>r.type==="Character").length} characters \xB7 ${t.filter(r=>r.type==="Glossary").length} glossary entries</small>
 <small>${u([a.collection,a.tags,a.rating?"\u2605 "+a.rating+"/5":""].filter(Boolean).join(" \xB7 "))}</small></div></div>
 <div class="row">${l("Update progress","progress","Bookmark","primary",e)+l("Explore graph","explore","Orbit","",e)+l("Start reading","start","Play","",e)}</div>
 ${["description","notes"].filter(r=>a[r]).map(r=>`<div><div class="between"><h3>${r==="description"?"Description":"Notes"}</h3>${A("Read aloud","speak","Volume2",a[r])}</div><p class="prose">${u(a[r])}</p></div>`).join("")}
 <div class="row">${l("Edit book","editBook","Pencil","",e)+l("Add to list","toList","ListOrdered","",e)+l("Import CSV","importWizard","Upload","",e)+A("Delete book","delBook","Trash2",e,"danger")}</div>`,null,!0)};p.delBook=e=>I("Delete this book?","This also removes its notes, sessions, cover, knowledge and list memberships.","Delete book",async()=>{let a={books:[e]};for(let o of["entities","notes","covers","readingSessions","importHistory"])a[o]=n[o].filter(s=>s.book_id===e).map(s=>s.id);let t=new Set(a.entities);a.relationships=n.relationships.filter(o=>o.book_id===e||t.has(o.source)||t.has(o.target)).map(o=>o.id);let r={readingLists:n.readingLists.map(o=>({...o,items:o.items.filter(s=>s!==e)}))};i.timer?.book_id===e&&(r.settings=[{...i,timer:null}]),await b(r,a),p.clearFilter(),H("Book deleted")});async function Zt(e){let a=await Ft(e),t=document.createElement("canvas"),r=Math.min(1,940/a.height,700/a.width);return t.width=a.width*r,t.height=a.height*r,t.getContext("2d").drawImage(a,0,0,t.width,t.height),a.close(),t.toDataURL("image/webp",.88)}var Jt=e=>"https://covers.openlibrary.org/b/id/"+Number(e)+"-L.jpg?default=false",Tt=async e=>{let a=await fetch(e,{credentials:"omit",referrerPolicy:"no-referrer",signal:AbortSignal.timeout(13e3)}),{hostname:t,protocol:r}=new URL(a.url);if(r!=="https:"||!["openlibrary.org","covers.openlibrary.org","archive.org"].includes(t)&&!t.endsWith(".us.archive.org"))throw Error("Unknown metadata source");if(!a.ok)throw Error("Provider unavailable");return a};p.findCover=e=>{p.editBook(e),p.lookup()};p.editBook=e=>{let a=L(e),t=a||{id:T(),date_added:G(),reading_status:X[0],current_page:0,progress_percentage:0},r=Qt(t),o=()=>`${r?`<img class="cover" src="${r}" alt="Cover preview">`:`<span class="cover nocover">${S("BookOpen",34)}</span>`}`,s=P(a?"Edit book":"Add book",`<div class="detail edit"><div class="stack"><div id="preview">${o()}</div><label class="button">${S("Image")} Cover<input class="hiddenInput" type="file" id="cover" accept="image/png,image/jpeg,image/webp"></label>${l("Remove","clearCover","","flat")}</div><div class="stack">
 ${x("Title","title",t.title,"text",'autofocus required maxlength="500"')+x("Author","author",t.author)+x("ISBN","isbn",t.isbn)+l("Find metadata & cover","lookup","Search")}</div></div>
 <div id="matches" aria-live="polite"></div>
 <div class="grid2">${v("Reading status","reading_status",X,t.reading_status)+x("Total pages","page_count",t.page_count,"number",'min="1"')+x("Genre","genre",t.genre)+x("Tags","tags",t.tags)}</div>
 ${x("Description","description",t.description,"textarea")+x("Notes","notes",t.notes,"textarea")}
 <details id="morebook"><summary>Edition, dates, rating & collection</summary><div class="grid2">${[["Publisher","publisher"],["Publication year","publication_year"],["Language","language"],["Series","series"],["Collection","collection"],["Rating out of 5","rating","number",'min="1" max="5"'],["Started","start_date","date"],["Completed","completion_date","date"]].map(([m,h,y,D])=>x(m,h,t[h],y,D)).join("")}</div></details>
 <div class="row end">${l("Cancel","close")+q("Save book")}</div>`,async m=>{if(!m.title.trim())throw Error("A title is required.");if(+m.page_count&&+m.page_count<t.current_page)throw Error("Total pages must cover your current page.");if(m.start_date&&m.completion_date&&m.start_date>m.completion_date)throw Error("Check the start and completion dates.");let h=t.cover_image||T(),y={...t,...m,book_id:t.id,title:m.title.trim(),page_count:+m.page_count||null,cover_image:r?h:null},D=Bt(t,y,{date:y.completion_date||M(),edit:!0}),R=n.notes.find(F=>F.book_id===t.id);await b({...D,covers:r?[{id:h,book_id:t.id,data:r}]:[],notes:[{id:R?.id||T(),book_id:t.id,text:m.notes}]},r?{}:{covers:[h]}),C.book=t.id,Object.assign(B,{q:"",status:"",collection:"",genre:""}),await V("Book saved",i.step===5&&!r?6:7)},!0),d=m=>{r=m,c("#preview",s).innerHTML=o()};p.clearCover=()=>d(""),c("#cover",s).onchange=async m=>{let h=c("button[type=submit]",s);h.disabled=!0;try{d(await Zt(m.target.files[0]))}finally{h.disabled=!1}};let f=c("#matches",s);p.lookup=async()=>{let{isbn:m,title:h,author:y}=Object.fromEntries(new FormData(s));if(![m,h,y].some(R=>R.trim()))return f.textContent="Enter an ISBN, title or author first.";let D=new URLSearchParams({fields:"key,title,author_name,cover_i,first_publish_year,publisher,number_of_pages_median,language,subject,isbn",limit:"6"});if(m.trim()){let R=m.replace(/[\s-]/g,"");if(!/^(?:\d{9}[0-9X]|\d{13})$/i.test(R))return f.textContent="Check the ISBN or clear it to search by title and author.";D.set("isbn",R)}else h&&D.set("title",h),y&&D.set("author",y);f.innerHTML='<div class="shimmer"></div>Searching Open Library\u2026';try{let R=(await(await Tt("https://openlibrary.org/search.json?"+D)).json()).docs;if(!s.isConnected)return;f.innerHTML=R.length?R.map((F,k)=>`<div class="candidate">${F.cover_i?`<img src="${Jt(F.cover_i)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:""}<span>${u(F.title)}<small>${u([F.author_name?.join(", "),F.first_publish_year].filter(Boolean).join(" \xB7 "))}</small></span>${l("Use","chooseMeta","Check","",k)}</div>`).join(""):"No matches. Try fewer fields or enter details manually.",p.chooseMeta=async F=>{let k=R[F];f.textContent="Fetching available details\u2026";let N={title:k.title,author:k.author_name?.join(", "),isbn:m||k.isbn?.[0],publisher:k.publisher?.[0],publication_year:k.first_publish_year,page_count:k.number_of_pages_median,genre:k.subject?.[0],language:k.language?.[0]},ee="";await Promise.allSettled([(async()=>{if(/^\/works\/OL\d+W$/.test(k.key)){let ie=await(await Tt("https://openlibrary.org"+k.key+".json")).json();N.description=ie.description?.value||ie.description}})(),(async()=>{k.cover_i&&(ee=await Zt(await(await Tt(Jt(k.cover_i))).blob()))})()]),s.isConnected&&(f.innerHTML=`<div class="card stack"><b>${u(N.title)}</b><p>${u(Object.values(N).filter(Boolean).join(" \xB7 ").slice(0,550))}</p><small>${ee?"Cover available":"Cover unavailable. Upload an image if needed."} \xB7 Edition details may vary. Review before saving.</small><div class="row">${l("Accept metadata","acceptMeta","Check","primary")+(ee?l("Cover only","acceptMeta","Image","","cover"):"")+l("Back","lookup")}</div></div>`,p.acceptMeta=ie=>{if(!ie)for(let[er,Re]of Object.entries(N))Re&&typeof Re!="object"&&(s.elements[er].value=Re);ee&&d(ee),f.textContent="Review the editable fields and save your book.",c("#morebook",s).open=!0})}}catch{f.textContent="Open Library is unavailable. Check your connection or enter the details manually."}}};export{mr as a,xr as b,ne as c,n as d,T as e,G as f,M as g,X as h,hr as i,j,L as k,i as l,g as m,gr as n,b as o,O as p,Et as q,c as r,Bl as s,u as t,S as u,l as v,A as w,x,v as y,le as z,q as A,p as B,$ as C,_ as D,C as E,z as F,Gt as G,U as H,Z as I,vt as J,Me as K,wt as L,yt as M,Mt as N,W as O,Wt as P,be as Q,Dl as R,H as S,fe as T,P as U,I as V,w as W,E as X,V as Y,Fl as Z,Tl as _,bt as $,Qt as aa,pe as ba,Be as ca,De as da,Pt as ea,Dt as fa,ur as ga,Zl as ha,Jl as ia,Xt as ja};
