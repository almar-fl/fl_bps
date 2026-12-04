$(function () {
    // Start the connection.
    $.connection.hub.start().done(function () {
        console.log("Connected to SignalR hub.");
    }).fail(function (error) {
        console.error("Could not connect: " + error);
    });
});