

$("#button").on("click", function () {
    $("body").animate({ scrollTop: 0 }, 500);
});

$(document).ready(function () {

    //$("#showToast").click(function () {
    //    $('.toast').toast('show');
    //});

});

$(document).ready(function () {

    //Wizard
    $('a[data-toggle="tab"]').on('show.bs.tab', function (e) {

        var $target = $(e.target);

        if ($target.parent().hasClass('disabled')) {
            return false;
        }
    });

    $(".next-step").click(function (e) {

        var $active = $('.wizard .nav-tabs li.active');
        $active.next().removeClass('disabled');
        nextTab($active);

    });
    $(".prev-step").click(function (e) {

        var $active = $('.wizard .nav-tabs li.active');
        prevTab($active);

    });
});

function nextTab(elem) {
    $(elem).next().find('a[data-toggle="tab"]').click();
}
function prevTab(elem) {
    $(elem).prev().find('a[data-toggle="tab"]').click();
}

function philippines() {
    document.getElementById("philippine-map").src = "/Content/Images/philippine-map1.png";
}
function philippine() {
    document.getElementById("philippine-map").src = "/Content/Images/philippine-maps.png";
}
function luzon() {
    document.getElementById("philippine-map").src = "/Content/Images/luzon.png";
}
function visayas() {
    document.getElementById("philippine-map").src = "/Content/Images/visayas.png";
}
function mindanao() {
    document.getElementById("philippine-map").src = "/Content/Images/mindanao.png";
}
