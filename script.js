// ===== 1. DATA (saved in the browser so changes stay) =====
const start = {
  password: "123456", phone: "03001234567", dark: false, photo: "", loggedIn: false,
  enrolled: ["CS101", "CS101L", "MT101", "PH101"],
  courses: [ // code, name, credit hours, teacher, room, day, time
    ["CS101", "Programming Fundamentals", 3, "Sir Ali", "Room 4", "Monday", "09:00"],
    ["CS101L", "PF Lab", 1, "Sir Ali", "Lab-2", "Monday", "11:00"],
    ["MT101", "Calculus", 3, "Dr. Sara", "Room 7", "Tuesday", "10:00"],
    ["PH101", "Physics", 3, "Dr. Khan", "Room 2", "Wednesday", "09:00"],
    ["ICT101", "ICT Applications in Society", 3, "Adnan Jelani", "Lab-1", "Thursday", "12:00"]
  ],
  attendance: { CS101: [30, 27], CS101L: [15, 14], MT101: [28, 23], PH101: [20, 19] }, // held, attended
  marks: { CS101: [8, 9, 20, 13, 33], MT101: [7, 8, 19, 12, 30], PH101: [9, 9, 22, 14, 36] }, // quiz, assignment, mid, lab, final
  notices: ["Mid Exam Schedule", "Fee Deadline", "Holiday Notice", "Workshop", "Seminar"],
  students: ["Saad Zareen - 26140104011"], faculty: ["Sir Ali", "Dr. Sara", "Dr. Khan", "Adnan Jelani"],
  joined: [], submitted: [], tickets: [], scholarship: "Not applied"
};
let db = { ...start, ...JSON.parse(localStorage.getItem("portal") || "{}") };
const save = () => localStorage.setItem("portal", JSON.stringify(db));
const me = { name: "Saad Zareen", reg: "26140104011" };
let current = "Dashboard";

