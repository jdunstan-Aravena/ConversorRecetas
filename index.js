'use strict';

const UNIT_DEFINITIONS = {
  kilogramo: { dimension: 'mass', factor: 1000, label: 'kg' },
  gramo: { dimension: 'mass', factor: 1, label: 'g' },
  litro: { dimension: 'volume', factor: 1000, label: 'L' },
  mililitro: { dimension: 'volume', factor: 1, label: 'ml' },
  unidad: { dimension: 'count', factor: 1, label: 'unidad' },
  diente: { dimension: 'count', factor: 1, label: 'diente' },
  sobre: { dimension: 'count', factor: 1, label: 'sobre' },
  taza: { dimension: 'volume', factor: 250, label: 'taza' },
  cucharada: { dimension: 'volume', factor: 15, label: 'cucharada' },
  cucharadita: { dimension: 'volume', factor: 5, label: 'cucharadita' },
  taza_us: { dimension: 'volume', factor: 236.5882365, label: 'taza estadounidense' },
  taza_uk: { dimension: 'volume', factor: 284.130625, label: 'taza imperial' },
  cucharada_us: { dimension: 'volume', factor: 14.78676478125, label: 'cucharada estadounidense' },
  cucharada_uk: { dimension: 'volume', factor: 17.7581640625, label: 'cucharada imperial' },
  cucharadita_us: { dimension: 'volume', factor: 4.92892159375, label: 'cucharadita estadounidense' },
  cucharadita_uk: { dimension: 'volume', factor: 5.919388020833, label: 'cucharadita imperial' },
  fl_oz_us: { dimension: 'volume', factor: 29.5735295625, label: 'fl oz estadounidense' },
  fl_oz_uk: { dimension: 'volume', factor: 28.4130625, label: 'fl oz imperial' },
  pinta_us: { dimension: 'volume', factor: 473.176473, label: 'pinta estadounidense' },
  pinta_uk: { dimension: 'volume', factor: 568.26125, label: 'pinta imperial' },
  onza: { dimension: 'mass', factor: 28.349523125, label: 'oz' },
  libra: { dimension: 'mass', factor: 453.59237, label: 'lb' }
};

