/* ระบบข้อมูลทางหลวงท้องถิ่น — โค้ดหน้าเว็บหลัก (CFG ถูกโหลดจาก loader ใน index.html) */
let TOKEN = localStorage.getItem('rd_token') || '';
let ROLE  = '';
let ROADS = [], FILTERED = [], MAIN_REPAIRS = [], ALL_REPAIRS = [];
let map, layerRoads, layerRepairs, markerIndex = {}, showRepairLayer = true;
let eMap, ePoly, ePoints = [], vHandles = [], mHandles = [];
let drawMode = false, eraseMode = false;
let formMode = 'add', origId = '';
let newFiles = [], curImages = [];
let rMap, rMarker = null, rPoly = null, rRoadLine = null;
let rMode = 'point', rSegTemp = [], rClick = 0;
let curRoad = null, imgB = [], imgA = [];

function $(id){ return document.getElementById(id); }
function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){
  return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function showLoad(t){ $('loadingText').textContent = t||'กำลังทำงาน...'; $('loading').classList.add('show'); }
function hideLoad(){ $('loading').classList.remove('show'); }
function num(v){ const n = Number(v); return isNaN(n)?0:n; }
function fmtNum(v){ return num(v).toLocaleString('th-TH',{maximumFractionDigits:2}); }

function toast(msg,type){
  const c = {ok:'success',err:'danger',warn:'warning',info:'primary'}[type||'info'];
  const el = document.createElement('div');
  el.className = 'toast align-items-center text-white bg-'+c+' border-0 show mb-2 shadow';
  el.innerHTML = '<div class="d-flex"><div class="toast-body small">'+esc(msg)+
    '</div><button class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button></div>';
  $('toastBox').appendChild(el);
  setTimeout(function(){ el.remove(); },4500);
}

function mClick(fn){
  const bs = bootstrap.Offcanvas.getInstance($('menuDrawer'));
  if(bs) bs.hide();
  setTimeout(fn,250);
  return false;
}

function colSurface(n){ const f=CFG.surfaceTypes.filter(function(s){return s.name===n;}); return f.length?f[0].color:'#1976D2'; }
function colRepair(n){ const f=CFG.repairTypes.filter(function(t){return t.name===n;}); return f.length?f[0].color:'#E53935'; }
function badgeRoad(st){
  const m={'ใช้งานดี':'success','ชำรุดเล็กน้อย':'warning text-dark','ชำรุดหนัก':'danger','อยู่ระหว่างซ่อม':'info text-dark'};
  return '<span class="badge badge-status bg-'+(m[st]||'secondary')+'">'+esc(st||'ไม่ระบุ')+'</span>';
}
function badgeRepair(st){
  const m={'เสร็จสิ้น':'success','กำลังดำเนินการ':'primary','รอดำเนินการ':'warning text-dark','ชะลอ/ระงับ':'secondary'};
  return '<span class="badge badge-status bg-'+(m[st]||'secondary')+'">'+esc(st||'-')+'</span>';
}
function hav(a,b){
  const R=6371, tr=Math.PI/180;
  const dLat=(b[0]-a[0])*tr, dLon=(b[1]-a[1])*tr;
  const x=Math.sin(dLat/2)*Math.sin(dLat/2)+Math.cos(a[0]*tr)*Math.cos(b[0]*tr)*Math.sin(dLon/2)*Math.sin(dLon/2);
  return R*2*Math.atan2(Math.sqrt(x),Math.sqrt(1-x));
}
function pathKm(p){ let s=0; for(let i=1;i<p.length;i++) s+=hav(p[i-1],p[i]); return Math.round(s*1000)/1000; }
function iconPin(c){ return L.divIcon({className:'',iconSize:[17,17],iconAnchor:[8,17],html:'<span class="pin" style="background:'+c+'"></span>'}); }
function iconRepair(c){ return L.divIcon({className:'',iconSize:[22,22],iconAnchor:[11,11],html:'<span class="rpin" style="background:'+c+'"><i class="bi bi-tools"></i></span>'}); }

/* ===== ล็อกอิน ===== */
$('btnLogin').onclick = doLogin;
$('passInput').addEventListener('keydown',function(e){ if(e.key==='Enter') doLogin(); });
$('userInput').addEventListener('keydown',function(e){ if(e.key==='Enter') doLogin(); });
$('togglePass').onclick = function(){ const p=$('passInput'); p.type = p.type==='password'?'text':'password'; };

function doLogin(){
  const u = $('userInput').value.trim();
  const p = $('passInput').value.trim();
  if(!p) return loginErr('กรุณากรอกรหัสผ่าน');
  showLoad('กำลังเข้าสู่ระบบ...');
  google.script.run.withSuccessHandler(function(r){
    hideLoad();
    if(!r.ok) return loginErr(r.msg);
    TOKEN=r.token; ROLE=r.role;
    localStorage.setItem('rd_token',TOKEN);
    enterApp(r.msg);
  }).withFailureHandler(function(e){ hideLoad(); loginErr(e.message); })
  .verifyPassword(u,p);
}
function loginErr(m){
  const el=$('loginErr'); el.textContent=m; el.classList.remove('d-none');
  setTimeout(function(){ el.classList.add('d-none'); },4000);
}

function enterApp(msg){
  $('loginScreen').style.display='none';
  $('app').style.display='block';
  const lb={admin:'ผู้ดูแลระบบ',tech:'เจ้าหน้าที่',view:'ผู้ใช้ทั่วไป'};
  $('roleBadge').textContent = lb[ROLE]||ROLE;
  $('roleBadge').className = 'badge rounded-pill '+(ROLE==='admin'?'bg-warning text-dark':(ROLE==='tech'?'bg-light text-dark':'bg-secondary'));
  document.querySelectorAll('.admin-only').forEach(function(el){ el.style.display = ROLE==='admin'?'':'none'; });
  document.querySelectorAll('.admin-tech').forEach(function(el){ el.style.display = (ROLE==='admin'||ROLE==='tech')?'':'none'; });
  if(msg) toast(msg,'ok');
  initMap(); buildOptions(); loadData();
}

function doLogout(){
  google.script.run.logout(TOKEN);
  localStorage.removeItem('rd_token');
  location.reload();
}

(function(){
  $('loginTitle').textContent = CFG.appTitle;
  $('loginSub').textContent   = CFG.orgName+' '+CFG.orgSub;
  $('navTitle').textContent   = CFG.appTitle;
  $('navSub').textContent     = CFG.orgName+' '+CFG.orgSub;
  $('imgMax').textContent     = CFG.maxImages;
  $('verBadge').textContent   = 'v'+CFG.version;
  $('verText').textContent    = 'เวอร์ชัน '+CFG.version;
  if(TOKEN){
    showLoad('กำลังตรวจสอบการเข้าใช้งาน...');
    google.script.run.withSuccessHandler(function(r){
      hideLoad();
      if(r.ok){ ROLE=r.role; enterApp(''); }
      else { localStorage.removeItem('rd_token'); TOKEN=''; }
    }).withFailureHandler(hideLoad).checkSession(TOKEN);
  }
})();

/* ===== แผนที่หลัก ===== */
function initMap(){
  if(map) return;
  map = L.map('map',{zoomControl:true}).setView(CFG.mapCenter,CFG.mapZoom);
  const osm = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; OpenStreetMap'}).addTo(map);
  const sat = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,attribution:'Esri'});
  L.control.layers({'แผนที่ถนน':osm,'ภาพดาวเทียม':sat},null,{position:'topright'}).addTo(map);
  layerRoads = L.layerGroup().addTo(map);
  layerRepairs = L.layerGroup().addTo(map);

  let hs=''; CFG.surfaceTypes.forEach(function(s){ hs+='<div><span class="chip-dot me-1" style="background:'+s.color+'"></span>'+esc(s.name)+'</div>'; });
  $('legendSurface').innerHTML=hs;
  let hr=''; CFG.repairTypes.forEach(function(t){ hr+='<div><span class="chip-dot me-1" style="background:'+t.color+'"></span>'+esc(t.name)+'</div>'; });
  $('legendRepair').innerHTML=hr;

  map.on('click',function(){ $('legendBox').classList.remove('show'); $('fabLegend').classList.remove('on'); });
  setTimeout(function(){ map.invalidateSize(); },300);
}
function toggleLegend(){
  const b=$('legendBox'); b.classList.toggle('show');
  $('fabLegend').classList.toggle('on', b.classList.contains('show'));
}
function toggleRepairLayer(){
  showRepairLayer=!showRepairLayer;
  $('fabRepair').classList.toggle('on',showRepairLayer);
  if(showRepairLayer){ map.addLayer(layerRepairs); toast('แสดงจุดซ่อม '+MAIN_REPAIRS.length+' จุด','info'); }
  else { map.removeLayer(layerRepairs); toast('ซ่อนจุดซ่อมแล้ว','info'); }
}
function fitAll(){
  const b=[];
  FILTERED.forEach(function(r){
    if(r.Path && r.Path.length>1) r.Path.forEach(function(p){ b.push(p); });
    else if(r.Lat && r.Long) b.push([r.Lat,r.Long]);
  });
  if(b.length) map.fitBounds(b,{padding:[30,30],maxZoom:16});
}
function switchPane(which,btn){
  $('paneMap').classList.toggle('active',which==='map');
  $('paneList').classList.toggle('active',which==='list');
  document.querySelectorAll('#mobileTabs .nav-link').forEach(function(b){ b.classList.remove('active'); });
  if(btn) btn.classList.add('active');
  if(which==='map') setTimeout(function(){ map.invalidateSize(); },200);
}

/* ===== โหลดข้อมูล ===== */
function loadData(){
  showLoad('กำลังโหลดข้อมูล...');
  google.script.run.withSuccessHandler(function(r){
    if(!r.ok){ hideLoad(); return toast('โหลดข้อมูลไม่สำเร็จ','err'); }
    ROADS = r.roads||[];
    renderStats(r.stats);
    fillRoadFilter();
    google.script.run.withSuccessHandler(function(rp){
      hideLoad();
      MAIN_REPAIRS = (rp&&rp.repairs)?rp.repairs:[];
      $('stRepair').textContent = MAIN_REPAIRS.length;
      applyFilter();
    }).withFailureHandler(function(){ hideLoad(); MAIN_REPAIRS=[]; applyFilter(); })
    .getRepairs({token:TOKEN,mainOnly:true});
  }).withFailureHandler(function(e){
    hideLoad(); toast(e.message,'err');
    if(String(e.message).indexOf('เซสชัน')>=0) setTimeout(doLogout,1500);
  }).getRoadData(TOKEN);
}

function renderStats(st){
  $('stTotal').textContent = st.total;
  $('stKm').textContent = num(st.totalKm).toFixed(2);
  let h='';
  Object.keys(st.bySurface).forEach(function(k){
    const v=st.bySurface[k];
    if(!v.count) return;
    h+='<span class="surface-chip"><span class="chip-dot" style="background:'+v.color+'"></span>'+
       esc(k)+' <b>'+v.count+'</b> / '+(Math.round(v.km*100)/100)+' กม.</span>';
  });
  $('surfaceChips').innerHTML = h||'<span class="text-muted small">ยังไม่มีข้อมูล</span>';
}