// ===== 2. SMALL HELPERS =====
const $ = id => document.getElementById(id);
const esc = t => String(t).replace(/</g, "&lt;").replace(/"/g, "&quot;"); // keeps typed text safe
const table = (head, rows) => `<div class="scroll"><table><tr>${head.map(h => `<th>${h}</th>`).join("")}</tr>
  ${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</table></div>`;
const cards = list => `<div class="grid">${list.map(c => `<div class="card">${c}</div>`).join("")}</div>`;
const info = obj => table(["Field", "Details"], Object.entries(obj));
const btn = (text, action) => `<button onclick="${action}">${text}</button>`;
const myCourses = () => db.courses.filter(c => db.enrolled.includes(c[0]));
const credits = () => myCourses().reduce((sum, c) => sum + c[2], 0);
const photo = () => `<img class="photo" alt="Profile picture" src="${db.photo || "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg'/>"}">`;
const grade = t => t >= 85 ? ["A", 4] : t >= 80 ? ["A-", 3.7] : t >= 75 ? ["B+", 3.3] : t >= 70 ? ["B", 3]
  : t >= 65 ? ["C+", 2.5] : t >= 60 ? ["C", 2] : t >= 50 ? ["D", 1] : ["F", 0];
const semesters = [["Semester 1", 3.4, 16], ["Semester 2", 3.6, 17]]; // name, SGPA, credit hours
const cgpa = list => (list.reduce((s, x) => s + x[1] * x[2], 0) / list.reduce((s, x) => s + x[2], 0)).toFixed(2);

// ===== 3. PAGES (each one returns HTML) =====
const pages = {
  Dashboard: () => `<div class="card">${photo()}<h2>Welcome, ${me.name}!</h2></div>` +
    info({ Name: me.name, "Registration No": me.reg, "Roll No": "011", Program: "BS (edit me)", Department: "Edit me", Batch: "2026", Section: "A", Semester: 3, Status: "Enrolled" }) +
    cards([`Current GPA<h2>${semesters[1][1]}</h2>`, `Earned credit hours<h2>33</h2>`, `Academic summary<p>CGPA ${cgpa(semesters)}, ${myCourses().length} courses now</p>`]) +
    `<h3>Recent announcements</h3>` + cards(db.notices.slice(-3).map(esc)) +
    `<h3>Quick navigation</h3>` + ["Attendance", "Timetable", "Financial", "Grades"].map(p => btn(p, `show('${p}')`)).join(""),

  Profile: () => photo() + info({ "Full name": me.name, "Registration No": me.reg, "CNIC / Passport": "Optional", Email: "student@example.com", Phone: esc(db.phone), Address: "Edit me", "Father name": "Edit me", "Blood group": "Edit me", "Date of birth": "Edit me", Gender: "Male", Nationality: "Pakistani", "Emergency contact": "Edit me" }),

  Academics: () => `<p>Current semester: 3</p>` + table(["Code", "Course", "Credits", "Instructor", "Room", "Day", "Status"],
    myCourses().map(c => [...c.slice(0, 6).map(esc), "Registered"])),

  Timetable: () => table(["Day", "Time", "Type", "Course", "Room", "Teacher"],
    myCourses().map(c => [c[5], c[6], c[1].includes("Lab") ? "Lab" : "Lecture", c[1], c[4], c[3]].map(esc))),

  Attendance: () => cards(myCourses().map(c => {
    const [held, got] = db.attendance[c[0]] || [0, 0];
    const percent = held ? Math.round(got / held * 100) : 0;
    return `<b>${esc(c[1])}</b><h2>${held ? percent + "%" : "No classes yet"}</h2><progress max="100" value="${percent}"></progress>Attended ${got} of ${held}`;
  })),

  Grades: () => table(["Course", "Quiz /10", "Assignment /10", "Mid /25", "Lab /15", "Final /40", "Total", "Grade"],
    myCourses().filter(c => db.marks[c[0]]).map(c => {
      const m = db.marks[c[0]], total = m.reduce((a, b) => a + b, 0);
      return [esc(c[1]), ...m, total, grade(total)[0]];
    })),

  Transcript: () => table(["Semester", "Course", "Credits", "Grade", "SGPA"], [
      ["Semester 1", "English", 3, "A-", 3.4], ["Semester 1", "Other courses", 13, "B+", 3.4],
      ["Semester 2", "Discrete Maths", 3, "A", 3.6], ["Semester 2", "Other courses", 14, "A-", 3.6]]) +
    `<h3>CGPA: ${cgpa(semesters)}</h3>` + btn("Download Transcript", "download('transcript.txt', $('page').innerText)") + btn("Print Transcript", "print()"),

  "GPA Calculator": () => `<p>Enter marks out of 100.</p>` + myCourses().map(c =>
    `<div class="card">${esc(c[1])} (${c[2]} cr) <input type="number" min="0" max="100" class="gpa" data-cr="${c[2]}"></div>`).join("") +
    btn("Calculate", "calculate()") + `<h3 id="result"></h3>`,

  Financial: () => info({ "Current voucher": "V-1003", "Paid fee": "Rs. 100,000", "Pending fee": "Rs. 50,000" }) +
    btn("Download Challan", "download('challan.txt', 'Voucher V-1003\\nAmount: Rs. 50,000 (sample)')") +
    `<h3>Payment history</h3>` + table(["Voucher", "Amount", "Status"], [["V-1001", "Rs. 50,000", "Paid"], ["V-1002", "Rs. 50,000", "Paid"]]),

  Scholarship: () => info({ Status: db.scholarship, "Required documents": "CNIC, last result, income certificate" }) +
    `<p>Status changes to Approved or Rejected from the Admin page.</p>` + btn("Apply", "setValue('scholarship', 'Pending')"),

  Enrollment: () => `<p>Semester 3 enrollment. Credit hours: ${credits()} of 18 allowed.</p>` +
    table(["Course", "Credits", "Action"], db.courses.map(c =>
      [esc(c[1]), c[2], btn(db.enrolled.includes(c[0]) ? "Drop" : "Add", `addDrop('${c[0]}')`)])),

  Societies: () => cards(["IEEE", "Sports Society", "Robotics Society", "Media Society", "Photography Club"].map(s =>
    `<h3>${s}</h3>` + btn("View", `alert('${s}: weekly meetings and events')`) +
    (db.joined.includes(s) ? " Joined ✔" : btn("Apply", "alert('Application sent')") + btn("Join", `addTo('joined', '${s}')`)))),

  Announcements: () => cards(db.notices.map(esc)),
  Notifications: () => cards(["Assignment Due", "Fee Submitted", "Attendance Updated", "Result Published"]),

  Assignments: () => cards(["Loop Programs|Programming|30 Dec", "Limits Sheet|Calculus|5 Jan"].map(a => {
    const [title, subject, due] = a.split("|");
    return `<h3>${title}</h3>${subject}, due ${due}<br>` + btn("Download", `download('assignment.txt', '${title}')`) +
      (db.submitted.includes(title) ? " Submitted ✔" : `<br><input type="file" onchange="addTo('submitted', '${title}')">`);
  })),

  LMS: () => cards(["Lecture Slides", "Notes", "Lab Manuals", "Videos", "Course Material"].map(x => `<h3>${x}</h3>` + btn("Open", "alert('Add your file link here')"))),
  Exams: () => table(["Exam", "Status"], [["Quiz", "Completed"], ["Mid Exam", "Completed"], ["Practical", "Upcoming"], ["Final Exam", "Upcoming"]]),

  Library: () => `<input placeholder="Search books" oninput="filter(this.value)">` +
    table(["Book", "Due date", "Status", "Fine"], [["C++ Programming", "28 Dec", "Borrowed", "Rs. 0"], ["Calculus", "10 Dec", "Overdue", "Rs. 110"], ["University Physics", "-", "Returned", "Rs. 0"]]),

  Transport: () => table(["Route", "Driver", "Timing", "Pickup"], [["Saddar", "Mr. Akram", "07:30", "Saddar stop"]]),
  Medical: () => info({ "Medical certificate": '<input type="file">', "Health record": "No issues recorded", "Emergency contact": "Edit me" }),

  "Help Desk": () => `<select id="type"><option>Complaint</option><option>Suggestion</option><option>Technical Issue</option></select>
    <textarea id="message" placeholder="Write here"></textarea>` + btn("Send", "sendTicket()") + cards(db.tickets.map(esc)),

  Settings: () => `<div class="card">New password <input id="newPass" type="password">${btn("Change", "changePassword()")}</div>
    <div class="card">New phone <input id="newPhone" type="tel">${btn("Change", "changePhone()")}</div>
    <div class="card">Profile picture <input type="file" accept="image/*" onchange="upload(this.files[0])"></div>` + btn("Logout", "logout()"),

  Admin: () => `<p>Demo only: a real site shows this to admins alone.</p><input id="value" placeholder="Name or notice text"><br>` +
    btn("Add Student", "addTo('students', $('value').value)") + btn("Upload Notice", "addTo('notices', $('value').value)") +
    btn("Add Faculty", "addTo('faculty', $('value').value)") + btn("Add Course", "addCourse()") + btn("Update PF Final Marks", "updateResult()") +
    `<br>` + btn("Approve Scholarship", "setValue('scholarship', 'Approved')") + btn("Reject Scholarship", "setValue('scholarship', 'Rejected')") +
    `<h3>Students</h3>` + table(["Name", "Action"], db.students.map((s, i) => [esc(s), btn("Remove", `removeItem('students', ${i})`)])) +
    `<h3>Courses</h3>` + table(["Course", "Action"], db.courses.map((c, i) => [esc(c[1]), btn("Remove", `removeItem('courses', ${i})`)])) +
    `<h3>Faculty</h3>` + table(["Name", "Action"], db.faculty.map((f, i) => [esc(f), btn("Remove", `removeItem('faculty', ${i})`)]))
};

// ===== 4. ACTIONS =====
function show(name) {
  current = name;
  $("page").innerHTML = `<h2>${name}</h2>` + pages[name]();
  $("menu").innerHTML = Object.keys(pages).map(p => `<button class="${p === name ? "active" : ""}" onclick="show('${p}')">${p}</button>`).join("");
  $("menu").classList.remove("open");
}
function setValue(key, value) { db[key] = value; save(); show(current); }
function addTo(key, value) { if (value.trim()) setValue(key, [...db[key], value.trim()]); }
function removeItem(key, i) { db[key].splice(i, 1); save(); show(current); }

function login() {
  if ($("phone").value !== db.phone || $("pass").value !== db.password) return alert("Wrong phone number or password");
  db.loggedIn = $("remember").checked;
  save();
  openPortal();
}
function openPortal() { $("login").hidden = true; $("portal").hidden = false; show("Dashboard"); }
function logout() { db.loggedIn = false; save(); location.reload(); }
function toggleTheme() { db.dark = !db.dark; save(); document.body.classList.toggle("dark", db.dark); }

function addDrop(code) {
  if (db.enrolled.includes(code)) return setValue("enrolled", db.enrolled.filter(c => c !== code));
  const course = db.courses.find(c => c[0] === code);
  if (credits() + course[2] > 18) return alert("Credit hour limit is 18");
  setValue("enrolled", [...db.enrolled, code]);
}
function calculate() {
  const list = [...document.querySelectorAll(".gpa")];
  if (!list.length || list.some(i => i.value === "" || i.value < 0 || i.value > 100)) return alert("Enter every mark from 0 to 100");
  const now = list.map(i => ["", grade(Number(i.value))[1], Number(i.dataset.cr)]);
  $("result").textContent = `SGPA: ${cgpa(now)} | CGPA: ${cgpa([...semesters, ...now])}`;
}
function download(name, text) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([text]));
  link.download = name;
  link.click();
}
function filter(text) {
  document.querySelectorAll("#page tr").forEach((row, i) => row.hidden = i > 0 && !row.textContent.toLowerCase().includes(text.toLowerCase()));
}
function doSearch(text) {
  if (!text) return show(current);
  const all = [...db.courses.map(c => `Course: ${c[1]} (Teacher: ${c[3]})`), ...db.notices.map(n => "Announcement: " + n), ...db.students.map(s => "Student: " + s)];
  const found = all.filter(x => x.toLowerCase().includes(text.toLowerCase()));
  $("page").innerHTML = "<h2>Search results</h2>" + (found.length ? cards(found.map(esc)) : "Nothing found. Try another word.");
}
function sendTicket() { const m = $("message").value.trim(); if (m) addTo("tickets", $("type").value + ": " + m); }
function changePassword() {
  if ($("newPass").value.length < 6) return alert("Use at least 6 characters");
  setValue("password", $("newPass").value); alert("Password changed");
}
function changePhone() {
  if (!/^03\d{9}$/.test($("newPhone").value)) return alert("Enter 11 digits starting with 03");
  setValue("phone", $("newPhone").value); alert("Phone changed");
}
function upload(file) {
  if (!file || file.size > 500000) return alert("Choose a picture under 500 KB");
  const reader = new FileReader();
  reader.onload = () => setValue("photo", reader.result);
  reader.readAsDataURL(file);
}
function addCourse() {
  const name = $("value").value.trim();
  if (name) setValue("courses", [...db.courses, ["N" + Date.now(), name, 3, "To be assigned", "TBA", "Friday", "09:00"]]);
}
function updateResult() {
  const score = Number(prompt("Final marks out of 40"));
  if (score >= 0 && score <= 40 && db.marks.CS101) { db.marks.CS101[4] = score; save(); alert("Result updated"); }
}

// ===== 5. START =====
document.body.classList.toggle("dark", db.dark);
$("pass").addEventListener("keydown", e => { if (e.key === "Enter") login(); });
if (db.loggedIn) openPortal();