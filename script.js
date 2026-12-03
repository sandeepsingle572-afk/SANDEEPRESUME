const templates = [
  ["Royal Blue","royal","#376ed0"],["Dark Neon","dark","#272d55"],["Golden Elite","gold","#9b7835"],["Modern Glass","purple","#8052a9"],
  ["Creative Wave","purple","#7652bd"],["Minimal Clean","minimal","#596273"],["Tech Future","dark","#167b9a"],["Executive Pro","gold","#856b3a"],
  ["Gradient Style","purple","#8655bd"],["Neon Cyber","dark","#3856a8"],["Classic White","minimal","#426c9e"],["Elegant Black","dark","#8a6c40"],
  ["Purple Dream","purple","#8052a9"],["Green Tech","green","#28785e"],["Red Power","red","#a83c4b"],["Luxury Gold","gold","#9b7835"],
  ["Blue Tech Pro","royal","#2766a8"],["Digital Spark","purple","#7751bd"],["Sky Blue","royal","#4b8dbd"],["Royal Premium","gold","#9b7835"]
];
let selectedTemplate = 0;
let currentPhoto = "";
let profilePhotoData = "";
let savedResumes = JSON.parse(localStorage.getItem("srs_resumes") || "[]");
const $ = (s) => document.querySelector(s);
const toast = (msg) => { const t=$("#toast"); t.textContent=msg; t.classList.add("show"); setTimeout(()=>t.classList.remove("show"),2400); };

function go(page){
  document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id===page));
  document.querySelectorAll(".nav-btn").forEach(b=>b.classList.toggle("active",b.dataset.page===page));
  $("#nav").classList.remove("open");
  if(page==="myresumes") renderSaved();
  if(page==="create") updatePreview();
  window.scrollTo({top:0,behavior:"smooth"});
}
document.querySelectorAll("[data-page]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.page)));
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.go)));
$("#menuToggle").addEventListener("click",()=>$("#nav").classList.toggle("open"));

