// --- عناصر DOM ---
const calendarBody = document.getElementById('calendarBody');
const monthYear = document.getElementById('monthYear');
const prevMonth = document.getElementById('prevMonth');
const nextMonth = document.getElementById('nextMonth');
const prevYear = document.getElementById('prevYear');
const nextYear = document.getElementById('nextYear');

const panel = document.getElementById('panel');
const form = document.getElementById('form');
const f_date = document.getElementById('f_date');
const f_name = document.getElementById('f_name');
const f_phone = document.getElementById('f_phone');
const f_deposit = document.getElementById('f_deposit');
const f_total = document.getElementById('f_total');
const f_manager = document.getElementById('f_manager');
const f_received = document.getElementById('f_received');
const saveBtn = document.getElementById('saveBtn');
const updateBtn = document.getElementById('updateBtn');
const deleteBtn = document.getElementById('deleteBtn');
const closeBtn = document.getElementById('closeBtn');

// --- متغيرات ---
let viewDate = new Date();
let bookings = {};
const monthNames = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];

// --- تهيئة ---
loadBookings().then(data => { bookings = data; render(); });
attachControls();

// --- دوال ---
function attachControls(){
  prevMonth.addEventListener('click', ()=>{ viewDate.setMonth(viewDate.getMonth()-1); render(); });
  nextMonth.addEventListener('click', ()=>{ viewDate.setMonth(viewDate.getMonth()+1); render(); });
  prevYear.addEventListener('click', ()=>{ viewDate.setFullYear(viewDate.getFullYear()-1); render(); });
  nextYear.addEventListener('click', ()=>{ viewDate.setFullYear(viewDate.getFullYear()+1); render(); });

  closeBtn.addEventListener('click', closePanel);

  form.addEventListener('submit', (e)=> { e.preventDefault(); onSave(); });
  updateBtn.addEventListener('click', onUpdate);
  deleteBtn.addEventListener('click', onDelete);

  document.addEventListener('click', (ev)=>{
    if(!panel.classList.contains('hidden')){
      const inside = panel.contains(ev.target);
      const clickedCell = ev.target.closest('td[data-date]');
      if(!inside && !clickedCell) closePanel();
    }
  });
}

// --- عرض التقويم ---
function render(){
  calendarBody.innerHTML = '';
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  monthYear.textContent = `${monthNames[month]} ${year}`;

  const firstDay = new Date(year, month, 1).getDay();
  const startDate = new Date(year, month, 1 - firstDay);
  let iter = new Date(startDate);

  for(let week=0; week<6; week++){
    const tr = document.createElement('tr');
    for(let d=0; d<7; d++){
      const td = document.createElement('td');
      const dayNum = document.createElement('div');
      dayNum.className = 'day-num';
      dayNum.textContent = iter.getDate();
      td.appendChild(dayNum);
      const iso = toISO(iter);
      td.setAttribute('data-date', iso);

      if(iter.getMonth() !== month) td.classList.add('other-month');
      else td.classList.add('current-month');

      if(iso === toISO(new Date())) td.classList.add('today');

      if(bookings[iso]){
        const dep = Number(bookings[iso].deposit || 0);
        if(dep > 0) td.classList.add('booked-green');
        else td.classList.add('booked-blue');
      }

      const thisISO = iso;
      td.addEventListener('click', ()=>{ selectAndOpen(thisISO); });

      tr.appendChild(td);
      iter.setDate(iter.getDate()+1);
    }
    calendarBody.appendChild(tr);
  }
}

function selectAndOpen(iso){
  document.querySelectorAll('td.selected').forEach(t=> t.classList.remove('selected'));
  const cell = document.querySelector(`td[data-date="${iso}"]`);
  if(cell) cell.classList.add('selected');
  openPanel(iso);
}

function openPanel(iso){
  f_date.value = iso;
  const b = bookings[iso];
  if(b){
    f_name.value = b.tenant_name || '';
    f_phone.value = b.phone || '';
    f_deposit.value = b.deposit ?? '';
    f_total.value = b.total ?? '';
    f_manager.value = b.manager ?? '';
    f_received.value = b.received_from ?? '';
    saveBtn.classList.add('hidden');
    updateBtn.classList.remove('hidden');
    deleteBtn.classList.remove('hidden');
  } else {
    form.reset();
    f_date.value = iso;
    saveBtn.classList.remove('hidden');
    updateBtn.classList.add('hidden');
    deleteBtn.classList.add('hidden');
  }
  panel.classList.remove('hidden');
  panel.setAttribute('aria-hidden','false');
}

function closePanel(){
  panel.classList.add('hidden');
  panel.setAttribute('aria-hidden','true');
  document.querySelectorAll('td.selected').forEach(t=> t.classList.remove('selected'));
}

// --- AJAX ---
async function loadBookings(){
  try{
    const res = await axios.get('backend/get_bookings.php');
    return res.data;
  } catch(err){
    console.error("خطأ في جلب الحجوزات:", err);
    return {};
  }
}

async function onSave(){
  const iso = f_date.value;
  if(!iso || !f_name.value) return alert('اختر التاريخ واسم المستأجر');
  const formData = new FormData(form);

  try{
    const res = await axios.post('backend/save_booking.php', formData);
    if(res.data.status === 'success'){
      alert('تم الحجز ✅');
      bookings = await loadBookings();
      render();
      openPanel(iso);
    } else alert('خطأ: '+res.data.message);
  } catch(err){
    console.error(err);
    alert('فشل الاتصال بالباك اند');
  }
}

function onUpdate(){ onSave(); }

async function onDelete(){
  const iso = f_date.value;
  if(!confirm('تأكيد الحذف؟')) return;
  try{
    const res = await axios.post('backend/delete_booking.php', new URLSearchParams({date: iso}));
    if(res.data.status === 'success'){
      alert('تم الحذف ✅');
      bookings = await loadBookings();
      render();
      closePanel();
    } else alert('خطأ: '+res.data.message);
  } catch(err){
    console.error(err);
    alert('فشل الاتصال بالباك اند');
  }
}

function toISO(d){
  const y = d.getFullYear();
  const m = String(d.getMonth()+1).padStart(2,'0');
  const day = String(d.getDate()).padStart(2,'0');
  return `${y}-${m}-${day}`;
}
