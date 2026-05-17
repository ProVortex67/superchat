const socket = io();

const overlay = document.getElementById("name-overlay");
const joinBtn = document.getElementById("join-btn");
const nameInput = document.getElementById("name-input");

const sendBtn = document.getElementById("send-btn");
const messageInput = document.getElementById("message-input");

const messages = document.getElementById("messages");

const onlineCount = document.getElementById("online-count");

const adminPanel = document.getElementById("admin-panel");

let myName = "";

joinBtn.onclick = () => {

    const name = nameInput.value.trim();

    if (!name) {
        alert("Enter a name");
        return;
    }

    myName = name;

    socket.emit("join", name);

    overlay.style.display = "none";

    if (name === "DUCK") {
        adminPanel.classList.remove("hidden");
    }
};

function addMessage(data){

    const div = document.createElement("div");

    div.className = "message";

    if(data.admin){
        div.classList.add("admin");
    }

    div.innerHTML = `
        <div class="message-name">
            ${data.name}
            ${data.admin ? "👑" : ""}
        </div>

        <div>
            ${data.text}
        </div>

        <div class="message-time">
            ${data.time}
        </div>
    `;

    messages.appendChild(div);

    messages.scrollTop = messages.scrollHeight;
}

socket.on("message", addMessage);

socket.on("system", (text) => {

    const div = document.createElement("div");

    div.className = "system";

    div.textContent = text;

    messages.appendChild(div);

    messages.scrollTop = messages.scrollHeight;
});

socket.on("online", (users) => {

    onlineCount.textContent =
        users.length + " online";
});

sendBtn.onclick = sendMessage;

messageInput.addEventListener("keydown", (e) => {

    if(e.key === "Enter" && !e.shiftKey){
        e.preventDefault();
        sendMessage();
    }
});

function sendMessage(){

    const text = messageInput.value.trim();

    if(!text) return;

    socket.emit("message", text);

    messageInput.value = "";
}

function clearChat(){

    messages.innerHTML = "";

    const div = document.createElement("div");

    div.className = "system";

    div.textContent = "Chat cleared by admin";

    messages.appendChild(div);
}