const UNIT_ALIASES = [
  ['taza estadounidense', 'taza_us'],
  ['taza americana', 'taza_us'],
  ['taza us', 'taza_us'],
  ['taza imperial', 'taza_uk'],
  ['taza britanica', 'taza_uk'],
  ['taza uk', 'taza_uk'],
  ['cucharada estadounidense', 'cucharada_us'],
  ['cucharada americana', 'cucharada_us'],
  ['cucharada us', 'cucharada_us'],
  ['cucharada imperial', 'cucharada_uk'],
  ['cucharada britanica', 'cucharada_uk'],
  ['cucharada uk', 'cucharada_uk'],
  ['cucharadita estadounidense', 'cucharadita_us'],
  ['cucharadita americana', 'cucharadita_us'],
  ['cucharadita us', 'cucharadita_us'],
  ['cucharadita imperial', 'cucharadita_uk'],
  ['cucharadita britanica', 'cucharadita_uk'],
  ['cucharadita uk', 'cucharadita_uk'],
  ['onza liquida estadounidense', 'fl_oz_us'],
  ['onza liquida americana', 'fl_oz_us'],
  ['onza liquida us', 'fl_oz_us'],
  ['onza liquida imperial', 'fl_oz_uk'],
  ['onza liquida britanica', 'fl_oz_uk'],
  ['onza liquida uk', 'fl_oz_uk'],
  ['fl oz estadounidense', 'fl_oz_us'],
  ['fl oz americana', 'fl_oz_us'],
  ['fl oz us', 'fl_oz_us'],
  ['fl oz imperial', 'fl_oz_uk'],
  ['fl oz britanica', 'fl_oz_uk'],
  ['fl oz uk', 'fl_oz_uk'],
  ['pinta estadounidense', 'pinta_us'],
  ['pinta americana', 'pinta_us'],
  ['pinta us', 'pinta_us'],
  ['pinta imperial', 'pinta_uk'],
  ['pinta britanica', 'pinta_uk'],
  ['pinta uk', 'pinta_uk'],
  ['kilogramos', 'kilogramo'],
  ['kilogramo', 'kilogramo'],
  ['gramos', 'gramo'],
  ['gramo', 'gramo'],
  ['litros', 'litro'],
  ['litro', 'litro'],
  ['mililitros', 'mililitro'],
  ['mililitro', 'mililitro'],
  ['unidades', 'unidad'],
  ['unidad', 'unidad'],
  ['dientes', 'diente'],
  ['diente', 'diente'],
  ['sobres', 'sobre'],
  ['sobre', 'sobre'],
  ['tazas', 'taza'],
  ['taza', 'taza'],
  ['cucharadas', 'cucharada'],
  ['cucharada', 'cucharada'],
  ['cucharaditas', 'cucharadita'],
  ['cucharadita', 'cucharadita'],
  ['onzas liquidas', 'fl_oz_us'],
  ['onza liquida', 'fl_oz_us'],
  ['fl oz', 'fl_oz_us'],
  ['pintas', 'pinta_us'],
  ['pinta', 'pinta_us'],
  ['onzas', 'onza'],
  ['onza', 'onza'],
  ['libras', 'libra'],
  ['libra', 'libra'],
  ['cucharada de sopa', 'cucharada'],
  ['cucharadita de te', 'cucharadita'],
  ['cditas', 'cucharadita'],
  ['cdta', 'cucharadita'],
  ['cdita', 'cucharadita'],
  ['cdtas', 'cucharadita'],
  ['cdas', 'cucharada'],
  ['cda', 'cucharada'],
  ['kgs', 'kilogramo'],
  ['kg', 'kilogramo'],
  ['grs', 'gramo'],
  ['gr', 'gramo'],
  ['g', 'gramo'],
  ['lts', 'litro'],
  ['lt', 'litro'],
  ['l', 'litro'],
  ['mls', 'mililitro'],
  ['ml', 'mililitro'],
  ['tzs', 'taza'],
  ['tz', 'taza'],
  ['cups', 'taza_us'],
  ['cup', 'taza_us'],
  ['lbs', 'libra'],
  ['lb', 'libra'],
  ['oz', 'onza'],
  ['u', 'unidad']
].sort((a, b) => b[0].length - a[0].length);

const QUALITATIVE_QUANTITIES = ['a gusto', 'cantidad necesaria'];
const FRACTION_TOLERANCE = 0.055;

const PRACTICAL_FRACTIONS = [
  [1 / 8, '1/8'],
  [1 / 4, '1/4'],
  [1 / 3, '1/3'],
  [3 / 8, '3/8'],
  [1 / 2, '1/2'],
  [5 / 8, '5/8'],
  [2 / 3, '2/3'],
  [3 / 4, '3/4'],
  [7 / 8, '7/8']
];

const COUNT_FRACTIONS = [
  [0.25, '1/4'],
  [0.5, '1/2'],
  [0.75, '3/4']
];

const FRACTION_SYMBOLS = {
  '1/2': '½',
  '1/3': '⅓',
  '2/3': '⅔',
  '1/4': '¼',
  '3/4': '¾',
  '1/8': '⅛',
  '3/8': '⅜',
  '5/8': '⅝',
  '7/8': '⅞'
};

function isPracticalFractionQuantity(quantity) {
  const whole = Math.floor(quantity);
  const decimal = quantity - whole;

  if (decimal < 0.0005) return true;
  return PRACTICAL_FRACTIONS.some(([value]) => Math.abs(decimal - value) <= FRACTION_TOLERANCE);
}

