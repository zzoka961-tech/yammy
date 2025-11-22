
var sideBar = document.querySelector(".sideBar"); 
var openCloseIcon = document.querySelector(".open-close-icon");
var rowData = document.getElementById("rowData");
var loadingElement = document.querySelector(".loading");

let menu = document.getElementById("menu");
let sidebar = document.getElementById("sidebar");
let hamburger = document.getElementById("hamburger");

hamburger.onclick = () => {
  hamburger.classList.toggle("active");
  sidebar.classList.toggle("move");
  menu.classList.toggle("show");
};


function showLoading() {
    loadingElement.style.display = "flex";
    document.body.style.overflow = "hidden";
}

function hideLoading() {
    loadingElement.style.opacity = 0;
    setTimeout(function() {
        loadingElement.style.display = "none";
        document.body.style.overflow = "auto";
    }, 500);
}

document.addEventListener("DOMContentLoaded", function() {
    getMeals();
    addEventListeners();
});


async function getMeals() {
    showLoading();
    var response = await fetch("https://www.themealdb.com/api/json/v1/1/search.php?s=");
    var data = await response.json();
    if (data.meals) {
        displayMeals(data.meals);
    } else {
        rowData.innerHTML = `<h3 class="text-black text-center">No meals found</h3>`;
    }
    hideLoading();
}


function displayMeals(meals) {
    var cartona = ``;
    for (var i = 0; i < meals.length; i++) {
        var meal = meals[i];
        cartona += `<div class="col-md-3 ">
                        <div class="meal-item cursor-pointer">
                            <div class="iner position-relative overflow-hidden rounded-2" data-id="${meal.idMeal}">
                                <img src="${meal.strMealThumb}" class="w-100" alt="${meal.strMeal}">
                                <div class="meal-layer text-white">
                                    <h3>${meal.strMeal}</h3>
                                </div>
                            </div>
                        </div>
                    </div>`;
    }
    rowData.innerHTML = cartona;
}


async function getMealDetails(mealId) {
    showLoading();
    var response = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${mealId}`);
    var data = await response.json();
    if (data.meals && data.meals[0]) {
        displayMealDetails(data.meals[0]);
    } else {
        rowData.innerHTML = `<h3 class="text-white text-center">Meal details not found</h3>`;
    }
    hideLoading();
}

function displayMealDetails(meal) {
    var ingredients = ``;
    for (var i = 1; i <= 20; i++) {
        var ingredient = meal[`strIngredient${i}`];
        var measure = meal[`strMeasure${i}`];
        if (ingredient && ingredient.trim() !== '') {
            ingredients += `<li class="alert alert-info m-2 p-2 rounded">${measure} ${ingredient}</li>`;
        }
    }

    var tags = ``;
    if (meal.strTags) {
        var tagArr = meal.strTags.split(',');
        for (var j = 0; j < tagArr.length; j++) {
            if (tagArr[j].trim() !== '') {
                tags += `<span class="badge bg-danger text-white m-1">${tagArr[j].trim()}</span> `;
            }
        }
    }

    rowData.innerHTML = `<div class="col-md-4">
                            <img class="w-100 rounded-3 mb-3" src="${meal.strMealThumb}" alt="${meal.strMeal}">
                            <h2 class="text-white">${meal.strMeal}</h2>
                        </div>
                        <div class="col-md-8 text-white">
                            <h3>Instructions</h3>
                            <p>${meal.strInstructions}</p>
                            <h3>Area: <span class="text-black">${meal.strArea}</span></h3>
                            <h3>Category: <span class="text-warning">${meal.strCategory}</span></h3>
                            <h3>Recipes :</h3>
                            <ul class="list-unstyled d-flex flex-wrap">${ingredients}</ul>
                            ${tags ? `<h3>Tags:</h3><div class="mb-3">${tags}</div>` : ''}
                            <a href="${meal.strSource || '#'}" target="_blank" class="btn btn-success me-2">Source</a>
                            <a href="${meal.strYoutube || '#'}" target="_blank" class="btn btn-danger">YouTube</a>
                        </div>`;
}


async function showCategoriesPage() {
    showLoading();
    var response = await fetch("https://www.themealdb.com/api/json/v1/1/categories.php");
    var data = await response.json();
    if (data.categories) {
        displayCategories(data.categories);
    } else {
        rowData.innerHTML = `<h3 class="text-black text-center">No categories found</h3>`;
    }
    hideLoading();
}

function displayCategories(categories) {
    var cartona = ``;
    for (var i = 0; i < categories.length; i++) {
        var cat = categories[i];
        cartona += `<div class="col-md-3 mb-4">
                        <div class="meal-item cursor-pointer" data-category="${cat.strCategory}">
                            <div class="iner position-relative overflow-hidden rounded-2">
                                <img src="${cat.strCategoryThumb}" class="w-100" alt="${cat.strCategory}">
                                <div class="meal-layer">
                                    <h3 class="text-white">${cat.strCategory}</h3>
                                </div>
                            </div>
                        </div>
                    </div>`;
    }
    rowData.innerHTML = cartona;

    var items = rowData.querySelectorAll(".meal-item");
    for (var i = 0; i < items.length; i++) {
        items[i].addEventListener("click", function() {
            getMealsByCategory(this.dataset.category);
        });
    }
}


async function getMealsByCategory(category) {
    showLoading();
    var response = await fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?c=${category}`);
    var data = await response.json();
    if (data.meals) {
        displayMeals(data.meals);
    } else {
        rowData.innerHTML = `<h3 class="text-black text-center">No meals found in this category</h3>`;
    }
    hideLoading();
}

