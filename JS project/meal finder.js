document.getElementById("menu_container").addEventListener("click", function () {
  document.getElementById("menu").style.display = "block";
});

document.getElementById("icon").addEventListener("click", function () {
  document.getElementById("menu").style.display = "none";
});

let categoryData = [];

// Fetch all categories initially
fetch("https://www.themealdb.com/api/json/v1/1/categories.php")
  .then(response => response.json())
  .then(data => {
    categoryData = data.categories;
  })
  .catch(error => {
    document.getElementById("category-info").innerHTML = '<p>Error loading categories.</p>';
    console.error('Error fetching categories:', error);
  });

// Handle menu clicks
document.querySelectorAll('#menu li').forEach(item => {
  item.addEventListener('click', () => {
    const category = item.textContent;
    displayCategoryInfo(category);
    fetchMeals(category);
    document.getElementById("sixth").style.display = "none";
    document.getElementById("menu").style.display = "none";
    document.getElementById("search_fooditems").style.display = "none";
    document.getElementById("category-info").style.border = "1px solid red";
    document.getElementById("third").style.display = "block";
    document.getElementById("fourth").style.display = "none";
    document.getElementById("fifth").style.display = "none";
  });
});

function displayCategoryInfo(category) {
  const selectedCategory = categoryData.find(cat => cat.strCategory === category);
  if (selectedCategory) {
    document.getElementById("category-info").innerHTML = `
      <h2>${selectedCategory.strCategory}</h2>
      <p>${selectedCategory.strCategoryDescription}</p>
    `;
  } else {
    document.getElementById("category-info").innerHTML = '<p>Category not found.</p>';
  }
}

function fetchMeals(category) {
  const mealsHeader = document.getElementById("meals-header");
  fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?c=${category}`)
    .then(res => res.json())
    .then(data => {
      let html = '';
      if (data.meals) {
        mealsHeader.style.display = 'block';
        data.meals.forEach(meal => {
          html += `
            <div class="meal-card">
              <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
              <p>${meal.strMeal}</p>
            </div>
          `;
        });
      } else {
        html = '<p>No meals found for this category.</p>';
      }
      document.getElementById("meals-grid").innerHTML = html;
    })
    .catch(error => {
      document.getElementById("meals-grid").innerHTML = `<p>Error loading meals for ${category}.</p>`;
      console.error(`Error fetching meals for ${category}:`, error);
    });
}

// Search functionality
function fetchsearch() {
  let word = document.getElementById("search").value;
  const mealsHeader = document.getElementById("header");
  fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${word}`)
    .then(res => res.json())
    .then(data => {
      let html = '';
      if (data.meals) {
        mealsHeader.style.display = 'block';
        data.meals.forEach(meal => {
          html += `
            <div class="card">
              <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
              <p>${meal.strMeal}</p>
            </div>
          `;
        });
      } else {
        html = '<p>No meals found for this category.</p>';
      }
      document.getElementById("fooditems").innerHTML = html;
    });
}

// Category display
const categoryContainer = document.getElementById("category");
categoryContainer.id = "container";
let categoriesData = [];

fetch("https://www.themealdb.com/api/json/v1/1/categories.php")
  .then(res => res.json())
  .then(data => {
    categoriesData = data.categories;
    categoriesData.forEach(cat => {
      const card = document.createElement("div");
      card.classList.add("category-card");
      card.id = "card_image";

      const img = document.createElement("img");
      img.src = cat.strCategoryThumb;
      img.width = 250;

      const para = document.createElement("p");
      para.textContent = cat.strCategory;
      para.style.float = "right";
      para.style.backgroundColor = "chocolate";

      card.append(para, img);
      categoryContainer.appendChild(card);
    });
  });

categoryContainer.addEventListener("click", event => {
  const card = event.target.closest(".category-card");
  document.getElementById("search_fooditems").style.display = "none";
  if (!card) return;

  const clickedName = card.querySelector("p").textContent;
  const selectedCategory = categoriesData.find(c => c.strCategory === clickedName);
  if (!selectedCategory) return;

  showCategoryDetails(selectedCategory);
});