function renderTemplates(){
  $("#templateGrid").innerHTML=templates.map((t,i)=>`
    <div class="template-card">
      <div class="template-thumb" style="--accent:${t[2]}">
        <div class="thumb-top">${t[0]} <span class="thumb-photo"></span></div>
        <div style="font-size:10px;font-weight:bold">YOUR NAME HERE</div>
        <div class="thumb-line wide"></div><div class="thumb-line"></div>
        <div class="thumb-sub">PROFILE</div><div class="thumb-line wide"></div><div class="thumb-line"></div>
        <div class="thumb-sub">EXPERIENCE</div><div class="thumb-line wide"></div><div class="thumb-line"></div>
        <div class="thumb-sub">SKILLS</div><div class="thumb-line"></div>
      </div>
      <div class="template-meta"><b>${i+1}. ${t[0]}</b><small>Luxury style</small></div>
      <button class="secondary" data-template="${i}">Select Template →</button>
    </div>`).join("");
  document.querySelectorAll("[data-template]").forEach(b=>b.addEventListener("click",()=>{
    selectedTemplate=Number(b.dataset.template); $("#selectedLabel").textContent="Template: "+templates[selectedTemplate][0];
    updatePreview(); toast(templates[selectedTemplate][0]+" selected"); go("create");
  }));
}
function formData(){
  const f=new FormData($("#resumeForm")); const d={};
  ["name","title","email","phone","address","summary","education","experience","skills","projects"].forEach(k=>d[k]=String(f.get(k)||"").trim());
  d.photo=currentPhoto; d.template=selectedTemplate; return d;
}
function updatePreview(data=formData()){
  const p=$("#resumePreview"); p.className="resume-paper theme-"+templates[data.template??selectedTemplate][1];
  const photo=data.photo?`<img class="paper-photo" src="${data.photo}" alt="Profile photo">`:"";
  const esc=s=>String(s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  p.innerHTML=`${photo}<h2>${esc(data.name)||"Your Name"}</h2><div class="paper-title">${esc(data.title)||"Professional Title"}</div>
    <div class="paper-contact">${[data.email,data.phone,data.address].filter(Boolean).map(esc).join(" &nbsp; | &nbsp; ")||"Email | Phone | Address"}</div>
    ${section("Professional Summary",data.summary,esc)}${section("Education",data.education,esc)}
    ${section("Work Experience",data.experience,esc)}${section("Skills",data.skills,esc)}${section("Projects & Certifications",data.projects,esc)}`;
}
function section(title,value,esc){return value?`<h3>${title}</h3><p>${esc(value)}</p>`:"";}
$("#resumePhoto").addEventListener("change",e=>readImage(e.target.files[0],v=>{currentPhoto=v;updatePreview();}));
function readImage(file,cb){if(!file)return;if(!file.type.startsWith("image/")){toast("Please choose an image file");return;}const r=new FileReader();r.onload=()=>cb(r.result);r.readAsDataURL(file);}
$("#resumeForm").addEventListener("input",()=>updatePreview());
$("#previewBtn").addEventListener("click",()=>{updatePreview();toast("Preview updated");});
$("#downloadBtn").addEventListener("click",()=>{updatePreview();window.print();});
$("#resumeForm").addEventListener("submit",e=>{
  e.preventDefault(); const d=formData(); if(!d.name){toast("Please enter your name");return;}
  d.id=Date.now();d.created=new Date().toLocaleString();savedResumes.unshift(d);
  try{localStorage.setItem("srs_resumes",JSON.stringify(savedResumes));toast("Resume saved successfully");}
  catch(err){savedResumes.shift();toast("Storage full. Try a smaller photo.");}
});
function renderSaved(){
  const box=$("#savedList");
  if(!savedResumes.length){box.innerHTML='<div class="glass empty-state">No saved resumes yet. Go to Create Resume to make your first one.</div>';return;}
  box.innerHTML=savedResumes.map(d=>`<div class="glass saved-card"><h3>${safe(d.name)}</h3><p>${safe(d.title||"Resume")} • ${safe(d.created||"")}</p><div class="actions"><button class="primary" data-open="${d.id}">Open / Edit</button><button class="secondary" data-delete="${d.id}">Delete</button></div></div>`).join("");
  box.querySelectorAll("[data-open]").forEach(b=>b.addEventListener("click",()=>{const d=savedResumes.find(x=>x.id==b.dataset.open);loadResume(d);go("create");}));
  box.querySelectorAll("[data-delete]").forEach(b=>b.addEventListener("click",()=>{savedResumes=savedResumes.filter(x=>x.id!=b.dataset.delete);localStorage.setItem("srs_resumes",JSON.stringify(savedResumes));renderSaved();toast("Resume deleted");}));
}
function safe(s){return String(s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function loadResume(d){if(!d)return;Object.keys(d).forEach(k=>{const el=$(`[name="${k}"]`);if(el&&el.type!=="file")el.value=d[k]||"";});currentPhoto=d.photo||"";selectedTemplate=d.template||0;$("#selectedLabel").textContent="Template: "+templates[selectedTemplate][0];updatePreview(d);}
$("#saveProfile").addEventListener("click",()=>{localStorage.setItem("srs_profile_name",$("#profileName").value.trim());if(profilePhotoData)localStorage.setItem("srs_profile_photo",profilePhotoData);toast("Profile saved on this device");});
$("#profilePhoto").addEventListener("change",e=>readImage(e.target.files[0],v=>{profilePhotoData=v;showProfilePhoto(v);}));
function showProfilePhoto(src){$("#profilePreview").innerHTML=src?`<img src="${src}" alt="Profile">`:"S";}
$("#profileName").value=localStorage.getItem("srs_profile_name")||"";
const oldProfile=localStorage.getItem("srs_profile_photo");if(oldProfile)showProfilePhoto(oldProfile);
$("#year").textContent=new Date().getFullYear();
renderTemplates();updatePreview();