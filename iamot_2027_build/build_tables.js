const fs=require("fs"); const d=require("docx"); const C=require("./paper_content.js");
const FONT="Times New Roman"; const PT=n=>n*2;
const order=[["t2","Table 1"],["t3","Table 2"],["t4","Table 3"],["t1","Table S1"]];
const kids=[new d.Paragraph({children:[new d.TextRun({text:"IAMOT 2027 manuscript tables (editable)",bold:true,font:FONT,size:PT(12)})],spacing:{after:200}})];
const strip=s=>s.replace(/\*/g,"");
for(const [id,lab] of order){const T=C.TABLES[id]; const total=T.widths.reduce((a,b)=>a+b,0);
 const b={style:d.BorderStyle.SINGLE,size:6,color:"000000"}, n={style:d.BorderStyle.NONE,size:0,color:"FFFFFF"};
 const cell=(c,i,h,last)=>new d.TableCell({width:{size:T.widths[i],type:d.WidthType.DXA},borders:{top:h?b:n,bottom:(h||last)?b:n,left:n,right:n},margins:{top:15,bottom:15,left:50,right:50},
   children:[new d.Paragraph({alignment:i===0||(id==="t2"&&i===1)?d.AlignmentType.LEFT:d.AlignmentType.CENTER,children:[new d.TextRun({text:typeof c==="object"?c.i:c,italics:typeof c==="object",bold:h,font:FONT,size:PT(8)})]})]});
 kids.push(new d.Paragraph({alignment:d.AlignmentType.CENTER,spacing:{before:300,after:100},children:[new d.TextRun({text:lab+". ",bold:true,font:FONT,size:PT(9)}),new d.TextRun({text:T.caption,font:FONT,size:PT(9)})]}));
 kids.push(new d.Table({width:{size:total,type:d.WidthType.DXA},columnWidths:T.widths,alignment:d.AlignmentType.CENTER,rows:[new d.TableRow({tableHeader:true,children:T.header.map((h,i)=>cell(h,i,true,false))}),...T.rows.map((r,ri)=>new d.TableRow({children:r.map((c,i)=>cell(c,i,false,ri===T.rows.length-1))}))]}));
 kids.push(new d.Paragraph({spacing:{before:60,after:200},children:[new d.TextRun({text:"Note. "+strip(T.note),font:FONT,size:PT(8)})]}));}
const doc=new d.Document({sections:[{properties:{page:{size:{width:11906,height:16838},margin:{top:1440,bottom:1440,left:1440,right:1440}}},children:kids}]});
d.Packer.toBuffer(doc).then(b=>{fs.writeFileSync(process.argv[2],b);console.log("ok")});
