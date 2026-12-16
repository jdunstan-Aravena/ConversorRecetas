'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {
  convertRecipe,
  formatQuantity,
  parseIngredientLine
} = require('./index.js');
const fs = require('node:fs');
const {
  validateCatalogData,
  searchRecipes,
  scaleCatalogIngredients,
  getRecipeImageData
} = require('./catalog.js');

const catalogData = JSON.parse(fs.readFileSync('./recetas.json', 'utf8'));

test('escala linealmente al aumentar porciones', () => {
  const [result] = convertRecipe(['2 tazas harina'], 4, 8, 'metric');

  assert.equal(result.quantity, 4);
  assert.equal(result.unit, 'taza');
  assert.equal(result.converted, '4 tazas harina');
});

test('escala linealmente al reducir porciones', () => {
  const [result] = convertRecipe(['2 tazas harina'], 4, 2, 'metric');

  assert.equal(result.quantity, 1);
  assert.equal(result.unit, 'taza');
  assert.equal(result.converted, '1 taza harina');
});

test('conserva la proporción exacta sin ajustes por ingrediente', () => {
  const [result] = convertRecipe(['3 cucharadas aceite'], 4, 7, 'metric');

  assert.equal(result.quantity, 21 / 4);
  assert.equal(result.unit, 'cucharada');
  assert.equal(result.converted, '5 ¼ cucharadas aceite');
});

test('presenta fracciones prácticas sin modificar el cálculo', () => {
  const [result] = convertRecipe(['1/2 taza leche'], 2, 3, 'metric');

  assert.equal(result.quantity, 0.75);
  assert.equal(result.unit, 'taza');
  assert.equal(result.converted, '¾ taza leche');
  assert.equal(formatQuantity(0.5), '½');
  assert.equal(formatQuantity(1.25), '1 ¼');
  assert.equal(formatQuantity(1.3125), '1 ⅓');
  assert.equal(formatQuantity(1.2), '1.2');
  assert.equal(formatQuantity(0.3125), '⅓');
});

test('conserva cantidades cualitativas sin escalarlas', () => {
  const results = convertRecipe([
    'a gusto pimienta',
    'cantidad necesaria de agua'
  ], 2, 10, 'american');

  assert.deepEqual(results.map(result => result.converted), [
    'a gusto pimienta',
    'cantidad necesaria de agua'
  ]);
  assert.equal(results[0].quantity, undefined);
  assert.equal(results[1].quantity, undefined);
});

test('reconoce unidades habituales chilenas y sus abreviaturas', () => {
  const cases = [
    ['1 kg harina', 'kilogramo'],
    ['2 g sal', 'gramo'],
    ['1 L leche', 'litro'],
    ['250 ml agua', 'mililitro'],
    ['3 unidades huevos', 'unidad'],
    ['1 taza harina', 'taza'],
    ['1 cda aceite', 'cucharada'],
    ['1 cdta sal', 'cucharadita']
  ];

  cases.forEach(([line, expectedUnit]) => {
    const parsed = parseIngredientLine(line);
    assert.equal(parsed.unitKey, expectedUnit, line);
    assert.equal(parsed.error, undefined, line);
  });
});

test('convierte volumen con volumen y distingue unidades estadounidenses e imperiales', () => {
  const [american] = convertRecipe(['250 ml agua'], 1, 1, 'american');
  const [british] = convertRecipe(['250 ml agua'], 1, 1, 'british');

  assert.equal(american.unit, 'taza_us');
  assert.equal(american.quantity, 250 / 236.5882365);
  assert.equal(american.converted, '1.057 tazas estadounidenses agua');
  assert.equal(british.unit, 'fl_oz_uk');
  assert.equal(british.quantity, 250 / 28.4130625);
  assert.equal(british.converted, '8.799 fl oz imperial agua');
});

test('convierte masa con masa sin transformar gramos a volumen', () => {
  const [result] = convertRecipe(['100 g harina'], 1, 1, 'american');

  assert.equal(result.dimension, 'mass');
  assert.equal(result.unit, 'onza');
  assert.equal(result.quantity, 100 / 28.349523125);
  assert.equal(result.converted, '3.527 oz harina');
});

test('mantiene masa métrica en el sistema métrico', () => {
  const [result] = convertRecipe(['2 g sal'], 4, 8, 'metric');

  assert.equal(result.dimension, 'mass');
  assert.equal(result.unit, 'gramo');
  assert.equal(result.quantity, 4);
  assert.equal(result.converted, '4 g sal');
});

test('informa cantidades inválidas', () => {
  const invalidIngredients = [
    'cero tazas harina',
    '-1 taza harina',
    '0 taza harina',
    '1/0 taza harina',
    'abc taza harina'
  ];

  invalidIngredients.forEach(ingredient => {
    const [result] = convertRecipe([ingredient], 1, 2, 'metric');
    assert.equal(result.converted, '');
    assert.match(result.error, /formato|Cantidad inválida/);
  });
});

