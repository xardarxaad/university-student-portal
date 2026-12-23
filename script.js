document.getElementById("loginForm").addEventListener("submit", function(event)
{

    event.preventDefault();


    let phone = document.getElementById("phone").value;

    let password = document.getElementById("password").value;



    localStorage.setItem("studentPhone", phone);

    localStorage.setItem("studentPassword", password);



    window.location.href = "dashboard.html";


});