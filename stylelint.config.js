import { stylelint } from '@iivanpopov/stylelint'

export default stylelint({
  rules: {
    'no-empty-source': [true, { severity: 'warning' }],
    'block-no-empty': [true, { severity: 'warning' }],
    'selector-class-pattern': [
      '^[a-z][a-zA-Z0-9]*$',
      {
        message: 'Expected class selector to be camelCase',
      },
    ],
  },
})
