
const employees = [
    "SHAIK ABDHUL",
    "V.SRINIVAS",
    "V.KIRAN",
    "G.THARUN",
    "P.DASARATHA",
    "G.RAJESH",
    "V.SRAVAN",
    "B.SRINIVAS",
    "G.SHANKARAIAH"
];

const monthSelect = document.getElementById("monthSelect");
const employeeSelect = document.getElementById("employeeName");
const typeSelect = document.getElementById("attendanceType");
const shiftSelect = document.getElementById("shift");
const dateInput = document.getElementById("attendanceDate");

// LOAD SAVED DATA
let attendance = JSON.parse(
    localStorage.getItem("employeeAttendance26") || "{}"
);

// DEFAULT ATTENDANCE MONTH
const today = new Date();

let startYear = today.getFullYear();
let startMonth = today.getMonth();

if (today.getDate() < 26) {
    startMonth--;

    if (startMonth < 0) {
        startMonth = 11;
        startYear--;
    }
}

monthSelect.value =
    startYear + "-" +
    String(startMonth + 1).padStart(2, "0");

// EMPLOYEE DROPDOWN
employees.forEach(name => {

    const option = document.createElement("option");

    option.value = name;
    option.textContent = name;

    employeeSelect.appendChild(option);

});

// DATE FORMAT
function dateKey(date) {

    return date.getFullYear() + "-" +
        String(date.getMonth() + 1).padStart(2, "0") + "-" +
        String(date.getDate()).padStart(2, "0");

}

// ATTENDANCE DATES: 26 TO NEXT MONTH 25
function getDates() {

    const [year, month] = monthSelect.value.split("-").map(Number);

    const dates = [];

    for (let i = 0; i < 31; i++) {

        dates.push(
            new Date(year, month - 1, 26 + i)
        );

    }

    return dates;

}

// LOCAL STORAGE
function saveData() {

    localStorage.setItem(
        "employeeAttendance26",
        JSON.stringify(attendance)
    );

}

// SHIFT DROPDOWN
function updateShiftOptions() {

    const name = employeeSelect.value;
    const type = typeSelect.value;

    const otOption = typeSelect.querySelector(
        'option[value="OT"]'
    );

    otOption.disabled = name === "SHAIK ABDHUL";

    if (name === "SHAIK ABDHUL" && type === "OT") {
        typeSelect.value = "DUTY";
    }

    shiftSelect.innerHTML = `
        <option value="">Select Shift</option>
    `;

    let shifts = [];

    if (typeSelect.value === "DUTY") {
        shifts = ["A", "B", "C", "G", "L"];
    }

    if (typeSelect.value === "OT") {
        shifts = ["B", "C"];
    }

    shifts.forEach(shift => {

        const option = document.createElement("option");

        option.value = shift;
        option.textContent =
            shift === "L" ? "LEAVE" : shift;

        shiftSelect.appendChild(option);

    });

}

// DROPDOWN EVENTS
employeeSelect.addEventListener(
    "change",
    updateShiftOptions
);

typeSelect.addEventListener(
    "change",
    updateShiftOptions
);

// ADD ATTENDANCE
function saveAttendance() {

    const name = employeeSelect.value;
    const type = typeSelect.value;
    const shift = shiftSelect.value;
    const date = dateInput.value;

    if (!name) {
        alert("Please select Employee Name");
        return;
    }

    if (!shift) {
        alert("Please select Shift");
        return;
    }

    if (!date) {
        alert("Please select Date");
        return;
    }

    const validDate = getDates().some(
        d => dateKey(d) === date
    );

    if (!validDate) {
        alert("Select date between 26th and 25th");
        return;
    }

    if (name === "SHAIK ABDHUL" && type === "OT") {
        alert("SHAIK ABDHUL has no OT");
        return;
    }

    const month = monthSelect.value;

    if (!attendance[month]) {
        attendance[month] = {};
    }

    if (!attendance[month][name]) {
        attendance[month][name] = {};
    }

    if (!attendance[month][name][date]) {
        attendance[month][name][date] = {};
    }

    attendance[month][name][date][type] = shift;

    // SAVE DATA
    saveData();

    // UPDATE TABLE
    renderTable();

    // CLEAR EMPLOYEE AND SHIFT
    employeeSelect.value = "";
    shiftSelect.value = "";

    // REFRESH SHIFT OPTIONS
    updateShiftOptions();

    alert("Attendance Added Successfully!");

}

// GET ATTENDANCE VALUE
function getValue(name, date, type) {

    return attendance[monthSelect.value]
        ?. [name]
        ?. [date]
        ?. [type] || "";

}

// DUTY OR OT TOTAL
function countValues(name, type, dates) {

    let total = 0;

    dates.forEach(d => {

        const value = getValue(
            name,
            dateKey(d),
            type
        );

        if (value !== "" && value !== "L") {
            total++;
        }

    });

    return total;

}

