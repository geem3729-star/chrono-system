// 1. Open (or create) the database
const request = indexedDB.open("ChronosLocalDB", 1);

request.onupgradeneeded = function(event) {
    const db = event.target.result;
    // Create an object store (like a table) for time sessions
    if (!db.objectStoreNames.contains("sessions")) {
        db.createObjectStore("sessions", { keyPath: "id", autoIncrement: true });
        console.log("IndexedDB: 'sessions' table created!");
    }
};

request.onsuccess = function(event) {
    const db = event.target.result;
    console.log("IndexedDB: Connected successfully!");
    
    // TEST: Save a fake session to the local database
    saveTestSession(db);
};

request.onerror = function(event) {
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
        console.log("IndexedDB: Successfully saved a test session locally! 🎉");
    };
}