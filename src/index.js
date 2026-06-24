const mathUtils = require('./utils/math');
const stringUtils = require('./utils/string');
const arrayUtils = require('./utils/array');
const inputValidators = require('./validators/input');
const schemaValidators = require('./validators/schema');
const Calculator = require('./services/calculator');
const TaskManager = require('./services/taskManager');
const EventEmitter = require('./services/eventEmitter');

module.exports = {
  utils: {
    math: mathUtils,
    string: stringUtils,
    array: arrayUtils,
  },
  validators: {
    input: inputValidators,
    schema: schemaValidators,
  },
  services: {
    Calculator,
    TaskManager,
    EventEmitter,
  },
};
