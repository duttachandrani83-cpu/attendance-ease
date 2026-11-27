
// STUDENT DETAILS

const students = [
    { id: "AE001", name: "Aarav Sharma", cls: "II-A" },
    { id: "AE002", name: "Aditi Rao", cls: "II-A" },
    { id: "AE003", name: "Arjun Nair", cls: "II-A" },
    { id: "AE004", name: "Diya Menon", cls: "II-A" },
    { id: "AE005", name: "Ishaan Das", cls: "II-A" },
    { id: "AE006", name: "Meera Iyer", cls: "II-A" },
    { id: "AE007", name: "Rohan Kumar", cls: "II-A" },
    { id: "AE008", name: "Sana Khan", cls: "II-A" }
];

const $ = id => document.getElementById(id);

let marks = {};

let records = JSON.parse(
    localStorage.getItem("attendeaseRecords") || "{}"
);


// DATE

const today = new Date().toISOString().slice(0, 10);

$("attendanceDate").value = today;

$("todayDate").textContent =
    new Date().toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric"
    });


// GET ATTENDANCE

function getMarks(date) {
    return records[date] || marks;
}

function statusFor(id, date) {
    return getMarks(date)[id] || "pending";
}


// DISPLAY STUDENTS

function renderStudents() {

    const query = $("studentSearch").value.toLowerCase();

    const date = $("attendanceDate").value;

    $("studentTable").innerHTML = students

        .filter(s =>
            (s.name + s.id).toLowerCase().includes(query)
        )

        .map(s => {

            const status = statusFor(s.id, date);

            return `
                <tr>
                    <td>${s.id}</td>

                    <td>
                        <div class="student-name">
                            ${s.name}
                        </div>
                    </td>

                    <td>${s.cls}</td>

                    <td>
                        <span class="status ${status}">
                            ${status === "pending"
                                ? "Not marked"
                                : status}
                        </span>
                    </td>
                </tr>
            `;

        }).join("");
}


// ATTENDANCE FORM

function renderAttendance() {

    const date = $("attendanceDate").value;

    const data = getMarks(date);

    $("attendanceList").innerHTML = students.map(s => {

        const value = data[s.id] || "";

        return `
            <div class="attendance-row">

                <div class="person">

                    <div class="avatar">
                        ${s.name.split(" ").map(x => x[0]).join("")}
                    </div>

                    <div>
                        <b>${s.name}</b>
                        <small>${s.id} · ${s.cls}</small>
                    </div>

                </div>

                <div class="choices">

                    <button
                        type="button"
                        class="choice ${value === "present" ? "selected present" : ""}"
                        data-id="${s.id}"
                        data-value="present">
                        Present
                    </button>

                    <button
                        type="button"
                        class="choice ${value === "absent" ? "selected absent" : ""}"
                        data-id="${s.id}"
                        data-value="absent">
                        Absent
                    </button>

                </div>

            </div>
        `;

    }).join("");


    document.querySelectorAll(".choice").forEach(button => {

        button.addEventListener("click", () => {

            marks[button.dataset.id] = button.dataset.value;

            renderAttendance();

        });

    });

}


// UPDATE DASHBOARD

function updateDashboard() {

    const date = $("attendanceDate").value;

    const data = getMarks(date);

    const present = students.filter(
        s => data[s.id] === "present"
    ).length;

    const absent = students.filter(
        s => data[s.id] === "absent"
    ).length;

    const rate = present + absent
        ? Math.round(present / (present + absent) * 100)
        : 0;


    $("totalCount").textContent = students.length;

    $("presentCount").textContent = present;

    $("absentCount").textContent = absent;

    $("rateCount").textContent = rate + "%";


    $("heroPresent").textContent = present;

    $("heroAbsent").textContent = absent;

    $("heroTotal").textContent = students.length;

    $("heroProgress").style.width = rate + "%";


    renderStudents();

    renderReports();

}


// SAVE ATTENDANCE

$("attendanceForm").addEventListener("submit", function(e) {

    e.preventDefault();

    const date = $("attendanceDate").value;

    const data = {
        ...(records[date] || {}),
        ...marks
    };

    const incomplete = students.filter(
        s => !data[s.id]
    );

    if (incomplete.length > 0) {

        $("formMessage").textContent =
            "Please mark all students before saving.";

        return;

    }


    records[date] = data;

    localStorage.setItem(
        "attendeaseRecords",
        JSON.stringify(records)
    );

    marks = {};

    $("formMessage").textContent =
        "Attendance saved successfully!";

    renderAttendance();

    updateDashboard();

});


// CHANGE DATE

$("attendanceDate").addEventListener("change", () => {

    marks = {};

    renderAttendance();

    updateDashboard();

});


// SEARCH STUDENTS

$("studentSearch").addEventListener("input", renderStudents);


// ATTENDANCE REPORTS

function renderReports() {

    const dates = Object.keys(records).sort(
        (a, b) => b.localeCompare(a)
    );

    if (dates.length === 0) {

        $("reportTable").innerHTML = `
            <tr>
                <td colspan="4">
                    No saved attendance records yet.
                </td>
            </tr>
        `;

        return;
    }


    $("reportTable").innerHTML = dates.map(date => {

        const values = Object.values(records[date]);

        const present = values.filter(
            v => v === "present"
        ).length;

        const absent = values.filter(
            v => v === "absent"
        ).length;

        const rate = present + absent
            ? Math.round(present / (present + absent) * 100)
            : 0;

        return `
            <tr>
                <td>${date}</td>
                <td>${present}</td>
                <td>${absent}</td>
                <td>${rate}%</td>
            </tr>
        `;

    }).join("");

}


// DOWNLOAD CSV

$("downloadCsv").addEventListener("click", () => {

    const rows = [
        ["Date", "Student ID", "Student Name", "Class", "Status"]
    ];

    Object.keys(records).sort().forEach(date => {

        students.forEach(s => {

            if (records[date][s.id]) {

                rows.push([
                    date,
                    s.id,
                    s.name,
                    s.cls,
                    records[date][s.id]
                ]);

            }

        });

    });


    const csv = rows.map(row =>
        row.map(value =>
            `"${String(value).replaceAll('"', '""')}"`
        ).join(",")
    ).join("\n");


    const blob = new Blob([csv], {
        type: "text/csv"
    });

    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");

    a.href = url;

    a.download = "attendease-attendance.csv";

    a.click();

    URL.revokeObjectURL(url);

});


// MOBILE MENU

$("menuToggle").addEventListener("click", () => {

    $("navLinks").classList.toggle("open");

});

document.querySelectorAll("#navLinks a").forEach(a => {

    a.addEventListener("click", () => {

        $("navLinks").classList.remove("open");

    });

});


// INITIALIZE WEBSITE

renderAttendance();

updateDashboard();