
const employees = [
    "ABDUL REHMAN",
    "V.SRINIVAS",
    "V.KIRAN",
    "G.THARUN",
    "P.DASARATHA",
    "G.RAJESH",
    "V.SRAVAN",
    "B.SRINIVAS",
    "G.SHANKARAIAH"
];

const specialEmployee = "ABDUL REHMAN";

const attendanceDate = document.getElementById("attendanceDate");
const employeeName = document.getElementById("employeeName");
const dutyShift = document.getElementById("dutyShift");
const otShift = document.getElementById("otShift");
const message = document.getElementById("message");

let attendance = JSON.parse(
    localStorage.getItem("employeeAttendance")
) || {};

// ---------------------------------
// EMPLOYEE DROPDOWN
// ---------------------------------

employees.forEach(name => {
    const option = document.createElement("option");
    option.value = name;
    option.textContent = name;
    employeeName.appendChild(option);
});

// ---------------------------------
// DATE FUNCTIONS
// ---------------------------------

function getMonthPeriod() {
    const today = new Date();

    let year = today.getFullYear();
    let month = today.getMonth();

    if (today.getDate() < 26) {
        month--;
    }

    const start = new Date(year, month, 26);
    const end = new Date(year, month + 1, 25);

    return { start, end };
}

function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function getDates() {
    const { start, end } = getMonthPeriod();
    const dates = [];

    let current = new Date(start);

    while (current <= end) {
        dates.push(formatDate(current));
        current.setDate(current.getDate() + 1);
    }

    return dates;
}

attendanceDate.value = formatDate(new Date());

// ---------------------------------
// DUTY SHIFT OPTIONS
// ---------------------------------

function updateDutyOptions() {
    const employee = employeeName.value;

    dutyShift.innerHTML = '<option value="">Select Duty</option>';
    otShift.innerHTML = '<option value="">Select OT</option>';

    let shifts;

    if (employee === specialEmployee) {
        shifts = ["L", "W/O", "G"];
    } else {
        shifts = ["L", "W/O", "A", "B", "G", "C"];
    }

    shifts.forEach(shift => {
        const option = document.createElement("option");
        option.value = shift;
        option.textContent = shift;
        dutyShift.appendChild(option);
    });
}

// ---------------------------------
// OT SHIFT OPTIONS
// ---------------------------------

function updateOTOptions() {
    const employee = employeeName.value;
    const duty = dutyShift.value;

    otShift.innerHTML = '<option value="">Select OT</option>';

    if (!duty || employee === specialEmployee) {
        return;
    }

    let allowedOT = [];

    if (duty === "A") {
        allowedOT = ["B", "C"];
    } else if (duty === "B") {
        allowedOT = ["C"];
    } else if (duty === "G") {
        allowedOT = ["C"];
    }

    allowedOT.forEach(shift => {
        const option = document.createElement("option");
        option.value = shift;
        option.textContent = shift;
        otShift.appendChild(option);
    });
}

employeeName.addEventListener("change", updateDutyOptions);
dutyShift.addEventListener("change", updateOTOptions);

// ---------------------------------
// SAVE DATA
// ---------------------------------

function saveData() {
    localStorage.setItem(
        "employeeAttendance",
        JSON.stringify(attendance)
    );
}

// ---------------------------------
// ADD ATTENDANCE
// ---------------------------------

document.getElementById("addBtn").addEventListener("click", function () {

    const date = attendanceDate.value;
    const employee = employeeName.value;
    const duty = dutyShift.value;
    const ot = otShift.value;

    message.textContent = "";

    if (!date || !employee || !duty) {
        message.textContent = "Please select date, employee and duty.";
        return;
    }

    const { start, end } = getMonthPeriod();

    const selectedDate = new Date(date + "T00:00:00");

    if (selectedDate < start || selectedDate > end) {
        message.textContent = "Select a date within the current 26th to 25th period.";
        return;
    }

    // Abdhul Rehman special rule
    if (employee === specialEmployee) {

        if (!["L", "W/O", "G"].includes(duty) || ot) {
            message.textContent = "Abdhul Rehman can select only L, W/O or G. OT is not allowed.";
            return;
        }

    } else {

        // Validate allowed combinations
        const allowed = {
            A: ["", "B", "C"],
            B: ["", "C"],
            G: ["", "C"],
            C: [""],
            L: [""],
            "W/O": [""]
        };

        if (!allowed[duty] || !allowed[duty].includes(ot)) {
            message.textContent = "Invalid Duty and OT combination.";
            return;
        }
    }

    // One entry per employee per date
    if (!attendance[date]) {
        attendance[date] = {};
    }

    if (attendance[date][employee]) {
        message.textContent = "Attendance already entered for this employee on this date.";
        return;
    }

    attendance[date][employee] = {
        duty: duty,
        ot: ot
    };

    saveData();
    renderTable();

    message.textContent = "Attendance added successfully.";

    employeeName.value = "";
    dutyShift.innerHTML = '<option value="">Select Duty</option>';
    otShift.innerHTML = '<option value="">Select OT</option>';
});

