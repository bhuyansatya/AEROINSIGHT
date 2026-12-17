let db;

let request = indexedDB.open("FlightDataAnalyzerV1", 1);

request.onupgradeneeded = function(event) {

    db = event.target.result;

    if (!db.objectStoreNames.contains("flights")) {

        db.createObjectStore("flights", {
            keyPath: "id"
        });

    }

};

request.onsuccess = function(event) {

    db = event.target.result;

    console.log("Database connected successfully");

    if (typeof loadSavedFlightData === "function") {

        loadSavedFlightData();

    }

};

request.onerror = function() {

    console.error("Database connection failed");

};

function saveFlightData(fileName, headers, flightData) {

    if (!db) {
        return Promise.reject("Database is not ready");
    }

    return new Promise(function(resolve, reject) {

        let transaction = db.transaction("flights", "readwrite");

        let store = transaction.objectStore("flights");

        let flight = {
            id: 1,
            fileName: fileName,
            headers: headers,
            flightData: flightData
        };

        store.put(flight);

        transaction.oncomplete = function() {

            console.log("Flight data saved successfully");
            resolve();

        };

        transaction.onerror = function() {

            reject(transaction.error);

        };

        transaction.onabort = function() {

            reject(transaction.error);

        };

    });

}

function getFlightData() {

    return new Promise(function(resolve, reject) {

        let transaction = db.transaction("flights", "readonly");

        let store = transaction.objectStore("flights");

        let request = store.get(1);

        request.onsuccess = function() {

            resolve(request.result);

        };

        request.onerror = function() {

            reject(request.error);

        };

    });

}

// ========================================
// CLEAR SAVED FLIGHT DATA
// ========================================

function clearFlightData() {

    return new Promise(function(resolve, reject) {

        if (!db) {
            reject("Database is not ready");
            return;
        }

        let transaction =
            db.transaction("flights", "readwrite");

        let store =
            transaction.objectStore("flights");

        store.clear();

        transaction.oncomplete = function() {

            console.log("Flight data cleared successfully");

            resolve();
        };

        transaction.onerror = function() {

            reject(transaction.error);
        };

        transaction.onabort = function() {

            reject(transaction.error);
        };
    });
}