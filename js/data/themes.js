// name, group, background, sidebar, text, accent, font (s=sans, r=serif, m=mono)
const THEMES = `Paper,Clean,#fffaf2,#f6ecdd,#33281f,#b4492b,s
Snow,Clean,#fbfdff,#eef3f8,#1f2a37,#3b6ea8,s
Cream Library,Clean,#faf4e6,#f1e8d3,#3b3024,#8a5a2b,r
Newsprint,Clean,#f4f2ec,#eae7de,#111111,#222222,r
Sage,Soft,#f3f7f0,#e5eede,#26331f,#4d7c3a,s
Sakura,Soft,#fff5f7,#fde8ed,#45252e,#b83d63,s
Lavender,Soft,#f8f6ff,#eeeafc,#2e2945,#6d55c4,s
Sky,Soft,#f3faff,#e3f2fd,#17344a,#1877b5,s
Sunset,Soft,#fff6f0,#ffe9dc,#46271b,#c4502a,s
Chalk,Dark,#1f1f1f,#272727,#e6e6e6,#8ab4f8,s
Midnight,Dark,#0f1224,#171b33,#e3e5f5,#a58bff,s
Ocean,Dark,#0a1f2e,#102b3d,#dcf1f7,#3cc7c0,s
Forest,Dark,#122018,#192c21,#dfeee2,#82c785,s
Plum,Dark,#231a29,#2e2236,#efe4f3,#d18be0,s
Moon Night,Dark,#171a38,#202450,#e9e6ff,#c3b1ff,s
Notebook,Study,#fdfdf8,#f1f1e8,#24304a,#c0392b,r
Blueprint,Study,#0d3b66,#0a3157,#eef6ff,#9fd3ff,m
Café,Study,#f5ede3,#e9dccb,#3d2a1d,#8b5a36,r
Rainy Day,Study,#2b333d,#343d49,#dde4ec,#8fb3cf,s
Lo-fi Room,Study,#1e1730,#281f40,#eadcf7,#ff8fc7,s
Terminal,Study,#050b05,#0b150b,#6cff7a,#b5ffbc,m
High Contrast,Access,#000000,#000000,#ffffff,#ffe600,s
Low Blue Light,Access,#f1e2c4,#e7d4af,#3f2e14,#8c4b0f,r
Easy Read,Access,#fbf7ec,#f1ebda,#222222,#1d5f99,e`.split('\n').map(l=>{const [name,group,bg,side,text,accent,font]=l.split(',');return {name,group,bg,side,text,accent,font}});
const FONTS={s:"ui-rounded,'SF Pro Rounded','Nunito',system-ui,sans-serif",r:'Georgia,serif',m:'ui-monospace,Menlo,monospace',e:'OpenDyslexic,Verdana,sans-serif'};
const ACCENTS=['#2563eb','#0d9488','#16a34a','#65a30d','#ca8a04','#ea580c','#dc2626','#db2777','#c026d3','#7c3aed','#4f46e5','#64748b'];