function normalizeText(value) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function parseQuantity(value) {
  const normalized = value.trim().replace(',', '.');
  const mixedFraction = normalized.match(/^(\d+)\s+(\d+)\s*\/\s*(\d+)$/);

  if (mixedFraction) {
    const denominator = Number(mixedFraction[3]);
    if (denominator === 0) return null;
    return Number(mixedFraction[1]) + Number(mixedFraction[2]) / denominator;
  }

  const fraction = normalized.match(/^(\d+)\s*\/\s*(\d+)$/);
  if (fraction) {
    const denominator = Number(fraction[2]);
    if (denominator === 0) return null;
    return Number(fraction[1]) / denominator;
  }

  if (!/^\d+(?:\.\d+)?$/.test(normalized)) return null;
  return Number(normalized);
}

function findUnit(text) {
  const normalized = normalizeText(text);

  for (const [alias, key] of UNIT_ALIASES) {
    if (normalized === alias || normalized.startsWith(`${alias} `)) {
      return {
        key,
        unitText: text.slice(0, alias.length),
        remainder: text.slice(alias.length).trim()
      };
    }
  }

  const unknownUnit = normalized.split(' ')[0];
  return { unknownUnit };
}

function parseIngredientLine(line) {
  const trimmed = line.trim();
  const normalized = normalizeText(trimmed);
  const qualitative = QUALITATIVE_QUANTITIES.find(quantity => (
    normalized === quantity || normalized.startsWith(`${quantity} `)
  ));

  if (qualitative) {
    const name = trimmed.slice(qualitative.length).trim().replace(/^de\s+/i, '').trim();
    if (!name) {
      return { error: 'Falta el nombre del ingrediente.' };
    }

    return {
      kind: 'qualitative',
      original: trimmed,
      name,
      converted: trimmed
    };
  }

  const quantityMatch = trimmed.match(/^(\d+(?:[.,]\d+)?(?:\s+\d+\s*\/\s*\d+)?|\d+\s*\/\s*\d+)\s+(.+)$/);
  if (!quantityMatch) {
    return { error: 'Usa el formato “Cantidad Unidad Ingrediente”, por ejemplo “1/2 taza harina”.' };
  }

  const quantity = parseQuantity(quantityMatch[1]);
  if (quantity === null || quantity <= 0 || !Number.isFinite(quantity)) {
    return { error: 'Cantidad inválida. Usa números, fracciones (1/2) o mixtos (1 1/2).' };
  }

  const unitResult = findUnit(quantityMatch[2]);
  if (!unitResult.key) {
    return {
      error: `Unidad “${unitResult.unknownUnit || quantityMatch[2]}” no reconocida. Usa kg, g, L, ml, unidades, taza, cucharada o cucharadita.`
    };
  }

  if (!unitResult.remainder) {
    return { error: 'Falta el nombre del ingrediente.' };
  }

  return {
    kind: 'numeric',
    original: trimmed,
    quantity,
    unitKey: unitResult.key,
    name: unitResult.remainder
  };
}

/**
 * Redondea cantidades contables (unidades, dientes, sobres) a cuartos o enteros
 * para evitar decimales poco prácticos al cocinar.
 */
function roundCountQuantity(quantity) {
  if (quantity <= 0) return 0;
  if (quantity < 0.375) return 0.25;
  if (quantity < 0.625) return 0.5;
  if (quantity < 0.875) return 0.75;

  const whole = Math.floor(quantity);
  const decimal = quantity - whole;

  if (decimal < 0.125) return whole;
  if (decimal < 0.375) return whole + 0.25;
  if (decimal < 0.625) return whole + 0.5;
  if (decimal < 0.875) return whole + 0.75;
  return whole + 1;
}

