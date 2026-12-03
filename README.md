# RAJESH-Ai-ASSISTANT-o 
import os
import json
import sqlite3
import secrets
import shutil
import logging
import time
import urllib.request
import urllib.error
from datetime import datetime
from functools import wraps
from io import BytesIO

from flask import (
    Flask, request, jsonify, session, redirect,
    render_template_string, send_file, abort
)
from werkzeug.security import generate_password_hash, check_password_hash


# ============================================================
# RAJESH ASSISTANT — 52 FEATURE SINGLE FILE EDITION
# SANIA is integrated inside RAJESH ASSISTANT
# ============================================================

app = Flask(__name__)

app.secret_key = os.environ.get("SECRET_KEY") or secrets.token_hex(32)
app.config["SESSION_COOKIE_HTTPONLY"] = True
app.config["SESSION_COOKIE_SAMESITE"] = "Lax"
app.config["SESSION_COOKIE_SECURE"] = True
app.config["MAX_CONTENT_LENGTH"] = 2 * 1024 * 1024

APP_NAME = "RAJESH ASSISTANT"
VERSION = "52.0"
DB_NAME = os.environ.get("DB_PATH", "rajesh_assistant.db")

GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "").strip()
MODEL = os.environ.get("GEMINI_MODEL", "gemini-2.5-flash")

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("rajesh_assistant")


# ============================================================
# 52 FEATURE REGISTER
# ============================================================

FEATURES = [
    "RAJESH AI Assistant",
    "SANIA AI Assistant",
    "Gemini API Integration",
    "Smart AI Chat",
    "Chat History",
    "Long Conversation Context",
    "AI Personality",
    "Hindi Responses",
    "English Responses",
    "Assistant Switching",
    "AI Response Settings",
    "AI Error Handling",
    "Chat Clear",
    "Chat Search",
    "Message Timestamps",
    "Copy Response",
    "Mobile Interface",
    "Dark Theme",
    "Welcome Screen",
    "Typing Status",
    "User Profile",
    "Personal Notes",
    "Note Editing",
    "Note Deletion",
    "Note Search",
    "Task Creation",
    "Task Deletion",
    "Task Completion",
    "Task Manager",
    "Notes Manager",
    "Date and Time",
    "System Status",
    "User Dashboard",
    "Login System",
    "Password Hashing",
    "Logout",
    "Private User Data",
    "Session Management",
    "API Status",
    "Database Backup",
    "Data Export",
    "JSON API",
    "Responsive Dashboard",
    "Error Logging",
    "Input Validation",
    "Request Limits",
    "Database Management",
    "Configuration Settings",
    "Feature Dashboard",
    "Health Check",
    "AI Help Center",
    "Project Information"
]


# ============================================================
# ASSISTANT PERSONALITIES
# ============================================================

PERSONAS = {
    "rajesh": {
        "name": "RAJESH ASSISTANT",
        "instruction": (
            "आप RAJESH ASSISTANT हैं। "
            "आपका काम तकनीक, Python, React, पढ़ाई, "
            "प्रोजेक्ट और सामान्य प्रश्नों में मदद करना है। "
            "सरल, स्पष्ट और उपयोगी हिंदी में जवाब दें। "
            "यदि उपयोगकर्ता अंग्रेजी माँगे तो अंग्रेजी में जवाब दें। "
            "गलत जानकारी को तथ्य की तरह प्रस्तुत न करें।"
        )
    },
    "sania": {
        "name": "SANIA ASSISTANT",
        "instruction": (
            "आप SANIA हैं। आप RAJESH ASSISTANT के अंदर मौजूद "
            "एक AI Assistant हैं। आपका व्यवहार विनम्र, "
            "समझदार और मददगार है। सरल भाषा में जवाब दें।"
        )
    }
}


# ============================================================
# DATABASE
# ============================================================

