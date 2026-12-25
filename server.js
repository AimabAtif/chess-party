const http=require('http'),fs=require('fs');
let games={};try{games=JSON.parse(fs.readFileSync('games.json'))}catch{}
http.createServer((req,res)=>{
  const reply=(code,data)=>{res.writeHead(code,{'Content-Type':'application/json'});res.end(JSON.stringify(data))};
  const id=(req.url.match(/^\/api\/games\/([A-Z0-9]{6})$/)||[])[1];
  if(req.url==='/api/games')return reply(200,Object.entries(games).map(([id,g])=>({id,...g})));
  if(!id){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});return res.end(fs.readFileSync(__dirname+'/index.html'))}
  if(req.method==='GET')return reply(200,games[id]||null);
  let body='';
  req.on('data',d=>{body+=d;if(body.length>2e4)req.destroy()});
  req.on('end',()=>{
    let data;try{data=JSON.parse(body)}catch{return reply(400,{})}
    const g=games[id];
    if(req.method==='PUT'&&!g&&Object.keys(games).length<2000)games[id]=data;
    else if(req.method==='PATCH'&&g&&!g.result&&!(data.b&&g.b))Object.assign(g,data);
    else return reply(409,{});
    try{fs.writeFileSync('games.json',JSON.stringify(games))}catch{}
    reply(200,{});
  });
}).listen(process.env.PORT||3000);