function selectOutputUnit(scaledQuantity, sourceUnitKey, dimension, system) {
  if (dimension === 'count') {
    return {
      key: sourceUnitKey,
      quantity: roundCountQuantity(scaledQuantity)
    };
  }

  if (dimension === 'mass') {
    if (system === 'metric') {
      const sourceFactor = UNIT_DEFINITIONS[sourceUnitKey].factor;
      const baseQuantity = scaledQuantity * sourceFactor;
      return baseQuantity >= 1000
        ? { key: 'kilogramo', quantity: baseQuantity / 1000 }
        : { key: 'gramo', quantity: baseQuantity };
    }

    const sourceFactor = UNIT_DEFINITIONS[sourceUnitKey].factor;
    const baseQuantity = scaledQuantity * sourceFactor;
    return baseQuantity >= UNIT_DEFINITIONS.libra.factor
      ? { key: 'libra', quantity: baseQuantity / UNIT_DEFINITIONS.libra.factor }
      : { key: 'onza', quantity: baseQuantity / UNIT_DEFINITIONS.onza.factor };
  }

  const sourceFactor = UNIT_DEFINITIONS[sourceUnitKey].factor;
  const baseQuantity = scaledQuantity * sourceFactor;

  if (system === 'metric') {
    if (sourceUnitKey === 'taza' || sourceUnitKey === 'cucharada' || sourceUnitKey === 'cucharadita') {
      const minimumUsefulQuantity = sourceUnitKey === 'taza' ? 1 / 6 : sourceUnitKey === 'cucharadita' ? 1 / 8 : 1 / 4;

      if (
        scaledQuantity >= minimumUsefulQuantity
        && (scaledQuantity >= 1 || isPracticalFractionQuantity(scaledQuantity))
      ) {
        return { key: sourceUnitKey, quantity: scaledQuantity };
      }
    }

    if (sourceUnitKey === 'litro') {
      return { key: 'litro', quantity: scaledQuantity };
    }

    return baseQuantity >= 1000
      ? { key: 'litro', quantity: baseQuantity / 1000 }
      : { key: 'mililitro', quantity: baseQuantity };
  }

  const targetUnits = system === 'american'
    ? {
      taza: 'taza_us',
      cucharada: 'cucharada_us',
      cucharadita: 'cucharadita_us'
    }
    : {
      taza: 'taza_uk',
      cucharada: 'cucharada_uk',
      cucharadita: 'cucharadita_uk'
    };

  if (sourceUnitKey === 'taza' || sourceUnitKey === 'cucharada' || sourceUnitKey === 'cucharadita') {
    const targetKey = targetUnits[sourceUnitKey];
    const minimumUsefulQuantity = sourceUnitKey === 'taza' ? 1 / 6 : sourceUnitKey === 'cucharadita' ? 1 / 8 : 1 / 4;

    if (
      scaledQuantity >= minimumUsefulQuantity
      && (scaledQuantity >= 1 || isPracticalFractionQuantity(scaledQuantity))
    ) {
      return {
        key: targetKey,
        quantity: baseQuantity / UNIT_DEFINITIONS[targetKey].factor
      };
    }
  }

  if (system === 'american') {
    if (baseQuantity >= UNIT_DEFINITIONS.taza_us.factor) {
      return { key: 'taza_us', quantity: baseQuantity / UNIT_DEFINITIONS.taza_us.factor };
    }
    if (baseQuantity >= UNIT_DEFINITIONS.cucharada_us.factor) {
      return { key: 'cucharada_us', quantity: baseQuantity / UNIT_DEFINITIONS.cucharada_us.factor };
    }
    if (baseQuantity >= UNIT_DEFINITIONS.cucharadita_us.factor) {
      return { key: 'cucharadita_us', quantity: baseQuantity / UNIT_DEFINITIONS.cucharadita_us.factor };
    }
    return { key: 'fl_oz_us', quantity: baseQuantity / UNIT_DEFINITIONS.fl_oz_us.factor };
  }

  if (baseQuantity >= UNIT_DEFINITIONS.pinta_uk.factor) {
    return { key: 'pinta_uk', quantity: baseQuantity / UNIT_DEFINITIONS.pinta_uk.factor };
  }
  if (baseQuantity >= UNIT_DEFINITIONS.fl_oz_uk.factor) {
    return { key: 'fl_oz_uk', quantity: baseQuantity / UNIT_DEFINITIONS.fl_oz_uk.factor };
  }
  if (baseQuantity >= UNIT_DEFINITIONS.cucharadita_uk.factor) {
    return { key: 'cucharadita_uk', quantity: baseQuantity / UNIT_DEFINITIONS.cucharadita_uk.factor };
  }
  return { key: 'mililitro', quantity: baseQuantity };
}

