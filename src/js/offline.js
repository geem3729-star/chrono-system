{
    const dbRequest = indexedDB.open("ChronosLocalDB", 1);

    dbRequest.onupgradeneeded = function(event) {
        const db = event.target.result;
        if (!db.objectStoreNames.contains("sessions")) {
            db.createObjectStore("sessions", { keyPath: "id", autoIncrement: true });
            console.log("IndexedDB: 'sessions' table created!");
        }
    };

    dbRequest.onsuccess = function(event) {
        const db = event.target.result;
        console.log("IndexedDB: Connected successfully!");
        saveTestSession(db);
    };

    dbRequest.onerror = function(event) {
        console.error("IndexedDB error:", event.target.error);
    };

    function saveTestSession(db) {
        const transaction = db.transaction(["sessions"], "readwrite");
        const store = transaction.objectStore("sessions");

        const testSession = {
            module: "MTHS 172",
            durationSec: 3600,
            date: new Date().toISOString()
        };

        const addRequest = store.add(testSession);

        addRequest.onsuccess = function() {
            console.log("IndexedDB: Successfully saved a test session locally!");
        };
    }
}