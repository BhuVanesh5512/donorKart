$(document).ready(function(){
      validateToken()
    const token = localStorage.getItem("token");
    console.log(token);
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
          loadCampaigns();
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

function loadCampaigns() {
    $.ajax({
        type: "GET",
        headers: setHeader(),
        url: "./api/php-scripts/getAdminCampaigns.php",
        dataType: "json",
        success: function (res) {
            if (!res.status) {
                $("#adminContent").html(`<div class="alert alert-warning">${res.message}</div>`);
                return;
            }
            
            let html = `
            <div class="d-flex justify-content-between align-items-center mb-4 mt-4 px-2">
                <h2 class="fw-bold text-dark">Manage Campaigns</h2>
                <a href="adminaddCampaign.html" class="btn btn-primary shadow-sm rounded-pill px-4 fw-medium"><i class="bi bi-plus-circle me-2"></i>Add Campaign</a>
            </div>
            <div class="card border-0 shadow-sm rounded-4 overflow-hidden mb-5">
                <div class="table-responsive">
                    <table class="table table-hover mb-0 bg-white align-middle">
                        <thead class="table-light">
                            <tr>
                                <th class="py-3 px-4 text-muted small fw-bold text-uppercase">Title</th>
                                <th class="py-3 text-muted small fw-bold text-uppercase">Target</th>
                                <th class="py-3 text-muted small fw-bold text-uppercase" style="min-width: 200px;">Progress</th>
                                <th class="py-3 text-muted small fw-bold text-uppercase">Status</th>
                                <th class="py-3 px-4 text-muted small fw-bold text-uppercase">Created Date</th>
                            </tr>
                        </thead>
                        <tbody>
            `;
            
            if (res.data && res.data.length > 0) {
                res.data.forEach(campaign => {
                    let progress = 0;
                    if (campaign.target_amount > 0) {
                        progress = Math.min(100, Math.round((campaign.total_donations / campaign.target_amount) * 100));
                    }
                    html += `
                        <tr>
                            <td class="fw-bold px-4 py-4 text-primary">${campaign.title}</td>
                            <td class="fw-medium text-secondary py-4">$${campaign.target_amount}</td>
                            <td class="py-4">
                                <div class="d-flex align-items-center mb-1">
                                    <span class="me-2 text-success fw-bold text-sm">$${campaign.total_donations}</span>
                                    <span class="text-muted small ms-auto fw-bold">${progress}%</span>
                                </div>
                                <div class="progress rounded-pill bg-light" style="height: 6px;">
                                    <div class="progress-bar rounded-pill" role="progressbar" style="width: ${progress}%; background-color: #e57252;" aria-valuenow="${progress}" aria-valuemin="0" aria-valuemax="100"></div>
                                </div>
                            </td>
                            <td class="py-4"><span class="badge bg-success px-3 py-2 rounded-pill fw-medium">Active</span></td>
                            <td class="px-4 py-4 text-muted">${new Date(campaign.created_at).toLocaleDateString()}</td>
                        </tr>
                    `;
                });
            } else {
                html += `<tr><td colspan="5" class="text-center py-5 text-muted">No campaigns found. Create one!</td></tr>`;
            }
            
            html += `
                        </tbody>
                    </table>
                </div>
            </div>`;
            
            if ($("#adminContent").length === 0) {
                $(".container-fluid").append('<div class="container" id="adminContent"></div>');
            }
            $("#adminContent").html(html);
        },
        error: function (err) {
            console.error(err);
            if ($("#adminContent").length === 0) {
                $(".container-fluid").append('<div class="container" id="adminContent"></div>');
            }
            $("#adminContent").html(`<div class="alert alert-danger">Failed to load campaigns.</div>`);
        }
    });
}
