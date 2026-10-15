import { ACTION_DEFAULTS, CUT_SWIPE_COUNT_BY_SIZE, CUT_TECHNIQUES_USING_SWIPE, REAL_TO_GAME_TIME } from './shared/recipeConstants.ts';
import { chooseHint, dragHint, heatHint, heatLevel, nameIn, stirHint, swipeHint, tapHint, waitHint } from './stepHint.ts';
import { CUT_SIZE, CUT_TECHNIQUE, INGREDIENT_FORM, INGREDIENT_STATE, OBJECT_KIND, RECIPE_ACTION, RECIPE_EFFECT_OP, RECIPE_INTERACTION, type CutSize, type CutTechnique, type RecipeAction, type RecipeEffect, type RecipeInteraction, type RecipeObject } from './shared/types.ts';

/** Generate game effects and player interaction from recipe action. */
export function resolveAction(action: RecipeAction, world: RecipeObject[]): ResolvedAction {
  switch (action.type) {
    case RECIPE_ACTION.cut:
      return planCut(action, world);
    case RECIPE_ACTION.crack:
      return planCrack(action, world);
    case RECIPE_ACTION.transfer:
      return planTransfer(action, world);
    case RECIPE_ACTION.mix:
      return planMix(action, world);
    case RECIPE_ACTION.measure:
      return planMeasure(action);
    case RECIPE_ACTION.heat:
      return planHeat(action, world);
    case RECIPE_ACTION.melt:
      return planMelt(action, world);
    case RECIPE_ACTION.cook:
      return planCook(action, world);
    case RECIPE_ACTION.squeeze:
      return planSqueeze(action, world);
    default:
      throw new Error(`Unsupported action: ${(action as RecipeAction).type}`);
  }
}

/** Maps recipe `minutes` to in-game wait seconds when planning melt/cook steps. */
export function gameSecondsFromMinutes(minutes: number): number {
  const { gameSecondsPerMinute, minGameSeconds, maxGameSeconds } = REAL_TO_GAME_TIME;
  const scaled = minutes * gameSecondsPerMinute;
  return Math.max(minGameSeconds, Math.min(maxGameSeconds, Math.round(scaled)));
}

function cutSwipeCount(size: CutSize | undefined): number {
  return CUT_SWIPE_COUNT_BY_SIZE[size ?? CUT_SIZE.medium];
}

function cutTapCount(technique: CutTechnique | undefined): number {
  return technique === CUT_TECHNIQUE.chop
    ? ACTION_DEFAULTS.cutTapCountChop
    : ACTION_DEFAULTS.cutTapCountOther;
}

function cutState(technique: CutTechnique | undefined): (typeof INGREDIENT_STATE)[keyof typeof INGREDIENT_STATE] {
  if (technique && technique in CUT_TECHNIQUE_TO_STATE) {
    return CUT_TECHNIQUE_TO_STATE[technique];
  }
  return INGREDIENT_STATE.chopped;
}

function cutLabel(source: RecipeObject, technique: CutTechnique | undefined): string {
  const base = source.label.replace(/ pieces$/i, '');
  switch (technique) {
    case CUT_TECHNIQUE.dice:
      return `Diced ${base.toLowerCase()}`;
    case CUT_TECHNIQUE.slice:
      return `Sliced ${base.toLowerCase()}`;
    default:
      return `${base} pieces`;
  }
}

function usesSwipeInteraction(technique: CutTechnique | undefined): boolean {
  return technique !== undefined && CUT_TECHNIQUES_USING_SWIPE.has(technique);
}

function getObject(world: RecipeObject[], id: string): RecipeObject {
  const object = world.find(candidate => candidate.id === id);
  if (!object) throw new Error(`Unknown object: ${id}`);
  return object;
}

function waitSeconds(minutes: number): number {
  return gameSecondsFromMinutes(minutes);
}

type ActionResult = {
  label: string;
  form?: string;
  state?: (typeof INGREDIENT_STATE)[keyof typeof INGREDIENT_STATE];
  emoji?: string;
  color?: string;
};

function changeValuesFromResult(
  result: ActionResult,
  defaults: { form?: string; state?: (typeof INGREDIENT_STATE)[keyof typeof INGREDIENT_STATE] },
): Record<string, unknown> {
  const values: Record<string, unknown> = {
    label: result.label,
    form: result.form ?? defaults.form,
    state: result.state ?? defaults.state,
  };
  if (result.emoji !== undefined) values.emoji = result.emoji;
  if (result.color !== undefined) values.color = result.color;
  return values;
}

