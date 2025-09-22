

// @ts-check

/**
 * @typedef {import("../generated/api").CartTransformRunInput} RunInput
 * @typedef {import("../generated/api").CartTransformRunResult} CartTransformRunResult
 * @typedef {import("../generated/api").Operation} Operation
 */

const NO_CHANGES = { operations: [] };

/**
 * @param {RunInput} input
 * @returns {CartTransformRunResult}
 */
export function cartTransformRun(input) {
  const operations = input.cart.lines.reduce(
    /** @param {Operation[]} acc */
    (acc, cartLine) => {
      const expandOperation = buildStaticExpandOperation(cartLine);

      if (expandOperation) {
        return [...acc, { lineExpand: expandOperation }];
      }

      return acc;
    },
    []
  );

  return operations.length > 0 ? { operations } : NO_CHANGES;
}

/**
 * Static expand: Always replace the bundle variant with 2 fixed product variants
 *
 * @param {RunInput['cart']['lines'][number]} cartLine
 */
function buildStaticExpandOperation({ id: cartLineId, merchandise, attribute }) {


  if (attribute?.key === "_EngravingText") {
    const ids = attribute?.value

    const dataS = ids ? JSON.parse(ids) : [];
    const discounP = dataS.length > 0 ? dataS[1]?.discountPercent : 0;

    const expandedCartItems = dataS[0].item.map((itemss) => {
      return {
        merchandiseId: itemss.productVarientId,
        quantity: itemss.quantity,
        attributes: [

          {
            key: "OriginalPrice",
            value: itemss.price.toString(),
          }
        ],
        price: {
          adjustment: {
            fixedPricePerUnit: {
              amount: itemss.price - itemss.price * discounP / 100,
            },
          },
        }
      };
    });

    return { cartLineId, expandedCartItems };


  }

  return null;
}





///////////////////////////////////////////////////////////////////////////////////////////////////////

