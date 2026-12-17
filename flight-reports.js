
// ========================================
// GLOBAL VARIABLES
// ========================================

let currentFlight = null;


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

            generateFlightReport();

            document.getElementById(
                "downloadPdf"
            ).disabled = false;

            document.getElementById(
                "reportStatus"
            ).textContent = "Report generated successfully";

            document.getElementById(
                "reportStatus"
            ).style.color = "#22c55e";

        })

        .catch(function (error) {

            console.error(error);

            document.getElementById(
                "reportStatus"
            ).textContent = "Unable to generate report";

            document.getElementById(
                "reportStatus"
            ).style.color = "#ef4444";

        });

}


// ========================================
// GENERATE FLIGHT REPORT
// ========================================

function generateFlightReport() {

    let headers = currentFlight.headers.map(
        header => header.trim()
    );

    let flightData = currentFlight.flightData;

    let totalSamples = flightData.length;

    let totalParameters = headers.length;


    // Flight ID

    let flightId = currentFlight.fileName.replace(
        /\.csv$/i, ""
    );


    // Flight Date and Time

    let flightDate = "--";

    let startTime = "--";

    let endTime = "--";

    let flightDuration = "--";


    if (totalSamples > 0) {

        let firstRow = flightData[0];

        let lastRow = flightData[totalSamples - 1];

        flightDate = getRecordedDate(
            firstRow, headers
        );

        startTime = getRecordedTime(
            firstRow, headers
        );

        endTime = getRecordedTime(
            lastRow, headers
        );

        flightDuration = calculateFlightDuration(
            firstRow, lastRow, headers
        );

    }


    // Maximum Altitude

    let maximumAltitude = calculateMaximumAltitude(
        headers, flightData
    );


    // Data Quality

    let dataQuality = calculateDataQuality(
        headers, flightData
    );


    // Update Flight Information

    document.getElementById(
        "reportFlightId"
    ).textContent = flightId;

    document.getElementById(
        "reportFlightDate"
    ).textContent = flightDate;

    document.getElementById(
        "reportStartTime"
    ).textContent = startTime;

    document.getElementById(
        "reportEndTime"
    ).textContent = endTime;

    document.getElementById(
        "reportDuration"
    ).textContent = flightDuration;

    document.getElementById(
        "reportMaxAltitude"
    ).textContent = maximumAltitude;

    document.getElementById(
        "reportTotalSamples"
    ).textContent = totalSamples.toLocaleString("en-US");

    document.getElementById(
        "reportTotalParameters"
    ).textContent = totalParameters;


    // Update Data Quality Information

    document.getElementById(
        "reportTotalValues"
    ).textContent =
        dataQuality.totalValues.toLocaleString("en-US");

    document.getElementById(
        "reportAvailableValues"
    ).textContent =
        dataQuality.availableValues.toLocaleString("en-US");

    document.getElementById(
        "reportMissingValues"
    ).textContent =
        dataQuality.missingValues.toLocaleString("en-US");

    document.getElementById(
        "reportCompleteness"
    ).textContent =
        dataQuality.completeness === null

        ? "--"

        : dataQuality.completeness.toFixed(2) + "%";


    console.log("Flight report generated successfully");

}


// ========================================
// READ NUMERIC PARAMETER VALUE
// ========================================

function getNumericValue(row, headers, parameter) {

    let columnIndex = headers.indexOf(parameter);

    if (columnIndex === -1) {

        return null;

    }

    let rawValue = row[columnIndex];

    if (
        rawValue == null ||
        String(rawValue).trim() === ""
    ) {

        return null;

    }

    let value = Number(rawValue);

    if (!Number.isFinite(value)) {

        return null;

    }

    return value;

}


// ========================================
// GET RECORDED DATE
// ========================================

function getRecordedDate(row, headers) {

    let day = getNumericValue(
        row, headers, "DATE_DAY"
    );

    let month = getNumericValue(
        row, headers, "DATE_MONTH"
    );

    let year = getNumericValue(
        row, headers, "DATE_YEAR"
    );


    // Validate date values

    if (
        !Number.isInteger(day) ||
        !Number.isInteger(month) ||
        !Number.isInteger(year) ||
        day < 1 || day > 31 ||
        month < 1 || month > 12 ||
        year < 1000 || year > 9999
    ) {

        return "--";

    }


    // Check calendar date

    let date = new Date(
        Date.UTC(year, month - 1, day)
    );

    if (
        date.getUTCDate() !== day ||
        date.getUTCMonth() !== month - 1 ||
        date.getUTCFullYear() !== year
    ) {

        return "--";

    }


    // Return DD-MM-YYYY

    return (

        String(day).padStart(2, "0") +

        "-" +

        String(month).padStart(2, "0") +

        "-" +

        String(year)

    );

}