function showSearchPage() {
    rowData.innerHTML = `<div class="col-12">
                            <h2 class="text-white mb-3">Search Meals</h2>
                            <input type="text" id="searchInput" class="form-control mb-3" placeholder="Type meal name...">
                            <button id="searchBtn" class="btn btn-primary">Search</button>
                            <div id="searchResults" class="row mt-3 g-4"></div>
                        </div>`;

    document.getElementById("searchBtn").addEventListener("click", async function() {
        var query = document.getElementById("searchInput").value.trim();
        if (!query) return;

        showLoading();
        var response = await fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${query}`);
        var data = await response.json();
        if (data.meals) {
            displaySearchResults(data.meals);
        } else {
            document.getElementById("searchResults").innerHTML = `<h3 class="text-white text-center">No results found</h3>`;
        }
        hideLoading();
    });
}

function displaySearchResults(meals) {
    var container = document.getElementById("searchResults");
    var cartona = ``;
    for (var i = 0; i < meals.length; i++) {
        var meal = meals[i];
        cartona += `<div class="col-md-3 mb-4">
                        <div class="meal-item cursor-pointer">
                            <div class="iner position-relative overflow-hidden rounded-2" data-id="${meal.idMeal}">
                                <img src="${meal.strMealThumb}" class="w-100" alt="${meal.strMeal}">
                                <div class="meal-layer">
                                    <h3>${meal.strMeal}</h3>
                                </div>
                            </div>
                        </div>
                    </div>`;
    }
    container.innerHTML = cartona;
}


function showContactPage() {
    rowData.innerHTML = `<div class="col-12">
                            <h2 class="text-black mb-3">Contact Us</h2>
                            <form id="contactForm">
                                <div class="mb-3">
                                    <input type="text" class="form-control" placeholder="Your Name" required>
                                </div>
                                <div class="mb-3">
                                    <input type="email" class="form-control" placeholder="Your Email" required>
                                </div>
                                <div class="mb-3">
                                    <textarea class="form-control" placeholder="Your Message" rows="5" required></textarea>
                                </div>
                                <button type="submit" class="btn btn-success">Send</button>
                            </form>
                        </div>`;

    document.getElementById("contactForm").addEventListener("submit", function(e) {
        e.preventDefault();
        alert("Message sent! (This is just a demo)");
        e.target.reset();
    });
}


function addEventListeners() {
    openCloseIcon.addEventListener("click", function() {
        sideBar.classList.toggle("active");
        openCloseIcon.classList.toggle("fa-align-justify");
        openCloseIcon.classList.toggle("fa-xmark");
    });

    rowData.addEventListener("click", function(event) {
        var target = event.target;
        while (target && !target.dataset.id && target !== rowData) {
            target = target.parentNode;
        }
        if (target && target.dataset.id) {
            getMealDetails(target.dataset.id);
        }
    });

    document.getElementById("homeBtn").addEventListener("click", getMeals);
    document.getElementById("searchLi").addEventListener("click", showSearchPage);
    document.getElementById("contactLi").addEventListener("click", showContactPage);
    document.getElementById("categoriesLi").addEventListener("click", showCategoriesPage);
}
