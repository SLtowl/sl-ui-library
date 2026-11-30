export const inputs=[
 ['prompt','Prompt','Compose a draft with context, without losing your words.',['prompt','AI','text','context','draft']],
 ['filters','Filter query','Build and edit conditions that narrow a local task list.',['filter','query','status','assignee','priority']],
 ['dimensions','Dimensions','Edit linked dimensions and choose a ratio.',['dimensions','width','height','ratio','size']],
 ['recipients','Recipients','Add people, review addresses and edit individual recipients.',['email','recipients','people','address']],
 ['link','Link','Edit a website address and inspect its local URL details.',['link','URL','website','address']],
 ['schedule','Schedule','Choose a future time in Moscow, UTC+3.',['calendar','date','time','schedule','Moscow']],
 ['typography','Typography','Choose a real local font and adjust its weight.',['font','typography','weight','type']],
 ['amount','Amount','Edit an exact amount and select its currency.',['amount','price','currency','money']],
 ['password','Password','Reveal or conceal a password and review local requirements.',['password','show','hide','form']],
 ['attachments','Attachments','Try attaching example files, then remove or add them again.',['file','attachment','upload','demo']],
].map(([kind,name,description,keywords])=>({kind,id:'glass-input-'+kind,name,description,keywords:['glass','input',...keywords],category:'inputs',collection:'glass',variants:['glass-input-'+kind],downloads:{['glass-input-'+kind]:'./downloads/glass-input-'+kind+'.zip'},motions:['Reversible disclosure','Soft selection','Glass surface']}));
