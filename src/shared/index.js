module.exports = {
  files: {
    ...require('./files/fileManager'),
    ...require('./files/encoding'),
    ...require('./files/batch'),
    ...require('./files/extensions'),
    ...require('./files/encodingTasks'),
  },
  intelisis: {
    ...require('./intelisis/constants'),
    ...require('./intelisis/formatter'),
    ...require('./intelisis/parser'),
    ...require('./intelisis/components'),
    ...require('./intelisis/fields'),
    ...require('./intelisis/naming'),
    ...require('./intelisis/references'),
    ...require('./intelisis/rules'),
  },
  sql: {
    ...require('./sql/cleaner'),
    ...require('./sql/references'),
  },
  utils: {
    ...require('./utils/collections'),
    ...require('./utils/regex'),
    ...require('./utils/text'),
    ...require('./utils/validation'),
    ...require('./utils/cli'),
  },
}
