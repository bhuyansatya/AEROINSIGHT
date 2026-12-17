
// ========================================
// GLOBAL VARIABLES
// ========================================

let currentFlight = null;

let currentSampleIndex = 0;

function formatParameterValue(parameterName, value) {

    if (value == null || String(value).trim() === "") {
        return "--";
    }

    let numericValue = Number(value);

    if (!Number.isFinite(numericValue)) {
        return value;
    }

    parameterName = parameterName.trim();

    if (["LATP", "LONP", "LONG"].includes(parameterName)) {
        return numericValue.toFixed(6);
    }

    if (parameterName === "MACH") {
        return numericValue.toFixed(3);
    }

    if (
        Object.prototype.hasOwnProperty.call(
            parameterUnits, parameterName
        ) &&
        !parameterName.startsWith("GMT_")
    ) {
        return numericValue.toFixed(2);
    }

    return value;
}


// ========================================
// PARAMETER MEASUREMENT UNITS
// ========================================

// Conventional aviation units.
// Verify against the original dataset documentation.

const parameterUnits = {

    // Primary Flight Parameters

    ALT: "ft",
    RALT: "ft",
    CALT: "ft",

    PTCH: "°",
    ROLL: "°",
    TH: "°",

    CAS: "kt",
    TAS: "kt",
    GS: "kt",

    MACH: "1",

    VRTG: "g",
    LATG: "g",

    AOA1: "°",
    AOA2: "°",


    // Engine Performance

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
    EGT_4: "°C",


    // Flight Controls

    AIL_1: "°",
    AIL_2: "°",

    ELEV_1: "°",
    ELEV_2: "°",

    FLAP: "°",
    RUDD: "°",


    // Navigation and Environment

    LATP: "°",
    LONP: "°",
    LONG: "°",

    TRK: "°",
    TRKM: "°",
    MH: "°",

    WS: "kt",
    WD: "°",

    SAT: "°C",
    TAT: "°C",


    // Engine Health

    OIP_1: "psi",
    OIP_2: "psi",
    OIP_3: "psi",
    OIP_4: "psi",

    OIT_1: "°C",
    OIT_2: "°C",
    OIT_3: "°C",
    OIT_4: "°C",


    // Recorded Time

    GMT_HOUR: "hr",
    GMT_MINUTE: "min",
    GMT_SEC: "sec"

};


// ========================================
// PARAMETER CATEGORIES
// ========================================

