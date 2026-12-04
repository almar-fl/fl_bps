$(document).ready(function () {
    $("#close_announcement").click(function () {
        $("#announcement").fadeOut(500);
    });
});
$(document).ready(function () {
    $("#close-notification").click(function () {
        $("#notification").fadeOut(500);
    });
});$(document).ready(function () {
    $('#agreed').click(function () {
        $('#AgreeTermss').attr('checked', true);
    });
});