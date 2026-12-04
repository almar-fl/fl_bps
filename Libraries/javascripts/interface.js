$(document).ready(function () {
    $(window).on("resize", function () {
        if (window.innerWidth < 770) {
            $('#accordionSidebar').addClass('toggled');
        }
    });
});

//function sidebarCollapse() {
//    if (window.innerWidth < 770) {
//        $("body").toggleClass("sidebar-toggled");
//        $(".sidebar").toggleClass("toggled");
//        if ($(".sidebar").hasClass("toggled")) {
//            $('.sidebar .collapse').collapse('hide');
//        }
//    }
//    else {

//    }
//}

(function ($) {
    $("input, select, textarea").attr("autocomplete", "off");

    "use strict"; // Start of use strict
    // Toggle the top side navigation
    if (/Android|webOS|iPhone|iPod|BlackBerry/i.test(navigator.userAgent)) {
        jQuery(function () {
            jQuery('#sidebarToggleTop').click();
        });
    }
    //$("#sidebarToggleTop").one("click", function () {
    //    $("#sidebarToggleTop").trigger('click');
    //});

    $("#sidebarToggleTop").on('click', function (e) {
        $('#accordionSidebar').removeClass('mv-toggled');
        $("body").toggleClass("sidebar-toggled");
        $(".sidebar").toggleClass("toggled");
        if ($(".sidebar").hasClass("toggled")) {
            $('.sidebar .collapse').collapse('hide');
        };
    });

    // Toggle the side navigation
    $("#sidebarToggle").on('click', function (e) {
        $("body").toggleClass("sidebar-toggled");
        $(".sidebar").toggleClass("toggled");
        if ($(".sidebar").hasClass("toggled")) {
            $('.sidebar .collapse').collapse('hide');
        };
    });

    // Close any open menu accordions when window is resized below 768px
    $(window).resize(function () {
        if ($(window).width() < 768) {
            $('.sidebar .collapse').collapse('hide');
        };
    });

    // Prevent the content wrapper from scrolling when the fixed side navigation hovered over
    $('body.fixed-nav .sidebar').on('mousewheel DOMMouseScroll wheel', function (e) {
        if ($(window).width() > 768) {
            var e0 = e.originalEvent,
                delta = e0.wheelDelta || -e0.detail;
            this.scrollTop += (delta < 0 ? 1 : -1) * 30;
            e.preventDefault();
        }
    });

    // Scroll to top button appear
    $(document).on('scroll', function () {
        var scrollDistance = $(this).scrollTop();
        if (scrollDistance > 100) {
            $('.scroll-to-top').fadeIn();
        } else {
            $('.scroll-to-top').fadeOut();
        }
    });

    // Smooth scrolling using jQuery easing
    $(document).on('click', 'a.scroll-to-top', function (e) {
        var $anchor = $(this);
        $('html, body').stop().animate({
            scrollTop: ($($anchor.attr('href')).offset().top)
        }, 50, 'easeInOutExpo');
        e.preventDefault();
    });

})(jQuery); // End of use strict

function guide1(){
    $("#guide-1").click();
}
function guide2(){
    $("#guide-2").click();
}
function guide3() {
    $("#guide-3").click();
}
function guide4() {
    $("#guide-4").click();
}
function guide5() {
    $("#guide-5").click();
}
function guide6() {
    $("#guide-6").click();
}
function guide7() {
    $("#guide-7").click();
}
function guide8() {
    $("#guide-8").click();
}
function guide9() {
    $("#guide-9").click();
}
function guide10() {
    $("#guide-10").click();
}
function guide11() {
    $("#guide-11").click();
}
function guide12() {
    $("#guide-12").click();
}
function guide13() {
    $("#guide-13").click();
}