function formatQuantity(quantity, dimension = null) {
  if (!Number.isFinite(quantity) || quantity < 0) return '';
  if (quantity === 0) return '0';

  if (dimension === 'count') {
    const roundedCount = roundCountQuantity(quantity);
    const whole = Math.floor(roundedCount);
    const decimal = Number((roundedCount - whole).toFixed(2));
    const matched = COUNT_FRACTIONS.find(([val]) => Math.abs(decimal - val) < 0.01);
    const symbol = matched ? FRACTION_SYMBOLS[matched[1]] : '';

    if (whole > 0 && symbol) return `${whole} ${symbol}`;
    if (whole > 0) return String(whole);
    return symbol || '¼';
  }

  const nearestInteger = Math.round(quantity);
  if (nearestInteger > 0 && Math.abs(quantity - nearestInteger) <= FRACTION_TOLERANCE) {
    return String(nearestInteger);
  }

  const rounded = Math.round(quantity * 1000) / 1000;
  const whole = Math.floor(rounded);
  const decimal = rounded - whole;

  if (decimal < 0.0005) {
    return whole > 0 ? String(whole) : '⅛';
  }

  const fraction = PRACTICAL_FRACTIONS.find(([value]) => Math.abs(decimal - value) <= FRACTION_TOLERANCE);
  if (fraction) {
    const fractionText = FRACTION_SYMBOLS[fraction[1]] || fraction[1];
    return whole > 0 ? `${whole} ${fractionText}` : fractionText;
  }

  return rounded.toFixed(2).replace(/\.?0+$/, '');
}

function formatUnit(unitKey, quantity) {
  const label = UNIT_DEFINITIONS[unitKey].label;
  const singular = Math.abs(quantity - 1) <= FRACTION_TOLERANCE
    || (quantity < 1 && isPracticalFractionQuantity(quantity));
  if (unitKey === 'unidad') return singular ? 'unidad' : 'unidades';
  if (unitKey === 'diente') return singular ? 'diente' : 'dientes';
  if (unitKey === 'sobre') return singular ? 'sobre' : 'sobres';
  if (unitKey === 'taza') return singular ? 'taza' : 'tazas';
  if (unitKey === 'cucharada') return singular ? 'cucharada' : 'cucharadas';
  if (unitKey === 'cucharadita') return singular ? 'cucharadita' : 'cucharaditas';
  if (unitKey === 'taza_us') return singular ? 'taza estadounidense' : 'tazas estadounidenses';
  if (unitKey === 'taza_uk') return singular ? 'taza imperial' : 'tazas imperiales';
  if (unitKey === 'cucharada_us') return singular ? 'cucharada estadounidense' : 'cucharadas estadounidenses';
  if (unitKey === 'cucharada_uk') return singular ? 'cucharada imperial' : 'cucharadas imperiales';
  if (unitKey === 'cucharadita_us') return singular ? 'cucharadita estadounidense' : 'cucharaditas estadounidenses';
  if (unitKey === 'cucharadita_uk') return singular ? 'cucharadita imperial' : 'cucharaditas imperiales';
  return label;
}

function convertRecipe(ingredients, originalServings, desiredServings, system) {
  const original = Number(originalServings);
  const desired = Number(desiredServings);

  if (!Number.isFinite(original) || !Number.isFinite(desired) || original <= 0 || desired <= 0) {
    return [{
      original: '',
      converted: '',
      error: 'Las porciones originales y deseadas deben ser números mayores que cero.'
    }];
  }

  if (!['metric', 'american', 'british'].includes(system)) {
    return [{
      original: '',
      converted: '',
      error: 'Sistema de medidas no reconocido.'
    }];
  }

  const ratio = desired / original;
  const results = [];

  ingredients.forEach((line, index) => {
    const trimmed = line.trim();
    if (!trimmed) return;

    const parsed = parseIngredientLine(trimmed);
    if (parsed.error) {
      results.push({
        original: trimmed,
        converted: '',
        error: `Línea ${index + 1}: ${parsed.error}`
      });
      return;
    }

    if (parsed.kind === 'qualitative') {
      results.push(parsed);
      return;
    }

    const definition = UNIT_DEFINITIONS[parsed.unitKey];
    const scaledQuantity = parsed.quantity * ratio;
    const output = selectOutputUnit(
      scaledQuantity,
      parsed.unitKey,
      definition.dimension,
      system
    );
    const displayedQuantity = formatQuantity(output.quantity, definition.dimension);
    const displayedUnit = formatUnit(output.key, output.quantity);

    results.push({
      original: parsed.original,
      converted: `${displayedQuantity} ${displayedUnit} ${parsed.name}`.trim(),
      quantity: output.quantity,
      unit: output.key,
      dimension: definition.dimension
    });
  });

  if (results.length === 0) {
    results.push({
      original: '',
      converted: '',
      error: 'Agrega al menos un ingrediente.'
    });
  }

  return results;
}

