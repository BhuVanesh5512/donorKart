$(document).ready(function(){
      validateToken();
    const token = localStorage.getItem("token");
    if(!token){
        logout();
    }
    $(document).on("click", ".logoutBtn", function () {
        logout();
    });
})

function validateToken() {
  $.ajax({
    type: "GET",
    headers: setHeader(),
    url: "./api/php-scripts/adminToken.php",
    dataType: "json",
    success: function (res) {
      if (!res.status) {
        Swal.fire("Error", res.message, "warning").then(() => {
          logout();
          return;
        });
      }
      if(res.data.isAdmin){
          loadDonations();
      }
      else{
        logout();
      }
    },
    error: function (err) {
      console.error(err);
      logout();
    },
  });
}

function logout() {
  $.ajax({
    type: "GET",
    headers: setHeader(),
    url: "./api/php-scripts/logout.php",
    dataType: "json",
    success: function (res) {
      if (res) {
        localStorage.removeItem("token");
        window.location.replace("./index.html");
      }
    },
    error: function (err) {
      localStorage.removeItem("token");
      window.location.replace("./index.html");
    },
  });
}

function setHeader() {
  return { Authentication: localStorage.getItem("token") };
}

function loadDonations() {
    $.ajax({
        type: "GET",
        headers: setHeader(),
        url: "./api/php-scripts/getDonations.php",
        dataType: "json",
        success: function (res) {
            if (!res.status) {
                $("#adminContent").html(`<div class="alert alert-warning">${res.message}</div>`);
                return;
            }
            
            let html = `
            <div class="d-flex justify-content-between align-items-center mb-4 px-2">
                <h2 class="fw-bold text-dark">Donation History</h2>
                <button class="btn btn-outline-secondary rounded-pill px-4" onclick="loadDonations()"><i class="bi bi-arrow-clockwise me-2"></i>Refresh</button>
            </div>
            <div class="card border-0 shadow-sm rounded-4 overflow-hidden mb-5">
                <div class="table-responsive">
                    <table class="table table-hover mb-0 bg-white align-middle">
                        <thead class="table-light">
                            <tr>
                                <th class="py-3 px-4 text-muted small fw-bold text-uppercase">Donor Name</th>
                                <th class="py-3 text-muted small fw-bold text-uppercase">Mobile</th>
                                <th class="py-3 text-muted small fw-bold text-uppercase">Campaign</th>
                                <th class="py-3 text-muted small fw-bold text-uppercase">Amount</th>
                                <th class="py-3 px-4 text-muted small fw-bold text-uppercase">Date</th>
                            </tr>
                        </thead>
                        <tbody>
            `;
            
            if (res.data && res.data.length > 0) {
                res.data.forEach(donation => {
                    html += `
                        <tr>
                            <td class="fw-bold px-4 py-4 text-dark"><i class="bi bi-person-circle text-primary me-2"></i>${donation.donor_name}</td>
                            <td class="py-4 text-secondary">${donation.mobile}</td>
                            <td class="py-4 text-primary fw-medium">${donation.campaign_title}</td>
                            <td class="py-4 text-success fw-bold">$${donation.amount}</td>
                            <td class="px-4 py-4 text-muted small">${new Date(donation.donated_at).toLocaleString()}</td>
                        </tr>
                    `;
                });
            } else {
                html += `<tr><td colspan="5" class="text-center py-5 text-muted">No donations found yet.</td></tr>`;
            }
            
            html += `
                        </tbody>
                    </table>
                </div>
            </div>`;
            
            $("#adminContent").html(html);
        },
        error: function (err) {
            console.error(err);
            $("#adminContent").html(`<div class="alert alert-danger">Failed to load donations.</div>`);
        }
    });
}