// ========================================
// GET RECORDED TIME
// ========================================

function getRecordedTime(row, headers) {

    let hour = getNumericValue(
        row, headers, "GMT_HOUR"
    );

    let minute = getNumericValue(
        row, headers, "GMT_MINUTE"
    );

    let second = getNumericValue(
        row, headers, "GMT_SEC"
    );


    // Validate time values

    if (
        !Number.isInteger(hour) ||
        !Number.isInteger(minute) ||
        second === null ||
        hour < 0 || hour > 23 ||
        minute < 0 || minute > 59 ||
        second < 0 || second >= 60
    ) {

        return "--";

    }


    // Return HH:MM:SS

    return (

        String(hour).padStart(2, "0") +

        ":" +

        String(minute).padStart(2, "0") +

        ":" +

        String(Math.floor(second)).padStart(2, "0")

    );

}


// ========================================
// GET RECORDED TIMESTAMP
// ========================================

function getRecordedTimestamp(row, headers) {

    let date = getRecordedDate(row, headers);

    let time = getRecordedTime(row, headers);

    if (date === "--" || time === "--") {

        return null;

    }


    let dateParts = date.split("-").map(Number);

    let timeParts = time.split(":").map(Number);


    let day = dateParts[0];

    let month = dateParts[1];

    let year = dateParts[2];

    let hour = timeParts[0];

    let minute = timeParts[1];

    let second = timeParts[2];


    return Date.UTC(

        year,

        month - 1,

        day,

        hour,

        minute,

        second

    );

}


// ========================================
// CALCULATE FLIGHT DURATION
// ========================================

function calculateFlightDuration(
    firstRow, lastRow, headers
) {

    let startTimestamp = getRecordedTimestamp(
        firstRow, headers
    );

    let endTimestamp = getRecordedTimestamp(
        lastRow, headers
    );


    if (
        startTimestamp === null ||
        endTimestamp === null ||
        endTimestamp < startTimestamp
    ) {

        return "--";

    }


    // Convert milliseconds to seconds

    let totalSeconds = Math.floor(

        (endTimestamp - startTimestamp) / 1000

    );


    // Calculate hours, minutes and seconds

    let hours = Math.floor(totalSeconds / 3600);

    let minutes = Math.floor(
        (totalSeconds % 3600) / 60
    );

    let seconds = totalSeconds % 60;


    return (

        String(hours).padStart(2, "0") +

        ":" +

        String(minutes).padStart(2, "0") +

        ":" +

        String(seconds).padStart(2, "0")

    );

}


// ========================================
// CALCULATE MAXIMUM ALTITUDE
// ========================================

function calculateMaximumAltitude(
    headers, flightData
) {

    let altitudeIndex = headers.indexOf("ALT");

    if (altitudeIndex === -1) {

        return "--";

    }


    let maximumAltitude = -Infinity;


    for (let row of flightData) {

        let rawValue = row[altitudeIndex];

        if (
            rawValue == null ||
            String(rawValue).trim() === ""
        ) {

            continue;

        }

        let altitude = Number(rawValue);

        if (!Number.isFinite(altitude)) {

            continue;

        }

        maximumAltitude = Math.max(
            maximumAltitude, altitude
        );

    }


    if (maximumAltitude === -Infinity) {

        return "--";

    }


    // Altitude unit is assumed to be feet

    return maximumAltitude.toFixed(2) + " ft*";

}


// ========================================
// CALCULATE DATA QUALITY
// ========================================

function calculateDataQuality(
    headers, flightData
) {

    let totalValues =
        headers.length * flightData.length;

    let missingValues = 0;


    // Check every recorded value

    for (let row of flightData) {

        for (let i = 0; i < headers.length; i++) {

            let value = row[i];

            if (
                value == null ||
                String(value).trim() === ""
            ) {

                missingValues++;

            }

        }

    }


    // Calculate available values

    let availableValues =
        totalValues - missingValues;


    // Calculate completeness percentage

    let completeness = totalValues > 0

        ? (availableValues / totalValues) * 100

        : null;


    return {

        totalValues: totalValues,

        availableValues: availableValues,

        missingValues: missingValues,

        completeness: completeness

    };

}


// ========================================
// REPORT INFORMATION NOTE
// ========================================

let reportNote = document.createElement("p");

reportNote.textContent =
    "* Altitude unit assumed to be feet. " +
    "Flight duration represents the recorded time span. " +
    "Data completeness measures non-empty values.";

reportNote.style.fontSize = "12px";

reportNote.style.marginBottom = "15px";

document.querySelector(
    ".report-end"
).prepend(reportNote);


// ========================================
// DOWNLOAD PDF
// ========================================

document.getElementById(
    "downloadPdf"
).addEventListener("click", function () {

    if (!currentFlight) {

        return;

    }

    window.print();

});