function buildOptions(){
  CFG.villages.forEach(function(v){ $('fVillage').add(new Option(v,v)); $('inVillage').add(new Option(v,v)); });
  CFG.surfaceTypes.forEach(function(s){ $('fSurface').add(new Option(s.name,s.name)); $('inSurface').add(new Option(s.name,s.name)); });
  CFG.statusList.forEach(function(s){ $('fStatus').add(new Option(s,s)); $('inStatus').add(new Option(s,s)); });
  CFG.repairTypes.forEach(function(t){ $('rpType').add(new Option(t.name,t.name)); $('grType').add(new Option(t.name,t.name)); });
  CFG.repairStatus.forEach(function(s){ $('rpStatus').add(new Option(s,s)); });
  CFG.budgetSources.forEach(function(b){ $('rpSource').add(new Option(b,b)); });
  let m=''; CFG.materials.forEach(function(x){ m+='<option value="'+esc(x)+'">'; }); $('matList').innerHTML=m;
  let u=''; CFG.units.forEach(function(x){ u+='<option value="'+esc(x)+'">'; }); $('unitList').innerHTML=u;

  ['fSearch','fVillage','fSurface','fStatus'].forEach(function(id){
    $(id).addEventListener(id==='fSearch'?'input':'change',applyFilter);
  });
  $('inSurface').addEventListener('change',function(){ $('inColor').value = colSurface(this.value); });
  $('inLength').addEventListener('input',function(){ $('inAutoLen').checked=false; });
  $('inId').addEventListener('blur',checkId);
  $('inFiles').addEventListener('change',onRoadFiles);
  $('fileB').addEventListener('change',function(){ onRpFiles('b',this); });
  $('fileA').addEventListener('change',function(){ onRpFiles('a',this); });
  $('btnSave').onclick = saveForm;
  $('fabRepair').classList.add('on');
}

function fillRoadFilter(){
  const s=$('grRoad');
  s.innerHTML='<option value="">ทุกสายทาง</option>';
  ROADS.forEach(function(r){ s.add(new Option(r.ID_Road+' '+r.Road_Name,r.ID_Road)); });
}
function clearFilter(){
  ['fSearch','fVillage','fSurface','fStatus'].forEach(function(id){ $(id).value=''; });
  applyFilter();
}
function applyFilter(){
  const q=$('fSearch').value.trim().toLowerCase();
  const v=$('fVillage').value, s=$('fSurface').value, st=$('fStatus').value;
  FILTERED = ROADS.filter(function(r){
    if(v && r.Village!==v) return false;
    if(s && r.Surface_Type!==s) return false;
    if(st && r.Status!==st) return false;
    if(q){
      const hay=[r.ID_Road,r.Road_Name,r.Village,r.Surface_Type,r.Status,r.Note].join(' ').toLowerCase();
      if(hay.indexOf(q)<0) return false;
    }
    return true;
  });
  renderList(); renderMap();
}
function repairCountOf(id){ return MAIN_REPAIRS.filter(function(x){ return x.ID_Road===id; }).length; }