const parameterCategories = {

    "Primary Flight Parameters": [

        "ALT", "RALT", "CALT",
        "PTCH", "ROLL", "TH",
        "CAS", "TAS", "GS",
        "MACH", "VRTG", "LATG",
        "AOA1", "AOA2"

    ],

    "Engine & Performance": [

        "N1_1", "N1_2", "N1_3", "N1_4",
        "N2_1", "N2_2", "N2_3", "N2_4",
        "EGT_1", "EGT_2", "EGT_3", "EGT_4"

    ],

    "Flight Controls": [

        "AIL_1", "AIL_2",
        "ELEV_1", "ELEV_2",
        "FLAP", "RUDD", "RUDP", "PTRM",
        "SPL_1", "SPL_2", "SPL_3", "SPL_4"

    ],

    "Navigation & Environment": [

        "LATP", "LONP", "LONG",
        "TRK", "TRKM", "MH",
        "WS", "WD", "SAT", "TAT",
        "WSHR", "TMAG"

    ],

    "Fuel System": [

        "FQTY_1", "FQTY_2", "FQTY_3", "FQTY_4",
        "FF_1", "FF_2", "FF_3", "FF_4"

    ],

    "Hydraulic System": [

        "HYDG", "HYDY"

    ],

    "Engine Health": [

        "OIP_1", "OIP_2", "OIP_3", "OIP_4",
        "OIT_1", "OIT_2", "OIT_3", "OIT_4",
        "VIB_1", "VIB_2", "VIB_3", "VIB_4"

    ],

    "Aircraft Systems": [

        "LGDN", "LGUP", "WOW",
        "PACK", "WAI_1", "WAI_2"

    ],

    "Safety & Warnings": [

        "FIRE_1", "FIRE_2", "FIRE_3", "FIRE_4",
        "SMOK", "GPWS", "TCAS"

    ],

    "Engine Records": [

        "ECYC_1", "ECYC_2", "ECYC_3", "ECYC_4",
        "EHRS_1", "EHRS_2", "EHRS_3", "EHRS_4",
        "ESN_1", "ESN_2", "ESN_3", "ESN_4"

    ],

    "Flight Date & Time": [

        "DATE_DAY", "DATE_MONTH", "DATE_YEAR",
        "GMT_HOUR", "GMT_MINUTE", "GMT_SEC"

    ],

    "Communication": [

        "VHF1", "VHF2", "VHF3", "HF1", "HF2"

    ],

    "Flight Metadata": [

        "sample_index", "file_id", "segment_order"

    ]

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

            currentSampleIndex = 0;


            // Calculate missing values

            let missingValues = 0;

            for (let row of flight.flightData) {

                for (let value of row) {

                    if (
                        value == null ||
                        String(value).trim() === ""
                    ) {

                        missingValues++;

                    }

                }

            }


            // Update Dataset Statistics

            document.getElementById("totalSamples").textContent =
                flight.flightData.length;

            document.getElementById("totalColumns").textContent =
                flight.headers.length;

            document.getElementById("missingValues").textContent =
                missingValues;

            document.getElementById("fileFormat").textContent =
                "CSV";


            // Update Flight Information

            document.getElementById("flightId").textContent =
                flight.fileName.replace(/\.csv$/i, "");

            document.getElementById("fileName").textContent =
                flight.fileName;

            document.getElementById("dataType").textContent =
                "Flight Telemetry";

            document.getElementById("dataStatus").textContent =
                "Loaded";

            document.getElementById("datasetStatus").textContent =
                "Dataset Loaded";


            // Generate Parameter Groups

            generateParameterGroups();


            // Initialize Sample Controls

            initializeSampleControls();


            // Display Selected Sample

            updateSampleValues();


            // Initialize Expand and Collapse

            initializeGroupControls();

            // Generate Flight Data Preview

            


            console.log(
                "Flight information displayed successfully"
            );

        })

        .catch(function(error) {

            console.error(
                "Unable to load flight data:",
                error
            );

            document.getElementById("datasetStatus").textContent =
                "Unable to Load Dataset";

        });

}


// ========================================
// GENERATE PARAMETER GROUPS
// ========================================

function generateParameterGroups() {

    let container =
        document.getElementById("parameterGroups");

    container.innerHTML = "";

    let headers = currentFlight.headers;

    let assignedColumns = new Set();


    // Generate predefined parameter groups

    for (let groupName in parameterCategories) {

        let parameters = [];

        for (let parameter of parameterCategories[groupName]) {

            for (let i = 0; i < headers.length; i++) {

                if (
                    headers[i].trim() === parameter &&
                    !assignedColumns.has(i)
                ) {

                    parameters.push(i);

                    assignedColumns.add(i);

                }

            }

        }

        if (parameters.length > 0) {

            createParameterGroup(groupName, parameters);

        }

    }


    // Collect remaining columns

    let remainingColumns = [];

    for (let i = 0; i < headers.length; i++) {

        if (!assignedColumns.has(i)) {

            remainingColumns.push(i);

        }

    }


    // Divide remaining columns into groups of 12

    let groupNumber = 1;

    for (let i = 0; i < remainingColumns.length; i += 12) {

        let parameters =
            remainingColumns.slice(i, i + 12);

        createParameterGroup(
            "Other Parameters " + groupNumber,
            parameters
        );

        groupNumber++;

    }


    // Update total column count

    document.getElementById("groupParameterCount").textContent =
        headers.length + " Columns";


    console.log("Total columns:", headers.length);

    console.log(
        "Displayed columns:",
        container.querySelectorAll(".parameter-row").length
    );

}


// ========================================
// CREATE INDIVIDUAL PARAMETER GROUP
// ========================================

