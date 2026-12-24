import {transcribe} from './asr.mjs';
let busy=false,engine;
const status=document.getElementById('status');
function all(store){return new Promise((resolve,reject)=>{const r=indexedDB.open('avr',1);r.onerror=()=>reject(r.error);r.onsuccess=()=>{const db=r.result;const q=db.transaction(store).objectStore(store).getAll();q.onsuccess=()=>{db.close();resolve(q.result)};q.onerror=()=>{db.close();reject(q.error)}}})}
const button=document.createElement('button');button.textContent='Расшифровать запись';const select=document.createElement('select');select.setAttribute('aria-label','Запись для расшифровки');const refresh=document.createElement('button');refresh.textContent='Обновить список';document.getElementById('notes').before(select,refresh,button);
async function load(){const rows=await all('sessions');select.replaceChildren(...rows.filter(s=>s.complete).map(s=>new Option(s.name+' — '+new Date(s.created).toLocaleString(),s.id)))}
refresh.onclick=()=>load().catch(e=>status.textContent=e.message);
button.onclick=async()=>{if(busy)return;busy=true;button.disabled=true;try{const s=(await all('sessions')).find(s=>s.id===select.value&&s.complete);if(!s)throw Error('Выберите завершённую запись');status.textContent='Загрузка локальной модели';engine??=await (await import('./vendor/engine.mjs')).createEngine();const chunks=(await all('chunks')).filter(c=>c.id===s.id).sort((a,b)=>a.n-b.n);status.textContent='Распознавание';const result=await transcribe(new Blob(chunks.map(c=>c.blob),{type:s.mime}),engine);document.getElementById('notes').value=result.text;status.textContent='Расшифровка готова'}catch(e){status.textContent='Ошибка локального ASR: '+e.message}finally{busy=false;button.disabled=false}};
load().catch(()=>{});
