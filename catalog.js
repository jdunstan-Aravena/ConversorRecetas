'use strict';

const recipeConverter = typeof require !== 'undefined'
  ? require('./index.js')
  : window.RecipeConverter;
const STEP_DURATION_PATTERN = /\b\d+\s*(?:a|[-–])\s*\d+\s*(?:min|minutos)\b|\b\d+\s*(?:min|minutos)\b/i;

function validateCatalogData(data) {
  const collectionNames = ['recetas', 'ingredientes', 'receta_ingredientes', 'pasos_preparacion'];
  const invalidCollection = collectionNames.find(name => !Array.isArray(data?.[name]));

  if (invalidCollection) {
    throw new Error(`El catálogo no contiene la colección "${invalidCollection}".`);
  }
}

function searchRecipes(recipes, query) {
  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) return recipes;

  return recipes.filter(recipe => (
    recipe.titulo.toLowerCase().includes(normalizedQuery)
    || recipe.descripcion.toLowerCase().includes(normalizedQuery)
    || recipe.categoria.toLowerCase().includes(normalizedQuery)
  ));
}

function qualitativeText(record) {
  const note = record.nota_preparacion || '';
  if (/^a gusto\b/i.test(note)) return `a gusto ${record.ingredientName}`;
  if (/^cantidad necesaria\b/i.test(note)) return `cantidad necesaria ${record.ingredientName}`;
  return null;
}

function scaleCatalogIngredients(recipe, catalogData, desiredServings, system) {
  const ingredientsById = new Map(
    catalogData.ingredientes.map(ingredient => [ingredient.ingredient_id, ingredient])
  );
  const records = catalogData.receta_ingredientes
    .filter(record => record.recipe_id === recipe.recipe_id)
    .sort((a, b) => a.orden - b.orden);

  return records.map(record => {
    const ingredient = ingredientsById.get(record.ingredient_id);
    if (!ingredient) {
      return {
        ...record,
        ingredientName: record.ingredient_id,
        display: 'Ingrediente no encontrado',
        error: true
      };
    }

    const item = {
      ...record,
      ingredientName: ingredient.nombre
    };

    if (record.cantidad === null || record.unidad === null) {
      const qualitative = qualitativeText(item);
      return {
        ...item,
        display: qualitative || ingredient.nombre,
        qualitative: Boolean(qualitative)
      };
    }

    const [converted] = recipeConverter.convertRecipe(
      [`${record.cantidad} ${record.unidad} ${ingredient.nombre}`],
      recipe.porciones_base,
      desiredServings,
      system
    );

    return {
      ...item,
      display: converted.converted,
      error: Boolean(converted.error)
    };
  });
}

function createElement(tagName, text, className) {
  const element = document.createElement(tagName);
  if (text !== undefined) element.textContent = text;
  if (className) element.className = className;
  return element;
}

function getRecipeImageData(recipe, pageUrl) {
  if (typeof recipe.imagen_url !== 'string' || !recipe.imagen_url.trim()) return null;

  const page = new URL(pageUrl);
  let image;
  try {
    image = new URL(recipe.imagen_url, page);
  } catch (error) {
    if (error instanceof TypeError) return null;
    throw error;
  }
  if (!['http:', 'https:'].includes(page.protocol) || image.origin !== page.origin) return null;

  return {
    src: image.href,
    alt: `Fotografía del plato: ${recipe.titulo}`
  };
}

function appendIngredientGroups(container, ingredients) {
  const groups = new Map();

  ingredients.forEach(ingredient => {
    const groupName = ingredient.grupo_seccion || 'Ingredientes';
    if (!groups.has(groupName)) groups.set(groupName, []);
    groups.get(groupName).push(ingredient);
  });

  groups.forEach((items, groupName) => {
    const section = createElement('section', undefined, 'ingredient-group');
    section.append(createElement('h4', groupName));

    const list = createElement('ul');
    items.forEach(item => {
      const listItem = createElement('li', undefined, 'ingredient-item');
      listItem.append(createElement('span', item.display));

      if (item.nota_preparacion) {
        listItem.append(
          createElement('span', ` — ${item.nota_preparacion}`, 'ingredient-note')
        );
      }

      if (item.error) listItem.classList.add('result-error');
      list.append(listItem);
    });

    section.append(list);
    container.append(section);
  });
}

