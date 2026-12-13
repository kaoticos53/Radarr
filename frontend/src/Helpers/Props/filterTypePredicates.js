import * as filterTypes from './filterTypes';

function toText(itemValue) {
  return itemValue == null ? '' : String(itemValue);
}

function testRegex(itemValue, filterValue) {
  try {
    const regex = new RegExp(filterValue, 'i');

    return regex.test(toText(itemValue));
  } catch {
    return false;
  }
}

const filterTypePredicates = {
  [filterTypes.CONTAINS]: function(itemValue, filterValue) {
    if (Array.isArray(itemValue)) {
      return itemValue.some((v) => v === filterValue);
    }

    return toText(itemValue).toLowerCase().contains(toText(filterValue).toLowerCase());
  },

  [filterTypes.EQUAL]: function(itemValue, filterValue) {
    return itemValue === filterValue;
  },

  [filterTypes.GREATER_THAN]: function(itemValue, filterValue) {
    return itemValue > filterValue;
  },

  [filterTypes.GREATER_THAN_OR_EQUAL]: function(itemValue, filterValue) {
    return itemValue >= filterValue;
  },

  [filterTypes.LESS_THAN]: function(itemValue, filterValue) {
    return itemValue < filterValue;
  },

  [filterTypes.LESS_THAN_OR_EQUAL]: function(itemValue, filterValue) {
    return itemValue <= filterValue;
  },

  [filterTypes.NOT_CONTAINS]: function(itemValue, filterValue) {
    if (Array.isArray(itemValue)) {
      return !itemValue.some((v) => v === filterValue);
    }

    return !toText(itemValue).toLowerCase().contains(toText(filterValue).toLowerCase());
  },

  [filterTypes.NOT_EQUAL]: function(itemValue, filterValue) {
    return itemValue !== filterValue;
  },

  [filterTypes.STARTS_WITH]: function(itemValue, filterValue) {
    return toText(itemValue).toLowerCase().startsWith(toText(filterValue).toLowerCase());
  },

  [filterTypes.NOT_STARTS_WITH]: function(itemValue, filterValue) {
    return !toText(itemValue).toLowerCase().startsWith(toText(filterValue).toLowerCase());
  },

  [filterTypes.ENDS_WITH]: function(itemValue, filterValue) {
    return toText(itemValue).toLowerCase().endsWith(toText(filterValue).toLowerCase());
  },

  [filterTypes.NOT_ENDS_WITH]: function(itemValue, filterValue) {
    return !toText(itemValue).toLowerCase().endsWith(toText(filterValue).toLowerCase());
  },

  [filterTypes.REGEX]: function(itemValue, filterValue) {
    return testRegex(itemValue, filterValue);
  },

  [filterTypes.NOT_REGEX]: function(itemValue, filterValue) {
    return !testRegex(itemValue, filterValue);
  }
};

export default filterTypePredicates;
