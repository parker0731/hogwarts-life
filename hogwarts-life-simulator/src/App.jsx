import React, { useEffect, useMemo, useState } from "react";
import {
  MessageCircle, Users, CalendarDays, Camera, BookHeart, Settings,
  Home, Send, Sparkles, ChevronRight, Plus, Heart, Bell, Clock3,
  WandSparkles, Menu, X, BookOpen, UserRound, Feather, Save
} from "lucide-react";

const CHARACTERS = [
  { id:"ginny", name:"Ginny Weasley", house:"Gryffindor", role:"Friend", color:"#a83e43",
    bio:"Quick-witted, confident, and fiercely loyal. She has a talent for noticing what other people miss." },
  { id:"george", name:"George Weasley", house:"Gryffindor", role:"Friend", color:"#b46b36",
    bio:"Mischievous, observant, and always ready with a joke. There is more going on behind the grin." },
  { id:"fred", name:"Fred Weasley", house:"Gryffindor", role:"Friend", color:"#9c5733",
    bio:"A natural troublemaker with a quick tongue and an instinct for making an ordinary day memorable." },
  { id:"harry", name:"Harry Potter", house:"Gryffindor", role:"Friend", color:"#486a53",
    bio:"Stubborn, loyal, and occasionally sarcastic. He rarely asks for help, even when he needs it." },
  { id:"hermione", name:"Hermione Granger", house:"Gryffindor", role:"Friend", color:"#6c628d",
    bio:"Bright, determined, and caring, with a strong sense of what is right." },
  { id:"ron", name:"Ron Weasley", house:"Gryffindor", role:"Friend", color:"#a34f3c",
    bio:"Funny, loyal, and more perceptive than he sometimes lets on." }
];

const starterMessages = [
  { id:1, from:"ginny", text:"You looked rather lost after Charms. Are you finding your way around all right?", time:"Today, 8:42 AM" },
  { id:2, from:"george", text:"Important question: if a staircase moves while you're on it, is that the staircase's fault or yours?", time:"Today, 9:06 AM" }
];

const uid = () => `${Date.now()}-${Math.random().toString(16).slice(2)}`;
const initialSave = () => ({
  era:"Harry Potter era",
  player:{ name:"Parker", nickname:"Park", house:"Gryffindor", year:"Fifth year", pronouns:"he/him", interests:"Comics, reading, flying" },
  messages: starterMessages,
  chats: {},
  events: [{id:"welcome", title:"Breakfast in the Great Hall", date:new Date().toISOString().slice(0,10), time:"08:00", place:"Great Hall", people:["Ginny Weasley","Harry Potter","Ron Weasley"], notes:"A chance to catch up before lessons."}],
  memories: [],
  relationships: {},
  posts: [],
  activeCharacter:"ginny"
});

function readSaves() {
  try { return JSON.parse(localStorage.getItem("hogwarts-saves-v1")) || {}; }
  catch { return {}; }
}
function saveAll(saves) { localStorage.setItem("hogwarts-saves-v1", JSON.stringify(saves)); }
function stamp() { return new Date().toLocaleTimeString([], {hour:"2-digit", minute:"2-digit"}); }