type CutAction = Extract<RecipeAction, { type: typeof RECIPE_ACTION.cut }>;
type CrackAction = Extract<RecipeAction, { type: typeof RECIPE_ACTION.crack }>;
type TransferAction = Extract<RecipeAction, { type: typeof RECIPE_ACTION.transfer }>;
type MixAction = Extract<RecipeAction, { type: typeof RECIPE_ACTION.mix }>;
type MeasureAction = Extract<RecipeAction, { type: typeof RECIPE_ACTION.measure }>;
type HeatAction = Extract<RecipeAction, { type: typeof RECIPE_ACTION.heat }>;
type MeltAction = Extract<RecipeAction, { type: typeof RECIPE_ACTION.melt }>;
type CookAction = Extract<RecipeAction, { type: typeof RECIPE_ACTION.cook }>;
type SqueezeAction = Extract<RecipeAction, { type: typeof RECIPE_ACTION.squeeze }>;

function planCut(action: CutAction, world: RecipeObject[]): ResolvedAction {
  const source = getObject(world, action.source);
  const effects: RecipeEffect[] = [
    {
      op: RECIPE_EFFECT_OP.change,
      object: action.source,
      values: {
        label: cutLabel(source, action.technique),
        form: INGREDIENT_FORM.pieces,
        state: cutState(action.technique),
      },
    },
  ];
  if (action.target) {
    effects.push({
      op: RECIPE_EFFECT_OP.move,
      object: action.source,
      container: action.target,
    });
  }
  const sourceName = nameIn(action.source, world);
  if (usesSwipeInteraction(action.technique)) {
    const count = cutSwipeCount(action.size);
    return {
      effects,
      interaction: { type: RECIPE_INTERACTION.swipe, subject: action.source, target: action.target, count },
      hint: swipeHint(sourceName, count),
    };
  }
  const count = cutTapCount(action.technique);
  return {
    effects,
    interaction: { type: RECIPE_INTERACTION.tap, subject: action.source, target: action.target, count },
    hint: tapHint(sourceName, count),
  };
}

function planCrack(action: CrackAction, world: RecipeObject[]): ResolvedAction {
  return {
    effects: [
      { op: RECIPE_EFFECT_OP.move, object: action.source, container: action.target },
      {
        op: RECIPE_EFFECT_OP.change,
        object: action.source,
        values: changeValuesFromResult(action.result, {
          form: INGREDIENT_FORM.liquid,
          state: INGREDIENT_STATE.cracked,
        }),
      },
    ],
    interaction: {
      type: RECIPE_INTERACTION.tap,
      subject: action.source,
      target: action.target,
      count: ACTION_DEFAULTS.crackTapCount,
    },
    hint: tapHint(nameIn(action.source, world), ACTION_DEFAULTS.crackTapCount),
  };
}

function planTransfer(action: TransferAction, world: RecipeObject[]): ResolvedAction {
  return {
    effects: [{ op: RECIPE_EFFECT_OP.move, object: action.source, container: action.target }],
    interaction: {
      type: RECIPE_INTERACTION.drag,
      source: action.source,
      target: action.target,
    },
    hint: dragHint(nameIn(action.source, world), nameIn(action.target, world)),
  };
}

function planMix(action: MixAction, world: RecipeObject[]): ResolvedAction {
  const firstSource = action.sources[0];
  if (!firstSource) throw new Error('mix action requires at least one source');
  const primary = getObject(world, firstSource);
  return {
    effects: [
      {
        op: RECIPE_EFFECT_OP.merge,
        objects: action.sources,
        output: {
          id: action.output.id,
          label: action.output.label,
          kind: OBJECT_KIND.ingredient,
          form: action.output.form,
          state: action.output.state,
          color: action.output.color ?? primary.color,
          emoji: action.output.emoji,
          location: action.target,
        },
      },
    ],
    interaction: {
      type: RECIPE_INTERACTION.stir,
      source: action.tool,
      target: action.target,
      count: action.stirCount ?? ACTION_DEFAULTS.mixStirCount,
    },
    hint: stirHint(nameIn(action.tool, world), nameIn(action.target, world)),
  };
}

