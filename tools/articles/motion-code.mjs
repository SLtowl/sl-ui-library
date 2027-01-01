// Keep the full standalone markup in the document. Load other source files only on demand.
export function fileTabs(id,html,copy,lang){
 const files=['index.html','motion.js','example.js','style.css']
 const tabs=files.map((name,i)=>'<button type="button" role="tab" id="'+id+'-file-'+i+'" aria-controls="'+id+'-src-'+i+'" aria-selected="'+(!i)+'" tabindex="'+(i?-1:0)+'" data-component-tab="'+name+'">'+name+'</button>')
 const panels=files.map((name,i)=>'<div role="tabpanel" id="'+id+'-src-'+i+'" aria-labelledby="'+id+'-file-'+i+'"'+(i?' hidden':'')+'>'+(i?'<div class="code-example"><div class="code-bar"><span>'+name+'</span>'+copy.replace(' data-docs-copy',' disabled data-docs-copy')+'</div><pre tabindex="0"><code data-motion-file="/motion/'+id+'/'+name+'"></code></pre></div>':html)+'</div>')
 return '<div class="demo-tabs component-tabs study-files" role="tablist" aria-label="'+(lang==='ru'?'Файлы демо':'Demo files')+'">'+tabs.join('')+'</div>'+panels.join('')
}