export default function App() {
  const [saves,setSaves] = useState(readSaves);
  const [slot,setSlot] = useState("hp-1");
  const [data,setData] = useState(() => readSaves()["hp-1"] || initialSave());
  const [tab,setTab] = useState("messages");
  const [draft,setDraft] = useState("");
  const [busy,setBusy] = useState(false);
  const [notice,setNotice] = useState("");
  const [showProfile,setShowProfile] = useState(false);
  const [eventDraft,setEventDraft] = useState({title:"",date:new Date().toISOString().slice(0,10),time:"16:00",place:"Gryffindor common room"});
  const [newPost,setNewPost] = useState("");
  const [mobileNav,setMobileNav] = useState(false);

  useEffect(() => {
    const next = {...saves,[slot]:data};
    setSaves(next); saveAll(next);
  }, [data,slot]);

  const active = CHARACTERS.find(c=>c.id===data.activeCharacter) || CHARACTERS[0];
  const allMessages = data.messages.filter(m => m.from === active.id || m.from === "you" && m.to === active.id);
  const unread = data.messages.filter(m=>m.from!=="you").length;

  function updatePlayer(field,value) {
    setData(d=>({...d,player:{...d.player,[field]:value}}));
  }
  function addMemory(title,detail) {
    setData(d=>({...d,memories:[{id:uid(),title,detail,date:new Date().toLocaleDateString()},...d.memories]}));
  }
  async function sendMessage(e) {
    e?.preventDefault();
    const text = draft.trim();
    if(!text || busy) return;
    const outgoing = {id:uid(),from:"you",to:active.id,text,time:stamp()};
    setData(d=>({...d,messages:[...d.messages,outgoing]}));
    setDraft(""); setBusy(true); setNotice("");
    try {
      const history = [...allMessages,outgoing].slice(-16).map(m=>({
        role:m.from==="you"?"user":"assistant",
        content:m.text
      }));
      const response = await fetch("/api/chat", {
        method:"POST", headers:{"Content-Type":"application/json"},
        body:JSON.stringify({
          character:active,
          player:data.player,
          era:data.era,
          history,
          message:text
        })
      });
      if(!response.ok) throw new Error((await response.text()) || "AI service is not configured.");
      const result = await response.json();
      const reply = result.reply || "I seem to have lost my train of thought. Try that again?";
      setData(d=>({...d,messages:[...d.messages,{id:uid(),from:active.id,to:"you",text:reply,time:stamp()}]}));
    } catch(err) {
      setNotice("AI replies aren't connected yet. Your message is saved. To enable character AI, deploy the included Cloudflare Worker and configure its AI binding. You can still explore the simulator.");
    } finally { setBusy(false); }
  }
  function createEvent(e) {
    e.preventDefault();
    if(!eventDraft.title.trim()) return;
    setData(d=>({...d,events:[...d.events,{id:uid(),...eventDraft,people:[data.player.name],notes:"Created by you."}]}));
    setEventDraft(v=>({...v,title:""}));
    setNotice("Event added to your calendar.");
  }
  function addPost(e) {
    e.preventDefault();
    if(!newPost.trim()) return;
    setData(d=>({...d,posts:[{id:uid(),author:data.player.name,text:newPost.trim(),time:"Just now",likes:0},...d.posts]}));
    setNewPost("");
  }
  function changeSlot(next) {
    setSlot(next);
    setData(saves[next] || initialSave());
    setTab("messages");
  }
  function switchEra(era) {
    setData(d=>({...d,era}));
    setNotice(`Switched story setting to ${era}.`);
  }
  const nav = [
    ["messages","Messages",MessageCircle],["groups","Group chats",Users],["calendar","Calendar",CalendarDays],
    ["social","Instagram",Camera],["memories","Memories",BookHeart],["hogwarts","Hogwarts",WandSparkles],["settings","Settings",Settings]
  ];
  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav?"open":""}`}>
      <div className="brand"><div className="crest">H</div><div><b>Hogwarts Life</b><small>YOUR STORY, YOUR MAGIC</small></div><button className="mobile-close" onClick={()=>setMobileNav(false)}><X/></button></div>
      <div className="save-switch">
        <label>STORY SAVE</label>
        <select value={slot} onChange={e=>changeSlot(e.target.value)}>
          <optgroup label="Harry Potter era"><option value="hp-1">Harry Potter · Save 1</option><option value="hp-2">Harry Potter · Save 2</option><option value="hp-3">Harry Potter · Save 3</option></optgroup>
          <optgroup label="Marauders era"><option value="mar-1">Marauders · Save 1</option><option value="mar-2">Marauders · Save 2</option><option value="mar-3">Marauders · Save 3</option></optgroup>
        </select>
      </div>
      <div className="era-switch"><button className={data.era==="Harry Potter era"?"selected":""} onClick={()=>switchEra("Harry Potter era")}>Harry's era</button><button className={data.era==="Marauders era"?"selected":""} onClick={()=>switchEra("Marauders era")}>Marauders</button></div>
      <div className="nav-label">YOUR PHONE</div>
      <nav>{nav.map(([id,label,Icon])=><button key={id} className={`nav-item ${tab===id?"active":""}`} onClick={()=>{setTab(id);setMobileNav(false)}}><Icon size={18}/><span>{label}</span>{id==="messages"&&unread>0&&<i>{unread}</i>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="profile-mini"><div className="avatar you">{data.player.name.slice(0,1).toUpperCase()}</div><div><b>{data.player.nickname || data.player.name}</b><small>{data.player.house} · {data.player.year}</small></div><button onClick={()=>setShowProfile(true)} aria-label="Edit profile"><Settings size={16}/></button></div><p>Unofficial fan-made project</p></div>
    </aside>

    <main className="main">
      <header className="topbar"><button className="menu-button" onClick={()=>setMobileNav(true)}><Menu/></button><div><span className="eyebrow">{data.era.toUpperCase()}</span><h1>{nav.find(n=>n[0]===tab)?.[1] || "Hogwarts"}</h1></div><div className="top-actions"><span className="term-pill"><span className="dot"></span> Autumn term</span><button className="icon-button" title="Notifications" onClick={()=>setNotice("You're all caught up.")}><Bell/></button></div></header>
      {notice&&<div className="notice"><span>{notice}</span><button onClick={()=>setNotice("")}>Dismiss</button></div>}

      {tab==="messages"&&<div className="messages-layout">
        <section className="conversation-list panel">
          <div className="panel-heading"><div><span className="eyebrow">OWL POST, BUT FASTER</span><h2>Messages</h2></div><button className="round-button" onClick={()=>setNotice("Choose a conversation from the list.")}><Plus/></button></div>
          {CHARACTERS.map(c=>{
            const last=[...data.messages].reverse().find(m=>m.from===c.id||m.to===c.id);
            return <button key={c.id} className={`contact-row ${active.id===c.id?"chosen":""}`} onClick={()=>setData(d=>({...d,activeCharacter:c.id}))}>
              <div className="avatar" style={{background:c.color}}>{c.name.split(" ").map(x=>x[0]).join("")}</div><div className="contact-copy"><b>{c.name}</b><p>{last?.text || c.bio}</p></div><span className="contact-time">{last?.time || "—"}</span>
            </button>
          })}
        </section>
        <section className="chat-panel panel">
          <div className="chat-header"><div className="avatar" style={{background:active.color}}>{active.name.split(" ").map(x=>x[0]).join("")}</div><div><b>{active.name}</b><small>{active.house} · {active.role}</small></div><span className="online-label"><span className="dot"></span> In your contacts</span></div>
          <div className="chat-scroll">
            <div className="date-divider"><span>YOUR STORY SO FAR</span></div>
            <div className="character-note"><Sparkles size={15}/><span>{active.bio}</span></div>
            {allMessages.map(m=><div key={m.id} className={`message ${m.from==="you"?"sent":"received"}`}><div className="bubble">{m.text}</div><small>{m.time}</small></div>)}
            {busy&&<div className="message received"><div className="bubble typing">Thinking of a reply<span> · · ·</span></div></div>}
            <div className="chat-hint">Characters can reply with AI once the included Cloudflare service is deployed.</div>
          </div>
          <form className="composer" onSubmit={sendMessage}><input value={draft} onChange={e=>setDraft(e.target.value)} placeholder={`Message ${active.name}…`} aria-label="Message"/><button disabled={busy||!draft.trim()}><Send size={17}/></button></form>
        </section>
      </div>}

      {tab==="groups"&&<div className="content-grid"><section className="panel wide-panel"><div className="panel-heading"><div><span className="eyebrow">THE GANG</span><h2>Group chats</h2></div><span className="tag">3 chats</span></div>{["Gryffindor lot","The twins (unfortunately)","The study group"].map((g,i)=><div className="group-card" key={g}><div className="group-icon">{i===1?"🧨":i===2?"📚":"🦁"}</div><div><b>{g}</b><p>{["Ginny, Harry, Ron, Hermione and you","Fred, George and you","Hermione, Ron and you"][i]}</p><small>{["Ginny: Are we still meeting after lunch?","Fred: George has had an idea. This is a warning.","Hermione: Has anyone finished the reading?"][i]}</small></div><button onClick={()=>setNotice("Group conversation interface is ready for the next build step.")}><ChevronRight/></button></div>)}</section><section className="panel side-panel"><h3>Group chat plans</h3><p>When a friend suggests a meetup, you can add it to your calendar using the event creator.</p><button className="secondary-button" onClick={()=>setTab("calendar")}>Open calendar</button></section></div>}

      {tab==="calendar"&&<div className="content-grid"><section className="panel wide-panel"><div className="panel-heading"><div><span className="eyebrow">DON'T BE LATE</span><h2>Your calendar</h2></div><span className="tag">{data.events.length} events</span></div>{data.events.length===0?<p className="empty">Nothing planned yet. Add something below.</p>:data.events.slice().sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)).map(ev=><div className="event-row" key={ev.id}><div className="event-date"><b>{new Date(ev.date+"T12:00:00").toLocaleDateString([],{day:"2-digit"})}</b><small>{new Date(ev.date+"T12:00:00").toLocaleDateString([],{month:"short"})}</small></div><div className="event-info"><b>{ev.title}</b><p><Clock3 size={13}/> {ev.time} <span>·</span> {ev.place}</p><small>{(ev.people||[]).join(", ")}</small></div><button className="text-button" onClick={()=>setData(d=>({...d,events:d.events.filter(x=>x.id!==ev.id)}))}>Remove</button></div>)}</section><section className="panel side-panel"><h3><Plus size={17}/> Add an event</h3><form className="stack-form" onSubmit={createEvent}><label>What are you doing?<input required value={eventDraft.title} onChange={e=>setEventDraft(v=>({...v,title:e.target.value}))} placeholder="e.g. Meet Ginny after Potions"/></label><label>Date<input type="date" value={eventDraft.date} onChange={e=>setEventDraft(v=>({...v,date:e.target.value}))}/></label><label>Time<input type="time" value={eventDraft.time} onChange={e=>setEventDraft(v=>({...v,time:e.target.value}))}/></label><label>Location<input value={eventDraft.place} onChange={e=>setEventDraft(v=>({...v,place:e.target.value}))}/></label><button className="primary-button">Add to calendar</button></form></section></div>}

      {tab==="social"&&<div className="content-grid"><section className="panel wide-panel"><div className="panel-heading"><div><span className="eyebrow">THE WIZARDING WORLD'S FEED</span><h2>Instagram</h2></div><span className="tag">#hogwarts</span></div><form className="post-composer" onSubmit={addPost}><textarea value={newPost} onChange={e=>setNewPost(e.target.value)} placeholder="Share something with your followers…"/><button className="primary-button">Post</button></form>{data.posts.length===0?<p className="empty">No posts yet. Be the first to share something.</p>:data.posts.map(p=><article className="feed-post" key={p.id}><b>{p.author}</b><small>{p.time}</small><p>{p.text}</p><button className="like-button" onClick={()=>setData(d=>({...d,posts:d.posts.map(x=>x.id===p.id?{...x,likes:x.likes+1}:x)}))}><Heart size={16}/> {p.likes} likes</button></article>)}</section><section className="panel side-panel"><h3>People to follow</h3>{CHARACTERS.slice(0,4).map(c=><div className="follow-row" key={c.id}><div className="avatar small-avatar" style={{background:c.color}}>{c.name[0]}</div><b>{c.name}</b><span>{c.house}</span></div>)}</section></div>}

      {tab==="memories"&&<section className="panel wide-panel"><div className="panel-heading"><div><span className="eyebrow">LITTLE THINGS WORTH KEEPING</span><h2>Memories</h2></div><button className="round-button" onClick={()=>{const title=prompt("Name this memory");if(title)addMemory(title,"A moment you chose to remember.");}}><Plus/></button></div>{data.memories.length===0?<div className="empty-state"><BookHeart size={30}/><h3>Your scrapbook is waiting</h3><p>Save important moments, funny conversations, and milestones here.</p><button className="secondary-button" onClick={()=>addMemory("A new beginning at Hogwarts","The first page of this story.")}>Save your first memory</button></div>:data.memories.map(m=><div className="memory-row" key={m.id}><div className="memory-icon"><Feather/></div><div><b>{m.title}</b><p>{m.detail}</p><small>{m.date}</small></div></div>)}</section>}

      {tab==="hogwarts"&&<div className="locations-grid">{["Great Hall","Gryffindor Common Room","Library","Courtyard","Quidditch Pitch","Potions Dungeon","Greenhouses","Astronomy Tower","Black Lake","Hogsmeade","Hogwarts Grounds","Forbidden Forest"].map((place,i)=><button className="location-card" key={place} onClick={()=>{setEventDraft(v=>({...v,place,title:`Visit ${place}`}));setTab("calendar");setNotice(`${place} selected. Add a visit to your calendar.`)}}><span>{["🏰","🔥","📚","🌿","🏆","⚗️","🌱","🌙","🌊","🏘️","🍂","🌲"][i]}</span><b>{place}</b><small>Plan a visit <ChevronRight size={13}/></small></button>)}</div>}

      {tab==="settings"&&<div className="content-grid"><section className="panel wide-panel"><div className="panel-heading"><div><span className="eyebrow">MAKE IT YOURS</span><h2>Settings</h2></div></div><div className="settings-row"><div><b>Character profile</b><p>Change your name, house, year, and interests.</p></div><button className="secondary-button" onClick={()=>setShowProfile(true)}>Edit profile</button></div><div className="settings-row"><div><b>Save data</b><p>Your progress is saved in this browser on this device.</p></div><button className="secondary-button" onClick={()=>{const blob=new Blob([JSON.stringify(saves,null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="hogwarts-saves.json";a.click();URL.revokeObjectURL(a.href)}}><Save size={15}/> Export saves</button></div><div className="settings-row"><div><b>Clear current save</b><p>Start this slot over. This cannot be undone.</p></div><button className="danger-button" onClick={()=>{if(confirm("Delete this save slot?")){const next={...saves};delete next[slot];setSaves(next);saveAll(next);setData(initialSave());}}}>Reset save</button></div></section><section className="panel side-panel"><h3>About this project</h3><p>An unofficial, fan-made Hogwarts life simulator. Not affiliated with or endorsed by the rights holders.</p><p className="muted">This starter version saves locally. Cloud accounts and cross-device saves require backend setup.</p></section></div>}
    </main>
    {showProfile&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setShowProfile(false)}}><section className="modal"><div className="panel-heading"><div><span className="eyebrow">YOUR WITCH OR WIZARD</span><h2>Character profile</h2></div><button className="icon-button" onClick={()=>setShowProfile(false)}><X/></button></div><div className="stack-form"><label>Name<input value={data.player.name} onChange={e=>updatePlayer("name",e.target.value)}/></label><label>Nickname<input value={data.player.nickname} onChange={e=>updatePlayer("nickname",e.target.value)}/></label><label>Pronouns<input value={data.player.pronouns} onChange={e=>updatePlayer("pronouns",e.target.value)}/></label><label>House<select value={data.player.house} onChange={e=>updatePlayer("house",e.target.value)}>{["Gryffindor","Slytherin","Ravenclaw","Hufflepuff"].map(h=><option key={h}>{h}</option>)}</select></label><label>Year<select value={data.player.year} onChange={e=>updatePlayer("year",e.target.value)}>{["First year","Second year","Third year","Fourth year","Fifth year","Sixth year","Seventh year"].map(y=><option key={y}>{y}</option>)}</select></label><label>Interests<input value={data.player.interests} onChange={e=>updatePlayer("interests",e.target.value)}/></label><button className="primary-button" onClick={()=>setShowProfile(false)}>Save profile</button></div></section></div>}
  </div>;
}