function showCategoryDetails(category) {
  let detailDiv = document.getElementById("meal_inform");
  if (!detailDiv) {
    detailDiv = document.createElement("div");
    detailDiv.id = "detail";
    document.body.appendChild(detailDiv);
  }

  fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?c=${category.strCategory}`)
    .then(res => res.json())
    .then(data => {
      const meals = data.meals || [];
      let mealHtml = `
        <div id="category_text">
          <h3>${category.strCategory}</h3>
          <p>${category.strCategoryDescription}</p>
          <h4>Meals:</h4>
        </div>
        <div id="meals-container">
      `;
      const mealPromises = meals.map(meal =>
        fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${meal.strMeal}`)
          .then(res => res.json())
          .then(mealData => {
            const mealInfo = mealData.meals[0];
            return `
              <div class="meal-card" data-meal-id="${mealInfo.idMeal}">
                <img src="${mealInfo.strMealThumb}" width="150" alt="${mealInfo.strMeal}" />
                <h5>${mealInfo.strMeal}</h5>
              </div>
            `;
          })
      );

      Promise.all(mealPromises).then(mealCards => {
        mealHtml += mealCards.join("") + "</div>";
        detailDiv.innerHTML = mealHtml;

        const mealsContainer = document.getElementById("meals-container");
        mealsContainer.addEventListener("click", event => {
          document.getElementById("fourth").style.display = "none";
          const mealCard = event.target.closest(".meal-card");
          if (!mealCard) return;

          const mealId = mealCard.getAttribute("data-meal-id");
          if (mealId) {
            showMealDetails(mealId);
          }
        });
      });
    })
    .catch(error => {
      detailDiv.innerHTML = `
        <h3>${category.strCategory}</h3>
        <p>${category.strCategoryDescription}</p>
        <p>Error fetching meals: ${error.message}</p>
      `;
    });
}

function showMealDetails(mealId) {
  let detailDiv = document.getElementById("meal_individual");
  if (!detailDiv) {
    detailDiv = document.createElement("div");
    detailDiv.id = "detail";
    document.body.appendChild(detailDiv);
  }

  fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${mealId}`)
    .then(res => res.json())
    .then(data => {
      const meal = data.meals ? data.meals[0] : null;
      if (!meal) {
        detailDiv.innerHTML = `<p>Meal not found.</p>`;
        return;
      }

      const mealHtml = `
        <div id="meal-details">
          <h3 class="meal_header">${meal.strMeal}</h3>
          <h3 class="meal_division" style="text-decoration:underline chocolate">MEAL DETAILS</h3>
          <div id="submeal_description">
            <div class="meal_image">
              <img src="${meal.strMealThumb}" width="400" height="500" alt="${meal.strMeal}" />
            </div>
            <div>
              <h3 class="strmeal" style="color:chocolate;">${meal.strMeal}</h3>
              <hr>
              <p><strong>Category:</strong> ${meal.strCategory}</p>
              <p><strong>Area:</strong> ${meal.strArea}</p>
              <p><strong>Source:</strong><br><br>${meal.strSource || 'N/A'}</p>
              <p><strong>Tags:</strong> ${meal.strTags || 'None'}</p>
              <div class="ingredients">
                <h4>Ingredients:</h4>
                <ol>
                  ${getIngredientsList(meal)}
                </ol>
              </div>
            </div>
          </div>
          <h4>Measures</h4>
          <ul>
            ${getMeasureList(meal)}
          </ul>
          <p><strong>Instructions:</strong><br><br>${meal.strInstructions}</p>
          ${meal.strYoutube ? `<p><a href="${meal.strYoutube}" target="_blank">Watch on YouTube</a></p>` : ""}
          ${meal.strSource ? `<p><a href="${meal.strSource}" target="_blank">Source Recipe</a></p>` : ""}
        </div>
      `;
      detailDiv.innerHTML = mealHtml;
    })
    .catch(error => {
      detailDiv.innerHTML = `<p>Error fetching meal details: ${error.message}</p>`;
    });
}

function getIngredientsList(meal) {
  let ingredients = [];
  for (let i = 1; i <= 20; i++) {
    const ingredient = meal[`strIngredient${i}`];
    if (ingredient && ingredient.trim() !== "") {
      ingredients.push(`<li>${ingredient}</li>`);
    }
  }
  return ingredients.join("");
}

function getMeasureList(meal) {
  let measures = [];
  for (let i = 1; i <= 20; i++) {
    const measure = meal[`strMeasure${i}`];
    if (measure && measure.trim() !== "") {
      measures.push(`<li>${measure}</li>`);
    }
  }
  return measures.join("");
}

// Utensil/Home button handler
document.addEventListener('DOMContentLoaded', function () {
  const utensilsDiv = document.getElementById('utensils');
  utensilsDiv.addEventListener('click', function (event) {
    event.preventDefault();
    showHomePage();
  });

  function showHomePage() {
    document.getElementById('search_fooditems').style.display = 'none';
    document.getElementById('third').style.display = 'none';
    document.getElementById('fourth').style.display = 'none';
    document.getElementById('sixth').style.display = 'block';
  }
});