function createParameterGroup(groupName, parameters) {

    let container =
        document.getElementById("parameterGroups");


    // Create Group

    let group = document.createElement("div");

    group.className = "parameter-group";


    // Create Group Heading

    let heading = document.createElement("button");

    heading.type = "button";

    heading.className = "group-heading";

    heading.setAttribute("aria-expanded", "true");


    // Group Title

    let title = document.createElement("span");

    title.className = "group-title";

    title.textContent = groupName;


    // Expand and Collapse Arrow

    let arrow = document.createElement("span");

    arrow.className = "group-arrow";

    arrow.textContent = "▲";

    arrow.setAttribute("aria-hidden", "true");


    heading.appendChild(title);

    heading.appendChild(arrow);

    group.appendChild(heading);


    // Create Column Labels

    let labels = document.createElement("div");

    labels.className = "parameter-labels";

    for (let labelText of ["Parameter", "Value", "Unit"]) {

        let label = document.createElement("span");

        label.textContent = labelText;

        labels.appendChild(label);

    }

    group.appendChild(labels);


    // Create Group Content

    let content = document.createElement("div");

    content.className = "group-content";


    // Create Parameter Rows

    for (let columnIndex of parameters) {

        let row = document.createElement("div");

        row.className = "parameter-row";


        // Parameter Name

        let name = document.createElement("span");

        name.textContent =
            currentFlight.headers[columnIndex];


        // Parameter Value

        let value = document.createElement("strong");

        value.dataset.columnIndex = columnIndex;

        let sample =
            currentFlight.flightData[currentSampleIndex];

        let recordedValue = sample
            ? sample[columnIndex]
            : undefined;

value.textContent = formatParameterValue(
    currentFlight.headers[columnIndex],
    recordedValue
);


        // Parameter Measurement Unit

        let unit = document.createElement("small");

        unit.className = "parameter-unit";

        let parameterName =
            currentFlight.headers[columnIndex].trim();


        if (
            Object.prototype.hasOwnProperty.call(
                parameterUnits,
                parameterName
            )
        ) {

            unit.textContent =
                parameterUnits[parameterName] + "*";

            unit.title =
                "Conventional unit - not yet verified";

        } else {

            unit.textContent = "--";

            unit.title = "Unit not available";

        }


        // Add Name, Value and Unit

        row.appendChild(name);

        row.appendChild(value);

        row.appendChild(unit);

        content.appendChild(row);

    }


    // Add Group Content

    group.appendChild(content);

    container.appendChild(group);

}


// ========================================
// INITIALIZE SAMPLE CONTROLS
// ========================================

function initializeSampleControls() {

    let totalSamples = currentFlight.flightData.length;

    let slider = document.getElementById("sampleSlider");

    let input = document.getElementById("sampleInput");


    if (totalSamples === 0) {

        return;

    }


    // Configure Slider

    slider.min = 1;
    slider.max = totalSamples;
    slider.value = 1;
    slider.disabled = false;


    // Configure Sample Input

    input.min = 1;
    input.max = totalSamples;
    input.value = 1;
    input.disabled = false;


    // Slider Movement

    slider.oninput = function() {

        currentSampleIndex = Number(slider.value) - 1;

        updateSampleValues();

    };


    // Direct Sample Selection

    input.onchange = function() {

        let sample = Number(input.value);

        if (
            Number.isInteger(sample) &&
            sample >= 1 &&
            sample <= totalSamples
        ) {

            currentSampleIndex = sample - 1;

        }

        updateSampleValues();

    };


    // First Sample

    document.getElementById("firstSample").onclick =
        function() {

            currentSampleIndex = 0;

            updateSampleValues();

        };


    // Previous Sample

    document.getElementById("previousSample").onclick =
        function() {

            if (currentSampleIndex > 0) {

                currentSampleIndex--;

                updateSampleValues();

            }

        };


    // Next Sample

    document.getElementById("nextSample").onclick =
        function() {

            if (currentSampleIndex < totalSamples - 1) {

                currentSampleIndex++;

                updateSampleValues();

            }

        };


    // Last Sample

    document.getElementById("lastSample").onclick =
        function() {

            currentSampleIndex = totalSamples - 1;

            updateSampleValues();

        };

}


// ========================================
// UPDATE SELECTED SAMPLE VALUES
// ========================================