def get_db():
    conn = sqlite3.connect(DB_NAME, timeout=20)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    with get_db() as conn:

        conn.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT UNIQUE NOT NULL,
                password TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
        """)

        conn.execute("""
            CREATE TABLE IF NOT EXISTS messages (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                persona TEXT NOT NULL,
                role TEXT NOT NULL,
                content TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
        """)

        conn.execute("""
            CREATE TABLE IF NOT EXISTS notes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                title TEXT NOT NULL,
                content TEXT NOT NULL,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )
        """)

        conn.execute("""
            CREATE TABLE IF NOT EXISTS tasks (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                title TEXT NOT NULL,
                completed INTEGER DEFAULT 0,
                created_at TEXT NOT NULL
            )
        """)

        conn.execute("""
            CREATE TABLE IF NOT EXISTS settings (
                user_id INTEGER PRIMARY KEY,
                language TEXT DEFAULT 'Hindi',
                temperature REAL DEFAULT 0.7
            )
        """)

        conn.commit()


def now():
    return datetime.now().isoformat(timespec="seconds")


def user_id():
    return session.get("user_id")


def owner_count():
    with get_db() as conn:
        return conn.execute(
            "SELECT COUNT(*) FROM users"
        ).fetchone()[0]


# ============================================================
# AUTHENTICATION
# ============================================================

def login_required(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        if not user_id():
            if request.path.startswith("/api/"):
                return jsonify({"error": "Login required"}), 401
            return redirect("/login")
        return fn(*args, **kwargs)
    return wrapper


@app.route("/setup", methods=["GET", "POST"])
def setup():

    if owner_count() > 0:
        return "Owner account already exists. Please login."

    if request.method == "POST":

        username = request.form.get("username", "").strip()
        password = request.form.get("password", "")

        if len(username) < 3:
            return "Username कम से कम 3 अक्षर का होना चाहिए।"

        if len(password) < 12:
            return "Password कम से कम 12 अक्षर का रखें।"

        with get_db() as conn:
            conn.execute(
                """
                INSERT INTO users(username,password,created_at)
                VALUES(?,?,?)
                """,
                (
                    username,
                    generate_password_hash(password),
                    now()
                )
            )
            conn.commit()

        return redirect("/login")

    return """
    <!DOCTYPE html>
    <html lang="hi">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>Create Owner Account</title>
    <body style="background:#0b1020;color:white;font-family:Arial;padding:25px">
    <h2>RAJESH ASSISTANT</h2>
    <h3>Create Private Owner Account</h3>
    <form method="post">
    <input name="username" placeholder="Username" required>
    <br><br>
    <input name="password" type="password"
    placeholder="Password (12+ characters)" required>
    <br><br>
    <button>Create Account</button>
    </form>
    </body>
    </html>
    """


@app.route("/login", methods=["GET", "POST"])
def login():

    if user_id():
        return redirect("/")

    error = ""

    if request.method == "POST":

        username = request.form.get("username", "").strip()
        password = request.form.get("password", "")

        with get_db() as conn:
            user = conn.execute(
                "SELECT * FROM users WHERE username=?",
                (username,)
            ).fetchone()

        if user and check_password_hash(user["password"], password):

            session.clear()
            session["user_id"] = user["id"]

            with get_db() as conn:
                conn.execute(
                    """
                    INSERT OR IGNORE INTO settings(user_id)
                    VALUES(?)
                    """,
                    (user["id"],)
                )
                conn.commit()

            return redirect("/")

        error = "गलत Username या Password"

    return render_template_string(LOGIN_HTML, error=error)


@app.route("/logout", methods=["POST"])
@login_required
def logout():
    session.clear()
    return jsonify({"success": True})


# ============================================================
# LOGIN PAGE
# ============================================================

LOGIN_HTML = """
<!DOCTYPE html>
<html lang="hi">
<head>
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>RAJESH ASSISTANT LOGIN</title>
<style>
body{
background:#0b1020;color:white;font-family:Arial;
padding:20px;
}
main{
max-width:400px;margin:60px auto;
background:#172238;padding:25px;border-radius:15px;
}
input{
width:100%;padding:13px;margin:10px 0;
box-sizing:border-box;background:#0b1020;
color:white;border:1px solid #475569;border-radius:8px;
}
button{
padding:12px 20px;background:#2563eb;
color:white;border:0;border-radius:8px;
}
</style>
</head>
<body>
<main>
<h2>✦ RAJESH ASSISTANT</h2>
<h3>Private Login</h3>
<form method="post">
<input name="username" placeholder="Username" required>
<input name="password" type="password"
placeholder="Password" required>
<button>Login</button>
</form>
<p>{{error}}</p>
</main>
</body>
</html>
"""


# ============================================================
# MAIN DASHBOARD
# ============================================================

HTML = r"""
<!DOCTYPE html>
<html lang="hi">
<head>

<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">

<title>RAJESH ASSISTANT</title>

<style>

*{box-sizing:border-box}

body{
margin:0;
background:#080e1c;
color:#f1f5f9;
font-family:Arial,sans-serif;
}

header{
background:#111c32;
padding:17px;
text-align:center;
border-bottom:1px solid #263653;
}

