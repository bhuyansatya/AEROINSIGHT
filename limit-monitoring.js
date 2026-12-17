
// ========================================
// GLOBAL VARIABLES
// ========================================

let currentFlight = null;

let limitViolations = [];


// ========================================
// PARAMETER LIMIT CONFIGURATION
// DEMONSTRATION LIMITS ONLY
// ========================================

const parameterLimits = {

    ALT:    { min: 0, max: 15000 },

    CAS:    { min: 0, max: 350 },

    TAS:    { min: 0, max: 400 },

    PTCH:   { min: -20, max: 20 },

    ROLL:   { min: -45, max: 45 },

    MACH:   { min: 0, max: 0.85 },

    VRTG:   { min: 0, max: 2.5 },

    LATG:   { min: -0.5, max: 0.5 },

    N1_1:   { min: 0, max: 100 },

    N1_2:   { min: 0, max: 100 },

    N1_3:   { min: 0, max: 100 },

    N1_4:   { min: 0, max: 100 },

    N2_1:   { min: 0, max: 100 },

    N2_2:   { min: 0, max: 100 },

    N2_3:   { min: 0, max: 100 },

    N2_4:   { min: 0, max: 100 },

    EGT_1:  { min: 0, max: 950 },

    EGT_2:  { min: 0, max: 950 },

    EGT_3:  { min: 0, max: 950 },

    EGT_4:  { min: 0, max: 950 }

};


// ========================================
// LOAD SAVED FLIGHT DATA
// ========================================

function loadSavedFlightData() {

    getFlightData()

        .then(function (flight) {

            if (!flight) {

                console.log("No flight data available");

                return;
            }

            currentFlight = flight;

            document.getElementById(
                "monitoringFlightId"
            ).textContent =
                flight.fileName.replace(/\.csv$/i, "");

            checkLimitViolations();

            displayLimitViolations();

            console.log("Limit monitoring completed");

        })

        .catch(function (error) {

            console.error(error);

            document.getElementById(
                "monitoringNote"
            ).textContent =
                "Unable to load or analyze flight data.";

        });

}


// ========================================
// CHECK LIMIT VIOLATIONS
// ========================================

function checkLimitViolations() {

    limitViolations = [];

    let headers = currentFlight.headers.map(
        header => header.trim()
    );

    let flightData = currentFlight.flightData;

    let monitoredParameters = 0;

    let missingValues = 0;

    let invalidValues = 0;

    let validValues = 0;


    // Loop through configured parameters

    for (let parameter in parameterLimits) {

        let columnIndex = headers.indexOf(parameter);


        // Skip unavailable parameters

        if (columnIndex === -1) {

            continue;
        }

        let limits = parameterLimits[parameter];

        monitoredParameters++;


        // Check every recorded sample

        for (let i = 0; i < flightData.length; i++) {

            let row = flightData[i];

            let rawValue = row[columnIndex];


            // Check missing values

            if (
                rawValue == null ||
                String(rawValue).trim() === ""
            ) {

                missingValues++;

                continue;
            }


            // Convert string to number

            let value = Number(rawValue);


            // Check invalid values

            if (!Number.isFinite(value)) {

                invalidValues++;

                continue;
            }

            validValues++;

            let status = "";

            let violatedLimit = null;


            // High limit violation

            if (value > limits.max) {

                status = "High";

                violatedLimit = limits.max;
            }


            // Low limit violation

            else if (value < limits.min) {

                status = "Low";

                violatedLimit = limits.min;
            }


            // Store only violated values

            if (status !== "") {

                limitViolations.push({

                    sampleIndex: i,

                    parameter: parameter,

                    recordedValue: value,

                    limit: violatedLimit,

                    exceededBy: Math.abs(
                        value - violatedLimit
                    ),

                    status: status,

                    recordedTime: getRecordedTime(
                        row, headers
                    )

                });

            }

        }

    }


    // Arrange violations in recorded sample order

    limitViolations.sort(function (a, b) {

        return a.sampleIndex - b.sampleIndex;

    });


    // Update monitoring information

    let monitoringMessage =
        "Demonstration limits only. " +
        "Monitored parameters: " +
        monitoredParameters +
        " | Valid values checked: " +
        validValues +
        " | Missing values: " +
        missingValues +
        " | Invalid values: " +
        invalidValues;


    if (validValues === 0) {

        monitoringMessage +=
            " | No valid monitored values available.";

    }


    document.getElementById(
        "monitoringNote"
    ).textContent = monitoringMessage;


    console.log(
        "Total violations:",
        limitViolations.length
    );

}


