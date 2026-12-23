'use strict';
const csv = document.querySelector('#csv'), status = document.querySelector('#status'), results = document.querySelector('#results'), compare = document.querySelector('#compare');
const sample = 'location,date,tmax_c,precipitation_mm,source\nDemo Coast,2026-07-01,24,2,Synthetic example\nDemo Coast,2026-07-02,25,0,Synthetic example\nDemo Coast,2026-07-03,27,5,Synthetic example\nDemo Inland,2026-07-01,31,0,Synthetic example\nDemo Inland,2026-07-02,33,0,Synthetic example\nDemo Inland,2026-07-03,29,1,Synthetic example';
function make(tag, text, cls) { const el=document.createElement(tag); if(text!==undefined) el.textContent=text; if(cls)el.className=cls; return el; }
function message(text,error=false){status.textContent=text;status.className=error?'error':'';}
async function run(){
    compare.disabled=true; results.replaceChildren(); message('Analyzing observations…');
    try {
        const response=await fetch('/api/compare',{method:'POST',headers:{'Content-Type':'text/csv'},body:csv.value});
        const data=await response.json(); if(!response.ok)throw new Error(data.error||'Unable to compare');
        results.append(make('h2','Observation summary'));
        const grid=make('div',undefined,'grid');
        for(const row of data){
            const card=make('article',undefined,'result');card.append(make('h2',row.location),make('p',row.start+' – '+row.end+' · '+row.observations+' days','small'));
            const measures=[['Mean daily high',row.meanHigh.toFixed(1)+' °C'],['Days ≥ 30 °C',row.hotDays+' / '+row.observations],['Total precipitation',row.rainfall.toFixed(1)+' mm'],['Days < 1 mm',row.dryDays+' / '+row.observations]];
            for(const [name,value] of measures){const metric=make('div',undefined,'metric');metric.append(make('span',name),make('strong',value));card.append(metric);}
            card.append(make('p','Sources: '+row.sources.join('; '),'small'));grid.append(card);
        }
        results.append(grid,make('p','Summary of supplied observations; gaps and different observation periods can distort comparisons.','small'));message(data.length+' location(s) analyzed.');
    }catch(error){message(error.message,true);}finally{compare.disabled=false;}
}
document.querySelector('#sample').addEventListener('click',()=>{csv.value=sample;run();});
document.querySelector('#file').addEventListener('change',async e=>{const file=e.target.files[0];if(!file)return;if(file.size>1000000){message('CSV exceeds 1 MB.',true);return;}try{csv.value=await file.text();message('CSV loaded.');results.replaceChildren();}catch{message('Could not read file.',true);}});
compare.addEventListener('click',run);
csv.value=sample;run();
