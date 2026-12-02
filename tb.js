(function(){
"use strict";
var SUPABASE_URL="https://cetsxdkoauucxwsbdktl.supabase.co";
var SUPABASE_KEY="sb_publishable_crwxMSen3GDl9BQZfy_QLg_o_uicRCD";
var SUPPORT_EMAIL="support@tallybuck.com"; /* change to your real email */
var db=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);

var ICON={
bell:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 22a2.5 2.5 0 0 0 2.4-1.8H9.6A2.5 2.5 0 0 0 12 22zm7-6.2V11a7 7 0 0 0-5.5-6.84V3.5a1.5 1.5 0 0 0-3 0v.66A7 7 0 0 0 5 11v4.8l-1.7 1.7V19h17.4v-1.5z"/></svg>',
help:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/><path d="M19 20c0 1.5-2 2-5 2"/></svg>',
home:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3 2 12h3v8h5v-5h4v5h5v-8h3z"/></svg>',
clip:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9z"/><path d="M9 12h6M9 16h6"/></svg>',
gift:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 7h-2.2A3 3 0 0 0 12 5.6 3 3 0 0 0 6.2 7H4a1 1 0 0 0-1 1v3h8V7h2v4h8V8a1 1 0 0 0-1-1zM9 7a1 1 0 1 1 2 0H9zm4 0a1 1 0 1 1 2 0h-2zM4 13v7a1 1 0 0 0 1 1h6v-8H4zm9 0v8h6a1 1 0 0 0 1-1v-7h-7z"/></svg>',
wallet:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 6h16a2 2 0 0 1 2 2v1h-6a3 3 0 0 0 0 6h6v1a2 2 0 0 1-2 2H3a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1zm13 5h5v2h-5a1 1 0 0 1 0-2z"/></svg>',
user:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="9.5" r="3.2"/><path d="M5.8 18.4a7.5 7.5 0 0 1 12.4 0"/></svg>'
};

var NAV=[
["dashboard","Home","home"],
["survey","Surveys","clip"],
["referrals","Rewards","gift"],
["withdraw","Wallet","wallet"],
["profile","Profile","user"]
];

function $(id){return document.getElementById(id)}
function esc(v){return String(v==null?"":v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}
function toBucks(d){return Math.round(Number(d||0)*100)}
function fmt(n){return Number(n||0).toLocaleString("en-US")}
function usd(d){return "$"+Number(d||0).toFixed(2)}
function pick(row,keys){
  for(var i=0;i<keys.length;i++){
    var v=row[keys[i]];
    if(v!==undefined&&v!==null&&v!=="")return v;
  }
  return null;
}

function shell(title,active){
  var top=document.createElement("header");
  top.className="tb-top";
  top.innerHTML=
    '<a href="notifications" class="tb-ic" aria-label="Notifications">'+ICON.bell+'<span class="tb-dot" id="tbDot"></span></a>'+
    '<div class="tb-title">'+esc(title)+'</div>'+
    '<button class="tb-ic" id="tbSupport" aria-label="Support">'+ICON.help+'</button>';
  document.body.insertBefore(top,document.body.firstChild);

  var nav=document.createElement("nav");
  nav.className="tb-nav";
  nav.innerHTML=NAV.map(function(i){
    return '<a href="'+i[0]+'"'+(i[0]===active?' class="active"':'')+'>'+ICON[i[2]]+i[1]+'</a>';
  }).join("");
  document.body.appendChild(nav);

  var ov=document.createElement("div");
  ov.className="tb-overlay";
  ov.innerHTML=
    '<div class="tb-sheet"><h3>Support</h3>'+
    '<p>Need help with your account or a payout? Send us a message and we will reply as soon as we can.</p>'+
    '<a class="tb-btn" href="mailto:'+esc(SUPPORT_EMAIL)+'">Email support</a>'+
    '<a class="tb-btn light" href="notifications">View messages</a>'+
    '<button class="tb-btn light" id="tbSheetClose">Close</button></div>';
  document.body.appendChild(ov);

  $("tbSupport").addEventListener("click",function(){ov.classList.add("show")});
  $("tbSheetClose").addEventListener("click",function(){ov.classList.remove("show")});
  ov.addEventListener("click",function(e){if(e.target===ov)ov.classList.remove("show")});
}

async function requireUser(){
  var r=await db.auth.getUser();
  if(r.error||!r.data||!r.data.user){
    window.location.href="login";
    return null;
  }
  return r.data.user;
}

var toastTimer=null;
function toast(title,text,href){
  var old=document.querySelector(".tb-toast");
  if(old)old.remove();
  var el=document.createElement("div");
  el.className="tb-toast";
  el.innerHTML=
    '<div class="tb-toast-icon">T</div><div><small>TallyBuck &bull; now</small><b>'+esc(title)+'</b>'+
    (text?'<span class="msg">'+esc(text)+'</span>':'')+'</div>';
  el.addEventListener("click",function(){
    if(href)window.location.href=href;
    else el.classList.remove("show");
  });
  document.body.appendChild(el);
  requestAnimationFrame(function(){requestAnimationFrame(function(){el.classList.add("show")})});
  if(navigator.vibrate)navigator.vibrate(60);
  clearTimeout(toastTimer);
  toastTimer=setTimeout(function(){
    el.classList.remove("show");
    setTimeout(function(){el.remove()},400);
  },5500);
}

var seen={};
function setDot(n){
  var d=$("tbDot");
  if(!d)return;
  d.style.display=n>0?"flex":"none";
  d.textContent=n>9?"9+":String(n);
}
function announce(row){
  if(!row||seen[row.id])return;
  seen[row.id]=true;
  toast(
    pick(row,["title","subject","heading"])||"New message",
    pick(row,["message","body","content","text"])||"",
    "notifications"
  );
}

async function initNotifications(user){
  async function load(){
    return await db.from("notifications").select("*",{count:"exact"})
      .eq("user_id",user.id).eq("is_read",false).limit(100);
  }
  var first=await load();
  (first.data||[]).forEach(function(r){seen[r.id]=true});
  setDot(first.count||0);

  db.channel("tb-n-"+user.id)
    .on("postgres_changes",
      {event:"INSERT",schema:"public",table:"notifications",filter:"user_id=eq."+user.id},
      async function(p){
        announce(p.new);
        var again=await load();
        setDot(again.count||0);
      })
    .subscribe();

  setInterval(async function(){
    var again=await load();
    (again.data||[]).forEach(announce);
    setDot(again.count||0);
  },30000);
}

window.TB={db:db,$:$,esc:esc,pick:pick,toBucks:toBucks,fmt:fmt,usd:usd,
  shell:shell,requireUser:requireUser,initNotifications:initNotifications,toast:toast,icon:ICON};
})();
