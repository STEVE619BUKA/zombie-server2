const {WebSocketServer}=require('ws');
const wss=new WebSocketServer({port:process.env.PORT||8080,maxPayload:16384}),rooms=new Map();let id=0;
const send=room=>{const list=[...(rooms.get(room)||[])],data=JSON.stringify({peers:list.map(c=>({peer:c.id,presence:c.p}))});list.forEach(c=>c.send(data))};
wss.on('connection',c=>{c.id='u'+(++id);
  c.on('message',raw=>{let m;try{m=JSON.parse(raw)}catch(e){return}if(!m)return;
    if(typeof m.j=='string'&&!c.room){const set=rooms.get(m.j)||new Set();if(set.size>=4)return c.close();c.room=m.j;set.add(c);rooms.set(m.j,set);c.send(JSON.stringify({me:c.id}));send(c.room)}
    else if(m.p&&c.room){c.p=m.p;send(c.room)}});
  c.on('close',()=>{const set=rooms.get(c.room);if(!set)return;set.delete(c);if(!set.size)rooms.delete(c.room);else send(c.room)})});
console.log('server ready');
