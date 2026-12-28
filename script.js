
const employees = [
    "SHAIK ABDHUL",
    "V.SRINIVAS",
    "V.KIRAN",
    "G.THARUN",
    "P.DASARATHA",
    "G.RAJESH",
    "V.SRAVAN",
    "B.SRINIVAS",
    "G.SHANKARAIH"
];

const STORAGE_KEY = "employeeAttendanceData";

let attendance = {};

try {
    attendance = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
} catch (error) {
    attendance = {};
}

const dateInput = document.getElementById("attendanceDate");
const employeeInput = document.getElementById("employeeName");
const dutyInput = document.getElementById("dutyShift");
const otInput = document.getElementById("otShift");

const addButton = document.getElementById("addButton");
const exportButton = document.getElementById("exportButton");
const message = document.getElementById("message");

const tableHead = document.getElementById("tableHead");
const tableBody = document.getElementById("tableBody");
const tableFoot = document.getElementById("tableFoot");

// Today's date
function getTodayDate() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

dateInput.value = getTodayDate();

// Employee dropdown
employees.forEach(employee => {
    const option = document.createElement("option");
    option.value = employee;
    option.textContent = employee;
    employeeInput.appendChild(option);
});

// Selected month
function getMonthKey() {
    return dateInput.value.substring(0, 7);
}

// Get month data
function getMonthData() {
    return attendance[getMonthKey()] || {};
}

// Save data
function saveAttendance() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(attendance));
}

// Create table cell
function createCell(text, className = "") {
    const cell = document.createElement("td");
    cell.textContent = text;

    if (className) {
        cell.className = className;
    }

    return cell;
}

// Add attendance
addButton.addEventListener("click", function () {
    const selectedDate = dateInput.value;
    const employee = employeeInput.value;
    const duty = dutyInput.value;
    let ot = otInput.value;

    if (!selectedDate || !employee || !duty) {
        message.style.color = "red";
        message.textContent = "Please select Date, Employee and Duty Shift.";
        return;
    }

    // Abdul has no OT
    if (employee === "SHAIK ABDHUL") {
        ot = "";
    }

    const monthKey = selectedDate.substring(0, 7);
    const day = Number(selectedDate.substring(8, 10));

    if (!attendance[monthKey]) {
        attendance[monthKey] = {};
    }

    if (!attendance[monthKey][employee]) {
        attendance[monthKey][employee] = {};
    }

    // Save duty and OT for this employee and date
    attendance[monthKey][employee][day] = {
        duty: duty,
        ot: ot
    };

    saveAttendance();

    renderTable();

    message.style.color = "green";
    message.textContent = "Attendance saved successfully.";

    employeeInput.value = "";
    dutyInput.value = "";
    otInput.value = "";
});

// Render attendance table
function renderTable() {
    tableHead.innerHTML = "";
    tableBody.innerHTML = "";
    tableFoot.innerHTML = "";

    const monthKey = getMonthKey();

    if (!monthKey) {
        return;
    }

    const [year, month] = monthKey.split("-").map(Number);
    const daysInMonth = new Date(year, month, 0).getDate();

    const monthData = getMonthData();

    // Table heading
    const headingRow = document.createElement("tr");

    const employeeHeading = createCell("EMPLOYEE");
    employeeHeading.rowSpan = 1;
    employeeHeading.className = "heading-cell";
    headingRow.appendChild(employeeHeading);

    headingRow.appendChild(createCell("TYPE"));

    for (let day = 1; day <= 31; day++) {
        headingRow.appendChild(createCell(String(day)));
    }

    headingRow.appendChild(createCell("TOTAL"));
    headingRow.appendChild(createCell("TOTAL DAYS"));

    tableHead.appendChild(headingRow);

    // Daily combined totals
    const dailyTotals = Array(32).fill(0);

    employees.forEach(employee => {
        const employeeData = monthData[employee] || {};

        let dutyTotal = 0;
        let otTotal = 0;

        for (let day = 1; day <= daysInMonth; day++) {
            const record = employeeData[day];

            if (record) {
                if (record.duty) {
                    dutyTotal++;
                    dailyTotals[day]++;
                }

                if (record.ot && employee !== "SHAIK ABDHUL") {
                    otTotal++;
                    dailyTotals[day]++;
                }
            }
        }

        const hasOTRow = employee !== "SHAIK ABDHUL";
        const totalDays = dutyTotal + otTotal;

        // DUTY row
        const dutyRow = document.createElement("tr");

        const nameCell = createCell(employee, "employee-name");
        nameCell.rowSpan = hasOTRow ? 2 : 1;
        dutyRow.appendChild(nameCell);

        dutyRow.appendChild(createCell("DUTY", "duty-label"));

        for (let day = 1; day <= 31; day++) {
            const record = employeeData[day];
            const value = day <= daysInMonth && record
                ? record.duty || ""
                : "";

            dutyRow.appendChild(createCell(value));
        }

        dutyRow.appendChild(createCell(dutyTotal));

        const totalDaysCell = createCell(totalDays);
        totalDaysCell.rowSpan = hasOTRow ? 2 : 1;
        dutyRow.appendChild(totalDaysCell);

        tableBody.appendChild(dutyRow);

        // OT row (not for Abdul)
        if (hasOTRow) {
            const otRow = document.createElement("tr");

            otRow.appendChild(createCell("OT", "ot-label"));

            for (let day = 1; day <= 31; day++) {
                const record = employeeData[day];
                const value = day <= daysInMonth && record
                    ? record.ot || ""
                    : "";

                otRow.appendChild(createCell(value));
            }

            otRow.appendChild(createCell(otTotal));

            tableBody.appendChild(otRow);
        }
    });

    // Only one summary row: DUTY + OT
    const totalRow = document.createElement("tr");

    const labelCell = createCell(
        "DAILY TOTAL (DUTY + OT)",
        "daily-total-label"
    );

    labelCell.colSpan = 2;
    totalRow.appendChild(labelCell);

    for (let day = 1; day <= 31; day++) {
        const value = day <= daysInMonth ? dailyTotals[day] : "";
        totalRow.appendChild(createCell(value));
    }

    totalRow.appendChild(createCell(""));
    totalRow.appendChild(createCell(""));

    tableFoot.appendChild(totalRow);
}