function updateSampleValues() {

    let sample =
        currentFlight.flightData[currentSampleIndex];

    if (!sample) {

        return;

    }

    let totalSamples =
        currentFlight.flightData.length;


    // Update All Parameter Values

    let valueElements = document.querySelectorAll(
        "#parameterGroups [data-column-index]"
    );

    for (let element of valueElements) {

        let columnIndex =
            Number(element.dataset.columnIndex);

        let value = sample[columnIndex];

        element.textContent = formatParameterValue(
    currentFlight.headers[columnIndex],
    value
);

                
    }


    // Update Current Sample Number

    document.getElementById("currentSample").textContent =
        (currentSampleIndex + 1) + " / " + totalSamples;

    document.getElementById("selectedSample").textContent =
        "Sample " + (currentSampleIndex + 1);


    // Synchronize Slider and Input

    document.getElementById("sampleSlider").value =
        currentSampleIndex + 1;

    document.getElementById("sampleInput").value =
        currentSampleIndex + 1;


    // Update Navigation Button States

    document.getElementById("firstSample").disabled =
        currentSampleIndex === 0;

    document.getElementById("previousSample").disabled =
        currentSampleIndex === 0;

    document.getElementById("nextSample").disabled =
        currentSampleIndex === totalSamples - 1;

    document.getElementById("lastSample").disabled =
        currentSampleIndex === totalSamples - 1;


    // Update Recorded Time

    updateRecordedTime(sample);

}


// ========================================
// UPDATE RECORDED GMT TIME
// ========================================

function updateRecordedTime(sample) {

    let headers = currentFlight.headers.map(
        header => header.trim()
    );

    let hourIndex =
        headers.indexOf("GMT_HOUR");

    let minuteIndex =
        headers.indexOf("GMT_MINUTE");

    let secondIndex =
        headers.indexOf("GMT_SEC");

    let timeDisplay =
        document.getElementById("recordedTime");


    // Check Required Time Columns

    if (
        hourIndex === -1 ||
        minuteIndex === -1 ||
        secondIndex === -1
    ) {

        timeDisplay.textContent = "--:--:--";

        return;

    }


    // Get Recorded Time Values

    let timeValues = [

        sample[hourIndex],

        sample[minuteIndex],

        sample[secondIndex]

    ];


    // Check Missing Values

    if (timeValues.some(value =>
        value == null ||
        String(value).trim() === ""
    )) {

        timeDisplay.textContent = "--:--:--";

        return;

    }


    // Convert String to Number

    let hour = Number(timeValues[0]);

    let minute = Number(timeValues[1]);

    let second = Number(timeValues[2]);


    // Validate Recorded Time

    if (
        !Number.isInteger(hour) ||
        !Number.isInteger(minute) ||
        !Number.isFinite(second) ||

        hour < 0 || hour > 23 ||

        minute < 0 || minute > 59 ||

        second < 0 || second >= 60
    ) {

        timeDisplay.textContent = "--:--:--";

        return;

    }


    // Display Time in HH:MM:SS Format

    timeDisplay.textContent =

        String(hour).padStart(2, "0") + ":" +

        String(minute).padStart(2, "0") + ":" +

        String(Math.floor(second)).padStart(2, "0");

}


// ========================================
// EXPAND AND COLLAPSE INDIVIDUAL GROUP
// ========================================

function setGroupExpanded(group, expanded) {

    let heading =
        group.querySelector(".group-heading");

    let content =
        group.querySelector(".group-content");

    let labels =
        group.querySelector(".parameter-labels");

    let arrow =
        group.querySelector(".group-arrow");


    // Show or Hide Group Content

    content.hidden = !expanded;

    labels.hidden = !expanded;


    // Update Arrow

    arrow.textContent = expanded ? "▲" : "▼";


    // Update Accessibility State

    heading.setAttribute(
        "aria-expanded",
        String(expanded)
    );

}


// ========================================
// INITIALIZE EXPAND AND COLLAPSE CONTROLS
// ========================================

function initializeGroupControls() {

    let expandButton =
        document.getElementById("expandAll");

    let collapseButton =
        document.getElementById("collapseAll");

    let groups = document.querySelectorAll(
        "#parameterGroups .parameter-group"
    );


    // Enable Buttons When Groups Are Available

    expandButton.disabled = groups.length === 0;

    collapseButton.disabled = groups.length === 0;


    // Expand All Groups

    expandButton.onclick = function() {

        for (let group of groups) {

            setGroupExpanded(group, true);

        }

    };


    // Collapse All Groups

    collapseButton.onclick = function() {

        for (let group of groups) {

            setGroupExpanded(group, false);

        }

    };


    // Individual Group Expand and Collapse

    for (let group of groups) {

        let heading =
            group.querySelector(".group-heading");

        let content =
            group.querySelector(".group-content");


        heading.onclick = function() {

            setGroupExpanded(group, content.hidden);

        };

    }

}