function planMeasure(action: MeasureAction): ResolvedAction {
  return {
    effects: [
      {
        op: RECIPE_EFFECT_OP.change,
        object: action.source,
        values: { amount: { value: action.amount, unit: action.unit } },
      },
    ],
    interaction: {
      type: RECIPE_INTERACTION.value,
      subject: action.source,
      min: action.min,
      max: action.max,
      step: action.step,
      target: action.amount,
      unit: action.unit,
      labels: action.labels,
    },
    hint: chooseHint(action.amount, action.unit),
  };
}

function planHeat(action: HeatAction, world: RecipeObject[]): ResolvedAction {
  // The setting name is the label at the chosen value, for example "medium-low".
  const index = Math.round((action.target - action.min) / action.step);
  const setting = action.labels?.[index] ?? String(action.target);
  return {
    effects: [
      {
        op: RECIPE_EFFECT_OP.change,
        object: action.subject,
        values: { properties: { heat: action.target } },
      },
    ],
    interaction: {
      type: RECIPE_INTERACTION.value,
      subject: action.subject,
      min: action.min,
      max: action.max,
      step: action.step,
      target: action.target,
      unit: action.unit ?? '',
      labels: action.labels,
    },
    hint: heatHint(nameIn(action.subject, world), setting, heatLevel(action.target, action.min, action.max)),
  };
}

function planMelt(action: MeltAction, world: RecipeObject[]): ResolvedAction {
  return {
    effects: [
      {
        op: RECIPE_EFFECT_OP.change,
        object: action.source,
        // The result is a new substance, so the solid source artwork no longer applies.
        // Clearing emoji makes the object draw as a generic liquid in its color.
        values: {
          ...changeValuesFromResult(action.result, {
            form: INGREDIENT_FORM.liquid,
            state: INGREDIENT_STATE.melted,
          }),
          emoji: undefined,
        },
      },
    ],
    interaction: {
      type: RECIPE_INTERACTION.wait,
      subject: action.source,
      seconds: waitSeconds(action.minutes),
    },
    hint: waitHint(nameIn(action.source, world), 'melt'),
  };
}

function planCook(action: CookAction, world: RecipeObject[]): ResolvedAction {
  const source = getObject(world, action.source);
  // Other liquids in the same container are cooked too, so they are drawn faded.
  const liquidsInside = world.filter(
    object =>
      object.id !== source.id &&
      object.form === INGREDIENT_FORM.liquid &&
      source.location !== undefined &&
      object.location === source.location,
  );
  const effects: RecipeEffect[] = liquidsInside.map(liquid => ({
    op: RECIPE_EFFECT_OP.change,
    object: liquid.id,
    values: { opacity: ACTION_DEFAULTS.cookLiquidOpacity },
  }));
  effects.push({
    op: RECIPE_EFFECT_OP.change,
    object: action.source,
    values: changeValuesFromResult(action.result, { state: INGREDIENT_STATE.cooked }),
  });
  return {
    effects,
    interaction: {
      type: RECIPE_INTERACTION.wait,
      subject: action.source,
      seconds: waitSeconds(action.minutes),
    },
    hint: waitHint(nameIn(action.source, world), 'cook'),
  };
}

function planSqueeze(action: SqueezeAction, world: RecipeObject[]): ResolvedAction {
  return {
    effects: [
      {
        op: RECIPE_EFFECT_OP.change,
        object: action.source,
        values: changeValuesFromResult(action.result, {
          form: INGREDIENT_FORM.liquid,
          state: INGREDIENT_STATE.liquid,
        }),
      },
      { op: RECIPE_EFFECT_OP.move, object: action.source, container: action.target },
    ],
    interaction: {
      type: RECIPE_INTERACTION.tap,
      subject: action.source,
      target: action.target,
      count: action.tapCount ?? ACTION_DEFAULTS.squeezeTapCount,
    },
    hint: tapHint(nameIn(action.source, world), action.tapCount ?? ACTION_DEFAULTS.squeezeTapCount),
  };
}

export type ResolvedAction = {
  effects: RecipeEffect[];
  interaction: RecipeInteraction;
  /** The in-game instruction for the step, composed from the action and the world. */
  hint: string;
};

const CUT_TECHNIQUE_TO_STATE: Record<CutTechnique, (typeof INGREDIENT_STATE)[keyof typeof INGREDIENT_STATE]> = {
  [CUT_TECHNIQUE.dice]: INGREDIENT_STATE.diced,
  [CUT_TECHNIQUE.slice]: INGREDIENT_STATE.sliced,
  [CUT_TECHNIQUE.chop]: INGREDIENT_STATE.chopped,
};