/**
 * Escala una receta completa desde el JSON estructurado usando
 * la lógica actual de unidades y fracciones del conversor.
 */
function scaleRecipeById(dataset, recipeId, desiredServings, system = 'metric') {
  const recipe = dataset.recetas.find(r => r.recipe_id === recipeId);
  if (!recipe) {
    return { error: `No se encontró la receta "${recipeId}".` };
  }

  const baseServings = Number(recipe.porciones_base);
  const targetServings = Number(desiredServings);

  if (
    !Number.isFinite(baseServings)
    || !Number.isFinite(targetServings)
    || baseServings <= 0
    || targetServings <= 0
  ) {
    return { error: 'Las porciones base y deseadas deben ser números mayores que cero.' };
  }

  if (!['metric', 'american', 'british'].includes(system)) {
    return { error: 'Sistema de medidas no reconocido.' };
  }

  const ingredientMap = new Map(
    dataset.ingredientes.map(ing => [ing.ingredient_id, ing])
  );

  const ratio = targetServings / baseServings;

  const items = dataset.receta_ingredientes
    .filter(ri => ri.recipe_id === recipeId)
    .sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0))
    .map(ri => {
      const meta = ingredientMap.get(ri.ingredient_id);
      const nombre = meta ? meta.nombre : ri.ingredient_id;

      // Ingredientes sin cantidad o unidad (ej. "A gusto" en nota_preparacion)
      if (ri.cantidad == null || !ri.unidad) {
        return {
          recipe_ingredient_id: ri.recipe_ingredient_id,
          ingredient_id: ri.ingredient_id,
          nombre,
          grupo_seccion: ri.grupo_seccion,
          nota_preparacion: ri.nota_preparacion,
          texto: `${nombre}${ri.nota_preparacion ? ` (${ri.nota_preparacion})` : ''}`
        };
      }

      const unitMatch = findUnit(ri.unidad);
      const unitKey = unitMatch.key || ri.unidad;
      const def = UNIT_DEFINITIONS[unitKey];
      const scaledQuantity = Number(ri.cantidad) * ratio;

      if (!def) {
        const displayedQuantity = formatQuantity(scaledQuantity);
        return {
          recipe_ingredient_id: ri.recipe_ingredient_id,
          ingredient_id: ri.ingredient_id,
          nombre,
          grupo_seccion: ri.grupo_seccion,
          nota_preparacion: ri.nota_preparacion,
          texto: `${displayedQuantity} ${ri.unidad} ${nombre}`.trim()
        };
      }

      const output = selectOutputUnit(scaledQuantity, unitKey, def.dimension, system);
      const displayedQuantity = formatQuantity(output.quantity);
      const displayedUnit = formatUnit(output.key, output.quantity);

      return {
        recipe_ingredient_id: ri.recipe_ingredient_id,
        ingredient_id: ri.ingredient_id,
        nombre,
        cantidadOriginal: ri.cantidad,
        cantidadEscalada: output.quantity,
        unidad: output.key,
        grupo_seccion: ri.grupo_seccion,
        nota_preparacion: ri.nota_preparacion,
        texto: `${displayedQuantity} ${displayedUnit} ${nombre}`.trim()
      };
    });

  return {
    recipe_id: recipe.recipe_id,
    titulo: recipe.titulo,
    porciones_base: baseServings,
    porciones_objetivo: targetServings,
    sistema: system,
    ingredientes: items
  };
}