function initializeCatalog() {
  const elements = {
    status: document.getElementById('catalogStatus'),
    list: document.getElementById('recipeList'),
    search: document.getElementById('recipeSearch'),
    detail: document.getElementById('recipeDetail'),
    title: document.getElementById('recipeDetailTitle'),
    description: document.getElementById('recipeDescription'),
    visual: document.getElementById('recipeVisual'),
    image: document.getElementById('recipeImage'),
    visualPlaceholder: document.getElementById('recipeVisualPlaceholder'),
    meta: document.getElementById('recipeMeta'),
    system: document.getElementById('catalogSystem'),
    servings: document.getElementById('catalogServings'),
    ingredients: document.getElementById('recipeIngredients'),
    steps: document.getElementById('recipeSteps'),
    notesSection: document.getElementById('recipeNotesSection'),
    notes: document.getElementById('recipeNotes'),
    presentationSection: document.getElementById('recipePresentationSection'),
    presentation: document.getElementById('recipePresentation'),
    close: document.getElementById('closeRecipeDetail')
  };

  if (!elements.list) return;

  let catalogData;
  let selectedRecipe;

  function renderRecipeList(recipes) {
    elements.list.replaceChildren();
    elements.status.textContent = recipes.length === 1
      ? '1 receta encontrada.'
      : `${recipes.length} recetas encontradas.`;

    recipes.forEach(recipe => {
      const card = createElement('article', undefined, 'recipe-card');
      card.append(
        createElement('h3', recipe.titulo),
        createElement('p', recipe.descripcion),
        createElement('p', [
          `${recipe.porciones_base} porciones`,
          recipe.tiempo_coccion_min ? `Cocción de referencia: ${recipe.tiempo_coccion_min} min` : null,
          recipe.categoria
        ].filter(Boolean).join(' · '), 'help-text')
      );

      const button = createElement('button', 'Ver receta');
      button.type = 'button';
      button.addEventListener('click', () => openRecipe(recipe));
      card.append(button);
      elements.list.append(card);
    });
  }

  function renderRecipeDetail() {
    if (!selectedRecipe) return;

    const desired = Number(elements.servings.value);
    const ingredients = scaleCatalogIngredients(
      selectedRecipe,
      catalogData,
      desired,
      elements.system.value
    );
    const steps = catalogData.pasos_preparacion
      .filter(step => step.recipe_id === selectedRecipe.recipe_id)
      .sort((a, b) => a.numero_paso - b.numero_paso);

    elements.ingredients.replaceChildren();
    appendIngredientGroups(elements.ingredients, ingredients);

    elements.steps.replaceChildren();
    steps.forEach(step => {
      const stepItem = createElement('li');
      stepItem.append(createElement('span', step.instruccion));
      const hasDurationInInstruction = STEP_DURATION_PATTERN.test(step.instruccion);
      if (Number.isFinite(step.duracion_min) && !hasDurationInInstruction) {
        stepItem.append(createElement('span', `${step.duracion_min} min`, 'step-duration'));
      }
      elements.steps.append(stepItem);
    });

    elements.notesSection.hidden = !selectedRecipe.notas_chef;
    elements.notes.textContent = selectedRecipe.notas_chef || '';
    elements.presentationSection.hidden = !selectedRecipe.presentacion;
    elements.presentation.textContent = selectedRecipe.presentacion || '';
    const times = [
      selectedRecipe.tiempo_prep_min ? `Preparación: ${selectedRecipe.tiempo_prep_min} min` : null,
      selectedRecipe.tiempo_coccion_min ? `Cocción de referencia: ${selectedRecipe.tiempo_coccion_min} min` : null
    ].filter(Boolean);
    elements.meta.textContent = [
      `Receta base para ${selectedRecipe.porciones_base} porciones.`,
      ...times
    ].join(' ');

    const imageData = getRecipeImageData(selectedRecipe, document.baseURI);
    elements.visual.hidden = !imageData;
    elements.visualPlaceholder.hidden = Boolean(imageData);
    if (imageData) {
      elements.image.src = imageData.src;
      elements.image.alt = imageData.alt;
      elements.image.loading = 'lazy';
      elements.image.decoding = 'async';
    } else {
      elements.image.removeAttribute('src');
      elements.image.alt = '';
    }
  }

  function openRecipe(recipe) {
    selectedRecipe = recipe;
    elements.title.textContent = recipe.titulo;
    elements.description.textContent = recipe.descripcion;
    elements.servings.value = recipe.porciones_base;
    elements.detail.hidden = false;
    elements.list.hidden = true;
    elements.search.disabled = true;
    renderRecipeDetail();
    elements.detail.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  elements.search.addEventListener('input', () => {
    renderRecipeList(searchRecipes(catalogData.recetas, elements.search.value));
  });
  elements.system.addEventListener('change', renderRecipeDetail);
  elements.servings.addEventListener('input', renderRecipeDetail);
  elements.close.addEventListener('click', () => {
    selectedRecipe = null;
    elements.detail.hidden = true;
    elements.list.hidden = false;
    elements.search.disabled = false;
    elements.search.focus();
  });
  elements.image.addEventListener('error', () => {
    elements.visual.hidden = true;
    elements.visualPlaceholder.hidden = false;
    elements.image.removeAttribute('src');
  });

  fetch('recetas.json')
    .then(response => {
      if (!response.ok) throw new Error(`No se pudo cargar el catálogo (${response.status}).`);
      return response.json();
    })
    .then(data => {
      validateCatalogData(data);
      catalogData = data;
      renderRecipeList(data.recetas);
    })
    .catch(error => {
      elements.status.textContent = `No se pudo cargar el catálogo. ${error.message}`;
      elements.status.classList.add('result-error');
    });
}

if (typeof document !== 'undefined') {
  initializeCatalog();
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    validateCatalogData,
    searchRecipes,
    scaleCatalogIngredients,
    getRecipeImageData
  };
}
