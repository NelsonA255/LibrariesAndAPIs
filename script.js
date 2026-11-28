// Function to get Location. Returns a promise that resolves into {lat, long}
function getLocation() {
    // Create a new promise
    let locationPromise = new Promise((resolve, reject) => {
        // Access the current position of the user:
        navigator.geolocation.getCurrentPosition((pos) => {
            // Grab the lat and long
            let long = pos.coords.longitude;
            let lat = pos.coords.latitude;
            // If you can get those values: resolve with an object or reject if not
            resolve({ lat, long });
        }, reject);
    });
    // Return the promise
    return locationPromise;
}


// Write your code here:

// TODO 1: Handle form submission
$("#tripForm").submit(async function (event) {

    // Prevent the form from reloading the page
    event.preventDefault();

    // Collect the date and notes from the form
    let formData = new FormData(document.querySelector("#tripForm"));
    let date = formData.get("tripDate");
    let notes = formData.get("notes");

    // Get the current location of the user
    let location = await getLocation();

    // Build the API URL using the user's coordinates
    let url = `https://api.open-meteo.com/v1/forecast?latitude=${location.lat}&longitude=${location.long}&daily=sunrise,sunset&current=temperature_2m&timezone=auto&forecast_days=1&temperature_unit=fahrenheit`;

    // Get weather information using Axios
    let response = await axios.get(url);
    let data = response.data;

    // Create an object containing the hunting log information
    let logEntry = {
        latitude: location.lat,
        longitude: location.long,
        date: date,
        sunriseTime: data.daily.sunrise[0],
        sunsetTime: data.daily.sunset[0],
        notes: notes,
        temperature: data.current.temperature_2m
    };

    // Check if hunting logs already exist in local storage
    if (localStorage.getItem("huntingLogs")) {

        // Retrieve the existing logs and convert them into an array
        let logs = JSON.parse(localStorage.getItem("huntingLogs"));

        // Add the new hunting log to the array
        logs.push(logEntry);

        // Convert the updated array into a string and save it
        localStorage.setItem("huntingLogs", JSON.stringify(logs));

    } else {

        // Create an array containing the first hunting log
        let logs = [logEntry];

        // Convert the array into a string and save it
        localStorage.setItem("huntingLogs", JSON.stringify(logs));
    }

    // Refresh the displayed hunting logs
    loadLogs();
});


// TODO 2: Display saved hunting logs
function loadLogs() {

    // Retrieve the saved hunting logs from local storage
    let savedLogs = localStorage.getItem("huntingLogs");

    // Display a message if no hunting logs exist
    if (!savedLogs) {
        $("#logContainer").html("<p>No hunting logs saved yet.</p>");
        return;
    }

    // Convert the stored string back into an array
    let logs = JSON.parse(savedLogs);

    // Check if the array is empty
    if (logs.length === 0) {
        $("#logContainer").html("<p>No hunting logs saved yet.</p>");
        return;
    }

    // Create an empty string to hold the HTML
    let logHTML = "";

    // Loop through the saved hunting logs
    for (let log of logs) {

        logHTML += `
            <div class="log">
                <h3>Date: ${log.date}</h3>
                <p>Latitude: ${log.latitude}</p>
                <p>Longitude: ${log.longitude}</p>
                <p>Sunrise: ${log.sunriseTime}</p>
                <p>Sunset: ${log.sunsetTime}</p>
                <p>Temperature: ${log.temperature} °F</p>
                <p>Notes: <span class="log-notes"></span></p>
            </div>
        `;
    }

    // Display all the hunting logs using jQuery
    $("#logContainer").html(logHTML);

    // Display the notes as text instead of executable HTML
    for (let i = 0; i < logs.length; i++) {
        document.querySelectorAll(".log-notes")[i].textContent = logs[i].notes;
    }
}

// Display previously saved hunting logs when the page loads
loadLogs();