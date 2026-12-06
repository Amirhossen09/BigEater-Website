var foods = []; 

function fetchFoods() {
    fetch('https://big-eater-api.onrender.com/api/foods')
        .then(function(response) { return response.json(); })
        .then(function(data) {
            foods = data;
            renderMenu(); 
        })
        .catch(function(error) {
            console.error('Error fetching foods:', error);
            var container = document.getElementById("menu-container");
            if (container) {
                container.innerHTML = '<p class="text-center text-danger">خطا در ارتباط با سرور.</p>';
            }
        });
}

function renderMenu() {
  var container = document.getElementById("menu-container"); 
  if (!container) return;

  container.innerHTML = ""; 

  var html = "";
  for (var i = 0; i < foods.length; i++) {
    var f = foods[i];
    
    var avg = parseFloat(f.avg_rating).toFixed(1); 
    var avgStarsHtml = '';
    for (var s = 1; s <= 5; s++) {
        if (s <= Math.round(f.avg_rating)) {
            avgStarsHtml += '<span style="color: gold; font-size: 1.1rem;">★</span>';
        } else {
            avgStarsHtml += '<span style="color: #ccc; font-size: 1.1rem;">★</span>';
        }
    }

    var interactiveStars = '<div class="mt-2 d-flex justify-content-center align-items-center" id="rating-container-' + f.id + '">';
    interactiveStars += '<small class="text-muted me-2">امتیاز دهید:</small>';
    for (var s = 1; s <= 5; s++) {
        interactiveStars += '<span class="star-icon" style="cursor:pointer; font-size:1.5rem; color: #ddd; padding:0 2px; transition: color 0.2s;" ' +
                            'onmouseover="highlightStars(' + f.id + ', ' + s + ')" ' +
                            'onmouseout="resetStars(' + f.id + ')" ' +
                            'onclick="submitRating(' + f.id + ', ' + s + ')">★</span>';
    }
    interactiveStars += '</div>';

    html += '<div class="col-md-4 col-sm-6 mb-4">';
    html += '  <div class="card h-100 shadow-sm">';
    html += '    <img src="' + f.image + '" class="card-img-top" alt="' + f.name + '" style="height: 200px; object-fit: cover;">';
    html += '    <div class="card-body text-center d-flex flex-column">';
    html += '      <h5 class="card-title fw-bold">' + f.name + '</h5>';
    
    html += '      <div class="mb-2" title="میانگین: ' + avg + ' از ۵">';
    html += '        <span>' + avgStarsHtml + '</span>';
    html += '        <small class="text-muted ms-1">(' + f.total_votes + ' رای)</small>';
    html += '      </div>';

    html += '      <p class="card-text text-danger fw-bold mt-auto fs-5">' + f.price.toLocaleString() + ' تومان</p>';
    html += interactiveStars;
    html += '      <button class="btn btn-primary w-100 mt-3" onclick="addToOrder(' + f.id + ')">🛒 افزودن به سفارش</button>';
    html += '    </div>';
    html += '  </div>';
    html += '</div>';
  }
  container.innerHTML = html;
}

function highlightStars(foodId, count) {
    var container = document.getElementById('rating-container-' + foodId);
    var stars = container.querySelectorAll('.star-icon');
    for (var i = 0; i < stars.length; i++) {
        if (i < count) {
            stars[i].style.color = 'gold'; 
        } else {
            stars[i].style.color = '#ddd'; 
        }
    }
}

function resetStars(foodId) {
    var container = document.getElementById('rating-container-' + foodId);
    var stars = container.querySelectorAll('.star-icon');
    for (var i = 0; i < stars.length; i++) {
        stars[i].style.color = '#ddd'; 
    }
}

function submitRating(foodId, score) {
    var user = JSON.parse(localStorage.getItem("currentUser") || "null");
    
    if (!user) {
        alert("برای ثبت امتیاز، ابتدا باید وارد حساب کاربری خود شوید.");
        window.location.href = "login.html";
        return;
    }

    highlightStars(foodId, score);
    fetch('https://big-eater-api.onrender.com/api/ratings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }, // 🌟 بدون توکن
        body: JSON.stringify({
            user_email: user.email,
            food_id: foodId,
            rating: score
        })
    })
    .then(function(res) { return res.json(); })
    .then(function(data) {
        if (data.message === 'امتیاز با موفقیت ثبت شد') {
            alert("🎉 ممنون از امتیاز شما!\nشما " + score + " ستاره دادید.");
            fetchFoods(); 
        }
    })
    .catch(function(err) {
        alert("خطا در ثبت امتیاز");
    });
}

function addToOrder(id) {
  var order = JSON.parse(localStorage.getItem("order") || "[]");
  var existingItem = null;
  for (var i = 0; i < order.length; i++) {
    if (order[i].id === id) {
      existingItem = order[i];
      break;
    }
  }

  if (existingItem) {
    existingItem.qty += 1;
  } else {
    order.push({ id: id, qty: 1 });
  }
  localStorage.setItem("order", JSON.stringify(order));
  alert("به سبد خرید اضافه شد! 🛒");
}

document.addEventListener("DOMContentLoaded", fetchFoods);