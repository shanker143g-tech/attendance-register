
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

const employee = document.getElementById("employeeName");
const duty = document.getElementById("duty");
const ot = document.getElementById("ot");
const dateInput = document.getElementById("date");

const shifts = document.querySelectorAll(
    'input[name="duties"]'
);

const dutyTypes = document.querySelectorAll(
    'input[name="dutyType"]'
);

const table = document.getElementById("attendanceTable");

let attendance = JSON.parse(
    localStorage.getItem("attendanceData")
) || {};

// 1. DATE RANGE: 26 TO NEXT MONTH 25

function getDateRange(value) {

    const selected = new Date(value + "T00:00:00");

    let year = selected.getFullYear();
    let month = selected.getMonth();

    if (selected.getDate() < 26) {
        month--;
    }

    const start = new Date(year, month, 26);
    const end = new Date(year, month + 1, 25);

    let dates = [];

    for (
        let d = new Date(start);
        d <= end;
        d.setDate(d.getDate() + 1)
    ) {

        const y = d.getFullYear();

        const m = String(d.getMonth() + 1).padStart(2, "0");

        const day = String(d.getDate()).padStart(2, "0");

        dates.push(`${y}-${m}-${day}`);
    }

    return dates;
}

// 2. EMPLOYEE SELECTION

employee.addEventListener("change", function() {

    duty.checked = false;
    ot.checked = false;

    duty.disabled = false;
    ot.disabled = false;

    shifts.forEach(shift => {
        shift.checked = false;
        shift.disabled = true;
    });

    if (employee.value === "SHAIK ABDHUL") {
        ot.disabled = true;
    }

});

// 3. DUTY TYPE SELECTION

dutyTypes.forEach(type => {

    type.addEventListener("change", function() {

        dutyTypes.forEach(item => {

            if (item !== this) {
                item.checked = false;
            }

        });

        shifts.forEach(shift => {
            shift.checked = false;
            shift.disabled = true;
        });

        if (!this.checked) return;

        shifts.forEach(shift => {

            if (employee.value === "SHAIK ABDHUL") {

                if (
                    ["L", "W/O", "G"].includes(shift.value)
                ) {
                    shift.disabled = false;
                }

            }

            else if (this.value === "Duty") {

                shift.disabled = false;

            }

            else if (this.value === "OT") {

                if (
                    ["B", "C", "G"].includes(shift.value)
                ) {
                    shift.disabled = false;
                }

            }

        });

    });

});

// 4. ONLY ONE SHIFT SELECTION

shifts.forEach(shift => {

    shift.addEventListener("change", function() {

        if (this.checked) {

            shifts.forEach(item => {

                if (item !== this) {
                    item.checked = false;
                }

            });

        }

    });

});

// 5. CREATE ATTENDANCE TABLE

