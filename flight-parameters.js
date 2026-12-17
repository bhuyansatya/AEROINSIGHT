// ========================================
// GLOBAL VARIABLES
// ========================================

let currentFlight = null;

let parameterStatistics = [];


// ========================================
// PARAMETER CONFIGURATION
// ========================================

const parameterGroups = {

    "Primary Flight": {
        ALT: "ft",
        RALT: "ft",
        CAS: "knots",
        TAS: "knots",
        GS: "knots",
        MACH: "--",
        PTCH: "deg",
        ROLL: "deg",
        TH: "deg",
        VSPS: "ft/min"
    },

    "Acceleration": {
        VRTG: "g",
        LATG: "g"
    },

    "Navigation": {
        LATP: "deg",
        LONP: "deg",
        MH: "deg",
        TRK: "deg"
    },

    "Engine Parameters": {
        N1_1: "%",
        N1_2: "%",
        N1_3: "%",
        N1_4: "%",
        N2_1: "%",
        N2_2: "%",
        N2_3: "%",
        N2_4: "%",
        EGT_1: "°C",
        EGT_2: "°C",
        EGT_3: "°C",
        EGT_4: "°C"
    },

    "Control Surface": {
        FLAP: "deg",
        AIL_1: "deg",
        AIL_2: "deg",
        ELEV_1: "deg",
        ELEV_2: "deg",
        RUDD: "deg"
    },

    "Environmental": {
        SAT: "°C",
        TAT: "°C",
        WD: "deg",
        WS: "knots"
    }

};


// ========================================
// LOAD SAVED FLIGHT DATA
// ========================================

function loadSavedFlightData() {

    getFlightData()

        .then(function(flight) {

            if (!flight) {

                console.log("No flight data available");

                return;
            }

            currentFlight = flight;

            updateFlightSummary();

            calculateParameterStatistics();

            initializeCategoryFilter();

            displayParameterStatistics();

            console.log("Parameter statistics loaded");

        })

        .catch(function(error) {

            console.error(
                "Unable to load flight data:",
                error
            );

        });
}


// ========================================
// UPDATE FLIGHT SUMMARY
// ========================================

function updateFlightSummary() {

    document.getElementById("selectedFlight").textContent =
        currentFlight.fileName.replace(/\.csv$/i, "");

    document.getElementById("totalColumns").textContent =
        currentFlight.headers.length;

    document.getElementById("totalSamples").textContent =
        currentFlight.flightData.length;

    document.getElementById("flightDuration").textContent =
        "--";
}



function calculateParameterStatistics() {

    parameterStatistics = [];

    let headers = currentFlight.headers.map(
        header => header.trim()
    );

    let flightData = currentFlight.flightData;


    // Loop through all CSV columns

    for (let columnIndex = 0;
         columnIndex < headers.length;
         columnIndex++) {

        let parameter = headers[columnIndex];

        let category = "Other Parameters";

        let unit = "--";


        // Identify parameter category and unit

        for (let group in parameterGroups) {

            if (Object.prototype.hasOwnProperty.call(
                parameterGroups[group], parameter
            )) {

                category = group;

                unit = parameterGroups[group][parameter];

                break;
            }

        }


        // Initialize statistical variables

        let minimum = Infinity;

        let maximum = -Infinity;

        let sum = 0;

        let validSamples = 0;

        let missingSamples = 0;

        let invalidSamples = 0;


        // Check all recorded samples

        for (let row of flightData) {

            let rawValue = row[columnIndex];


            // Check missing values

            if (
                rawValue == null ||
                String(rawValue).trim() === ""
            ) {

                missingSamples++;

                continue;
            }


            // Convert string to number

            let value = Number(rawValue);


            // Check non-numeric values

            if (!Number.isFinite(value)) {

                invalidSamples++;

                continue;
            }


            // Calculate minimum and maximum

            minimum = Math.min(minimum, value);

            maximum = Math.max(maximum, value);


            // Calculate total

            sum += value;

            validSamples++;

        }


        // Calculate average

        let average = validSamples > 0

            ? sum / validSamples

            : null;


        // Store parameter statistics

        parameterStatistics.push({

            parameter: parameter,

            category: category,

            minimum: validSamples > 0
                ? minimum : null,

            maximum: validSamples > 0
                ? maximum : null,

            average: average,

            unit: unit,

            validSamples: validSamples,

            missingSamples: missingSamples,

            invalidSamples: invalidSamples

        });

    }


    console.log(
        "Total Parameters:",
        parameterStatistics.length
    );

}


// ========================================
// FORMAT STATISTICAL VALUES
// ========================================

function formatValue(parameter, value) {

    if (value === null || !Number.isFinite(value)) {

        return "--";
    }

    if (parameter === "LATP" || parameter === "LONP") {

        return value.toFixed(6);
    }

    if (parameter === "MACH") {

        return value.toFixed(3);
    }

    return value.toFixed(2);

}


// ========================================
// INITIALIZE CATEGORY FILTER
// ========================================

function initializeCategoryFilter() {

    let categoryFilter =
        document.getElementById("categoryFilter");

    categoryFilter.innerHTML =
        '<option value="all">All Categories</option>';

    let categories = new Set(

        parameterStatistics.map(
            item => item.category
        )

    );

    for (let category of categories) {

        let option = document.createElement("option");

        option.value = category;

        option.textContent = category;

        categoryFilter.appendChild(option);

    }

}


// ========================================
// DISPLAY PARAMETER STATISTICS
// ========================================

function displayParameterStatistics() {

    let tableBody =
        document.getElementById("statisticsBody");

    let searchValue =
        document.getElementById("parameterSearch")
            .value.trim().toLowerCase();

    let selectedCategory =
        document.getElementById("categoryFilter").value;


    // Filter parameters

    let filteredStatistics = parameterStatistics.filter(

        function(item) {

            let matchesSearch =
                item.parameter.toLowerCase()
                    .includes(searchValue);

            let matchesCategory =
                selectedCategory === "all" ||
                item.category === selectedCategory;

            return matchesSearch && matchesCategory;

        }

    );


    // Clear previous table records

    tableBody.innerHTML = "";


    // Update parameter count

    document.getElementById("parameterCount").textContent =
        filteredStatistics.length + " Parameters";


    // Check empty results

    if (filteredStatistics.length === 0) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="9" class="empty-message">
                    No matching parameters available
                </td>
            </tr>
        `;

        return;
    }


    // Generate table rows

    filteredStatistics.forEach(function(item, index) {

        let row = document.createElement("tr");

        let values = [

            index + 1,

            item.parameter,

            item.category,

            formatValue(item.parameter, item.minimum),

            formatValue(item.parameter, item.maximum),

            formatValue(item.parameter, item.average),

            item.unit === "--" ? "--" : item.unit + "*",

            item.validSamples,

            item.missingSamples

        ];

        values.forEach(function(value) {

            let cell = document.createElement("td");

            cell.textContent = value;

            row.appendChild(cell);

        });

        row.title =
            "Invalid samples: " + item.invalidSamples;

        tableBody.appendChild(row);

    });

}


// ========================================
// SEARCH EVENT
// ========================================

document.getElementById("parameterSearch")
    .addEventListener("input", function() {

        displayParameterStatistics();

    });


// ========================================
// CATEGORY FILTER EVENT
// ========================================

document.getElementById("categoryFilter")
    .addEventListener("change", function() {

        displayParameterStatistics();

    });