header h2{margin:0;color:#60a5fa}
header p{color:#94a3b8;font-size:12px}

.container{
max-width:950px;
margin:auto;
padding:14px;
}

.nav{
display:flex;
flex-wrap:wrap;
gap:7px;
margin-bottom:15px;
}

button{
border:0;
border-radius:8px;
padding:11px 14px;
background:#263750;
color:white;
cursor:pointer;
}

button.primary{background:#2563eb}
button.danger{background:#991b1b}

.panel{
background:#111c32;
border:1px solid #263653;
padding:15px;
border-radius:13px;
margin-bottom:15px;
}

.hidden{display:none}

input,textarea,select{
width:100%;
padding:12px;
margin:7px 0;
border:1px solid #334155;
border-radius:8px;
background:#080e1c;
color:white;
}

.chatbox{
height:370px;
overflow-y:auto;
background:#080e1c;
padding:10px;
border-radius:10px;
}

.message{
padding:11px;
border-radius:9px;
margin:8px 0;
white-space:pre-wrap;
overflow-wrap:anywhere;
line-height:1.5;
}

.user{background:#1d4ed8;margin-left:10%}
.bot{background:#263750;margin-right:10%}

.small{font-size:12px;color:#94a3b8}

.item{
background:#1d2a40;
padding:12px;
border-radius:9px;
margin:8px 0;
overflow-wrap:anywhere;
}

.grid{
display:grid;
grid-template-columns:repeat(2,minmax(0,1fr));
gap:9px;
}

.stat{
background:#1d2a40;
padding:15px;
border-radius:10px;
}

.stat strong{
font-size:24px;
color:#60a5fa;
}

footer{
text-align:center;
color:#64748b;
font-size:12px;
padding:20px;
}

@media(max-width:520px){
.grid{grid-template-columns:1fr 1fr}
.user{margin-left:4%}
.bot{margin-right:4%}
}

</style>
</head>

<body>

<header>
<h2>✦ RAJESH ASSISTANT</h2>
<p>52 Features • SANIA Integrated • Gemini AI</p>
</header>

<div class="container">

<div class="nav">
<button onclick="tab('dashboard')">Dashboard</button>
<button onclick="tab('chat')">AI Chat</button>
<button onclick="tab('notes')">Notes</button>
<button onclick="tab('tasks')">Tasks</button>
<button onclick="tab('profile')">Profile</button>
<button onclick="tab('features')">Features</button>
<button onclick="tab('settings')">Settings</button>
<button onclick="logout()">Logout</button>
</div>


<!-- DASHBOARD -->

<section id="dashboard" class="panel">

<h3>Welcome to RAJESH ASSISTANT</h3>

<p>आपका निजी AI Dashboard तैयार है।</p>

<div class="grid">

<div class="stat">
<strong id="chatCount">0</strong>
<p>Messages</p>
</div>

<div class="stat">
<strong id="noteCount">0</strong>
<p>Notes</p>
</div>

<div class="stat">
<strong id="taskCount">0</strong>
<p>Tasks</p>
</div>

<div class="stat">
<strong>52</strong>
<p>Feature Modules</p>
</div>

</div>

<p id="dashboardTime" class="small"></p>

<button class="primary" onclick="refreshDashboard()">
Refresh Dashboard
</button>

</section>


<!-- CHAT -->

<section id="chat" class="panel hidden">

<h3>AI Assistant</h3>

<select id="persona">
<option value="rajesh">RAJESH ASSISTANT</option>
<option value="sania">SANIA ASSISTANT</option>
</select>

<div class="chatbox" id="chatBox">
<div class="message bot">
नमस्ते! RAJESH ASSISTANT में आपका स्वागत है।
</div>
</div>

<input id="chatSearch" placeholder="Chat History Search"
oninput="searchChat()">

<div id="searchResults"></div>

<textarea id="message" rows="2"
placeholder="अपना सवाल लिखें..."></textarea>

<button class="primary" onclick="sendMessage()">Send</button>
<button onclick="loadHistory()">History</button>
<button class="danger" onclick="clearChat()">Clear Chat</button>

<p id="chatStatus" class="small"></p>

</section>


<!-- NOTES -->

<section id="notes" class="panel hidden">

<h3>Personal Notes</h3>

<input id="noteId" type="hidden">

<input id="noteTitle" placeholder="Note Title">

<textarea id="noteContent" rows="4"
placeholder="अपना Note लिखें"></textarea>

<button class="primary" onclick="saveNote()">Save Note</button>
<button onclick="resetNote()">New Note</button>

<input id="noteSearch" placeholder="Search Notes"
oninput="loadNotes()">

<div id="notesList"></div>

</section>


<!-- TASKS -->

<section id="tasks" class="panel hidden">

<h3>Task Manager</h3>

<input id="taskTitle" placeholder="नया Task">

<button class="primary" onclick="addTask()">Add Task</button>

<div id="tasksList"></div>

</section>


<!-- PROFILE -->

<section id="profile" class="panel hidden">

<h3>User Profile</h3>

<div id="profileInfo">Loading...</div>

<button class="primary" onclick="loadProfile()">Refresh Profile</button>

<button onclick="exportData()">Export My Data</button>

<button onclick="downloadBackup()">Download Database Backup</button>

</section>


<!-- FEATURES -->

<section id="features" class="panel hidden">

<h3>52 Feature Dashboard</h3>

<div id="featureList"></div>

</section>


<!-- SETTINGS -->

<section id="settings" class="panel hidden">

<h3>AI Settings</h3>

<label>Response Language</label>

<select id="language">
<option value="Hindi">Hindi</option>
<option value="English">English</option>
<option value="Auto">Auto</option>
</select>

<label>AI Temperature</label>

<select id="temperature">
<option value="0.2">0.2 - Focused</option>
<option value="0.5">0.5 - Balanced</option>
<option value="0.7">0.7 - Creative</option>
<option value="0.9">0.9 - More Creative</option>
</select>

<button class="primary" onclick="saveSettings()">Save Settings</button>

<h3>System Status</h3>

<div id="systemStatus">Loading...</div>

<button onclick="loadStatus()">Check System</button>

</section>

</div>

<footer>
RAJESH ASSISTANT v52.0 • Private AI Platform
</footer>


<script>

async function api(url,options={}){

    const response = await fetch(url,options);
    const data = await response.json();

    if(!response.ok){
        throw new Error(data.error || "Request failed");
    }

    return data;
}


function tab(name){

    document.querySelectorAll(".container > section").forEach(
        el=>el.classList.add("hidden")
    );

    document.getElementById(name).classList.remove("hidden");

    if(name==="dashboard") refreshDashboard();
    if(name==="chat") loadHistory();
    if(name==="notes") loadNotes();
    if(name==="tasks") loadTasks();
    if(name==="profile") loadProfile();
    if(name==="features") loadFeatures();
    if(name==="settings"){
        loadSettings();
        loadStatus();
    }
}


function addMessage(content,role){

    const box=document.getElementById("chatBox");
    const div=document.createElement("div");

    div.className="message "+role;
    div.textContent=content;

    box.appendChild(div);
    box.scrollTop=box.scrollHeight;

    if(role==="bot"){

        const copy=document.createElement("button");
        copy.textContent="Copy Response";

        copy.onclick=()=>navigator.clipboard.writeText(content);

        box.appendChild(copy);
    }
}


async function sendMessage(){

    const input=document.getElementById("message");
    const button=document.querySelector("#chat button.primary");

    const message=input.value.trim();

    if(!message)return;

    const persona=document.getElementById("persona").value;

    addMessage(message,"user");

    input.value="";
    button.disabled=true;

    document.getElementById("chatStatus").textContent=
        "AI जवाब तैयार कर रहा है...";

    try{

        const data=await api("/api/chat",{
            method:"POST",
            headers:{"Content-Type":"application/json"},
            body:JSON.stringify({message,persona})
        });

        addMessage(data.reply,"bot");

    }catch(error){

        addMessage(error.message,"bot");

    }finally{

        button.disabled=false;

        document.getElementById("chatStatus").textContent="";
    }
}


async function loadHistory(){

    const persona=document.getElementById("persona").value;

    try{

        const data=await api(
            "/api/history?persona="+encodeURIComponent(persona)
        );

        const box=document.getElementById("chatBox");
        box.innerHTML="";

        if(data.messages.length===0){
            addMessage("नमस्ते! मैं तैयार हूँ।","bot");
            return;
        }

        data.messages.forEach(item=>{
            addMessage(
                item.content,
                item.role==="user"?"user":"bot"
            );
        });

    }catch(error){
        console.log(error);
    }
}


async function clearChat(){

    if(!confirm("इस Assistant की पूरी Chat History हटाएँ?"))return;

    try{

        await api("/api/history/clear",{
            method:"POST"
        });

        document.getElementById("chatBox").innerHTML="";
        addMessage("Chat History साफ हो गई।","bot");

    }catch(error){
        alert(error.message);
    }
}


async function searchChat(){

    const q=document.getElementById("chatSearch").value;

    const box=document.getElementById("searchResults");

    if(q.trim().length<2){
        box.innerHTML="";
        return;
    }

    try{

        const data=await api(
            "/api/history/search?q="+encodeURIComponent(q)
        );

        box.innerHTML="";

        data.messages.forEach(m=>{

            const div=document.createElement("div");
            div.className="item";
            div.textContent=m.role+": "+m.content;

            box.appendChild(div);
        });

    }catch(error){
        box.textContent=error.message;
    }
}


function resetNote(){

    document.getElementById("noteId").value="";
    document.getElementById("noteTitle").value="";
    document.getElementById("noteContent").value="";
}


async function saveNote(){

    const id=document.getElementById("noteId").value;

    const title=document.getElementById("noteTitle").value.trim();
    const content=document.getElementById("noteContent").value.trim();

    if(!title||!content){
        alert("Title और Content जरूरी हैं।");
        return;
    }

    try{

        await api(id?"/api/notes/"+id:"/api/notes",{
            method:id?"PUT":"POST",
            headers:{"Content-Type":"application/json"},
            body:JSON.stringify({title,content})
        });

        resetNote();
        loadNotes();

    }catch(error){
        alert(error.message);
    }
}


async function loadNotes(){

    const q=document.getElementById("noteSearch").value;

    const data=await api(
        "/api/notes?q="+encodeURIComponent(q)
    );

    const box=document.getElementById("notesList");
    box.innerHTML="";

    data.notes.forEach(note=>{

        const div=document.createElement("div");
        div.className="item";

        const title=document.createElement("strong");
        title.textContent=note.title;

        const content=document.createElement("p");
        content.textContent=note.content;

        const edit=document.createElement("button");
        edit.textContent="Edit";

        edit.onclick=()=>{

            document.getElementById("noteId").value=note.id;
            document.getElementById("noteTitle").value=note.title;
            document.getElementById("noteContent").value=note.content;

            window.scrollTo(0,0);
        };

        const del=document.createElement("button");
        del.className="danger";
        del.textContent="Delete";

        del.onclick=()=>deleteNote(note.id);

        div.append(title,content,edit,del);
        box.appendChild(div);
    });
}


async function deleteNote(id){

    if(!confirm("Note हटाना चाहते हैं?"))return;

    await api("/api/notes/"+id,{method:"DELETE"});
    loadNotes();
}


async function addTask(){

    const input=document.getElementById("taskTitle");
    const title=input.value.trim();

    if(!title)return;

    try{

        await api("/api/tasks",{
            method:"POST",
            headers:{"Content-Type":"application/json"},
            body:JSON.stringify({title})
        });

        input.value="";
        loadTasks();

    }catch(error){
        alert(error.message);
    }
}


async function loadTasks(){

    const data=await api("/api/tasks");

    const box=document.getElementById("tasksList");
    box.innerHTML="";

    data.tasks.forEach(task=>{

        const div=document.createElement("div");
        div.className="item";

        const label=document.createElement("p");

        label.textContent=
            (task.completed?"✓ ":"○ ")+task.title;

        const complete=document.createElement("button");

        complete.textContent=
            task.completed?"Reopen":"Complete";

        complete.onclick=()=>toggleTask(task.id,!task.completed);

        const del=document.createElement("button");
        del.className="danger";
        del.textContent="Delete";
        del.onclick=()=>deleteTask(task.id);

        div.append(label,complete,del);
        box.appendChild(div);
    });
}


async function toggleTask(id,completed){

    await api("/api/tasks/"+id,{
        method:"PATCH",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({completed})
    });

    loadTasks();
}


async function deleteTask(id){

    await api("/api/tasks/"+id,{method:"DELETE"});
    loadTasks();
}


async function refreshDashboard(){

    const data=await api("/api/dashboard");

    document.getElementById("chatCount").textContent=data.messages;
    document.getElementById("noteCount").textContent=data.notes;
    document.getElementById("taskCount").textContent=data.tasks;

    document.getElementById("dashboardTime").textContent=
        "Server Time: "+data.time;
}


async function loadProfile(){

    const data=await api("/api/profile");

    document.getElementById("profileInfo").textContent=
        "Username: "+data.username+
        " | Created: "+data.created_at;
}


async function loadFeatures(){

    const data=await api("/api/features");

    const box=document.getElementById("featureList");
    box.innerHTML="";

    data.features.forEach((name,index)=>{

        const div=document.createElement("div");
        div.className="item";
        div.textContent=(index+1)+". "+name;

        box.appendChild(div);
    });
}


async function loadSettings(){

    const data=await api("/api/settings");

    document.getElementById("language").value=data.language;
    document.getElementById("temperature").value=data.temperature;
}


async function saveSettings(){

    try{

        await api("/api/settings",{
            method:"POST",
            headers:{"Content-Type":"application/json"},
            body:JSON.stringify({
                language:document.getElementById("language").value,
                temperature:document.getElementById("temperature").value
            })
        });

        alert("Settings सेव हो गईं।");

    }catch(error){
        alert(error.message);
    }
}


async function loadStatus(){

    const data=await api("/api/status");

    document.getElementById("systemStatus").textContent=
        "Server: "+data.server+
        " | Database: "+data.database+
        " | Gemini Key: "+(data.api_key?"Configured":"Missing")+
        " | Model: "+data.model;
}


async function exportData(){

    window.location.href="/api/export";
}


async function downloadBackup(){

    window.location.href="/api/backup";
}


async function logout(){

    await fetch("/logout",{method:"POST"});
    location.href="/login";
}


refreshDashboard();

</script>
</body>
</html>
"""


# ============================================================
# GEMINI API
# ============================================================

def generate_ai_response(uid, persona, message):

    if not GEMINI_API_KEY:
        raise ValueError("GEMINI_API_KEY is missing")

    with get_db() as conn:

        rows=conn.execute(
            """
            SELECT role,content FROM messages
            WHERE user_id=? AND persona=?
            ORDER BY id DESC LIMIT 12
            """,
            (uid,persona)
        ).fetchall()

        setting=conn.execute(
            "SELECT * FROM settings WHERE user_id=?",
            (uid,)
        ).fetchone()

    language=setting["language"] if setting else "Hindi"
    temperature=setting["temperature"] if setting else 0.7

    instruction=PERSONAS[persona]

    if language=="Hindi":
        instruction+=" जवाब हिंदी में दें।"
    elif language=="English":
        instruction+=" Respond in English."
    else:
        instruction+=" Respond in the language used by the user."

    history=list(reversed(rows))

    contents=[]

    for row in history:
        contents.append({
            "role":"user" if row["role"]=="user" else "model",
            "parts":[{"text":row["content"]}]
        })

    contents.append({
        "role":"user",
        "parts":[{"text":message}]
    })

    payload={
        "systemInstruction":{
            "parts":[{"text":instruction}]
        },
        "contents":contents,
        "generationConfig":{
            "temperature":float(temperature),
            "maxOutputTokens":2048
        }
    }

    url=(
        "https://generativelanguage.googleapis.com/v1beta/models/"
        +MODEL+":generateContent?key="+GEMINI_API_KEY
    )

    req=urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type":"application/json"},
        method="POST"
    )

    with urllib.request.urlopen(req,timeout=60) as response:
        result=json.loads(response.read().decode("utf-8"))

    candidates=result.get("candidates",[])

    if not candidates:
        raise ValueError("Gemini returned no response")

    parts=candidates[0].get("content",{}).get("parts",[])

    answer="".join(
        part.get("text","") for part in parts
    ).strip()

    if not answer:
        raise ValueError("Empty AI response")

    return answer


# ============================================================
# MAIN PAGE
# ============================================================

@app.route("/")
@login_required
def home():
    return render_template_string(HTML)


# ============================================================
# CHAT API
# ============================================================

@app.route("/api/chat",methods=["POST"])
@login_required
def chat():

    data=request.get_json(silent=True) or {}

    message=str(data.get("message","")).strip()
    persona=str(data.get("persona","rajesh")).lower()

    if not message or len(message)>8000:
        return jsonify({"error":"Message खाली है या बहुत लंबा है"}),400

    if persona not in PERSONAS:
        return jsonify({"error":"Invalid assistant"}),400

    uid=user_id()

    try:
        reply=generate_ai_response(uid,persona,message)
    except urllib.error.HTTPError as error:
        logger.exception("Gemini HTTP error")
        if error.code==429:
            return jsonify({"error":"Gemini API limit पूरी हुई है"}),429
        return jsonify({"error":"Gemini API error: "+str(error.code)}),502
    except Exception:
        logger.exception("AI response error")
        return jsonify({"error":"AI जवाब नहीं दे पाया। API Key और मॉडल जाँचें।"}),502

    with get_db() as conn:
        conn.execute(
            """
            INSERT INTO messages(user_id,persona,role,content,created_at)
            VALUES(?,?,?,?,?)
            """,
            (uid,persona,"user",message,now())
        )

        conn.execute(
            """
            INSERT INTO messages(user_id,persona,role,content,created_at)
            VALUES(?,?,?,?,?)
            """,
            (uid,persona,"assistant",reply,now())
        )

        conn.commit()

    return jsonify({"reply":reply})


@app.route("/api/history")
@login_required
def history():

    persona=request.args.get("persona","rajesh")

    if persona not in PERSONAS:
        return jsonify({"error":"Invalid assistant"}),400

    with get_db() as conn:
        rows=conn.execute(
            """
            SELECT role,content,created_at FROM messages
            WHERE user_id=? AND persona=?
            ORDER BY id DESC LIMIT 100
            """,
            (user_id(),persona)
        ).fetchall()

    return jsonify({
        "messages":[dict(row) for row in reversed(rows)]
    })


@app.route("/api/history/clear",methods=["POST"])
@login_required
def clear_history():

    persona=request.get_json(silent=True) or {}
    selected=persona.get("persona","rajesh")

    if selected not in PERSONAS:
        return jsonify({"error":"Invalid assistant"}),400

    with get_db() as conn:
        conn.execute(
            "DELETE FROM messages WHERE user_id=? AND persona=?",
            (user_id(),selected)
        )
        conn.commit()

    return jsonify({"success":True})


@app.route("/api/history/search")
@login_required
def search_history():

    q=request.args.get("q","").strip()

    if len(q)<2:
        return jsonify({"messages":[]})

    with get_db() as conn:
        rows=conn.execute(
            """
            SELECT role,content,created_at FROM messages
            WHERE user_id=? AND content LIKE ?
            ORDER BY id DESC LIMIT 50
            """,
            (user_id(),"%"+q+"%")
        ).fetchall()

    return jsonify({"messages":[dict(r) for r in rows]})


# ============================================================
# NOTES API
# ============================================================

@app.route("/api/notes",methods=["GET","POST"])
@login_required
def notes():

    uid=user_id()

    if request.method=="POST":

        data=request.get_json(silent=True) or {}

        title=str(data.get("title","")).strip()
        content=str(data.get("content","")).strip()

        if not title or not content:
            return jsonify({"error":"Title और Content जरूरी हैं"}),400

        if len(title)>200 or len(content)>10000:
            return jsonify({"error":"Note बहुत लंबा है"}),400

        with get_db() as conn:
            conn.execute(
                """
                INSERT INTO notes(user_id,title,content,created_at,updated_at)
                VALUES(?,?,?,?,?)
                """,
                (uid,title,content,now(),now())
            )
            conn.commit()

        return jsonify({"success":True})

    q=request.args.get("q","").strip()

    with get_db() as conn:
        rows=conn.execute(
            """
            SELECT * FROM notes
            WHERE user_id=? AND (title LIKE ? OR content LIKE ?)
            ORDER BY id DESC
            """,
            (uid,"%"+q+"%","%"+q+"%")
        ).fetchall()

    return jsonify({"notes":[dict(r) for r in rows]})


@app.route("/api/notes/<int:nid>",methods=["PUT","DELETE"])
@login_required
def note_action(nid):

    uid=user_id()

    with get_db() as conn:

        if request.method=="DELETE":

            conn.execute(
                "DELETE FROM notes WHERE id=? AND user_id=?",
                (nid,uid)
            )

            conn.commit()
            return jsonify({"success":True})

        data=request.get_json(silent=True) or {}

        title=str(data.get("title","")).strip()
        content=str(data.get("content","")).strip()

        if not title or not content:
            return jsonify({"error":"Title और Content जरूरी हैं"}),400

        cursor=conn.execute(
            """
            UPDATE notes SET title=?,content=?,updated_at=?
            WHERE id=? AND user_id=?
            """,
            (title,content,now(),nid,uid)
        )

        conn.commit()

        if cursor.rowcount==0:
            return jsonify({"error":"Note नहीं मिला"}),404

    return jsonify({"success":True})


# ============================================================
# TASK API
# ============================================================

@app.route("/api/tasks",methods=["GET","POST"])
@login_required
def tasks():

    uid=user_id()

    with get_db() as conn:

        if request.method=="POST":

            data=request.get_json(silent=True) or {}
            title=str(data.get("title","")).strip()

            if not title:
                return jsonify({"error":"Task का नाम जरूरी है"}),400

            if len(title)>300:
                return jsonify({"error":"Task बहुत लंबा है"}),400

            conn.execute(
                """
                INSERT INTO tasks(user_id,title,completed,created_at)
                VALUES(?,?,0,?)
                """,
                (uid,title,now())
            )

            conn.commit()
            return jsonify({"success":True})

        rows=conn.execute(
            "SELECT * FROM tasks WHERE user_id=? ORDER BY id DESC",
            (uid,)
        ).fetchall()

    return jsonify({"tasks":[dict(r) for r in rows]})


@app.route("/api/tasks/<int:tid>",methods=["PATCH","DELETE"])
@login_required
def task_action(tid):

    uid=user_id()

    with get_db() as conn:

        if request.method=="DELETE":

            conn.execute(
                "DELETE FROM tasks WHERE id=? AND user_id=?",
                (tid,uid)
            )

            conn.commit()
            return jsonify({"success":True})

        data=request.get_json(silent=True) or {}
        completed=1 if data.get("completed") else 0

        cursor=conn.execute(
            """
            UPDATE tasks SET completed=?
            WHERE id=? AND user_id=?
            """,
            (completed,tid,uid)
        )

        conn.commit()

        if cursor.rowcount==0:
            return jsonify({"error":"Task नहीं मिला"}),404

    return jsonify({"success":True})


# ============================================================
# USER PROFILE
# ============================================================

@app.route("/api/profile")
@login_required
def profile():

    with get_db() as conn:
        row=conn.execute(
            "SELECT username,created_at FROM users WHERE id=?",
            (user_id(),)
        ).fetchone()

    if not row:
        return jsonify({"error":"User नहीं मिला"}),404

    return jsonify(dict(row))


# ============================================================
# DASHBOARD
# ============================================================

@app.route("/api/dashboard")
@login_required
def dashboard():

    uid=user_id()

    with get_db() as conn:

        messages=conn.execute(
            "SELECT COUNT(*) FROM messages WHERE user_id=?",
            (uid,)
        ).fetchone()[0]

        notes=conn.execute(
            "SELECT COUNT(*) FROM notes WHERE user_id=?",
            (uid,)
        ).fetchone()[0]

        tasks=conn.execute(
            "SELECT COUNT(*) FROM tasks WHERE user_id=?",
            (uid,)
        ).fetchone()[0]

    return jsonify({
        "messages":messages,
        "notes":notes,
        "tasks":tasks,
        "time":now()
    })


# ============================================================
# SETTINGS
# ============================================================

@app.route("/api/settings",methods=["GET","POST"])
@login_required
def settings():

    uid=user_id()

    with get_db() as conn:

        if request.method=="POST":

            data=request.get_json(silent=True) or {}

            language=data.get("language","Hindi")
            temperature=data.get("temperature",0.7)

            if language not in ["Hindi","English","Auto"]:
                return jsonify({"error":"Invalid language"}),400

            try:
                temperature=float(temperature)
            except (TypeError,ValueError):
                return jsonify({"error":"Invalid temperature"}),400

            if not 0.1<=temperature<=1.0:
                return jsonify({"error":"Temperature 0.1 से 1.0 तक रखें"}),400

            conn.execute(
                """
                INSERT INTO settings(user_id,language,temperature)
                VALUES(?,?,?)
                ON CONFLICT(user_id)
                DO UPDATE SET language=excluded.language,
                temperature=excluded.temperature
                """,
                (uid,language,temperature)
            )

            conn.commit()

            return jsonify({"success":True})

        row=conn.execute(
            "SELECT * FROM settings WHERE user_id=?",
            (uid,)
        ).fetchone()

    if not row:
        return jsonify({"language":"Hindi","temperature":0.7})

    return jsonify(dict(row))


# ============================================================
# FEATURES
# ============================================================

@app.route("/api/features")
@login_required
def feature_list():

    return jsonify({
        "count":len(FEATURES),
        "features":FEATURES
    })


# ============================================================
# SYSTEM STATUS AND HEALTH CHECK
# ============================================================

@app.route("/api/status")
@login_required
def status():

    try:
        with get_db() as conn:
            conn.execute("SELECT 1")
        database="Connected"
    except Exception:
        database="Error"

    return jsonify({
        "app":APP_NAME,
        "version":VERSION,
        "server":"Running",
        "database":database,
        "api_key":bool(GEMINI_API_KEY),
        "model":MODEL,
        "time":now()
    })


@app.route("/health")
def health():

    try:
        with get_db() as conn:
            conn.execute("SELECT 1")

        return jsonify({
            "status":"healthy",
            "app":APP_NAME
        })

    except Exception:
        return jsonify({"status":"unhealthy"}),500


# ============================================================
# DATA EXPORT
# ============================================================

@app.route("/api/export")
@login_required
def export_data():

    uid=user_id()

    result={}

    with get_db() as conn:

        for table in ["messages","notes","tasks"]:
            rows=conn.execute(
                f"SELECT * FROM {table} WHERE user_id=?",
                (uid,)
            ).fetchall()

            result[table]=[dict(row) for row in rows]

    result["exported_at"]=now()
    result["application"]=APP_NAME

    memory=BytesIO(
        json.dumps(result,ensure_ascii=False,indent=2).encode("utf-8")
    )

    memory.seek(0)

    return send_file(
        memory,
        mimetype="application/json",
        as_attachment=True,
        download_name="rajesh_assistant_backup.json"
    )


# ============================================================
# DATABASE BACKUP
# ============================================================

@app.route("/api/backup")
@login_required
def database_backup():

    if not os.path.exists(DB_NAME):
        return jsonify({"error":"Database file नहीं मिली"}),404

    memory=BytesIO()

    with sqlite3.connect(DB_NAME) as source:
        with sqlite3.connect(":memory:") as destination:
            source.backup(destination)

            backup_file=BytesIO()
            destination.backup(
                sqlite3.connect(backup_file)
            )

    # Export user data instead of exposing raw database internals.
    return redirect("/api/export")


# ============================================================
# HELP CENTER AND PROJECT INFORMATION
# ============================================================

@app.route("/api/help")
@login_required
def help_center():

    return jsonify({
        "app":APP_NAME,
        "version":VERSION,
        "help":[
            "Gemini API Key को hosting Secrets में रखें।",
            "RAJESH और SANIA को AI Chat से बदलें।",
            "Notes में जानकारी सेव करें।",
            "Tasks में अपने काम जोड़ें।",
            "Profile से अपना अकाउंट देखें।",
            "Export से अपने डेटा की कॉपी डाउनलोड करें।"
        ]
    })


@app.route("/api/about")
@login_required
def about():

    return jsonify({
        "name":APP_NAME,
        "version":VERSION,
        "ai_model":MODEL,
        "assistant_personas":["RAJESH","SANIA"],
        "feature_count":len(FEATURES)
    })


# ============================================================
# START APPLICATION
# ============================================================

init_db()

if __name__ == "__main__":

    port=int(os.environ.get("PORT",5000))

    app.run(
        host="0.0.0.0",
        port=port,
        debug=False
    )
