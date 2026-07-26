async function login(){

const key=document.getElementById("key").value;

const r=await fetch("/login",{
method:"POST",
headers:{
"Content-Type":"application/json"
},
body:JSON.stringify({key})
});

if(r.ok){

document.getElementById("loginBox").style.display="none";
document.getElementById("panel").style.display="block";

}else{

document.getElementById("error").textContent="Niepoprawny klucz.";

}

}
const socket = io();

const status = document.getElementById("status");
const logs = document.getElementById("logs");

document.getElementById("start").onclick = () => {

    socket.emit("start",{
        username:document.getElementById("nick").value,
        host:document.getElementById("server").value
    });

};

document.getElementById("stop").onclick = () => {

    socket.emit("stop");

};

socket.on("status",s=>{
    status.textContent=s;
});

socket.on("log",text=>{
    logs.textContent+=text+"\n";
    logs.scrollTop=logs.scrollHeight;
});