// Change month
dateInput.addEventListener("change", function () {
    renderTable();
    message.textContent = "";
});

// CSV export
exportButton.addEventListener("click", function () {
    const monthKey = getMonthKey();

    if (!monthKey) {
        message.style.color = "red";
        message.textContent = "Please select a date first.";
        return;
    }

    const [year, month] = monthKey.split("-").map(Number);
    const daysInMonth = new Date(year, month, 0).getDate();
    const monthData = getMonthData();

    const rows = [];

    const heading = ["EMPLOYEE", "TYPE"];

    for (let day = 1; day <= 31; day++) {
        heading.push(day <= daysInMonth ? day : "");
    }

    heading.push("TOTAL", "TOTAL DAYS");
    rows.push(heading);

    const dailyTotals = Array(32).fill(0);

    employees.forEach(employee => {
        const employeeData = monthData[employee] || {};

        let dutyTotal = 0;
        let otTotal = 0;

        for (let day = 1; day <= daysInMonth; day++) {
            const record = employeeData[day];

            if (record) {
                if (record.duty) {
                    dutyTotal++;
                    dailyTotals[day]++;
                }

                if (record.ot && employee !== "SHAIK ABDHUL") {
                    otTotal++;
                    dailyTotals[day]++;
                }
            }
        }

        const totalDays = dutyTotal + otTotal;

        const dutyRow = [
            employee,
            "DUTY"
        ];

        for (let day = 1; day <= 31; day++) {
            const record = employeeData[day];
            dutyRow.push(
                day <= daysInMonth && record ? record.duty || "" : ""
            );
        }

        dutyRow.push(dutyTotal, totalDays);
        rows.push(dutyRow);

        if (employee !== "SHAIK ABDHUL") {
            const otRow = [
                employee,
                "OT"
            ];

            for (let day = 1; day <= 31; day++) {
                const record = employeeData[day];
                otRow.push(
                    day <= daysInMonth && record ? record.ot || "" : ""
                );
            }

            otRow.push(otTotal, totalDays);
            rows.push(otRow);
        }
    });

    // One combined daily total row
    const totalRow = [
        "DAILY TOTAL (DUTY + OT)",
        ""
    ];

    for (let day = 1; day <= 31; day++) {
        totalRow.push(day <= daysInMonth ? dailyTotals[day] : "");
    }

    totalRow.push("", "");
    rows.push(totalRow);

    // CSV formatting
    const csvContent = rows
        .map(row =>
            row.map(value =>
                `"${String(value).replace(/"/g, '""')}"`
            ).join(",")
        )
        .join("\r\n");

    const blob = new Blob(
        ["\uFEFF" + csvContent],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `Attendance_${monthKey}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setTimeout(() => URL.revokeObjectURL(url), 1000);

    message.style.color = "green";
    message.textContent = "CSV exported successfully.";
});

// Initial table display
renderTable();