test('informa unidades no reconocidas', () => {
  const [result] = convertRecipe(['2 cucharones sopa'], 1, 2, 'metric');

  assert.equal(result.converted, '');
  assert.match(result.error, /Unidad “cucharones” no reconocida/);
});

test('informa porciones inválidas', () => {
  const invalidCases = [
    [0, 2],
    [-1, 2],
    ['no numérico', 2],
    [2, 0],
    [2, -1],
    [2, 'no numérico']
  ];

  invalidCases.forEach(([original, desired]) => {
    const [result] = convertRecipe(['1 taza harina'], original, desired, 'metric');
    assert.match(result.error, /porciones originales y deseadas/);
  });
});

test('carga el catálogo con el esquema esperado', () => {
  assert.doesNotThrow(() => validateCatalogData(catalogData));
  assert.equal(catalogData.recetas.length, 5);
  assert.equal(catalogData.pasos_preparacion.length, 35);
});

test('incluye instrucciones para principiantes en todo el catálogo', () => {
  const stepsByRecipe = new Map(
    catalogData.recetas.map(recipe => [
      recipe.recipe_id,
      catalogData.pasos_preparacion
        .filter(step => step.recipe_id === recipe.recipe_id)
        .sort((a, b) => a.numero_paso - b.numero_paso)
        .map(step => step.instruccion)
        .join(' ')
    ])
  );

  assert.equal(stepsByRecipe.size, 5);
  assert.match(stepsByRecipe.get('cazuela-pollo'), /brunoise \(cubitos pequeños y parejos\)/i);
  assert.match(stepsByRecipe.get('cazuela-pollo'), /lava el cilantro y sécalo/i);
  assert.match(stepsByRecipe.get('porotos-con-riendas'), /al menos 20 minutos.*poroto.*tierno/i);
  assert.match(stepsByRecipe.get('carbonada'), /la receta no especifica cuánto/i);
  assert.match(stepsByRecipe.get('pollo-al-jugo'), /sin humear/i);
  assert.match(stepsByRecipe.get('lentejas'), /aproximadamente 40 minutos/i);
  assert.match(
    catalogData.recetas.find(recipe => recipe.recipe_id === 'carbonada').notas_chef,
    /mezcla seca de verduras y aliños.*pendiente de confirmar/i
  );
  assert.ok([...stepsByRecipe.values()].every(instructions => instructions.length > 300));
});

test('muestra los tiempos y porciones base entregados para el catálogo', () => {
  const expected = {
    'cazuela-pollo': [6, 45],
    'porotos-con-riendas': [5, 60],
    'carbonada': [4, 40],
    'lentejas': [4, 40],
    'pollo-al-jugo': [4, 55]
  };

  Object.entries(expected).forEach(([recipeId, [servings, minutes]]) => {
    const recipe = catalogData.recetas.find(item => item.recipe_id === recipeId);
    assert.equal(recipe.porciones_base, servings, recipeId);
    assert.equal(recipe.tiempo_coccion_min, minutes, recipeId);
  });

  assert.equal(
    catalogData.recetas.some(recipe => recipe.titulo.normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase() === 'charquican'),
    false
  );
});

test('la fotografía es opcional, descriptiva y solo acepta recursos del mismo sitio', () => {
  const recipe = catalogData.recetas.find(item => item.recipe_id === 'cazuela-pollo');
  const pageUrl = 'https://recetas.example/index.html';

  assert.equal(getRecipeImageData(recipe, pageUrl), null);
  assert.deepEqual(
    getRecipeImageData({
      ...recipe,
      imagen_url: '/fotos/cazuela.webp'
    }, pageUrl),
    {
      src: 'https://recetas.example/fotos/cazuela.webp',
      alt: 'Fotografía del plato: Cazuela de pollo'
    }
  );
  assert.equal(
    getRecipeImageData({ ...recipe, imagen_url: 'https://otro-sitio.example/foto.jpg' }, pageUrl),
    null
  );
});

test('busca recetas por título, descripción o categoría', () => {
  assert.deepEqual(
    searchRecipes(catalogData.recetas, 'lentejas').map(recipe => recipe.recipe_id),
    ['lentejas']
  );
  assert.deepEqual(
    searchRecipes(catalogData.recetas, 'pollo').map(recipe => recipe.recipe_id),
    ['cazuela-pollo', 'pollo-al-jugo']
  );
});