function displayResult(payload) {
  const resultDiv = document.getElementById('result');
  if (!resultDiv) return;
  resultDiv.replaceChildren();

  // Caso A: resultado de scaleRecipeById ({ titulo, ingredientes, error })
  if (payload && !Array.isArray(payload) && Array.isArray(payload.ingredientes)) {
    const heading = document.createElement('h2');
    heading.textContent = payload.titulo
      ? `${payload.titulo} (${payload.porciones_objetivo} porciones)`
      : 'Receta convertida';
    resultDiv.appendChild(heading);

    payload.ingredientes.forEach(item => {
      const div = document.createElement('div');
      div.className = 'result-item';

      const converted = document.createElement('strong');
      converted.textContent = item.texto;
      div.appendChild(converted);

      if (item.nota_preparacion) {
        const note = document.createElement('span');
        note.className = 'result-note';
        note.textContent = ` — ${item.nota_preparacion}`;
        div.appendChild(note);
      }

      resultDiv.appendChild(div);
    });
    return;
  }

  // Caso B: resultado de convertRecipe (arreglo de { original, converted, error })
  const list = Array.isArray(payload) ? payload : [payload];
  const heading = document.createElement('h2');
  heading.textContent = 'Receta convertida';
  resultDiv.appendChild(heading);

  list.forEach(item => {
    const div = document.createElement('div');
    div.className = item.error ? 'result-item result-error' : 'result-item';

    if (item.error) {
      div.setAttribute('role', 'alert');
      div.textContent = item.error;
    } else {
      const original = document.createElement('span');
      original.className = 'result-original';
      original.textContent = item.original;

      const arrow = document.createElement('span');
      arrow.className = 'result-arrow';
      arrow.textContent = '→';
      arrow.setAttribute('aria-hidden', 'true');

      const converted = document.createElement('strong');
      converted.textContent = item.converted;

      div.append(original, arrow, converted);
    }

    resultDiv.appendChild(div);
  });
}

function initializeApp(dataset = null) {
  const form = document.getElementById('recipeForm');
  if (!form) return;

  form.addEventListener('submit', event => {
    event.preventDefault();

    const system = document.getElementById('metricSystem').value;
    const desiredServings = document.getElementById('desiredServings').value;
    const recipeSelect = document.getElementById('recipeSelect');
    const selectedRecipeId = recipeSelect ? recipeSelect.value : '';

    // Si hay receta seleccionada en el JSON y dataset disponible -> escala por ID
    if (dataset && selectedRecipeId && selectedRecipeId !== 'custom') {
      const scaledRecipe = scaleRecipeById(
        dataset,
        selectedRecipeId,
        desiredServings,
        system
      );

      if (scaledRecipe.error) {
        displayResult([{ original: '', converted: '', error: scaledRecipe.error }]);
        return;
      }

      displayResult(scaledRecipe);
      return;
    }

    // Flujo actual con texto libre en #ingredients
    const ingredients = document.getElementById('ingredients').value.split(/\r?\n/);
    const originalServings = document.getElementById('originalServings').value;
    const convertedIngredients = convertRecipe(
      ingredients,
      originalServings,
      desiredServings,
      system
    );

    displayResult(convertedIngredients);
  });
}

if (typeof document !== 'undefined') {
  const initialDataset = window.RECIPES_DATA || null;
  initializeApp(initialDataset);
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    convertRecipe,
    scaleRecipeById,
    formatQuantity,
    parseIngredientLine,
    selectOutputUnit,
    UNIT_DEFINITIONS
  };
}

if (typeof window !== 'undefined') {
  window.RecipeConverter = {
    convertRecipe,
    scaleRecipeById,
    formatQuantity,
    parseIngredientLine,
    selectOutputUnit,
    UNIT_DEFINITIONS
  };
}