function createTable() {

    if (!dateInput.value) return;

    const dates = getDateRange(dateInput.value);

    table.innerHTML = "";

    // TABLE HEADER

    const header = document.createElement("tr");

    const headings = [
        "Employee Name",
        "Duty Type",
        ...dates.map(d => Number(d.slice(8, 10))),
        "Duty / OT Total",
        "Total Days"
    ];

    headings.forEach((heading, index) => {

        const th = document.createElement("th");

        th.textContent = heading;

        if (index === 0) {
            th.className = "employee-name";
        }

        if (index >= headings.length - 2) {
            th.className = "total-column";
        }

        header.appendChild(th);

    });

    table.appendChild(header);

    let grandDuty = 0;
    let grandOT = 0;

    // EMPLOYEE ROWS

    employees.forEach(emp => {

        const types = emp === "SHAIK ABDHUL"
            ? ["Duty"]
            : ["Duty", "OT"];

        types.forEach((type, rowIndex) => {

            const tr = document.createElement("tr");

            // EMPLOYEE NAME

            if (rowIndex === 0) {

                const nameCell = document.createElement("td");

                nameCell.textContent = emp;

                nameCell.rowSpan = types.length;

                nameCell.className = "employee-name";

                tr.appendChild(nameCell);

            }

            // DUTY TYPE

            const typeCell = document.createElement("td");

            typeCell.textContent = type;

            tr.appendChild(typeCell);

            let rowTotal = 0;

            // DATE CELLS

            dates.forEach(date => {

                const td = document.createElement("td");

                const key = `${emp}|${type}|${date}`;

                td.textContent = attendance[key] || "";

                if (attendance[key]) {
                    rowTotal++;
                }

                tr.appendChild(td);

            });

            // DUTY / OT TOTAL

            const totalCell = document.createElement("td");

            totalCell.textContent = rowTotal;

            totalCell.className = "total-column";

            tr.appendChild(totalCell);

            // TOTAL DAYS

            const daysCell = document.createElement("td");

            daysCell.textContent = rowTotal;

            daysCell.className = "total-column";

            tr.appendChild(daysCell);

            if (type === "Duty") {
                grandDuty += rowTotal;
            } else {
                grandOT += rowTotal;
            }

            table.appendChild(tr);

        });

    });

    // 6. DAILY TOTAL ROW

    const totalRow = document.createElement("tr");

    totalRow.className = "daily-total";

    const title = document.createElement("td");

    title.textContent = "DAILY TOTAL";

    title.colSpan = 2;

    totalRow.appendChild(title);

    // DAILY DUTY + OT TOTAL

    dates.forEach(date => {

        let dailyTotal = 0;

        employees.forEach(emp => {

            const types = emp === "SHAIK ABDHUL"
                ? ["Duty"]
                : ["Duty", "OT"];

            types.forEach(type => {

                const key = `${emp}|${type}|${date}`;

                if (attendance[key]) {
                    dailyTotal++;
                }

            });

        });

        const td = document.createElement("td");

        td.textContent = dailyTotal;

        totalRow.appendChild(td);

    });

    // LAST SECOND COLUMN TOTAL

    const overall = document.createElement("td");

    overall.textContent = grandDuty + grandOT;

    overall.className = "total-column";

    totalRow.appendChild(overall);

    // LAST COLUMN TOTAL DAYS

    const overallDays = document.createElement("td");

    overallDays.textContent = grandDuty + grandOT;

    overallDays.className = "total-column";

    totalRow.appendChild(overallDays);

    table.appendChild(totalRow);

}

// 7. ADD BUTTON

document.getElementById("addButton").addEventListener("click", function() {

    const emp = employee.value;

    const date = dateInput.value;

    const selectedType = document.querySelector(
        'input[name="dutyType"]:checked'
    );

    const selectedShift = document.querySelector(
        'input[name="duties"]:checked'
    );

    if (!date || !emp || !selectedType || !selectedShift) {

        alert("Please select all details");

        return;

    }

    const key = `${emp}|${selectedType.value}|${date}`;

    attendance[key] = selectedShift.value;

    localStorage.setItem(
        "attendanceData",
        JSON.stringify(attendance)
    );

    createTable();

});

// 8. EXPORT CSV

document.getElementById("exportButton").addEventListener("click", function() {

    let csv = [];

    table.querySelectorAll("tr").forEach(row => {

        const cells = [...row.querySelectorAll("th, td")];

        const values = cells.map(cell =>
            '"' + cell.innerText.replace(/"/g, '""') + '"'
        );

        csv.push(values.join(","));

    });

    const blob = new Blob(
        [csv.join("\n")],
        { type: "text/csv;charset=utf-8;" }
    );

    const link = document.createElement("a");

    link.href = URL.createObjectURL(blob);

    link.download = "Attendance_Register.csv";

    link.click();

    URL.revokeObjectURL(link.href);

});

// 9. PRINT BUTTON

document.getElementById("printButton").addEventListener("click", function() {

    window.print();

});

// 10. DATE CHANGE

dateInput.addEventListener("change", createTable);

// 11. INITIAL DATE

const today = new Date();

dateInput.value =
    today.getFullYear() + "-" +
    String(today.getMonth() + 1).padStart(2, "0") + "-" +
    String(today.getDate()).padStart(2, "0");

// 12. INITIAL TABLE

createTable();
