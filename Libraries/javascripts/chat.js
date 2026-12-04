

$(document).ready(function(){
  $("#show").click(function(){
    $("#chat").fadeIn();
    $("#show").hide();
  });
});		

$("#hide").click(function(){
    $("#chat").fadeOut(100);
    $("#show").show(1000);
});