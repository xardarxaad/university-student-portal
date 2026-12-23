// ===== 1. DATA: edit names, subjects and numbers here =====
// code, name, credit hours, teacher, room, day, time
const courses = [
  ["PF", "Programming Fundamentals", 3, "Sir Ali", "Room 4", "Monday", "09:00"],
  ["PFL", "PF Lab", 1, "Sir Ali", "Lab-2", "Monday", "11:00"],
  ["PH", "Physics", 3, "Dr. Khan", "Room 2", "Tuesday", "09:00"],
  ["PHL", "Physics Lab", 1, "Dr. Khan", "Lab-3", "Tuesday", "11:00"],
  ["ICT", "ICT Applications in Society", 3, "Adnan Jelani", "Room 6", "Wednesday", "09:00"],
  ["ICTL", "ICT Lab", 1, "Adnan Jelani", "Lab-1", "Wednesday", "11:00"],
  ["EN", "English", 3, "Ms. Hina", "Room 3", "Thursday", "09:00"],
  ["MT", "Calculus", 3, "Dr. Sara", "Room 7", "Friday", "09:00"]
];
const offsets = [4, -3, 2, -5, 6, -2, 5, -1]; // makes each subject's marks a little different

// Username is "firstname/lastname", password is the roll number.
// level = overall marks level, missed = classes missed in each subject above
const students = {
  "saad/zareen": { name: "Saad Zareen", roll: "261401040", reg: "26140104011", section: "A", level: 88, missed: [2, 1, 3, 0, 1, 1, 2, 0], pending: "Rs. 20,000",
    tests: ["Test: PF quiz on Monday 28 Dec", "Submit: PF assignment before 30 Dec", "Test: ICT mid exam on 4 Jan"],
    assignments: ["Loop Programs|Programming Fundamentals|30 Dec", "Word Lab Report|ICT Applications in Society|2 Jan", "Motion Problems|Physics|5 Jan"] },
  "umair/lashari": { name: "Mohammad Umair Lashari", roll: "261401025", reg: "26140102511", section: "B", level: 79, missed: [4, 2, 1, 3, 2, 0, 1, 4], pending: "Rs. 50,000",
    tests: ["Test: Physics quiz on Tuesday 29 Dec", "Submit: English essay before 31 Dec", "Test: Calculus mid exam on 5 Jan"],
    assignments: ["English Essay|English|31 Dec", "Limits Sheet|Calculus|3 Jan", "Array Programs|Programming Fundamentals|6 Jan"] },
  "tayyaba/hussain": { name: "Tayyaba Hussain", roll: "261401028", reg: "26140102811", section: "A", level: 92, missed: [0, 1, 1, 0, 2, 1, 0, 1], pending: "Rs. 0",
    tests: ["Test: English quiz on Wednesday 30 Dec", "Submit: Physics lab report before 1 Jan", "Test: PF mid exam on 4 Jan"],
    assignments: ["Lab Report 1|Physics Lab|1 Jan", "Functions Practice|Programming Fundamentals|4 Jan", "Presentation|ICT Applications in Society|7 Jan"] }
};
const common = ["Fee Deadline: 10 January", "Holiday Notice: university closed on 25 December", "Workshop on Web Development next week"];

let user, db, current = "Dashboard";