// EMPLOYEE TOTAL DAYS
function getTotalDays(name, dates) {

    let total = 0;

    dates.forEach(d => {

        const date = dateKey(d);

        const duty = getValue(name, date, "DUTY");
        const ot = getValue(name, date, "OT");

        if (
            (duty !== "" && duty !== "L") ||
            (ot !== "" && ot !== "L")
        ) {
            total++;
        }

    });

    return total;

}

// DAILY TOTAL
function getDailyTotal(date) {

    let total = 0;

    employees.forEach(name => {

        ["DUTY", "OT"].forEach(type => {

            const value = getValue(name, date, type);

            if (value !== "" && value !== "L") {
                total++;
            }

        });

    });

    return total;

}

// DISPLAY TABLE
function renderTable() {

    const dates = getDates();

    document.getElementById("period").textContent =
        "ATTENDANCE PERIOD: " +
        dateKey(dates[0]) + " TO " +
        dateKey(dates[30]);

    // TABLE HEADING
    let head = `
        <tr>
            <th class="employee">EMPLOYEE NAME</th>
            <th>TYPE</th>
    `;

    dates.forEach(d => {

        head += `<th>${d.getDate()}</th>`;

    });

    head += `
        <th>TOTAL</th>
        <th>TOTAL DAYS</th>
        </tr>
    `;

    document.getElementById("tableHead").innerHTML = head;

    // TABLE BODY
    let body = "";

    employees.forEach(name => {

        ["DUTY", "OT"].forEach(type => {

            body += `<tr class="${type.toLowerCase()}-row">`;

            if (type === "DUTY") {

                body += `
                    <td class="employee" rowspan="2">
                        ${name}
                    </td>
                `;

            }

            body += `<td>${type}</td>`;

            dates.forEach(d => {

                const value = getValue(
                    name,
                    dateKey(d),
                    type
                );

                body += `<td>${value}</td>`;

            });

            const total = countValues(name, type, dates);

            body += `
                <td class="total-cell">${total}</td>
            `;

            if (type === "DUTY") {

                const totalDays = getTotalDays(name, dates);

                body += `
                    <td class="total-cell" rowspan="2">
                        ${totalDays}
                    </td>
                `;

            }

            body += "</tr>";

        });

    });

    document.getElementById("tableBody").innerHTML = body;

    // LAST ROW
    let foot = `
        <tr>
            <td colspan="2" class="daily-total">
                DAILY TOTAL (DUTY + OT)
            </td>
    `;

    let grandTotal = 0;

    // EACH DATE TOTAL
    dates.forEach(d => {

        const dailyTotal = getDailyTotal(dateKey(d));

        grandTotal += dailyTotal;

        foot += `
            <td class="daily-total">${dailyTotal}</td>
        `;

    });

    // GRAND TOTAL
    foot += `
        <td class="grand-total">${grandTotal}</td>
    `;

    // GRAND TOTAL DAYS
    let grandTotalDays = 0;

    employees.forEach(name => {

        grandTotalDays += getTotalDays(name, dates);

    });

    foot += `
        <td class="grand-total">${grandTotalDays}</td>
    `;

    foot += "</tr>";

    document.getElementById("tableFoot").innerHTML = foot;

}

// EXPORT CSV
function exportCSV() {

    const dates = getDates();

    let csv = [];

    let heading = ["EMPLOYEE NAME", "TYPE"];

    dates.forEach(d => {
        heading.push(d.getDate());
    });

    heading.push("TOTAL");
    heading.push("TOTAL DAYS");

    csv.push(heading.join(","));

    employees.forEach(name => {

        ["DUTY", "OT"].forEach(type => {

            let row = [name, type];

            dates.forEach(d => {

                row.push(
                    getValue(name, dateKey(d), type)
                );

            });

            row.push(countValues(name, type, dates));

            row.push(
                type === "DUTY"
                    ? getTotalDays(name, dates)
                    : ""
            );

            csv.push(row.join(","));

        });

    });

    // DAILY TOTAL ROW IN CSV
    let dailyRow = ["DAILY TOTAL", "DUTY + OT"];

    dates.forEach(d => {
        dailyRow.push(getDailyTotal(dateKey(d)));
    });

    let grandTotal = dates.reduce(
        (sum, d) => sum + getDailyTotal(dateKey(d)),
        0
    );

    let grandTotalDays = employees.reduce(
        (sum, name) => sum + getTotalDays(name, dates),
        0
    );

    dailyRow.push(grandTotal);
    dailyRow.push(grandTotalDays);

    csv.push(dailyRow.join(","));

    const blob = new Blob(
        ["\uFEFF" + csv.join("\n")],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");

    a.href = url;
    a.download = "Attendance_Register.csv";

    a.click();

    URL.revokeObjectURL(url);

}

// MONTH CHANGE
monthSelect.addEventListener(
    "change",
    renderTable
);

// INITIAL SETTINGS
dateInput.value = dateKey(today);

updateShiftOptions();

renderTable();
