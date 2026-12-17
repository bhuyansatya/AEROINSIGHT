let fileInput = document.getElementById("flightFile");

fileInput.addEventListener("change", function () {

    let file = fileInput.files[0];

    if (!file) {
        return;
    }

    // Reset previous file information

    document.getElementById("fileName").textContent = "--";
    document.getElementById("totalFiles").textContent = "--";
    document.getElementById("totalColumns").textContent = "--";
    document.getElementById("totalSamples").textContent = "--";

    let status = document.getElementById("uploadStatus");

    // Validate file format

    if (!file.name.toLowerCase().endsWith(".csv")) {

        status.textContent = "Invalid file format";
        status.style.color = "red";

        return;
    }

    // Validate empty file

    if (file.size === 0) {

        status.textContent = "File is empty";
        status.style.color = "red";

        return;
    }

    status.textContent = "Loading...";
    status.style.color = "#38bdf8";

    let reader = new FileReader();

    reader.onload = function () {

        let csvData = reader.result;

        // Check empty content

        if (csvData.trim() === "") {

            status.textContent = "File is empty";
            status.style.color = "red";

            return;
        }

        let rows = csvData.trim().split(/\r?\n/);

        // Check whether flight records are available

        if (rows.length < 2) {

            status.textContent = "No flight records found";
            status.style.color = "red";

            return;
        }

        let headers = rows[0].split(",");

        let flightData = [];

        for (let i = 1; i < rows.length; i++) {

            if (rows[i].trim() === "") {
                continue;
            }

            let columns = rows[i].split(",");

            // Validate column count

            if (columns.length !== headers.length) {

                status.textContent = "Invalid CSV structure";
                status.style.color = "red";

                return;
            }

            flightData.push(columns);
        }

        // Display information in console

        console.log("Selected File:", file.name);
        console.log("Parameter Names:", headers);
        console.log("Flight Data:", flightData);
        console.log("Total Columns:", headers.length);
        console.log("Total Samples:", flightData.length);

        // Update Dashboard

        document.getElementById("fileName").textContent = file.name;

        document.getElementById("totalFiles").textContent = fileInput.files.length;

        document.getElementById("totalColumns").textContent = headers.length;

        document.getElementById("totalSamples").textContent = flightData.length;

        saveFlightData(file.name, headers, flightData)

            .then(function () {

    status.textContent = "Successfully loaded";
    status.style.color = "#4ade80";

    clearButton.disabled = false;

})

            .catch(function (error) {

                status.textContent = "Unable to save flight data";
                status.style.color = "red";

                console.error(error);

            });

    };

    // Handle file reading error

    reader.onerror = function () {

        status.textContent = "Unable to read file";
        status.style.color = "red";

    };

    reader.readAsText(file);

});

function loadSavedFlightData() {

    getFlightData()

        .then(function(flight) {

            if (!flight) {
                return;
            }

            document.getElementById("fileName").textContent = flight.fileName;

            document.getElementById("totalFiles").textContent = 1;

            document.getElementById("totalColumns").textContent = flight.headers.length;

            document.getElementById("totalSamples").textContent = flight.flightData.length;

            document.getElementById("uploadStatus").textContent = "Successfully loaded";

            document.getElementById("uploadStatus").style.color = "#4ade80";

            clearButton.disabled = false;

        })

        .catch(function(error) {

            console.error("Unable to retrieve flight data:", error);

        });

}

// ========================================
// CLEAR FLIGHT DATA BUTTON
// ========================================

const clearButton =
    document.getElementById("clearFlightData");

clearButton.addEventListener("click", function() {

    let confirmed = confirm(
        "Are you sure you want to clear flight data?"
    );

    if (!confirmed) {
        return;
    }

    clearFlightData()

        .then(function() {

            location.reload();

        })

        .catch(function(error) {

            console.error(error);

            alert("Unable to clear flight data");

        });
});