// ---------------------------------
// TOTAL CALCULATION
// ---------------------------------

function isCountableDuty(shift) {
    return ["A", "B", "C", "G"].includes(shift);
}

function getEmployeeTotals(employee, dates) {

    let dutyTotal = 0;
    let otTotal = 0;

    dates.forEach(date => {

        const entry = attendance[date]?.[employee];

        if (!entry) return;

        if (isCountableDuty(entry.duty)) {
            dutyTotal++;
        }

        if (entry.ot) {
            otTotal++;
        }
    });

    return {
        dutyTotal,
        otTotal,
        totalDays: dutyTotal + otTotal
    };
}

// ---------------------------------
// DISPLAY ATTENDANCE TABLE
// ---------------------------------

function renderTable() {

    const dates = getDates();

    const thead = document.querySelector("#attendanceTable thead");
    const tbody = document.querySelector("#attendanceTable tbody");

    thead.innerHTML = "";
    tbody.innerHTML = "";

    const { start, end } = getMonthPeriod();

    document.getElementById("monthTitle").textContent =
        `${formatDate(start)} TO ${formatDate(end)}`;

    // HEADER
    let header = `
        <tr>
            <th>EMPLOYEE</th>
            <th>TYPE</th>
    `;

    dates.forEach(date => {
        header += `<th>${date.substring(8, 10)}</th>`;
    });

    header += `
        <th>DUTY TOTAL</th>
        <th>OT TOTAL</th>
        <th>TOTAL DAYS</th>
        </tr>
    `;

    thead.innerHTML = header;

    // EMPLOYEE ROWS
    employees.forEach(employee => {

        const totals = getEmployeeTotals(employee, dates);

        let dutyRow = `
            <tr>
                <td class="employee-name" rowspan="2">${employee}</td>
                <td class="row-label">DUTY</td>
        `;

        let otRow = `
            <tr>
                <td class="row-label">OT</td>
        `;

        dates.forEach(date => {

            const entry = attendance[date]?.[employee];

            dutyRow += `<td>${entry?.duty || ""}</td>`;
            otRow += `<td>${entry?.ot || ""}</td>`;
        });

        dutyRow += `
            <td class="total-column" rowspan="2">${totals.dutyTotal}</td>
            <td class="total-column" rowspan="2">${totals.otTotal}</td>
            <td class="total-column" rowspan="2">${totals.totalDays}</td>
            </tr>
        `;

        otRow += "</tr>";

        tbody.innerHTML += dutyRow + otRow;
    });

    // DAILY TOTAL ROW
    let dailyRow = `
        <tr>
            <td colspan="2" class="daily-total">DAILY TOTAL</td>
    `;

    dates.forEach(date => {

        let total = 0;

        employees.forEach(employee => {

            const entry = attendance[date]?.[employee];

            if (!entry) return;

            if (isCountableDuty(entry.duty)) {
                total++;
            }

            if (entry.ot) {
                total++;
            }
        });

        dailyRow += `<td class="daily-total">${total}</td>`;
    });

    dailyRow += `
        <td colspan="3" class="daily-total">-</td>
        </tr>
    `;

    tbody.innerHTML += dailyRow;
}

// ---------------------------------
// PRINT
// ---------------------------------

document.getElementById("printBtn").addEventListener("click", function () {
    window.print();
});

// ---------------------------------
// EXPORT CSV
// ---------------------------------

document.getElementById("exportBtn").addEventListener("click", function () {

    const dates = getDates();

    let csv = ["EMPLOYEE,TYPE," + dates.map(d => d.substring(8, 10)).join(",") +
        ",DUTY TOTAL,OT TOTAL,TOTAL DAYS"];

    employees.forEach(employee => {

        const totals = getEmployeeTotals(employee, dates);

        const dutyValues = dates.map(date =>
            attendance[date]?.[employee]?.duty || ""
        );

        const otValues = dates.map(date =>
            attendance[date]?.[employee]?.ot || ""
        );

        csv.push([
            employee,
            "DUTY",
            ...dutyValues,
            totals.dutyTotal,
            totals.otTotal,
            totals.totalDays
        ].join(","));

        csv.push([
            employee,
            "OT",
            ...otValues,
            "",
            "",
            ""
        ].join(","));
    });

    const blob = new Blob(
        [csv.join("\n")],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "Employee_Attendance.csv";
    link.click();

    URL.revokeObjectURL(url);
});

// ---------------------------------
// INITIAL DISPLAY
// ---------------------------------

renderTable();