function renderList(){
  $('listCount').textContent = FILTERED.length;
  $('tabCount').textContent  = FILTERED.length;
  if(!FILTERED.length){
    $('listPane').innerHTML='<div class="text-center text-muted py-5"><i class="bi bi-inbox fs-1 d-block mb-2"></i>ไม่พบข้อมูล</div>';
    return;
  }
  let h='';
  FILTERED.forEach(function(r){
    const c=r.Color||colSurface(r.Surface_Type);
    const rc=repairCountOf(r.ID_Road);
    h+='<div class="card road-card mb-2" style="border-left-color:'+c+'" onclick="openDetail(\''+esc(r.ID_Road).replace(/'/g,"\\'")+'\')">'+
      '<div class="card-body py-2 px-3"><div class="d-flex justify-content-between">'+
        '<div class="flex-grow-1 pe-2">'+
          '<div class="rid">'+esc(r.ID_Road)+'</div>'+
          '<div class="rname">'+esc(r.Road_Name)+'</div>'+
          '<div class="meta mt-1"><i class="bi bi-geo-alt"></i> '+esc(r.Village||'-')+
            ' &nbsp;<i class="bi bi-rulers"></i> '+(r.Length_KM||0)+' กม.'+
            ' &nbsp;<i class="bi bi-arrows"></i> '+(r.Width_M||'-')+' ม.</div>'+
          '<div class="meta"><span class="chip-dot me-1" style="background:'+c+'"></span>'+esc(r.Surface_Type||'-')+'</div>'+
        '</div><div class="text-end">'+badgeRoad(r.Status)+
          (r.Images.length?'<div class="mt-1"><span class="badge bg-light text-dark"><i class="bi bi-image"></i> '+r.Images.length+'</span></div>':'')+
          (r.Doc_URL?'<div class="mt-1"><span class="badge bg-success"><i class="bi bi-folder-fill"></i></span></div>':'')+
          (rc?'<div class="mt-1"><span class="badge bg-danger"><i class="bi bi-tools"></i> '+rc+'</span></div>':'')+
        '</div></div></div></div>';
  });
  $('listPane').innerHTML=h;
}

function renderMap(){
  if(!map) return;
  layerRoads.clearLayers(); layerRepairs.clearLayers(); markerIndex={};
  const bounds=[];
  FILTERED.forEach(function(r){
    const c=r.Color||colSurface(r.Surface_Type);
    if(r.Path && r.Path.length>1){
      const pl=L.polyline(r.Path,{color:c,weight:5,opacity:.85});
      pl.on('click',function(){ openDetail(r.ID_Road); });
      pl.bindTooltip(r.ID_Road+' '+r.Road_Name,{sticky:true});
      pl.addTo(layerRoads);
      r.Path.forEach(function(p){ bounds.push(p); });
    }
    if(r.Lat && r.Long){
      const mk=L.marker([r.Lat,r.Long],{icon:iconPin(c)}).bindTooltip(r.ID_Road+' '+r.Road_Name);
      mk.on('click',function(){ openDetail(r.ID_Road); });
      mk.addTo(layerRoads);
      markerIndex[r.ID_Road]=mk;
      bounds.push([r.Lat,r.Long]);
    }
  });
  const ids={}; FILTERED.forEach(function(r){ ids[r.ID_Road]=true; });
  MAIN_REPAIRS.forEach(function(rp){
    if(!ids[rp.ID_Road]) return;
    const c=colRepair(rp.Repair_Type);
    if(rp.Repair_Mode==='segment' && rp.Segment && rp.Segment.length>1)
      L.polyline(rp.Segment,{color:c,weight:9,opacity:.6}).bindTooltip('ช่วงซ่อม: '+rp.Repair_Type).addTo(layerRepairs);
    if(rp.Lat && rp.Lng)
      L.marker([rp.Lat,rp.Lng],{icon:iconRepair(c)}).bindPopup(repairPopup(rp)).addTo(layerRepairs);
  });
  if(!showRepairLayer) map.removeLayer(layerRepairs);
  if(bounds.length) map.fitBounds(bounds,{padding:[30,30],maxZoom:16});
}

function repairPopup(rp){
  return '<div style="min-width:190px;font-size:.82rem">'+
    '<div class="fw-bold" style="color:'+colRepair(rp.Repair_Type)+'">'+esc(rp.Repair_Type)+'</div>'+
    '<div class="text-muted" style="font-size:.74rem">'+esc(rp.ID_Road)+' '+esc(rp.Road_Name)+'</div><hr class="my-1">'+
    '<div><b>วันที่:</b> '+esc(rp.Repair_Date)+'</div>'+
    '<div><b>งบประมาณ:</b> '+(rp.Budget?fmtNum(rp.Budget)+' บาท':'-')+'</div>'+
    '<div><b>สถานะ:</b> '+esc(rp.Status||'-')+'</div>'+
    (rp.Description?'<div class="mt-1" style="font-size:.76rem">'+esc(rp.Description)+'</div>':'')+
    '<button class="btn btn-sm btn-primary w-100 mt-2 py-0" onclick="openDetail(\''+esc(rp.ID_Road).replace(/'/g,"\\'")+'\')">ดูสายทางนี้</button></div>';
}

function findRoad(id){ const f=ROADS.filter(function(r){ return r.ID_Road===id; }); return f.length?f[0]:null; }

function openDetail(id){
  const r=findRoad(id);
  if(!r) return toast('ไม่พบข้อมูลสายทาง','warn');
  curRoad=r;
  showLoad('กำลังโหลดรายละเอียด...');
  google.script.run.withSuccessHandler(function(res){
    hideLoad(); drawDetail(r,(res&&res.repairs)?res.repairs:[]);
  }).withFailureHandler(function(){ hideLoad(); drawDetail(r,[]); })
  .getRepairs({token:TOKEN,idRoad:id});
}

function drawDetail(r,reps){
  const row=function(l,v){ return '<tr><th class="bg-light" style="width:38%">'+l+'</th><td>'+v+'</td></tr>'; };
  let imgs='<div class="text-muted small mt-2">— ไม่มีรูปภาพ —</div>';
  if(r.Images.length){
    imgs='<div class="thumb-grid mt-2">';
    r.Images.forEach(function(u){ imgs+='<div class="thumb" onclick="bigImage(\''+u.replace(/'/g,"\\'")+'\')"><img src="'+esc(u)+'" loading="lazy" alt="รูป"></div>'; });
    imgs+='</div>';
  }
  const totalBudget = reps.reduce(function(a,x){ return a+num(x.Budget); },0);

  $('tabInfo').innerHTML =
    '<h5 class="fw-bold mb-0">'+esc(r.Road_Name)+'</h5>'+
    '<div class="text-primary mb-2">'+esc(r.ID_Road)+'</div>'+
    '<table class="table table-sm table-bordered align-middle" style="font-size:.86rem">'+
      row('หมู่ที่ / หมู่บ้าน',esc(r.Village||'-'))+
      row('ระยะทาง',(r.Length_KM||0)+' กิโลเมตร')+
      row('ความกว้างถนน',(r.Width_M||'-')+' เมตร')+
      row('ประเภทผิวจราจร','<span class="chip-dot me-1" style="background:'+(r.Color||colSurface(r.Surface_Type))+'"></span>'+esc(r.Surface_Type||'-'))+
      row('สภาพการใช้งาน',badgeRoad(r.Status))+
      row('พิกัดจุดเริ่มต้น',(r.Lat||'-')+', '+(r.Long||'-'))+
      row('พิกัดจุดสิ้นสุด',(r.Lat_End||'-')+', '+(r.Long_End||'-'))+
      row('เอกสารประกอบ', r.Doc_URL
        ? '<a href="'+esc(r.Doc_URL)+'" target="_blank" rel="noopener" class="btn btn-sm btn-outline-success py-0 px-2"><i class="bi bi-folder2-open"></i> เปิดโฟลเดอร์หลัก</a>'
        : '<span class="text-muted">ยังไม่มีโฟลเดอร์</span>')+
      row('จำนวนครั้งที่ซ่อม','<b class="text-danger">'+reps.length+'</b> ครั้ง')+
      row('งบประมาณซ่อมสะสม','<b class="text-success">'+fmtNum(totalBudget)+'</b> บาท')+
      row('หมายเหตุ',esc(r.Note||'-'))+
      row('แก้ไขล่าสุด',esc(r.Update_At||'-'))+
    '</table>'+
    '<div class="sec-title mt-3"><i class="bi bi-images me-1"></i>รูปภาพสายทาง ('+r.Images.length+')</div>'+imgs;

  $('dRepCount').textContent = reps.length;
  $('tabRepair').innerHTML = renderRepairTimeline(reps);

  const docBtn=$('btnDocFolder');
  if(r.Doc_URL){
    docBtn.innerHTML='<i class="bi bi-folder2-open"></i> เอกสารประกอบ';
    docBtn.className='btn btn-sm btn-outline-success admin-tech';
  } else {
    docBtn.innerHTML='<i class="bi bi-folder-plus"></i> สร้างโฟลเดอร์เอกสาร';
    docBtn.className='btn btn-sm btn-success admin-tech';
  }
  docBtn.onclick=function(){ openDocCenter(r.ID_Road,!!r.Doc_URL); };

  $('btnNav').onclick=function(){
    let url;
    if(r.Path && r.Path.length>1){
      const a=r.Path[0], b=r.Path[r.Path.length-1];
      url='https://www.google.com/maps/dir/?api=1&destination='+a[0]+','+a[1]+'&waypoints='+b[0]+','+b[1]+'&travelmode=driving';
    } else url='https://www.google.com/maps/dir/?api=1&destination='+r.Lat+','+r.Long+'&travelmode=driving';
    window.open(url,'_blank');
  };
  $('btnZoom').onclick=function(){
    const m=bootstrap.Modal.getInstance($('detailModal')); if(m) m.hide();
    switchPane('map',document.querySelector('#mobileTabs .nav-link'));
    setTimeout(function(){
      if(r.Path && r.Path.length>1) map.fitBounds(r.Path,{padding:[45,45]});
      else if(r.Lat) map.setView([r.Lat,r.Long],17);
      const mk=markerIndex[r.ID_Road]; if(mk) mk.openTooltip();
    },350);
  };
  $('btnAddRepair').onclick=function(){
    const m=bootstrap.Modal.getInstance($('detailModal')); if(m) m.hide();
    setTimeout(function(){ openRepair('add',null,r); },350);
  };
  $('btnRoadReport').onclick=function(){ makeRoadReport(r.ID_Road); };
  $('btnPrintOne').onclick  =function(){ printRoad(r,reps); };
  $('btnEdit').onclick=function(){
    const m=bootstrap.Modal.getInstance($('detailModal')); if(m) m.hide();
    setTimeout(function(){ openForm('edit',r); },350);
  };
  $('btnDel').onclick=function(){ delRoad(r); };

  const el=$('detailModal');
  const inst=bootstrap.Modal.getInstance(el);
  if(inst) inst.show(); else new bootstrap.Modal(el).show();
}

/* ===== ศูนย์เอกสารสายทาง ===== */
const DOC_ICONS = {
  '1-เอกสารขออนุญาต':{i:'bi-file-earmark-check-fill',c:'#1E88E5'},
  '2-เอกสารแบบแปลน' :{i:'bi-rulers',c:'#8E24AA'},
  '3-ภาพถ่าย'        :{i:'bi-camera-fill',c:'#43A047'},
  '4-เอกสารอื่นๆ'    :{i:'bi-folder-fill',c:'#FB8C00'}
};

function openDocCenter(idRoad,hasFolder){
  if(!hasFolder) return makeDocFolders(idRoad);
  showLoad('กำลังเปิดศูนย์เอกสาร...');
  google.script.run.withSuccessHandler(function(res){
    hideLoad();
    if(!res.ok){
      if(res.needCreate) return makeDocFolders(idRoad);
      return toast(res.msg,'err');
    }
    renderDocCenter(res);
  }).withFailureHandler(function(e){ hideLoad(); toast(e.message,'err'); })
  .getRoadDocFolders({token:TOKEN,idRoad:idRoad});
}

function makeDocFolders(idRoad){
  showLoad('กำลังสร้างโฟลเดอร์เอกสาร 4 หมวด...');
  google.script.run.withSuccessHandler(function(res){
    hideLoad();
    if(!res.ok) return toast(res.msg,'err');
    toast(res.msg, res.shareMode==='private'?'warn':'ok');
    renderDocCenter(res);
    loadData();
  }).withFailureHandler(function(e){ hideLoad(); toast(e.message,'err'); })
  .createRoadDocFolder({token:TOKEN,idRoad:idRoad});
}

function renderDocCenter(res){
  $('docRoadName').textContent = res.roadName||'-';
  $('docRoadId').textContent   = res.idRoad||'-';
  $('docMainLink').href        = res.url;
  let h='<div class="row g-2">';
  (res.subs||[]).forEach(function(s){
    const ic = DOC_ICONS[s.name]||{i:'bi-folder-fill',c:'#607D8B'};
    h+='<div class="col-12 col-md-6"><div class="card doc-card h-100"><div class="card-body p-3">'+
       '<div class="d-flex align-items-center mb-2">'+
         '<i class="bi '+ic.i+' fs-4 me-2" style="color:'+ic.c+'"></i>'+
         '<div class="fw-bold" style="font-size:.9rem">'+esc(s.name)+'</div></div>'+
       '<div class="d-flex gap-1">'+
         '<a href="'+esc(s.url)+'" target="_blank" rel="noopener" class="btn btn-sm btn-success flex-fill">'+
           '<i class="bi bi-box-arrow-up-right"></i> เปิด / อัปโหลด</a>'+
         '<button class="btn btn-sm btn-outline-secondary" title="คัดลอกลิงก์" onclick="copyDocLink(\''+s.url+'\')">'+
           '<i class="bi bi-clipboard"></i></button>'+
       '</div></div></div></div>';
  });
  $('docBody').innerHTML = h+'</div>';
  const el=$('docModal');
  const inst=bootstrap.Modal.getInstance(el);
  if(inst) inst.show(); else new bootstrap.Modal(el).show();
}

function copyDocLink(url){
  const ta=document.createElement('textarea');
  ta.value=url; ta.style.position='fixed'; ta.style.opacity='0';
  document.body.appendChild(ta); ta.select();
  try{ document.execCommand('copy'); toast('คัดลอกลิงก์แล้ว นำไปวางในเบราว์เซอร์ได้เลย','ok'); }
  catch(e){ toast('คัดลอกไม่สำเร็จ','err'); }
  ta.remove();
}

/* ===== ประวัติงานซ่อม ===== */
function renderRepairTimeline(reps){
  if(!reps.length)
    return '<div class="text-center text-muted py-5"><i class="bi bi-tools fs-1 d-block mb-2"></i>ยังไม่มีประวัติการซ่อมบำรุง'+
      ((ROLE==='admin'||ROLE==='tech')?'<div class="mt-3"><button class="btn btn-success btn-sm" onclick="quickAddRepair()"><i class="bi bi-plus-lg"></i> บันทึกงานซ่อมแรก</button></div>':'')+'</div>';

  const total=reps.reduce(function(a,x){ return a+num(x.Budget); },0);
  let h='<div class="alert alert-light border py-2 small mb-3"><b>สรุป:</b> ซ่อมทั้งหมด <b class="text-danger">'+reps.length+
    '</b> ครั้ง · งบประมาณรวม <b class="text-success">'+fmtNum(total)+'</b> บาท · ซ่อมล่าสุด <b>'+esc(reps[0].Repair_Date)+'</b></div>';

  reps.forEach(function(rp){
    const c=colRepair(rp.Repair_Type);
    let mats='';
    if(rp.Materials && rp.Materials.length){
      mats='<div class="mt-2"><div class="small fw-bold text-secondary mb-1"><i class="bi bi-box-seam"></i> วัสดุที่ใช้</div>'+
        '<table class="table table-sm table-bordered mb-0" style="font-size:.76rem">';
      rp.Materials.forEach(function(m){
        mats+='<tr><td>'+esc(m.Material_Name)+'</td><td class="text-end" style="width:80px">'+fmtNum(m.Quantity)+'</td><td style="width:70px">'+esc(m.Unit||'')+'</td></tr>';
      });
      mats+='</table></div>';
    }
    let pics='';
    if(rp.Before_Images.length || rp.After_Images.length){
      pics='<div class="row g-2 mt-2">';
      if(rp.Before_Images.length){
        pics+='<div class="col-6"><div class="small fw-bold text-danger mb-1">ก่อนซ่อม ('+rp.Before_Images.length+')</div><div class="thumb-grid">';
        rp.Before_Images.forEach(function(u){ pics+='<div class="thumb" onclick="bigImage(\''+u.replace(/'/g,"\\'")+'\')"><img src="'+esc(u)+'" loading="lazy" alt="ก่อน"></div>'; });
        pics+='</div></div>';
      }
      if(rp.After_Images.length){
        pics+='<div class="col-6"><div class="small fw-bold text-success mb-1">หลังซ่อม ('+rp.After_Images.length+')</div><div class="thumb-grid">';
        rp.After_Images.forEach(function(u){ pics+='<div class="thumb" onclick="bigImage(\''+u.replace(/'/g,"\\'")+'\')"><img src="'+esc(u)+'" loading="lazy" alt="หลัง"></div>'; });
        pics+='</div></div>';
      }
      pics+='</div>';
    }
    h+='<div class="card rp-item mb-3" style="border-left-color:'+c+'"><div class="card-body py-2 px-3">'+
      '<div class="d-flex justify-content-between align-items-start flex-wrap gap-1">'+
        '<div><div class="rp-type" style="color:'+c+'">'+esc(rp.Repair_Type)+'</div>'+
        '<div class="rp-date"><i class="bi bi-calendar3"></i> '+esc(rp.Repair_Date)+' · '+esc(rp.Repair_ID)+'</div></div>'+
        '<div class="text-end">'+badgeRepair(rp.Status)+
          (rp.Show_Main?' <span class="badge bg-info text-dark"><i class="bi bi-pin-map-fill"></i></span>':'')+'</div></div>'+
      '<div class="mt-2" style="font-size:.85rem">'+esc(rp.Description||'-')+'</div>'+
      '<div class="row g-1 mt-1" style="font-size:.78rem">'+
        '<div class="col-6 col-md-3"><span class="text-muted">งบประมาณ:</span> <b>'+(rp.Budget?fmtNum(rp.Budget):'-')+'</b> บาท</div>'+
        '<div class="col-6 col-md-3"><span class="text-muted">แหล่งงบ:</span> '+esc(rp.Budget_Source||'-')+'</div>'+
        '<div class="col-6 col-md-3"><span class="text-muted">ความยาว:</span> '+(rp.Length_M?fmtNum(rp.Length_M)+' ม.':'-')+'</div>'+
        '<div class="col-6 col-md-3"><span class="text-muted">พื้นที่:</span> '+(rp.Area_SQM?fmtNum(rp.Area_SQM)+' ตร.ม.':'-')+'</div>'+
        '<div class="col-6 col-md-3"><span class="text-muted">ผู้ดำเนินการ:</span> '+esc(rp.Contractor||'-')+'</div>'+
        '<div class="col-6 col-md-3"><span class="text-muted">ผู้ควบคุมงาน:</span> '+esc(rp.Supervisor||'-')+'</div>'+
      '</div>'+mats+pics+
      ((ROLE==='admin'||ROLE==='tech')?
        '<div class="mt-2 d-flex gap-1 flex-wrap">'+
        '<button class="btn btn-sm btn-outline-primary py-0 px-2" onclick="openRepair(\'edit\',\''+esc(rp.Repair_ID)+'\')"><i class="bi bi-pencil"></i> แก้ไข</button>'+
        '<button class="btn btn-sm btn-outline-info py-0 px-2" onclick="toggleMain(\''+esc(rp.Repair_ID)+'\')"><i class="bi bi-pin-map"></i> '+(rp.Show_Main?'ซ่อนจากหน้าหลัก':'ปักหน้าหลัก')+'</button>'+
        (ROLE==='admin'?'<button class="btn btn-sm btn-outline-danger py-0 px-2" onclick="delRepair(\''+esc(rp.Repair_ID)+'\')"><i class="bi bi-trash"></i> ลบ</button>':'')+
        '</div>':'')+
      '</div></div>';
  });
  return h;
}

function quickAddRepair(){
  const m=bootstrap.Modal.getInstance($('detailModal')); if(m) m.hide();
  setTimeout(function(){ openRepair('add',null,curRoad); },350);
}
function bigImage(u){ $('bigImg').src=u; new bootstrap.Modal($('imgModal')).show(); }

function delRoad(r){
  if(!confirm('ยืนยันการลบสายทาง\n'+r.ID_Road+' '+r.Road_Name+'\n\nข้อมูลจะย้ายไปถังขยะ')) return;
  showLoad('กำลังลบ...');
  google.script.run.withSuccessHandler(function(res){
    hideLoad(); toast(res.msg,res.ok?'ok':'err');
    if(res.ok){ const m=bootstrap.Modal.getInstance($('detailModal')); if(m) m.hide(); loadData(); }
  }).withFailureHandler(function(e){ hideLoad(); toast(e.message,'err'); })
  .deleteRoad({token:TOKEN,id:r.ID_Road});
}

function delRepair(repId){
  if(!confirm('ยืนยันการลบงานซ่อม '+repId+' ?')) return;
  showLoad('กำลังลบ...');
  google.script.run.withSuccessHandler(function(res){
    hideLoad(); toast(res.msg,res.ok?'ok':'err');
    if(res.ok){
      const id=curRoad?curRoad.ID_Road:'';
      loadData();
      if(id) setTimeout(function(){ openDetail(id); },900);
    }
  }).withFailureHandler(function(e){ hideLoad(); toast(e.message,'err'); })
  .deleteRepair({token:TOKEN,repairId:repId});
}

function makeRoadReport(id){
  showLoad('กำลังสร้างไฟล์รายงาน...');
  google.script.run.withSuccessHandler(function(res){
    hideLoad();
    if(!res.ok) return toast(res.msg,'err');
    window.open(res.sheetUrl,'_blank');
    toast('สร้างไฟล์รายงานเรียบร้อย','ok');
  }).withFailureHandler(function(e){ hideLoad(); toast(e.message,'err'); })
  .createRoadReportSheet({token:TOKEN,idRoad:id});
}

/* ===== ฟอร์มงานซ่อม ===== */
function openRepair(mode,repId,roadObj){
  if(roadObj) curRoad=roadObj;
  if(!curRoad) return toast('กรุณาเปิดจากหน้ารายละเอียดสายทาง','warn');
  $('rpTitle').innerHTML='<i class="bi bi-tools me-1"></i>'+(mode==='edit'?'แก้ไขงานซ่อมบำรุง':'บันทึกงานซ่อมบำรุง');
  $('rpRoadLabel').textContent=curRoad.Road_Name;
  $('rpRoadSub').textContent=curRoad.ID_Road+' · '+(curRoad.Village||'-')+' · '+(curRoad.Length_KM||0)+' กม.';
  $('rpId').value='';
  $('rpDate').value=new Date().toISOString().substring(0,10);
  $('rpType').selectedIndex=0; $('rpStatus').selectedIndex=0; $('rpSource').selectedIndex=0;
  ['rpDesc','rpBudget','rpContractor','rpSupervisor','rpLat','rpLng','rpLen','rpArea'].forEach(function(id){ $(id).value=''; });
  $('rpShowMain').checked=true;
  imgB=[]; imgA=[]; renderRpImg();
  $('matBody').innerHTML=''; addMatRow();
  rMode='point'; $('mdPoint').checked=true; setRpTip();

  new bootstrap.Modal($('repairModal')).show();

  if(mode==='edit' && repId){
    showLoad('กำลังโหลดข้อมูลงานซ่อม...');
    google.script.run.withSuccessHandler(function(res){
      hideLoad();
      const f=(res.repairs||[]).filter(function(x){ return x.Repair_ID===repId; });
      if(!f.length) return toast('ไม่พบข้อมูลงานซ่อม','err');
      setTimeout(function(){ initRepairMap(); fillRepair(f[0]); },350);
    }).withFailureHandler(function(e){ hideLoad(); toast(e.message,'err'); })
    .getRepairs({token:TOKEN,idRoad:curRoad.ID_Road});
  } else {
    setTimeout(function(){
      initRepairMap();
      if(curRoad.Lat && curRoad.Long) setRpPoint([curRoad.Lat,curRoad.Long],false);
    },350);
  }
}

function fillRepair(d){
  $('rpId').value=d.Repair_ID;
  if(d.Repair_DateISO) $('rpDate').value=d.Repair_DateISO;
  $('rpType').value=d.Repair_Type||'';
  $('rpStatus').value=d.Status||'';
  $('rpDesc').value=d.Description||'';
  $('rpBudget').value=d.Budget||'';
  $('rpSource').value=d.Budget_Source||'';
  $('rpContractor').value=d.Contractor||'';
  $('rpSupervisor').value=d.Supervisor||'';
  $('rpShowMain').checked=d.Show_Main!==false;
  $('rpLen').value=d.Length_M||'';
  $('rpArea').value=d.Area_SQM||'';
  rMode=d.Repair_Mode==='segment'?'segment':'point';
  if(rMode==='segment') $('mdSeg').checked=true; else $('mdPoint').checked=true;
  setRpTip();
  if(rMode==='segment' && d.Segment && d.Segment.length>1) setRpSegment(d.Segment,false);
  else if(d.Lat && d.Lng) setRpPoint([d.Lat,d.Lng],false);
  imgB=(d.Before_Images||[]).slice(); imgA=(d.After_Images||[]).slice(); renderRpImg();
  $('matBody').innerHTML='';
  if(d.Materials && d.Materials.length) d.Materials.forEach(function(m){ addMatRow(m.Material_Name,m.Quantity,m.Unit); });
  else addMatRow();
}

function initRepairMap(){
  if(!rMap){
    rMap=L.map('repairMap').setView(CFG.mapCenter,CFG.mapZoom);
    const o=L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19}).addTo(rMap);
    const s=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:19});
    L.control.layers({'ถนน':o,'ดาวเทียม':s},null,{position:'topright'}).addTo(rMap);
    rMap.on('click',onRepairClick);
  }
  rMap.invalidateSize();
  if(rRoadLine){ rMap.removeLayer(rRoadLine); rRoadLine=null; }
  if(rMarker){ rMap.removeLayer(rMarker); rMarker=null; }
  if(rPoly){ rMap.removeLayer(rPoly); rPoly=null; }
  if(curRoad.Path && curRoad.Path.length>1){
    rRoadLine=L.polyline(curRoad.Path,{color:'#546E7A',weight:7,opacity:.55}).bindTooltip('แนวสายทาง '+curRoad.ID_Road).addTo(rMap);
    rMap.fitBounds(curRoad.Path,{padding:[25,25],maxZoom:17});
  } else if(curRoad.Lat) rMap.setView([curRoad.Lat,curRoad.Long],16);
  setTimeout(function(){ rMap.invalidateSize(); },200);
}

function setRpMode(m){
  rMode=m; rClick=0; rSegTemp=[]; setRpTip();
  if(rPoly){ rMap.removeLayer(rPoly); rPoly=null; }
  if(rMarker){ rMap.removeLayer(rMarker); rMarker=null; }
  $('rpLat').value=''; $('rpLng').value='';
}
function setRpTip(){
  $('rpTip').innerHTML = rMode==='point'
    ? '<b>โหมดจุดเดียว:</b> คลิกบนแผนที่เพื่อวางหมุด · ลากหมุดเพื่อย้ายตำแหน่ง · หรือกดปุ่มพิกัดปัจจุบัน'
    : '<b>โหมดช่วงถนน:</b> คลิกจุดเริ่ม แล้วคลิกจุดสิ้นสุด ระบบจะตัดช่วงตามแนวสายทางพร้อมคำนวณความยาวให้';
}
function onRepairClick(e){
  const p=[+e.latlng.lat.toFixed(6),+e.latlng.lng.toFixed(6)];
  if(rMode==='point'){ setRpPoint(p,false); return; }
  if(rClick===0){ rSegTemp=[p]; rClick=1; setRpPoint(p,false); toast('คลิกจุดสิ้นสุดของช่วงถนนต่อ','info'); }
  else {
    rClick=0; rSegTemp.push(p);
    let seg=rSegTemp;
    if(curRoad.Path && curRoad.Path.length>1){
      const s=slicePath(curRoad.Path,rSegTemp[0],rSegTemp[1]);
      if(s.length>1) seg=s;
    }
    setRpSegment(seg,true);
  }
}
function setRpPoint(p,silent){
  $('rpLat').value=p[0]; $('rpLng').value=p[1];
  if(rPoly){ rMap.removeLayer(rPoly); rPoly=null; }
  if(rMarker) rMarker.setLatLng(p);
  else {
    rMarker=L.marker(p,{draggable:true,icon:iconRepair(colRepair($('rpType').value))}).addTo(rMap);
    rMarker.on('drag',function(ev){
      const ll=ev.target.getLatLng();
      $('rpLat').value=+ll.lat.toFixed(6); $('rpLng').value=+ll.lng.toFixed(6);
    });
    rMarker.bindTooltip('ลากเพื่อย้ายตำแหน่ง');
  }
  if(!silent) rMap.setView(p,Math.max(rMap.getZoom(),16));
}
function setRpSegment(pts,calc){
  if(!pts || pts.length<2) return;
  if(rMarker){ rMap.removeLayer(rMarker); rMarker=null; }
  if(rPoly) rMap.removeLayer(rPoly);
  rPoly=L.polyline(pts,{color:colRepair($('rpType').value),weight:8,opacity:.85}).addTo(rMap);
  rMap.fitBounds(pts,{padding:[25,25],maxZoom:17});
  const mid=pts[Math.floor(pts.length/2)];
  $('rpLat').value=mid[0]; $('rpLng').value=mid[1];
  if(calc){
    const m=Math.round(pathKm(pts)*1000);
    $('rpLen').value=m;
    toast('ตัดช่วงถนนแล้ว '+pts.length+' จุด · ยาว '+m+' เมตร','ok');
  }
}
function slicePath(path,a,b){
  let ia=0,ib=0,ma=Infinity,mb=Infinity;
  path.forEach(function(pt,i){
    const da=hav(pt,a), db=hav(pt,b);
    if(da<ma){ ma=da; ia=i; }
    if(db<mb){ mb=db; ib=i; }
  });
  return path.slice(Math.min(ia,ib),Math.max(ia,ib)+1);
}
function rpFromInput(){
  const la=parseFloat($('rpLat').value), ln=parseFloat($('rpLng').value);
  if(isFinite(la)&&isFinite(ln)&&rMap) setRpPoint([la,ln],false);
}
function rpGps(){
  if(!navigator.geolocation) return toast('อุปกรณ์ไม่รองรับ GPS','err');
  showLoad('กำลังอ่านพิกัด GPS...');
  navigator.geolocation.getCurrentPosition(function(pos){
    hideLoad();
    setRpPoint([+pos.coords.latitude.toFixed(6),+pos.coords.longitude.toFixed(6)],false);
    toast('ดึงพิกัดปัจจุบันแล้ว (±'+Math.round(pos.coords.accuracy)+' ม.)','ok');
  },function(err){
    hideLoad();
    toast(err.code===1?'กรุณาอนุญาตสิทธิ์ตำแหน่งในเบราว์เซอร์':'อ่านพิกัดไม่สำเร็จ','err');
  },{enableHighAccuracy:true,timeout:15000});
}
function rpClear(){
  if(rMarker){ rMap.removeLayer(rMarker); rMarker=null; }
  if(rPoly){ rMap.removeLayer(rPoly); rPoly=null; }
  $('rpLat').value=''; $('rpLng').value=''; $('rpLen').value='';
  rClick=0; rSegTemp=[];
}
function rpFit(){
  if(curRoad.Path && curRoad.Path.length>1) rMap.fitBounds(curRoad.Path,{padding:[25,25]});
  else if(curRoad.Lat) rMap.setView([curRoad.Lat,curRoad.Long],16);
}
function addMatRow(name,qty,unit){
  const tr=document.createElement('tr');
  tr.innerHTML='<td><input class="form-control form-control-sm mat-n" list="matList" placeholder="ชื่อวัสดุ" value="'+esc(name||'')+'"></td>'+
    '<td><input type="number" step="any" class="form-control form-control-sm mat-q" value="'+esc(qty==null?'':qty)+'"></td>'+
    '<td><input class="form-control form-control-sm mat-u" list="unitList" placeholder="หน่วย" value="'+esc(unit||'')+'"></td>'+
    '<td class="text-center"><button class="btn btn-sm btn-outline-danger py-0 px-1" onclick="this.closest(\'tr\').remove()">&times;</button></td>';
  $('matBody').appendChild(tr);
}
function onRpFiles(which,input){
  const files=Array.prototype.slice.call(input.files||[]);
  if(!files.length) return;
  showLoad('กำลังย่อขนาดรูป '+files.length+' รูป...');
  let done=0;
  files.forEach(function(f){
    resizeImage(f,1600,0.8,function(d){
      (which==='b'?imgB:imgA).push({name:f.name,mimeType:'image/jpeg',data:d});
      done++;
      if(done===files.length){ hideLoad(); renderRpImg(); }
    });
  });
  input.value='';
}
function renderRpImg(){
  const mk=function(arr,w){
    let h='';
    arr.forEach(function(f,i){
      const src=(typeof f==='string')?f:f.data;
      const isNew=(typeof f!=='string');
      h+='<div class="thumb"><img src="'+esc(src)+'" alt="รูป" onclick="bigImage(\''+String(src).replace(/'/g,"\\'")+'\')">'+
         (isNew?'<span class="badge bg-success tag">ใหม่</span>':'')+
         '<button class="btn btn-danger btn-sm rm" onclick="rmRpImg(\''+w+'\','+i+')">&times;</button></div>';
    });
    return h||'<div class="text-muted small">— ไม่มีรูป —</div>';
  };
  $('prevB').innerHTML=mk(imgB,'b');
  $('prevA').innerHTML=mk(imgA,'a');
  $('cntB').textContent=imgB.length;
  $('cntA').textContent=imgA.length;
}
function rmRpImg(w,i){ (w==='b'?imgB:imgA).splice(i,1); renderRpImg(); }

function saveRepairForm(){
  const date=$('rpDate').value, type=$('rpType').value;
  const desc=$('rpDesc').value.trim();
  const lat=$('rpLat').value, lng=$('rpLng').value;
  if(!date) return toast('กรุณาระบุวันที่ซ่อม','warn');
  if(!type) return toast('กรุณาเลือกประเภทงานซ่อม','warn');
  if(!desc) return toast('กรุณากรอกรายละเอียดการซ่อม','warn');
  if(!lat||!lng) return toast('กรุณาปักหมุดตำแหน่งจุดซ่อมบนแผนที่','warn');

  const mats=[];
  document.querySelectorAll('#matBody tr').forEach(function(tr){
    const n=tr.querySelector('.mat-n').value.trim();
    if(!n) return;
    mats.push({Material_Name:n,Quantity:tr.querySelector('.mat-q').value,Unit:tr.querySelector('.mat-u').value.trim()});
  });

  let seg=[];
  if(rMode==='segment' && rPoly)
    seg=rPoly.getLatLngs().map(function(ll){ return [+ll.lat.toFixed(6),+ll.lng.toFixed(6)]; });

  const finish=function(bUrls,aUrls){
    const data={
      Repair_ID:$('rpId').value, ID_Road:curRoad.ID_Road, Road_Name:curRoad.Road_Name,
      Repair_Date:date, Repair_Type:type, Description:desc, Repair_Mode:rMode,
      Lat:lat, Lng:lng,
      Lat_End:seg.length?seg[seg.length-1][0]:'', Lng_End:seg.length?seg[seg.length-1][1]:'',
      Segment:seg, Length_M:$('rpLen').value, Area_SQM:$('rpArea').value,
      Budget:$('rpBudget').value, Budget_Source:$('rpSource').value,
      Contractor:$('rpContractor').value.trim(), Supervisor:$('rpSupervisor').value.trim(),
      Status:$('rpStatus').value, Before_Images:bUrls, After_Images:aUrls,
      Show_Main:$('rpShowMain').checked, Materials:mats
    };
    showLoad('กำลังบันทึกข้อมูลงานซ่อม...');
    google.script.run.withSuccessHandler(function(res){
      hideLoad(); toast(res.msg,res.ok?'ok':'err');
      if(res.ok){ bootstrap.Modal.getInstance($('repairModal')).hide(); loadData(); }
    }).withFailureHandler(function(e){ hideLoad(); toast(e.message,'err'); })
    .saveRepair({token:TOKEN,mode:$('rpId').value?'edit':'add',data:data});
  };

  const oldB=imgB.filter(function(x){ return typeof x==='string'; });
  const oldA=imgA.filter(function(x){ return typeof x==='string'; });
  const newB=imgB.filter(function(x){ return typeof x!=='string'; });
  const newA=imgA.filter(function(x){ return typeof x!=='string'; });
  if(!newB.length && !newA.length) return finish(oldB,oldA);

  showLoad('กำลังอัปโหลดรูปภาพ...');
  const upload=function(files,phase,cb){
    if(!files.length) return cb([]);
    google.script.run.withSuccessHandler(function(res){ cb(res.ok?res.urls:[]); })
      .withFailureHandler(function(){ toast('อัปโหลดรูปบางส่วนไม่สำเร็จ','warn'); cb([]); })
      .uploadRepairImages({token:TOKEN,repairId:curRoad.ID_Road,phase:phase,files:files});
  };
  upload(newB,'before',function(bu){
    upload(newA,'after',function(au){ hideLoad(); finish(oldB.concat(bu),oldA.concat(au)); });
  });
}

function toggleMain(repId){
  showLoad('กำลังปรับการแสดงหมุด...');
  google.script.run.withSuccessHandler(function(res){
    hideLoad(); toast(res.msg,res.ok?'ok':'err');
    if(res.ok){
      const id=curRoad?curRoad.ID_Road:'';
      loadData();
      if(id) setTimeout(function(){ openDetail(id); },900);
    }
  }).withFailureHandler(function(e){ hideLoad(); toast(e.message,'err'); })
  .toggleShowMain({token:TOKEN,repairId:repId});
}

/* ===== จัดการผู้ใช้ ===== */
function openUserModal(){
  showLoad('กำลังโหลดข้อมูลผู้ใช้...');
  google.script.run.withSuccessHandler(function(res){
    hideLoad();
    renderUserTable(res.users||[]);
    resetUserForm();
    const el=$('userModal');
    const inst=bootstrap.Modal.getInstance(el);
    if(inst) inst.show(); else new bootstrap.Modal(el).show();
  }).withFailureHandler(function(e){ hideLoad(); toast(e.message,'err'); })
  .getUsers(TOKEN);
}
function renderUserTable(list){
  const lb={admin:'Admin',tech:'Technician',view:'View'};
  let h='<div class="table-responsive"><table class="table table-sm table-hover align-middle" style="font-size:.84rem">'+
    '<thead class="table-light"><tr><th>Username</th><th>ชื่อ-นามสกุล</th><th>สิทธิ์</th><th class="text-end">จัดการ</th></tr></thead><tbody>';
  list.forEach(function(u){
    h+='<tr><td><b>'+esc(u.username)+'</b></td><td>'+esc(u.name||'-')+'</td>'+
       '<td><span class="badge bg-'+(u.role==='admin'?'warning text-dark':(u.role==='tech'?'success':'secondary'))+'">'+(lb[u.role]||u.role)+'</span></td>'+
       '<td class="text-end">'+
       '<button class="btn btn-sm btn-outline-primary py-0 px-2 me-1" onclick="editUser(\''+esc(u.username)+'\',\''+esc(u.name||'')+'\',\''+esc(u.role)+'\')"><i class="bi bi-pencil"></i></button>'+
       (u.username!=='admin'?'<button class="btn btn-sm btn-outline-danger py-0 px-2" onclick="delUser(\''+esc(u.username)+'\')"><i class="bi bi-trash"></i></button>':'')+
       '</td></tr>';
  });
  $('userTableBody').innerHTML=h+'</tbody></table></div>';
}
function editUser(u,name,role){
  $('uEditMode').value='edit';
  $('uName').value=u; $('uName').disabled=true;
  $('uPass').value=''; $('uPass').placeholder='เว้นว่าง = ไม่เปลี่ยนรหัส';
  $('uDisplay').value=name;
  $('uRole').value=role;
  $('userFormTitle').textContent='แก้ไขผู้ใช้: '+u;
}
function resetUserForm(){
  $('uEditMode').value='add';
  $('uName').value=''; $('uName').disabled=false;
  $('uPass').value=''; $('uPass').placeholder='รหัสผ่าน';
  $('uDisplay').value=''; $('uRole').value='view';
  $('userFormTitle').textContent='เพิ่มผู้ใช้งานใหม่';
}
function saveUserForm(){
  const data={username:$('uName').value,password:$('uPass').value,name:$('uDisplay').value,role:$('uRole').value};
  showLoad('กำลังบันทึกข้อมูลผู้ใช้...');
  google.script.run.withSuccessHandler(function(res){
    hideLoad(); toast(res.msg,res.ok?'ok':'err');
    if(res.ok) openUserModal();
  }).withFailureHandler(function(e){ hideLoad(); toast(e.message,'err'); })
  .saveUser({token:TOKEN,mode:$('uEditMode').value,data:data});
}
function delUser(u){
  if(!confirm('ยืนยันการลบบัญชีผู้ใช้ '+u+' ?')) return;
  showLoad('กำลังลบ...');
  google.script.run.withSuccessHandler(function(res){
    hideLoad(); toast(res.msg,res.ok?'ok':'err');
    if(res.ok) openUserModal();
  }).withFailureHandler(function(e){ hideLoad(); toast(e.message,'err'); })
  .deleteUser({token:TOKEN,username:u});
}

/* ===== ทะเบียนงานซ่อม ===== */
function openGlobalRepairs(){
  showLoad('กำลังโหลดทะเบียนงานซ่อม...');
  google.script.run.withSuccessHandler(function(res){
    hideLoad();
    ALL_REPAIRS=res.repairs||[];
    grRender(ALL_REPAIRS);
    new bootstrap.Modal($('grModal')).show();
  }).withFailureHandler(function(e){ hideLoad(); toast(e.message,'err'); })
  .getRepairs({token:TOKEN});
}
function grFilter(){
  const q=$('grQ').value.trim().toLowerCase();
  const t=$('grType').value, r=$('grRoad').value;
  grRender(ALL_REPAIRS.filter(function(x){
    if(t && x.Repair_Type!==t) return false;
    if(r && x.ID_Road!==r) return false;
    if(q){
      const hay=[x.Repair_ID,x.ID_Road,x.Road_Name,x.Repair_Type,x.Description,x.Contractor,x.Supervisor].join(' ').toLowerCase();
      if(hay.indexOf(q)<0) return false;
    }
    return true;
  }));
}
function grRender(list){
  const total=list.reduce(function(a,x){ return a+num(x.Budget); },0);
  const len=list.reduce(function(a,x){ return a+num(x.Length_M); },0);
  $('grSummary').innerHTML='<b>พบ '+list.length+' รายการ</b> · งบประมาณรวม <b class="text-success">'+
    fmtNum(total)+'</b> บาท · ความยาวที่ซ่อมรวม <b>'+fmtNum(len)+'</b> เมตร';
  if(!list.length){
    $('grBody').innerHTML='<div class="text-center text-muted py-5"><i class="bi bi-inbox fs-1 d-block mb-2"></i>ไม่พบข้อมูลงานซ่อม</div>';
    return;
  }
  let h='<div class="table-responsive"><table class="table table-sm table-hover align-middle" style="font-size:.82rem">'+
    '<thead class="table-success"><tr><th>วันที่</th><th>สายทาง</th><th>ประเภทงาน</th><th>รายละเอียด</th>'+
    '<th class="text-end">งบ (บาท)</th><th>สถานะ</th><th></th></tr></thead><tbody>';
  list.forEach(function(rp){
    h+='<tr><td class="text-nowrap">'+esc(rp.Repair_Date)+'</td>'+
      '<td><div class="fw-bold" style="font-size:.76rem">'+esc(rp.ID_Road)+'</div>'+
      '<div class="text-muted" style="font-size:.72rem">'+esc(rp.Road_Name)+'</div></td>'+
      '<td><span class="chip-dot me-1" style="background:'+colRepair(rp.Repair_Type)+'"></span>'+esc(rp.Repair_Type)+'</td>'+
      '<td style="max-width:250px">'+esc(rp.Description||'-')+'</td>'+
      '<td class="text-end">'+(rp.Budget?fmtNum(rp.Budget):'-')+'</td>'+
      '<td>'+badgeRepair(rp.Status)+'</td>'+
      '<td class="text-end"><button class="btn btn-sm btn-outline-primary py-0 px-2" onclick="grOpen(\''+esc(rp.ID_Road).replace(/'/g,"\\'")+'\')">เปิด</button></td></tr>';
  });
  $('grBody').innerHTML=h+'</tbody></table></div>';
}
function grOpen(id){
  const m=bootstrap.Modal.getInstance($('grModal')); if(m) m.hide();
  setTimeout(function(){ openDetail(id); },350);
}

/* ===== สถิติ ===== */
function openStats(){
  showLoad('กำลังคำนวณสถิติ...');
  google.script.run.withSuccessHandler(function(res){
    hideLoad();
    const st=res.stats||{byType:{},bySource:{},byRoad:{},total:0,totalBudget:0,totalLength:0};
    const reps=res.repairs||[];
    let h='<div class="row g-2 mb-3">'+
      statBox('จำนวนงานซ่อม',st.total+' ครั้ง','primary')+
      statBox('งบประมาณรวม',fmtNum(st.totalBudget)+' บาท','success')+
      statBox('ความยาวซ่อมรวม',fmtNum(st.totalLength)+' ม.','info')+'</div>';

    h+='<div class="sec-title">แยกตามประเภทงานซ่อม</div><div class="table-responsive mb-3">'+
      '<table class="table table-sm table-bordered" style="font-size:.82rem"><thead class="table-light">'+
      '<tr><th>ประเภทงานซ่อม</th><th class="text-center">ครั้ง</th><th class="text-end">งบประมาณ (บาท)</th></tr></thead><tbody>';
    Object.keys(st.byType).forEach(function(k){
      h+='<tr><td><span class="chip-dot me-1" style="background:'+st.byType[k].color+'"></span>'+esc(k)+'</td>'+
         '<td class="text-center">'+st.byType[k].count+'</td><td class="text-end">'+fmtNum(st.byType[k].budget)+'</td></tr>';
    });
    h+='</tbody></table></div>';

    h+='<div class="sec-title">แยกตามแหล่งงบประมาณ</div><div class="table-responsive mb-3">'+
      '<table class="table table-sm table-bordered" style="font-size:.82rem"><thead class="table-light">'+
      '<tr><th>แหล่งงบประมาณ</th><th class="text-center">ครั้ง</th><th class="text-end">งบประมาณ (บาท)</th></tr></thead><tbody>';
    Object.keys(st.bySource).forEach(function(k){
      h+='<tr><td>'+esc(k)+'</td><td class="text-center">'+st.bySource[k].count+'</td>'+
         '<td class="text-end">'+fmtNum(st.bySource[k].budget)+'</td></tr>';
    });
    h+='</tbody></table></div>';

    const rk=Object.keys(st.byRoad).map(function(k){
      return {id:k,name:st.byRoad[k].name,c:st.byRoad[k].count,b:st.byRoad[k].budget};
    }).sort(function(a,b){ return b.c-a.c; }).slice(0,10);
    h+='<div class="sec-title">10 สายทางที่ซ่อมบ่อยที่สุด</div><div class="table-responsive mb-3">'+
      '<table class="table table-sm table-bordered" style="font-size:.82rem"><thead class="table-light">'+
      '<tr><th>สายทาง</th><th class="text-center">ครั้ง</th><th class="text-end">งบสะสม (บาท)</th></tr></thead><tbody>';
    rk.forEach(function(x){
      h+='<tr><td><b>'+esc(x.id)+'</b><br><span class="text-muted" style="font-size:.74rem">'+esc(x.name||'')+'</span></td>'+
         '<td class="text-center">'+x.c+'</td><td class="text-end">'+fmtNum(x.b)+'</td></tr>';
    });
    h+='</tbody></table></div>';

    const mSum={};
    reps.forEach(function(r){
      (r.Materials||[]).forEach(function(m){
        const k=(m.Material_Name||'-')+'|'+(m.Unit||'');
        mSum[k]=(mSum[k]||0)+num(m.Quantity);
      });
    });
    const mk=Object.keys(mSum).sort(function(a,b){ return mSum[b]-mSum[a]; });
    h+='<div class="sec-title">สรุปการใช้วัสดุ</div><div class="table-responsive">'+
      '<table class="table table-sm table-bordered" style="font-size:.82rem"><thead class="table-light">'+
      '<tr><th>รายการวัสดุ</th><th class="text-end">ปริมาณรวม</th><th>หน่วย</th></tr></thead><tbody>';
    if(mk.length) mk.forEach(function(k){
      const p=k.split('|');
      h+='<tr><td>'+esc(p[0])+'</td><td class="text-end">'+fmtNum(mSum[k])+'</td><td>'+esc(p[1])+'</td></tr>';
    });
    else h+='<tr><td colspan="3" class="text-center text-muted">ยังไม่มีข้อมูลวัสดุ</td></tr>';
    h+='</tbody></table></div>';

    $('statBody').innerHTML=h;
    new bootstrap.Modal($('statModal')).show();
  }).withFailureHandler(function(e){ hideLoad(); toast(e.message,'err'); })
  .getRepairs({token:TOKEN});
}
function statBox(label,val,color){
  return '<div class="col-4"><div class="card border-0 shadow-sm h-100"><div class="card-body p-2 text-center">'+
    '<div class="fw-bold text-'+color+'" style="font-size:1rem">'+val+'</div>'+
    '<div class="text-muted" style="font-size:.7rem">'+label+'</div></div></div></div>';
}
function makeSummaryReport(){
  showLoad('กำลังสร้างไฟล์รายงานสรุป...');
  google.script.run.withSuccessHandler(function(res){
    hideLoad();
    if(!res.ok) return toast(res.msg,'err');
    window.open(res.sheetUrl,'_blank');
    toast('สร้างรายงานสรุปเรียบร้อย','ok');
  }).withFailureHandler(function(e){ hideLoad(); toast(e.message,'err'); })
  .createSummaryReport({token:TOKEN});
}

/* ===== ฟอร์มสายทาง ===== */
function openForm(mode,r){
  formMode=mode; origId='';
  newFiles=[]; curImages=[]; ePoints=[];
  $('formTitle').textContent = mode==='add'?'เพิ่มข้อมูลสายทางใหม่':'แก้ไขข้อมูลสายทาง';
  $('idMsg').textContent='';
  ['inId','inName','inLength','inWidth','inLat','inLng','inLatEnd','inLngEnd','inNote','inPathText','inImgUrl']
    .forEach(function(id){ $(id).value=''; });
  $('inVillage').selectedIndex=0; $('inSurface').selectedIndex=0; $('inStatus').selectedIndex=0;
  $('inColor').value=colSurface($('inSurface').value);
  $('inAutoLen').checked=true; $('inFiles').value='';
  setDraw(false); setErase(false);

  if(mode==='edit' && r){
    origId=r.ID_Road;
    $('inId').value=r.ID_Road; $('inName').value=r.Road_Name;
    $('inVillage').value=r.Village||'';
    $('inSurface').value=r.Surface_Type||'';
    $('inColor').value=r.Color||colSurface(r.Surface_Type);
    $('inLength').value=r.Length_KM||''; $('inWidth').value=r.Width_M||'';
    $('inLat').value=r.Lat||''; $('inLng').value=r.Long||'';
    $('inLatEnd').value=r.Lat_End||''; $('inLngEnd').value=r.Long_End||'';
    $('inNote').value=r.Note||'';
    $('inAutoLen').checked=false;
    if(CFG.statusList.indexOf(r.Status)>=0) $('inStatus').value=r.Status;
    curImages=(r.Images||[]).slice();
    ePoints=(r.Path||[]).map(function(p){ return [Number(p[0]),Number(p[1])]; });
  }
  renderImgPreview();
  new bootstrap.Modal($('formModal')).show();
  setTimeout(initEditMap,400);
}

function initEditMap(){
  if(!eMap){
    eMap=L.map('editMap').setView(CFG.mapCenter,CFG.mapZoom);
    const o=L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19}).addTo(eMap);
    const s=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:19});
    L.control.layers({'ถนน':o,'ดาวเทียม':s},null,{position:'topright'}).addTo(eMap);
    eMap.on('click',function(e){
      if(!drawMode) return;
      ePoints.push([+e.latlng.lat.toFixed(6),+e.latlng.lng.toFixed(6)]);
      refreshDraw();
    });
  }
  eMap.invalidateSize();
  refreshDraw(true);
  setTimeout(function(){ eMap.invalidateSize(); },200);
}

function refreshDraw(fit){
  if(!eMap) return;
  vHandles.forEach(function(m){ eMap.removeLayer(m); }); vHandles=[];
  mHandles.forEach(function(m){ eMap.removeLayer(m); }); mHandles=[];
  if(ePoly){ eMap.removeLayer(ePoly); ePoly=null; }
  const c=$('inColor').value||'#1976D2';
  if(ePoints.length>1) ePoly=L.polyline(ePoints,{color:c,weight:6,opacity:.9}).addTo(eMap);

  ePoints.forEach(function(p,i){
    (function(idx){
      const isS=idx===0, isE=(idx===ePoints.length-1 && ePoints.length>1);
      const col=isS?'#2E7D32':(isE?'#C62828':c);
      const mk=L.marker(p,{draggable:true,zIndexOffset:700,
        icon:L.divIcon({className:'',iconSize:[15,15],iconAnchor:[7,7],
          html:'<span class="v-handle" style="background:'+col+'"></span>'})}).addTo(eMap);
      mk.bindTooltip(isS?'จุดเริ่มต้น':(isE?'จุดสิ้นสุด':'จุดที่ '+(idx+1)));
      mk.on('drag',function(ev){
        const ll=ev.target.getLatLng();
        ePoints[idx]=[+ll.lat.toFixed(6),+ll.lng.toFixed(6)];
        if(ePoly) ePoly.setLatLngs(ePoints);
      });
      mk.on('dragend',function(){ refreshDraw(); });
      mk.on('click',function(){ if(eraseMode) removePoint(idx); });
      vHandles.push(mk);
    })(i);
  });

  for(let i=1;i<ePoints.length;i++){
    (function(idx){
      const a=ePoints[idx-1], b=ePoints[idx];
      const mid=[(a[0]+b[0])/2,(a[1]+b[1])/2];
      const mk=L.marker(mid,{draggable:true,zIndexOffset:500,
        icon:L.divIcon({className:'',iconSize:[11,11],iconAnchor:[5,5],
          html:'<span class="m-handle" style="background:'+c+'"></span>'})}).addTo(eMap);
      let ins=false;
      mk.on('dragstart',function(){ ePoints.splice(idx,0,mid.slice()); ins=true; });
      mk.on('drag',function(ev){
        if(!ins) return;
        const ll=ev.target.getLatLng();
        ePoints[idx]=[+ll.lat.toFixed(6),+ll.lng.toFixed(6)];
        if(ePoly) ePoly.setLatLngs(ePoints);
      });
      mk.on('dragend',function(){ ins=false; refreshDraw(); });
      mHandles.push(mk);
    })(i);
  }

  if(fit && ePoints.length>1) eMap.fitBounds(ePoints,{padding:[25,25],maxZoom:17});
  else if(fit && ePoints.length===1) eMap.setView(ePoints[0],17);

  $('ptCount').textContent=ePoints.length;
  $('inPathText').value=ePoints.map(function(p){ return p[0]+', '+p[1]; }).join('\n');
  if(ePoints.length){
    $('inLat').value=ePoints[0][0]; $('inLng').value=ePoints[0][1];
    if(ePoints.length>1){
      const l=ePoints[ePoints.length-1];
      $('inLatEnd').value=l[0]; $('inLngEnd').value=l[1];
    }
  }
  if($('inAutoLen').checked && ePoints.length>1) $('inLength').value=pathKm(ePoints);
}

function removePoint(i){
  if(ePoints.length<=2) return toast('ต้องเหลืออย่างน้อย 2 จุด','warn');
  ePoints.splice(i,1); refreshDraw();
}
function toggleDraw(){ setDraw(!drawMode); }
function setDraw(on){
  drawMode=on;
  if(on && eraseMode) setErase(false);
  const b=$('btnDraw');
  b.innerHTML = on?'<i class="bi bi-pause-fill"></i> หยุดวาด':'<i class="bi bi-pencil-fill"></i> วาด';
  b.classList.toggle('btn-warning',!on);
  b.classList.toggle('btn-danger',on);
  if(eMap) eMap.getContainer().style.cursor = on?'crosshair':'';
}
function toggleErase(){ setErase(!eraseMode); }
function setErase(on){
  eraseMode=on;
  if(on && drawMode) setDraw(false);
  $('btnErase').classList.toggle('btn-outline-dark',!on);
  $('btnErase').classList.toggle('btn-danger',on);
}
function undoPoint(){ ePoints.pop(); refreshDraw(); }
function clearPoints(){ if(confirm('ล้างพิกัดทั้งหมด?')){ ePoints=[]; refreshDraw(); } }

function applyPathText(){
  const pts=[];
  $('inPathText').value.split('\n').forEach(function(l){
    const m=l.replace(/[()\[\]]/g,'').split(/[, \t]+/).filter(String);
    if(m.length>=2){
      const a=parseFloat(m[0]), b=parseFloat(m[1]);
      if(isFinite(a)&&isFinite(b)) pts.push([a,b]);
    }
  });
  if(!pts.length) return toast('ไม่พบพิกัดที่ถูกต้อง','warn');
  ePoints=pts; refreshDraw(true);
  toast('ใช้พิกัด '+pts.length+' จุดเรียบร้อย','ok');
}
function useGps(){
  if(!navigator.geolocation) return toast('อุปกรณ์ไม่รองรับ GPS','err');
  showLoad('กำลังอ่าน GPS...');
  navigator.geolocation.getCurrentPosition(function(pos){
    hideLoad();
    ePoints.push([+pos.coords.latitude.toFixed(6),+pos.coords.longitude.toFixed(6)]);
    refreshDraw(true);
    toast('เพิ่มพิกัดปัจจุบันแล้ว','ok');
  },function(){ hideLoad(); toast('อ่าน GPS ไม่สำเร็จ','err'); },{enableHighAccuracy:true,timeout:15000});
}
function snapAll(){
  if(ePoints.length<2) return toast('ต้องมีอย่างน้อย 2 จุด','warn');
  if(ePoints.length>25) return toast('จุดมากเกินไป (สูงสุด 25 จุด)','warn');
  showLoad('กำลังดัดเส้นเกาะถนนจริง...');
  const url='https://router.project-osrm.org/route/v1/driving/'+
    ePoints.map(function(p){ return p[1]+','+p[0]; }).join(';')+'?overview=full&geometries=geojson';
  fetch(url).then(function(r){ return r.json(); }).then(function(j){
    hideLoad();
    if(j.code!=='Ok' || !j.routes || !j.routes.length) return toast('ไม่พบแนวถนนในระบบแผนที่','warn');
    const pts=j.routes[0].geometry.coordinates.map(function(c){ return [+c[1].toFixed(6),+c[0].toFixed(6)]; });
    const out=[pts[0]];
    for(let i=1;i<pts.length-1;i++) if(hav(out[out.length-1],pts[i])*1000>=3) out.push(pts[i]);
    out.push(pts[pts.length-1]);
    ePoints=out; refreshDraw(true);
    toast('เกาะถนนเรียบร้อย '+out.length+' จุด · '+pathKm(out)+' กม.','ok');
  }).catch(function(){ hideLoad(); toast('เชื่อมต่อบริการเส้นทางไม่ได้','err'); });
}
function checkId(){
  const id=$('inId').value.trim();
  if(!id){ $('idMsg').innerHTML=''; return; }
  google.script.run.withSuccessHandler(function(r){
    $('idMsg').innerHTML = r.duplicate
      ? '<span class="text-danger"><i class="bi bi-x-circle-fill"></i> '+esc(r.msg)+'</span>'
      : '<span class="text-success"><i class="bi bi-check-circle-fill"></i> ใช้รหัสนี้ได้</span>';
  }).checkDuplicateId({token:TOKEN,id:id,originalId:origId});
}
function onRoadFiles(e){
  const files=Array.prototype.slice.call(e.target.files||[]);
  const room=CFG.maxImages-(curImages.length+newFiles.length);
  if(room<=0){ e.target.value=''; return toast('ครบ '+CFG.maxImages+' รูปแล้ว','warn'); }
  const use=files.slice(0,room);
  showLoad('กำลังย่อขนาดรูป...');
  let done=0;
  use.forEach(function(f){
    resizeImage(f,1600,0.82,function(d){
      newFiles.push({name:f.name,mimeType:'image/jpeg',data:d});
      done++;
      if(done===use.length){ hideLoad(); renderImgPreview(); }
    });
  });
  e.target.value='';
}
function resizeImage(file,maxSide,q,cb){
  const rd=new FileReader();
  rd.onload=function(ev){
    const img=new Image();
    img.onload=function(){
      let w=img.width,h=img.height;
      if(Math.max(w,h)>maxSide){ const s=maxSide/Math.max(w,h); w=Math.round(w*s); h=Math.round(h*s); }
      const cv=document.createElement('canvas'); cv.width=w; cv.height=h;
      cv.getContext('2d').drawImage(img,0,0,w,h);
      cb(cv.toDataURL('image/jpeg',q));
    };
    img.src=ev.target.result;
  };
  rd.readAsDataURL(file);
}
function addImgUrl(){
  const u=$('inImgUrl').value.trim();
  if(!u) return;
  if(curImages.length+newFiles.length>=CFG.maxImages) return toast('ครบจำนวนรูปแล้ว','warn');
  curImages.push(u); $('inImgUrl').value='';
  renderImgPreview();
}
function renderImgPreview(){
  let h='';
  curImages.forEach(function(u,i){
    h+='<div class="thumb"><img src="'+esc(u)+'" alt="รูป" onclick="bigImage(\''+u.replace(/'/g,"\\'")+'\')">'+
       '<button class="btn btn-danger btn-sm rm" onclick="rmImg(0,'+i+')">&times;</button></div>';
  });
  newFiles.forEach(function(f,i){
    h+='<div class="thumb"><img src="'+f.data+'" alt="ใหม่"><span class="badge bg-success tag">ใหม่</span>'+
       '<button class="btn btn-danger btn-sm rm" onclick="rmImg(1,'+i+')">&times;</button></div>';
  });
  $('imgPreview').innerHTML = h||'<div class="text-muted small">ยังไม่มีรูปภาพ</div>';
  $('imgCount').textContent = curImages.length+newFiles.length;
}
function rmImg(t,i){ if(t===0) curImages.splice(i,1); else newFiles.splice(i,1); renderImgPreview(); }

function saveForm(){
  const id=$('inId').value.trim();
  if(!id) return toast('กรุณากรอกรหัสสายทาง','warn');
  if(!$('inName').value.trim()) return toast('กรุณากรอกชื่อสายทาง','warn');
  if(!$('inLat').value || !$('inLng').value) return toast('กรุณาระบุพิกัดจุดเริ่มต้น','warn');
  if(curImages.length+newFiles.length < CFG.minImages)
    return toast('ต้องมีรูปภาพอย่างน้อย '+CFG.minImages+' รูป','warn');

  const finish=function(imgs){
    const data={
      ID_Road:id, Road_Name:$('inName').value.trim(), Village:$('inVillage').value,
      Length_KM:$('inLength').value, Surface_Type:$('inSurface').value, Width_M:$('inWidth').value,
      Lat:$('inLat').value, Long:$('inLng').value,
      Lat_End:$('inLatEnd').value, Long_End:$('inLngEnd').value,
      Images:imgs, Status:$('inStatus').value, Path:ePoints,
      Line_Color:$('inColor').value, Note:$('inNote').value.trim(), Active:true
    };
    showLoad('กำลังบันทึกข้อมูล...');
    google.script.run.withSuccessHandler(function(res){
      hideLoad(); toast(res.msg,res.ok?'ok':'err');
      if(res.ok){ bootstrap.Modal.getInstance($('formModal')).hide(); loadData(); }
    }).withFailureHandler(function(e){ hideLoad(); toast(e.message,'err'); })
    .saveRoad({token:TOKEN,mode:formMode,originalId:origId,data:data});
  };

  if(newFiles.length){
    showLoad('กำลังอัปโหลดรูป '+newFiles.length+' รูป...');
    google.script.run.withSuccessHandler(function(res){
      hideLoad();
      if(!res.ok) return toast('อัปโหลดรูปไม่สำเร็จ','err');
      finish(curImages.concat(res.urls));
    }).withFailureHandler(function(){ hideLoad(); toast('อัปโหลดรูปไม่สำเร็จ','err'); })
    .uploadImages({token:TOKEN,roadId:id,files:newFiles});
  } else finish(curImages.slice());
}

/* ===== ถังขยะ / ประวัติ / Export ===== */
function openTrash(){
  showLoad('กำลังโหลดถังขยะ...');
  google.script.run.withSuccessHandler(function(r){
    hideLoad();
    if(!r.items.length) $('trashBody').innerHTML='<div class="text-center text-muted py-4">ถังขยะว่าง</div>';
    else {
      let h='<div class="table-responsive"><table class="table table-sm table-hover" style="font-size:.84rem">'+
        '<thead class="table-light"><tr><th>รหัส</th><th>ชื่อสายทาง</th><th>ลบเมื่อ</th><th></th></tr></thead><tbody>';
      r.items.forEach(function(it){
        h+='<tr><td>'+esc(it.ID_Road)+'</td><td>'+esc(it.Road_Name)+'</td><td>'+esc(it.Deleted_At)+'</td>'+
           '<td class="text-end"><button class="btn btn-sm btn-success py-0 px-2" onclick="restore('+it._trashRow+')">กู้คืน</button></td></tr>';
      });
      $('trashBody').innerHTML=h+'</tbody></table></div>';
    }
    new bootstrap.Modal($('trashModal')).show();
  }).withFailureHandler(function(e){ hideLoad(); toast(e.message,'err'); }).getTrash(TOKEN);
}
function restore(row){
  showLoad('กำลังกู้คืน...');
  google.script.run.withSuccessHandler(function(res){
    hideLoad(); toast(res.msg,res.ok?'ok':'err');
    if(res.ok){ bootstrap.Modal.getInstance($('trashModal')).hide(); loadData(); }
  }).withFailureHandler(function(e){ hideLoad(); toast(e.message,'err'); })
  .restoreRoad({token:TOKEN,trashRow:row});
}
function openLogs(){
  showLoad('กำลังโหลดประวัติ...');
  google.script.run.withSuccessHandler(function(r){
    hideLoad();
    let h='<div class="table-responsive"><table class="table table-sm table-striped" style="font-size:.8rem">'+
      '<thead class="table-dark"><tr><th>เวลา</th><th>รายการ</th><th>รหัส</th><th>รายละเอียด</th><th>ผู้ทำ</th></tr></thead><tbody>';
    (r.logs||[]).forEach(function(l){
      h+='<tr><td class="text-nowrap">'+esc(l.time)+'</td><td><span class="badge bg-secondary">'+esc(l.action)+'</span></td>'+
         '<td>'+esc(l.id)+'</td><td>'+esc(l.detail)+'</td><td>'+esc(l.user)+'</td></tr>';
    });
    $('logBody').innerHTML=h+'</tbody></table></div>';
    new bootstrap.Modal($('logModal')).show();
  }).withFailureHandler(function(e){ hideLoad(); toast(e.message,'err'); }).getLogs(TOKEN);
}
function doExportCsv(){
  showLoad('กำลังสร้างไฟล์ CSV...');
  google.script.run.withSuccessHandler(function(r){
    hideLoad();
    const blob=new Blob(['\uFEFF'+r.content],{type:'text/csv;charset=utf-8;'});
    const a=document.createElement('a');
    a.href=URL.createObjectURL(blob); a.download=r.filename;
    document.body.appendChild(a); a.click(); a.remove();
    toast('ดาวน์โหลด CSV เรียบร้อย','ok');
  }).withFailureHandler(function(e){ hideLoad(); toast(e.message,'err'); }).exportCsv(TOKEN);
}
function doExportExcel(){
  showLoad('กำลังสร้างไฟล์ Excel...');
  google.script.run.withSuccessHandler(function(r){
    hideLoad();
    if(!r.ok) return toast('สร้างไฟล์ไม่สำเร็จ','err');
    window.open(r.xlsxUrl,'_blank');
    toast('สร้างไฟล์ Excel เรียบร้อย','ok');
  }).withFailureHandler(function(e){ hideLoad(); toast(e.message,'err'); }).exportExcel(TOKEN);
}

/* ===== พิมพ์ ===== */
function prtHead(sub){
  return '<div class="prt-head"><h4>'+esc(CFG.orgName)+'</h4><div>'+esc(CFG.orgSub)+'</div>'+
    '<div style="margin-top:4px;font-weight:600">'+esc(sub)+'</div></div>';
}
function prtSign(){
  return '<div class="prt-sign">ลงชื่อ ....................................................... ผู้สำรวจ/ผู้บันทึกข้อมูล<br>'+
    '( ....................................................... )<br>ตำแหน่ง .......................................................<br>'+
    'วันที่ '+new Date().toLocaleDateString('th-TH',{day:'numeric',month:'long',year:'numeric'})+'</div>';
}
function printRoad(r,reps){
  const row=function(l,v){ return '<tr><th style="width:28%">'+l+'</th><td>'+v+'</td></tr>'; };
  const imgs = r.Images.length
    ? '<div class="prt-imgs">'+r.Images.map(function(u){ return '<img src="'+esc(u)+'" alt="รูป">'; }).join('')+'</div>' : '';
  let rp='';
  if(reps && reps.length){
    rp='<div style="margin-top:16px;font-weight:700">ประวัติการซ่อมบำรุง</div>'+
      '<table class="prt-table"><thead><tr><th style="width:6%">ที่</th><th style="width:13%">วันที่</th>'+
      '<th style="width:20%">ประเภทงานซ่อม</th><th style="width:31%">รายละเอียด</th>'+
      '<th style="width:14%">งบ (บาท)</th><th style="width:16%">วัสดุที่ใช้</th></tr></thead><tbody>';
    reps.forEach(function(x,i){
      const m=(x.Materials||[]).map(function(y){ return y.Material_Name+' '+fmtNum(y.Quantity)+' '+(y.Unit||''); }).join(', ');
      rp+='<tr><td style="text-align:center">'+(i+1)+'</td><td>'+esc(x.Repair_Date)+'</td>'+
          '<td>'+esc(x.Repair_Type)+'</td><td>'+esc(x.Description||'-')+'</td>'+
          '<td style="text-align:right">'+(x.Budget?fmtNum(x.Budget):'-')+'</td><td>'+esc(m||'-')+'</td></tr>';
    });
    const tot=reps.reduce(function(a,x){ return a+num(x.Budget); },0);
    rp+='<tr><th colspan="4" style="text-align:right">รวม '+reps.length+' ครั้ง</th>'+
        '<th style="text-align:right">'+fmtNum(tot)+'</th><th></th></tr></tbody></table>';
  }
  $('printArea').innerHTML = prtHead('รายละเอียดสายทางและประวัติการซ่อมบำรุง')+
    '<table class="prt-table">'+
      row('รหัสสายทาง',esc(r.ID_Road))+row('ชื่อสายทาง',esc(r.Road_Name))+
      row('หมู่ที่ / หมู่บ้าน',esc(r.Village||'-'))+row('ระยะทาง',(r.Length_KM||0)+' กิโลเมตร')+
      row('ความกว้างถนน',(r.Width_M||'-')+' เมตร')+row('ประเภทผิวจราจร',esc(r.Surface_Type||'-'))+
      row('สภาพการใช้งาน',esc(r.Status||'-'))+
      row('พิกัดจุดเริ่มต้น',(r.Lat||'-')+', '+(r.Long||'-'))+
      row('พิกัดจุดสิ้นสุด',(r.Lat_End||'-')+', '+(r.Long_End||'-'))+
      row('โฟลเดอร์เอกสาร',esc(r.Doc_URL||'-'))+
      row('หมายเหตุ',esc(r.Note||'-'))+row('ข้อมูล ณ วันที่',esc(r.Update_At||'-'))+
    '</table>'+imgs+rp+prtSign();
  setTimeout(function(){ window.print(); },700);
}
function printSummary(){
  let rows='';
  FILTERED.forEach(function(r,i){
    rows+='<tr><td style="text-align:center">'+(i+1)+'</td><td>'+esc(r.ID_Road)+'</td><td>'+esc(r.Road_Name)+'</td>'+
      '<td>'+esc(r.Village||'-')+'</td><td style="text-align:right">'+(r.Length_KM||0)+'</td>'+
      '<td style="text-align:right">'+(r.Width_M||'-')+'</td><td>'+esc(r.Surface_Type||'-')+'</td>'+
      '<td>'+esc(r.Status||'-')+'</td></tr>';
  });
  const tot=FILTERED.reduce(function(s,r){ return s+num(r.Length_KM); },0);
  $('printArea').innerHTML = prtHead('บัญชีสายทางหลวงท้องถิ่น')+
    '<table class="prt-table"><thead><tr>'+
    '<th style="width:5%;text-align:center">ลำดับ</th><th style="width:14%">รหัสสายทาง</th>'+
    '<th style="width:24%">ชื่อสายทาง</th><th style="width:16%">หมู่ที่/หมู่บ้าน</th>'+
    '<th style="width:9%">ระยะ(กม.)</th><th style="width:8%">กว้าง(ม.)</th>'+
    '<th style="width:14%">ผิวจราจร</th><th style="width:10%">สภาพ</th></tr></thead><tbody>'+
    rows+'<tr><th colspan="4" style="text-align:right">รวม '+FILTERED.length+' สายทาง</th>'+
    '<th style="text-align:right">'+(Math.round(tot*1000)/1000)+'</th><th colspan="3"></th></tr>'+
    '</tbody></table>'+prtSign();
  setTimeout(function(){ window.print(); },500);
}