// ===== 2. SMALL HELPERS =====
const $ = id => document.getElementById(id);
const esc = t => String(t).replace(/</g, "&lt;").replace(/"/g, "&quot;"); // keeps typed text safe
const table = (head, rows) => `<div class="scroll"><table><tr>${head.map(h => `<th>${h}</th>`).join("")}</tr>
  ${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</table></div>`;
const cards = list => `<div class="grid">${list.map(c => `<div class="card">${c}</div>`).join("")}</div>`;
const info = obj => table(["Field", "Details"], Object.entries(obj));
const btn = (text, action) => `<button onclick="${action}">${text}</button>`;
const myCourses = () => courses.filter(c => db.enrolled.includes(c[0]));
const credits = () => myCourses().reduce((sum, c) => sum + c[2], 0);
const notices = () => [...user.tests, ...common];
const letter = t => t >= 85 ? "A" : t >= 80 ? "A-" : t >= 75 ? "B+" : t >= 70 ? "B" : t >= 65 ? "C+" : t >= 60 ? "C" : t >= 50 ? "D" : "F";
// Put a picture named after the roll number (example: photos/261401040.jpg) in the photos folder
const avatar = () => `<div class="avatar">${user.name[0]}<img alt="" src="${db.photo || "photos/" + user.roll + ".jpg"}" onerror="this.remove()"></div>`;

function attendanceOf(code) { // returns [classes held, classes attended]
  const i = courses.findIndex(c => c[0] === code), held = code.endsWith("L") ? 10 : 20;
  return [held, held - user.missed[i]];
}
function marksOf(code) { // returns quiz, assignment, mid, final, total
  const total = Math.min(100, user.level + offsets[courses.findIndex(c => c[0] === code)]);
  const quiz = Math.round(total * 0.1), assignment = Math.round(total * 0.1), mid = Math.round(total * 0.3);
  return [quiz, assignment, mid, total - quiz - assignment - mid, total];
}
function averageAttendance() {
  const list = myCourses().map(c => attendanceOf(c[0]));
  const held = list.reduce((s, x) => s + x[0], 0), got = list.reduce((s, x) => s + x[1], 0);
  return held ? Math.round(got / held * 100) : 0;
}
const pendingCount = () => user.assignments.filter(a => !db.submitted.includes(a.split("|")[0])).length;

// ===== 3. PAGES (each one returns HTML) =====
const pages = {
  Dashboard: () => `<div class="card">${avatar()}<h2>Welcome, ${user.name}!</h2></div>` +
    info({ Name: user.name, "Registration No": user.reg, "Roll No": user.roll, Program: "BS Computer Science", Department: "Computer Science", Batch: "2026", Section: user.section, Semester: 1, "Enrollment status": "Enrolled", "Earned credit hours": credits() }) +
    `<h3>Academic summary</h3>` + cards([`Courses<h2>${myCourses().length}</h2>`, `Average attendance<h2>${averageAttendance()}%</h2>`, `Pending assignments<h2>${pendingCount()}</h2>`]) +
    `<h3>Recent announcements</h3>` + cards(notices().slice(0, 3).map(esc)) +
    `<h3>Quick navigation</h3>` + ["Attendance", "Timetable", "Assignments", "Financial"].map(p => btn(p, `show('${p}')`)).join(""),

  Profile: () => avatar() + info({ "Full name": user.name, "Registration No": user.reg, "Roll No": user.roll, "CNIC / Passport": "Optional", Email: user.roll + "@university.edu", Address: "Edit me", "Father name": "Edit me", "Blood group": "Edit me", "Date of birth": "Edit me", Gender: "Edit me", Nationality: "Pakistani", "Emergency contact": "Edit me" }),

  Academics: () => `<p>Current semester: 1</p>` + table(["Code", "Course", "Credits", "Instructor", "Room", "Day", "Status"],
    myCourses().map(c => [...c.slice(0, 6).map(esc), "Registered"])),

  Timetable: () => table(["Day", "Time", "Type", "Course", "Room", "Teacher"],
    myCourses().map(c => [c[5], c[6], c[0].endsWith("L") ? "Lab" : "Lecture", c[1], c[4], c[3]])),

  Attendance: () => cards(myCourses().map(c => {
    const [held, got] = attendanceOf(c[0]), percent = Math.round(got / held * 100);
    return `<b>${c[1]}</b><h2>${percent}%</h2><progress max="100" value="${percent}"></progress>Attended ${got} of ${held}`;
  })),

  Grades: () => table(["Course", "Quiz /10", "Assignment /10", "Mid /30", "Final /50", "Total", "Grade"],
    myCourses().map(c => { const m = marksOf(c[0]); return [c[1], ...m, letter(m[4])]; })),

  Financial: () => info({ "Current voucher": "V-1003", "Paid fee": "Rs. 100,000", "Pending fee": user.pending }) +
    btn("Download Challan", `download('challan.txt', 'Voucher V-1003 for ${user.name}\\nPending: ${user.pending}')`) +
    `<h3>Payment history</h3>` + table(["Voucher", "Amount", "Status"], [["V-1001", "Rs. 50,000", "Paid"], ["V-1002", "Rs. 50,000", "Paid"]]),

  Scholarship: () => info({ Status: db.scholarship, "Required documents": "CNIC, last result, income certificate" }) +
    btn("Apply", "setValue('scholarship', 'Pending')"),

  Enrollment: () => `<p>Semester 1 enrollment. Credit hours: ${credits()} of 18 allowed.</p>` +
    table(["Course", "Credits", "Action"], courses.map(c =>
      [c[1], c[2], btn(db.enrolled.includes(c[0]) ? "Drop" : "Add", `addDrop('${c[0]}')`)])),

  Societies: () => cards(["IEEE", "Sports Society", "Robotics Society", "Media Society", "Photography Club"].map(s =>
    `<h3>${s}</h3>` + btn("View", `alert('${s}: weekly meetings and events')`) +
    (db.joined.includes(s) ? " Joined ✔" : btn("Apply", "alert('Application sent')") + btn("Join", `addTo('joined', '${s}')`)))),

  Announcements: () => cards(notices().map(esc)),

  Assignments: () => cards(user.assignments.map(a => {
    const [title, subject, due] = a.split("|");
    return `<h3>${title}</h3>${subject}, due ${due}<br>` + btn("Download", `download('assignment.txt', '${title}')`) +
      (db.submitted.includes(title) ? " Submitted ✔" : `<br>Upload: <input type="file" onchange="addTo('submitted', '${title}')">`);
  })),

  LMS: () => cards(["Lecture Slides", "Notes", "Lab Manuals", "Videos", "Course Material"].map(x => `<h3>${x}</h3>` + btn("Open", "alert('Add your file link here')"))),

  "Help Desk": () => `<select id="type"><option>Complaint</option><option>Suggestion</option><option>Technical Issue</option></select>
    <textarea id="message" placeholder="Write here"></textarea>` + btn("Send", "sendTicket()") + cards(db.tickets.map(esc)),

  Settings: () => `<div class="card">New password <input id="newPass" type="password">${btn("Change", "changePassword()")}</div>
    <div class="card">Profile picture <input type="file" accept="image/*" onchange="upload(this.files[0])"></div>` + btn("Logout", "logout()")
};

// ===== 4. ACTIONS =====
function show(name) {
  current = name;
  $("page").innerHTML = `<h2>${name}</h2>` + pages[name]();
  $("menu").innerHTML = Object.keys(pages).map(p => `<button class="${p === name ? "active" : ""}" onclick="show('${p}')">${p}</button>`).join("");
  $("menu").classList.remove("open");
}
const save = () => localStorage.setItem("portal_" + user.roll, JSON.stringify(db));
function setValue(key, value) { db[key] = value; save(); show(current); }
function addTo(key, value) { if (value.trim()) setValue(key, [...db[key], value.trim()]); }

function login() {
  const key = $("user").value.trim().toLowerCase().replace(/\s+/g, "/").replace(/\/+/g, "/");
  if (!students[key]) return alert("Username not found. Use firstname/lastname, for example saad/zareen");
  const saved = JSON.parse(localStorage.getItem("portal_" + students[key].roll) || "{}");
  if ($("pass").value !== (saved.password || students[key].roll)) return alert("Wrong password");
  ($("remember").checked ? localStorage : sessionStorage).setItem("session", key);
  openPortal(key);
}
function openPortal(key) {
  user = students[key];
  db = { enrolled: courses.map(c => c[0]), joined: [], submitted: [], tickets: [], scholarship: "Not applied", photo: "", dark: false, ...JSON.parse(localStorage.getItem("portal_" + user.roll) || "{}") };
  document.body.classList.toggle("dark", db.dark);
  $("login").hidden = true; $("portal").hidden = false; show("Dashboard");
}
function logout() { localStorage.removeItem("session"); sessionStorage.removeItem("session"); location.reload(); }
function toggleTheme() { db.dark = !db.dark; save(); document.body.classList.toggle("dark", db.dark); }

function addDrop(code) {
  if (db.enrolled.includes(code)) return setValue("enrolled", db.enrolled.filter(c => c !== code));
  if (credits() + courses.find(c => c[0] === code)[2] > 18) return alert("Credit hour limit is 18");
  setValue("enrolled", [...db.enrolled, code]);
}
function download(name, text) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([text]));
  link.download = name;
  link.click();
}
function doSearch(text) {
  if (!text) return show(current);
  const all = [...courses.map(c => `Course: ${c[1]} (Teacher: ${c[3]})`), ...notices().map(n => "Announcement: " + n),
    ...Object.values(students).map(s => `Student: ${s.name} - Roll No ${s.roll}`)];
  const found = all.filter(x => x.toLowerCase().includes(text.toLowerCase()));
  $("page").innerHTML = "<h2>Search results</h2>" + (found.length ? cards(found.map(esc)) : "Nothing found. Try another word.");
}
function sendTicket() { const m = $("message").value.trim(); if (m) addTo("tickets", $("type").value + ": " + m); }
function changePassword() {
  if ($("newPass").value.length < 6) return alert("Use at least 6 characters");
  setValue("password", $("newPass").value); alert("Password changed");
}
function upload(file) {
  if (!file || file.size > 500000) return alert("Choose a picture under 500 KB");
  const reader = new FileReader();
  reader.onload = () => setValue("photo", reader.result);
  reader.readAsDataURL(file);
}

// ===== 5. START =====
document.body.classList.toggle("dark", false);
$("pass").addEventListener("keydown", e => { if (e.key === "Enter") login(); });
const saved = sessionStorage.getItem("session") || localStorage.getItem("session");
if (saved && students[saved]) openPortal(saved);