// Minimal app logic to render lessons, quiz and project
const state = { lessons: [], quiz: null };

async function loadJSON(path){
  const r = await fetch(path);
  return r.ok ? r.json() : null;
}

function $(sel){return document.querySelector(sel)}
function show(id){document.querySelectorAll('main section').forEach(s=>s.classList.add('hidden')); $(id).classList.remove('hidden')}

async function init(){
  state.lessons = await loadJSON('/lessons/lessons.json') || [];
  state.quiz = await loadJSON('/quizzes/quiz.json') || null;
  renderLessons(); renderResources(); renderCase(); renderProject(); renderQuiz();
}

// Navigation
$('#nav-lessons').addEventListener('click',()=>show('#lessons'))
$('#nav-case').addEventListener('click',()=>show('#case'))
$('#nav-project').addEventListener('click',()=>show('#project'))
$('#nav-quiz').addEventListener('click',()=>show('#quiz'))
$('#nav-resources').addEventListener('click',()=>show('#resources'))

// Lessons
function renderLessons(){
  const el = $('#lessons'); el.innerHTML = '';
  if(!state.lessons.length){ el.innerHTML = '<p>Tidak ada materi. Isi file lessons/lessons.json</p>'; return }
  state.lessons.forEach((l,idx)=>{
    const card = document.createElement('article'); card.className='lesson-card';
    card.innerHTML = `<h3>${l.title}</h3><p>${l.summary}</p><button class="button" data-idx="${idx}">Buka</button>`;
    el.appendChild(card);
  });
  el.querySelectorAll('button[data-idx]').forEach(btn=>btn.addEventListener('click',ev=>openLesson(ev.target.dataset.idx)));
}

function openLesson(idx){
  const l = state.lessons[idx];
  const el = $('#lessons');
  el.innerHTML = `<h2>${l.title}</h2><div>${l.content}</div><p><button class="button" id="back-lessons">Kembali</button></p>`;
  $('#back-lessons').addEventListener('click',renderLessons);
}

// Case study
function renderCase(){
  const el = $('#case');
  el.innerHTML = `
    <h2>Studi Kasus UMKM</h2>
    <p>Gunakan data kasus ini untuk membuat Buyer Persona. Contoh: sebuah warung kopi lokal yang ingin memperluas penjualan online.</p>
    <ol>
      <li>Analisis demografi dan psikografi pelanggan.</li>
      <li>Identifikasi pain points.</li>
      <li>Rancang strategi social listening sederhana.</li>
    </ol>
    <details><summary>Contoh Data (editable)</summary>
      <textarea id="case-data" rows="8">Nama: Kopi Nusantara\nLokasi: Kota kecil\nTarget: Mahasiswa & pekerja kantoran usia 18-35\nMasalah: Tidak ada layanan pesan antar, keterbatasan promosi digital</textarea>
      <p><button class="button" id="save-case">Simpan Analisis</button></p>
    </details>
    <div id="case-saved"></div>
  `;
  $('#save-case').addEventListener('click',()=>{ localStorage.setItem('case-data',$('#case-data').value); $('#case-saved').textContent='Disimpan ke localStorage.'});
}

// Project
function renderProject(){
  const el = $('#project');
  el.innerHTML = `
    <h2>Tugas Proyek (Project-Based Learning)</h2>
    <p>Rancang 1 Buyer Persona lengkap untuk UMKM lokal (maks 2 halaman):</p>
    <ul>
      <li>Nama persona</li>
      <li>Demografi & psikografi</li>
      <li>Pain points & kebutuhan</li>
      <li>Strategi social listening & kanal</li>
      <li>Deliverable: presentasi singkat + rancangan kampanye digital</li>
    </ul>
    <label>Judul proyek<input id="proj-title" type="text"></label>
    <label>Isi proyek<textarea id="proj-body" rows="8"></textarea></label>
    <p><button class="button" id="proj-save">Simpan & Ekspor JSON</button></p>
    <div id="proj-result"></div>
  `;
  $('#proj-save').addEventListener('click',()=>{
    const data = {title:$('#proj-title').value,body:$('#proj-body').value,ts:new Date().toISOString()};
    const key = 'project-'+Date.now();
    localStorage.setItem(key,JSON.stringify(data));
    const blob = new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
    const url = URL.createObjectURL(blob);
    $('#proj-result').innerHTML = `Tersimpan. <a href="${url}" download="project-${Date.now()}.json">Unduh JSON</a> | key: ${key}`;
  });
}

// Quiz
function renderQuiz(){
  const el = $('#quiz');
  if(!state.quiz){ el.innerHTML='<p>Tidak ada kuis. Isi quizzes/quiz.json</p>'; return }
  let html = `<h2>${state.quiz.title}</h2>`;
  state.quiz.questions.forEach((q,i)=>{
    html += `<div class="lesson-card"><p><strong>${i+1}. ${q.q}</strong></p>`;
    q.options.forEach((o,oi)=> html += `<label><input type="radio" name="q${i}" value="${oi}"> ${o}</label><br>`);
    html += `</div>`;
  });
  html += `<p><button class="button" id="submit-quiz">Kirim</button></p><div id="quiz-result"></div>`;
  el.innerHTML = html;
  $('#submit-quiz').addEventListener('click',()=>{
    let score=0; state.quiz.questions.forEach((q,i)=>{
      const val = el.querySelector(`input[name=q${i}]:checked`);
      if(val && parseInt(val.value)===q.correct) score++;
    });
    $('#quiz-result').textContent = `Skor: ${score} / ${state.quiz.questions.length}`;
  });
}

// Resources + LMS instructions
function renderResources(){
  const el = $('#resources');
  el.innerHTML = `
    <h2>Sumber & Integrasi LMS</h2>
    <h3>Integrasi sederhana:</h3>
    <ol>
      <li>Host aplikasi ini (GitHub Pages / Hosting lain) lalu salin URL.</li>
      <li>Di Google Classroom: tambahkan sebagai "Tugas" atau "Materi" dengan link URL.</li>
      <li>Di Moodle: tambahkan "URL" activity atau gunakan iframe di Page/Label.</li>
      <li>SPADA: gunakan link eksternal atau SCORM jika di-convert.</li>
    </ol>
    <h3>Fitur mobile</h3>
    <p>Ini PWA—tambahkan ke layar utama (Add to Home) untuk akses offline (cache dasar).</p>
  `;
}

// register service worker
if('serviceWorker' in navigator){
  navigator.serviceWorker.register('/sw.js').catch(()=>console.log('SW register failed'));
}

init();