// ========================================
// GET RECORDED TIME
// ========================================

function getRecordedTime(row, headers) {

    let hourIndex = headers.indexOf("GMT_HOUR");

    let minuteIndex = headers.indexOf("GMT_MINUTE");

    let secondIndex = headers.indexOf("GMT_SEC");


    // Check whether time columns exist

    if (
        hourIndex === -1 ||
        minuteIndex === -1 ||
        secondIndex === -1
    ) {

        return "--";
    }


    let timeValues = [

        row[hourIndex],

        row[minuteIndex],

        row[secondIndex]

    ];


    // Check missing time values

    if (timeValues.some(function (value) {

        return value == null ||
               String(value).trim() === "";

    })) {

        return "--";
    }


    let hour = Number(timeValues[0]);

    let minute = Number(timeValues[1]);

    let second = Number(timeValues[2]);


    // Validate recorded time

    if (

        !Number.isInteger(hour) ||

        !Number.isInteger(minute) ||

        !Number.isFinite(second) ||

        hour < 0 || hour > 23 ||

        minute < 0 || minute > 59 ||

        second < 0 || second >= 60

    ) {

        return "--";
    }


    // Convert to HH:MM:SS format

    return (

        String(hour).padStart(2, "0") +

        ":" +

        String(minute).padStart(2, "0") +

        ":" +

        String(Math.floor(second)).padStart(2, "0")

    );

}


// ========================================
// FORMAT NUMERIC VALUES
// ========================================

function formatValue(parameter, value) {

    if (parameter === "MACH") {

        return value.toFixed(3);

    }

    return value.toFixed(2);

}


// ========================================
// DISPLAY LIMIT VIOLATIONS
// ========================================

function displayLimitViolations() {

    let tableBody = document.getElementById(
        "violationBody"
    );

    let searchValue = document.getElementById(
        "violationSearch"
    ).value.trim().toLowerCase();

    let selectedFilter = document.getElementById(
        "violationFilter"
    ).value;


    // Search and filter violations

    let filteredViolations = limitViolations.filter(
        function (violation) {

            let matchesSearch =
                violation.parameter.toLowerCase()
                    .includes(searchValue);

            let matchesFilter =

                selectedFilter === "all" ||

                violation.status.toLowerCase() ===
                selectedFilter;

            return matchesSearch && matchesFilter;

        }
    );


    // Clear existing table

    tableBody.innerHTML = "";


    // Check whether flight data is available

    if (!currentFlight) {

        document.getElementById(
            "violationCount"
        ).textContent = "-- Violations";

        tableBody.innerHTML = `
            <tr>
                <td colspan="7" class="empty-message">
                    No flight data available
                </td>
            </tr>
        `;

        return;
    }


    // Update violation count

    document.getElementById(
        "violationCount"
    ).textContent =

        filteredViolations.length +

        " of " +

        limitViolations.length +

        " Violations";


    // Handle empty results

    if (filteredViolations.length === 0) {

        let message =

            limitViolations.length === 0

            ? "No violations detected using configured limits"

            : "No matching violations found";


        tableBody.innerHTML = `
            <tr>
                <td colspan="7" class="empty-message">
                    ${message}
                </td>
            </tr>
        `;

        return;
    }


    // Create table rows

    let fragment = document.createDocumentFragment();


    filteredViolations.forEach(
        function (violation, index) {

            let row = document.createElement("tr");


            let values = [

                index + 1,

                violation.parameter,

                formatValue(
                    violation.parameter,
                    violation.recordedValue
                ),

                formatValue(
                    violation.parameter,
                    violation.limit
                ),

                formatValue(
                    violation.parameter,
                    violation.exceededBy
                ),

                violation.status,

                violation.recordedTime

            ];


            // Create individual table cells

            values.forEach(function (value, columnIndex) {

                let cell = document.createElement("td");

                cell.textContent = value;


                // Apply status color

                if (columnIndex === 5) {

                    cell.className =

                        violation.status === "High"

                        ? "high-violation"

                        : "low-violation";

                }

                row.appendChild(cell);

            });

            fragment.appendChild(row);

        }
    );


    tableBody.appendChild(fragment);

}


// ========================================
// SEARCH EVENT
// ========================================

document.getElementById(
    "violationSearch"
).addEventListener("input", function () {

    displayLimitViolations();

});


// ========================================
// FILTER EVENT
// ========================================

document.getElementById(
    "violationFilter"
).addEventListener("change", function () {

    displayLimitViolations();

});
