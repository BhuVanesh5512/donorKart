$(document).ready(function(){
    if($("#header").length) $("#header").load("./header.html");
    if($("#adminNav").length) {
        $("#adminNav").load("./adminNav.html", function() {
            let currentPath = window.location.pathname.split('/').pop();
            if(currentPath === '') currentPath = 'adminDashboard.html';
            
            $('#adminNav .nav-item a').removeClass('active');
            
            $('#adminNav .nav-item a').each(function() {
                let href = $(this).attr('href');
                if (href && href.includes(currentPath)) {
                    $(this).addClass('active');
                }
            });
        });
    }
});