test('ajusta Cazuela de pollo de 6 a 4 porciones con unidades de contexto', () => {
  const recipe = catalogData.recetas.find(item => item.recipe_id === 'cazuela-pollo');
  const ingredients = scaleCatalogIngredients(recipe, catalogData, 4, 'metric');
  const expected = {
    'tuto-combinado-pollo': '4 unidades Tuto combinado de pollo',
    cebolla: '⅔ unidad Cebolla',
    ajo: '1 ⅓ dientes Ajo',
    zanahoria: '1 ⅓ unidades Zanahoria',
    papa: '4 unidades Papa',
    zapallo: '200 g Zapallo',
    'choclo-entero': '1 ⅓ unidades Choclo entero',
    'porotos-verdes': '⅓ taza Porotos verdes',
    arroz: '⅓ taza Arroz',
    cilantro: '⅔ taza Cilantro',
    aceite: '2 cucharadas Aceite',
    agua: '4 tazas Agua'
  };

  Object.entries(expected).forEach(([ingredientId, display]) => {
    const ingredient = ingredients.find(item => item.ingredient_id === ingredientId);
    assert.equal(ingredient.display, display, ingredientId);
  });

  assert.ok(
    ingredients.every(item => !/(?:3|5|15)\/16/.test(item.display)),
    'No debe mostrar fracciones de dieciseisavos'
  );
});

test('escala recetas reales de 6 a 1, 5 a 1 y 5 a 3 porciones', () => {
  const cazuela = catalogData.recetas.find(item => item.recipe_id === 'cazuela-pollo');
  const porotos = catalogData.recetas.find(item => item.recipe_id === 'porotos-con-riendas');

  const cazuelaOne = scaleCatalogIngredients(cazuela, catalogData, 1, 'metric');
  assert.equal(
    cazuelaOne.find(item => item.ingredient_id === 'ajo').display,
    '⅓ diente Ajo'
  );
  assert.equal(
    cazuelaOne.find(item => item.ingredient_id === 'agua').display,
    '1 taza Agua'
  );

  const porotosOne = scaleCatalogIngredients(porotos, catalogData, 1, 'metric');
  assert.equal(
    porotosOne.find(item => item.ingredient_id === 'agua').display,
    '0.4 L Agua'
  );
  assert.equal(
    porotosOne.find(item => item.ingredient_id === 'porotos').display,
    '100 ml Porotos'
  );

  const porotosThree = scaleCatalogIngredients(porotos, catalogData, 3, 'metric');
  assert.equal(
    porotosThree.find(item => item.ingredient_id === 'porotos').display,
    '1.2 tazas Porotos'
  );
  assert.equal(
    porotosThree.find(item => item.ingredient_id === 'zapallo-camote').display,
    '180 g Zapallo camote'
  );
});

test('conserva cantidades cualitativas y grupos de preparación', () => {
  const recipe = catalogData.recetas.find(item => item.recipe_id === 'pollo-al-jugo');
  const ingredients = scaleCatalogIngredients(recipe, catalogData, 8, 'metric');
  const qualitative = ingredients.filter(item => item.qualitative);
  const riceGroup = ingredients.filter(item => item.grupo_seccion === 'Para el arroz');

  assert.equal(qualitative.length, 3);
  assert.deepEqual(
    qualitative.map(item => item.display),
    ['a gusto Sal', 'a gusto Pimienta', 'a gusto Ají de color']
  );
  assert.equal(riceGroup.length, 5);
  assert.equal(riceGroup[0].grupo_seccion, 'Para el arroz');
});

test('mantiene unidades de conteo y admite kg, ml y L', () => {
  const cases = [
    ['1 diente ajo', '1 diente ajo'],
    ['1 unidad cebolla', '1 unidad cebolla'],
    ['1 taza harina', '1 taza harina'],
    ['1 cda aceite', '1 cucharada aceite'],
    ['1 cdta sal', '1 cucharadita sal'],
    ['1000 g harina', '1 kg harina'],
    ['250 ml agua', '250 ml agua'],
    ['1 L leche', '1 L leche']
  ];

  cases.forEach(([input, expected]) => {
    const [result] = convertRecipe([input], 1, 1, 'metric');
    assert.equal(result.converted, expected, input);
  });
});

test('distingue sistemas estadounidense y británico para cucharas y tazas', () => {
  const [american] = convertRecipe(['1 taza harina'], 1, 1, 'american');
  const [british] = convertRecipe(['1 taza harina'], 1, 1, 'british');
  const [americanSpoon] = convertRecipe(['1 cda aceite'], 1, 1, 'american');
  const [britishSpoon] = convertRecipe(['1 cda aceite'], 1, 1, 'british');

  assert.equal(american.converted, '1.057 tazas estadounidenses harina');
  assert.equal(british.converted, '⅞ taza imperial harina');
  assert.equal(americanSpoon.converted, '1 cucharada estadounidense aceite');
  assert.equal(britishSpoon.converted, '0.845 cucharadas imperiales aceite');
});
